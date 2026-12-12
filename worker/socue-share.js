// Hoàng Đạo Diễn · máy chủ link chia sẻ + đồng bộ kịch bản (Cloudflare Worker + KV) · phiên bản 5
// Cài đặt: xem hướng dẫn trong README.md, mục "Link chia sẻ cho khách".
// Cần 2 cấu hình trong Cloudflare:
//   - KV namespace gắn vào Worker với tên biến: SHARES
//   - Secret tên SHARE_KEY: mã bí mật, app dùng mã này để được tải lên / xoá
//
// Cách lưu: mỗi link gồm một trang (khoá = mã link) và từng bài nhạc lưu riêng
// (khoá = a:<mã link>:<số thứ tự>), nên giới hạn 24 MB tính cho từng mục chứ
// không cho cả chương trình. Trang và nhạc cùng tự hết hạn.
//
// Đồng bộ kịch bản (từ phiên bản 3): khoá sync:v1 giữ toàn bộ show, kho nhạc (danh sách bài,
// không gồm file nhạc) và cài đặt; metadata.ver tăng sau mỗi lần ghi. App gửi kèm số ver nó đang
// có, máy chủ từ chối (409) nếu máy khác đã ghi trước, app gộp rồi gửi lại. Mỗi ngày giữ một
// bản cũ ở sync:h:<ngày> trong 30 ngày.
//
// Dùng lại nhạc (từ phiên bản 4): khi tải một bài lên, app gửi kèm mã băm của bài (file gốc + cách cắt
// + nén). Máy chủ ghi khoá h:<mã băm> trỏ tới bản đã lưu. Lần chia sẻ sau, bài nào không đổi thì app
// chỉ nhờ máy chủ chép bản cũ sang link mới (POST /api/audio-copy), khỏi nén và tải lên lại.
//
// Cập nhật link (từ phiên bản 5): mỗi show giữ một link. App ghi đè trang lên chính mã link đó, nhạc của
// bản mới nằm ở a:<mã link>:<bản>x<số thứ tự>; tải xong app gọi POST /api/share/<mã>/prune?keep=<bản>
// để xoá nhạc của các bản trước.

const VERSION = 5;
const SYNC_KEY = 'sync:v1';
const MAX_BYTES = 24 * 1024 * 1024; // KV giới hạn 25 MiB mỗi mục

const CORS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET,HEAD,POST,PUT,DELETE,OPTIONS',
  'Access-Control-Allow-Headers': 'Authorization,Content-Type,X-Title,X-Bytes,X-From',
  'Access-Control-Expose-Headers': 'Content-Range,Content-Length,Accept-Ranges',
  'Access-Control-Max-Age': '86400'
};

const json = (data, status = 200) =>
  new Response(JSON.stringify(data), { status, headers: { ...CORS, 'Content-Type': 'application/json; charset=utf-8' } });

function newId() {
  const abc = 'abcdefghijkmnpqrstuvwxyz23456789';
  const bytes = crypto.getRandomValues(new Uint8Array(12));
  return Array.from(bytes, b => abc[b % abc.length]).join('');
}
const cleanId = s => String(s || '').replace(/[^a-z0-9]/g, '').slice(0, 40);

function authed(req, env) {
  const key = env.SHARE_KEY || '';
  return key.length >= 16 && req.headers.get('Authorization') === 'Bearer ' + key;
}

const page = (title, text, status) => new Response(
  `<!DOCTYPE html><html lang="vi"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${title}</title>` +
  `<style>body{margin:0;min-height:100vh;display:grid;place-items:center;background:#f6f4ef;color:#1b1a18;font:17px/1.5 system-ui,-apple-system,"Segoe UI",sans-serif;text-align:center;padding:24px}</style></head>` +
  `<body><div><h1 style="font-size:24px;margin:0 0 8px">${title}</h1><p style="margin:0;color:#6c675f">${text}</p></div></body></html>`,
  { status, headers: { 'Content-Type': 'text/html; charset=utf-8', 'X-Robots-Tag': 'noindex' } }
);

const daysOf = url => Math.min(365, Math.max(1, +(url.searchParams.get('days') || 60)));
const lenOf = req => +(req.headers.get('Content-Length') || 0);

async function putPage(req, env, url, id) {
  const len = lenOf(req);
  if (!len) return json({ error: 'Thiếu nội dung' }, 400);
  if (len > MAX_BYTES) return json({ error: 'Trang quá lớn (tối đa 24 MB). Hãy cập nhật code máy chủ mới nhất để nhạc được lưu riêng từng bài.' }, 413);
  const days = daysOf(url);
  let title = '';
  try { title = decodeURIComponent(req.headers.get('X-Title') || '').slice(0, 160); } catch (e) {}
  const bytes = Math.max(len, +(req.headers.get('X-Bytes') || 0));
  await env.SHARES.put(id, req.body, { expirationTtl: days * 86400, metadata: { title, created: Date.now(), bytes, days } });
  return json({ ok: true, id, url: `${url.origin}/s/${id}`, days });
}

// Ghi nhớ bài có mã băm h đang nằm ở khoá key. Chỉ ghi đè khi bản mới còn hạn lâu hơn bản đang nhớ.
async function remember(env, h, key, ttl) {
  const exp = Date.now() + ttl * 1000;
  const cur = await env.SHARES.getWithMetadata('h:' + h);
  const sameLink = cur.value && cur.value.split(':').slice(0, 2).join(':') === key.split(':').slice(0, 2).join(':');
  if (cur.value && !sameLink && cur.metadata && cur.metadata.exp >= exp) return;
  await env.SHARES.put('h:' + h, key, { expirationTtl: ttl, metadata: { exp } });
}

async function deleteShare(env, id) {
  await env.SHARES.delete(id);
  let cursor;
  do {
    const r = await env.SHARES.list({ prefix: `a:${id}:`, cursor });
    await Promise.all(r.keys.map(k => env.SHARES.delete(k.name)));
    cursor = r.list_complete ? null : r.cursor;
  } while (cursor);
}

async function serveAudio(req, env, id, n) {
  const { value, metadata } = await env.SHARES.getWithMetadata(`a:${id}:${n}`, { type: 'arrayBuffer' });
  if (!value) return new Response('Không còn file nhạc này', { status: 404, headers: CORS });
  const size = value.byteLength;
  const base = {
    ...CORS,
    'Content-Type': (metadata && metadata.type) || 'audio/mpeg',
    'Accept-Ranges': 'bytes',
    'Cache-Control': 'private, max-age=86400',
    'X-Robots-Tag': 'noindex'
  };
  const head = req.method === 'HEAD';
  const range = req.headers.get('Range');
  const m = range && /^bytes=(\d*)-(\d*)$/.exec(range.trim());
  if (m && (m[1] !== '' || m[2] !== '')) {
    let start, end;
    if (m[1] === '') { start = Math.max(0, size - +m[2]); end = size - 1; }
    else { start = +m[1]; end = m[2] === '' ? size - 1 : Math.min(+m[2], size - 1); }
    if (start > end || start >= size) return new Response(null, { status: 416, headers: { ...base, 'Content-Range': `bytes */${size}` } });
    return new Response(head ? null : value.slice(start, end + 1), {
      status: 206,
      headers: { ...base, 'Content-Range': `bytes ${start}-${end}/${size}`, 'Content-Length': String(end - start + 1) }
    });
  }
  return new Response(head ? null : value, { headers: { ...base, 'Content-Length': String(size) } });
}

export default {
  async fetch(req, env) {
    const url = new URL(req.url);
    const path = url.pathname;

    if (req.method === 'OPTIONS') return new Response(null, { headers: CORS });

    // Khách mở link
    if (req.method === 'GET' && path.startsWith('/s/')) {
      const id = cleanId(path.slice(3));
      const body = id && await env.SHARES.get(id, { type: 'stream' });
      if (!body) return page('Link không còn hiệu lực', 'Trang nghe thử này đã hết hạn hoặc đã bị xoá. Vui lòng liên hệ người gửi.', 404);
      return new Response(body, {
        headers: {
          'Content-Type': 'text/html; charset=utf-8',
          'Cache-Control': 'no-cache',
          'X-Robots-Tag': 'noindex, nofollow',
          'Referrer-Policy': 'no-referrer'
        }
      });
    }

    // Khách nghe một bài (hỗ trợ tua: Range)
    if ((req.method === 'GET' || req.method === 'HEAD') && path.startsWith('/a/')) {
      const [id, n] = path.slice(3).split('/').map(cleanId);
      if (!id || !n) return new Response('Không tìm thấy', { status: 404, headers: CORS });
      return serveAudio(req, env, id, n);
    }

    // App hỏi phiên bản máy chủ
    if (path === '/api/info' && req.method === 'GET') {
      if (!authed(req, env)) return json({ error: 'Sai mã bí mật' }, 401);
      return json({ ok: true, v: VERSION, maxBytes: MAX_BYTES });
    }

    // App kiểm tra kết nối / xem danh sách link (bỏ qua các mục nhạc)
    if (path === '/api/list' && req.method === 'GET') {
      if (!authed(req, env)) return json({ error: 'Sai mã bí mật' }, 401);
      const out = [];
      let cursor;
      do {
        const r = await env.SHARES.list({ cursor });
        for (const k of r.keys) if (!k.name.startsWith('a:') && !k.name.startsWith('h:') && !k.name.startsWith('sync:')) out.push({ id: k.name, url: `${url.origin}/s/${k.name}`, expiration: k.expiration || null, ...(k.metadata || {}) });
        cursor = r.list_complete ? null : r.cursor;
      } while (cursor);
      out.sort((a, b) => (b.created || 0) - (a.created || 0));
      return json({ ok: true, v: VERSION, shares: out });
    }

    // Đồng bộ kịch bản: đọc bản mới nhất
    if (path === '/api/sync' && req.method === 'GET') {
      if (!authed(req, env)) return json({ error: 'Sai mã bí mật' }, 401);
      const { value, metadata } = await env.SHARES.getWithMetadata(SYNC_KEY, { type: 'text' });
      return json({ ok: true, ver: (metadata && metadata.ver) || 0, saved: (metadata && metadata.saved) || 0, data: value ? JSON.parse(value) : null });
    }

    // Đồng bộ kịch bản: ghi, chỉ khi ?base= trùng phiên bản đang lưu
    if (path === '/api/sync' && req.method === 'PUT') {
      if (!authed(req, env)) return json({ error: 'Sai mã bí mật' }, 401);
      const base = +(url.searchParams.get('base') || 0);
      const cur = await env.SHARES.getWithMetadata(SYNC_KEY, { type: 'text' });
      const ver = (cur.metadata && cur.metadata.ver) || 0;
      if (ver !== base) return json({ ok: false, conflict: true, ver, data: cur.value ? JSON.parse(cur.value) : null }, 409);
      const body = await req.text();
      if (!body || body.length > MAX_BYTES) return json({ error: 'Dữ liệu kịch bản quá lớn' }, 413);
      try { JSON.parse(body); } catch (e) { return json({ error: 'Dữ liệu không hợp lệ' }, 400); }
      if (cur.value && cur.metadata && cur.metadata.saved) {
        const day = new Date(cur.metadata.saved + 7 * 3600e3).toISOString().slice(0, 10); // giờ Việt Nam
        const today = new Date(Date.now() + 7 * 3600e3).toISOString().slice(0, 10);
        if (day < today && !(await env.SHARES.get('sync:h:' + day))) await env.SHARES.put('sync:h:' + day, cur.value, { expirationTtl: 30 * 86400 });
      }
      await env.SHARES.put(SYNC_KEY, body, { metadata: { ver: ver + 1, saved: Date.now(), from: (req.headers.get('X-From') || '').slice(0, 80) } });
      return json({ ok: true, ver: ver + 1 });
    }

    // Đồng bộ kịch bản: các bản theo ngày còn giữ, hoặc một bản (?day=YYYY-MM-DD)
    if (path === '/api/sync/history' && req.method === 'GET') {
      if (!authed(req, env)) return json({ error: 'Sai mã bí mật' }, 401);
      const day = (url.searchParams.get('day') || '').replace(/[^0-9-]/g, '');
      if (day) { const v = await env.SHARES.get('sync:h:' + day); return v ? json({ ok: true, day, data: JSON.parse(v) }) : json({ error: 'Không có bản ngày này' }, 404); }
      const r = await env.SHARES.list({ prefix: 'sync:h:' });
      return json({ ok: true, days: r.keys.map(k => k.name.slice(7)).sort().reverse() });
    }

    // App xin mã cho link mới (chưa lưu gì)
    if (path === '/api/new' && req.method === 'POST') {
      if (!authed(req, env)) return json({ error: 'Sai mã bí mật' }, 401);
      return json({ ok: true, id: newId() });
    }

    // App tải một bài nhạc của link lên
    if (path.startsWith('/api/audio/') && req.method === 'PUT') {
      if (!authed(req, env)) return json({ error: 'Sai mã bí mật' }, 401);
      const [id, n] = path.slice(11).split('/').map(cleanId);
      if (!id || !n) return json({ error: 'Thiếu mã' }, 400);
      const len = lenOf(req);
      if (!len) return json({ error: 'Thiếu nội dung' }, 400);
      if (len > MAX_BYTES) return json({ error: 'Bài nhạc quá lớn (tối đa 24 MB một bài). Hãy cắt ngắn hoặc bật nén nhạc.' }, 413);
      const type = (req.headers.get('Content-Type') || 'audio/mpeg').slice(0, 60);
      const ttl = daysOf(url) * 86400;
      await env.SHARES.put(`a:${id}:${n}`, req.body, { expirationTtl: ttl, metadata: { type } });
      const h = cleanId(url.searchParams.get('h'));
      if (h) await remember(env, h, `a:${id}:${n}`, ttl);
      return json({ ok: true, url: `${url.origin}/a/${id}/${n}` });
    }

    // App nhờ chép một bài đã tải lên ở lần chia sẻ trước sang link mới (404 nếu không còn)
    if (path.startsWith('/api/audio-copy/') && req.method === 'POST') {
      if (!authed(req, env)) return json({ error: 'Sai mã bí mật' }, 401);
      const [id, n] = path.slice(16).split('/').map(cleanId);
      const h = cleanId(url.searchParams.get('h'));
      if (!id || !n || !h) return json({ error: 'Thiếu mã' }, 400);
      const src = await env.SHARES.get('h:' + h);
      const old = src && await env.SHARES.getWithMetadata(src, { type: 'arrayBuffer' });
      if (!old || !old.value) {
        if (src) await env.SHARES.delete('h:' + h); // bản cũ đã bị xoá cùng link: quên đi để lần tải lên sau ghi nhớ lại
        return json({ ok: false, miss: true }, 404);
      }
      const key = `a:${id}:${n}`, ttl = daysOf(url) * 86400;
      if (src !== key) await env.SHARES.put(key, old.value, { expirationTtl: ttl, metadata: old.metadata || { type: 'audio/mpeg' } });
      await remember(env, h, key, ttl);
      return json({ ok: true, url: `${url.origin}/a/${id}/${n}`, bytes: old.value.byteLength });
    }

    // App tải trang nghe thử lên: PUT /api/share/<mã> (bản mới) hoặc POST /api/share (bản cũ)
    if (path.startsWith('/api/share/') && req.method === 'PUT') {
      if (!authed(req, env)) return json({ error: 'Sai mã bí mật' }, 401);
      const id = cleanId(path.slice(11));
      if (!id) return json({ error: 'Thiếu mã' }, 400);
      return putPage(req, env, url, id);
    }
    if (path === '/api/share' && req.method === 'POST') {
      if (!authed(req, env)) return json({ error: 'Sai mã bí mật' }, 401);
      return putPage(req, env, url, newId());
    }

    // App cập nhật link: xoá nhạc của các bản trước, chỉ giữ nhạc của bản keep
    if (path.startsWith('/api/share/') && path.endsWith('/prune') && req.method === 'POST') {
      if (!authed(req, env)) return json({ error: 'Sai mã bí mật' }, 401);
      const id = cleanId(path.slice(11, -6)), keep = cleanId(url.searchParams.get('keep'));
      if (!id || !keep) return json({ error: 'Thiếu mã' }, 400);
      let cursor, n = 0;
      do {
        const r = await env.SHARES.list({ prefix: `a:${id}:`, cursor });
        const old = r.keys.filter(k => !k.name.startsWith(`a:${id}:${keep}x`));
        await Promise.all(old.map(k => env.SHARES.delete(k.name)));
        n += old.length;
        cursor = r.list_complete ? null : r.cursor;
      } while (cursor);
      return json({ ok: true, removed: n });
    }

    // App xoá một link (kèm toàn bộ nhạc của link đó)
    if (path.startsWith('/api/share/') && req.method === 'DELETE') {
      if (!authed(req, env)) return json({ error: 'Sai mã bí mật' }, 401);
      const id = cleanId(path.slice(11));
      if (id) await deleteShare(env, id);
      return json({ ok: true });
    }

    return page('Hoàng Đạo Diễn', 'Máy chủ link chia sẻ đang chạy.', 200);
  }
};
