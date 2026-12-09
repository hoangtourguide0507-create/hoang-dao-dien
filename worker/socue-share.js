// Sổ Cue · máy chủ link chia sẻ (Cloudflare Worker + KV)
// Cài đặt: xem hướng dẫn trong README.md, mục "Link chia sẻ cho khách".
// Cần 2 cấu hình trong Cloudflare:
//   - KV namespace gắn vào Worker với tên biến: SHARES
//   - Secret tên SHARE_KEY: mã bí mật, app dùng mã này để được tải lên / xoá

const MAX_BYTES = 24 * 1024 * 1024; // KV giới hạn 25 MB mỗi trang

const CORS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET,POST,DELETE,OPTIONS',
  'Access-Control-Allow-Headers': 'Authorization,Content-Type,X-Title',
  'Access-Control-Max-Age': '86400'
};

const json = (data, status = 200) =>
  new Response(JSON.stringify(data), { status, headers: { ...CORS, 'Content-Type': 'application/json; charset=utf-8' } });

function newId() {
  const abc = 'abcdefghijkmnpqrstuvwxyz23456789';
  const bytes = crypto.getRandomValues(new Uint8Array(12));
  return Array.from(bytes, b => abc[b % abc.length]).join('');
}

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

export default {
  async fetch(req, env) {
    const url = new URL(req.url);
    const path = url.pathname;

    if (req.method === 'OPTIONS') return new Response(null, { headers: CORS });

    // Khách mở link
    if (req.method === 'GET' && path.startsWith('/s/')) {
      const id = path.slice(3).replace(/[^a-z0-9]/g, '');
      const body = id && await env.SHARES.get(id, { type: 'stream' });
      if (!body) return page('Link không còn hiệu lực', 'Trang nghe thử này đã hết hạn hoặc đã bị xoá. Vui lòng liên hệ người gửi.', 404);
      return new Response(body, {
        headers: {
          'Content-Type': 'text/html; charset=utf-8',
          'Cache-Control': 'private, max-age=300',
          'X-Robots-Tag': 'noindex, nofollow',
          'Referrer-Policy': 'no-referrer'
        }
      });
    }

    // App kiểm tra kết nối / xem danh sách link
    if (path === '/api/list' && req.method === 'GET') {
      if (!authed(req, env)) return json({ error: 'Sai mã bí mật' }, 401);
      const out = [];
      let cursor;
      do {
        const r = await env.SHARES.list({ cursor });
        for (const k of r.keys) out.push({ id: k.name, url: `${url.origin}/s/${k.name}`, expiration: k.expiration || null, ...(k.metadata || {}) });
        cursor = r.list_complete ? null : r.cursor;
      } while (cursor);
      out.sort((a, b) => (b.created || 0) - (a.created || 0));
      return json({ ok: true, shares: out });
    }

    // App tải trang nghe thử lên
    if (path === '/api/share' && req.method === 'POST') {
      if (!authed(req, env)) return json({ error: 'Sai mã bí mật' }, 401);
      const len = +(req.headers.get('Content-Length') || 0);
      if (!len) return json({ error: 'Thiếu nội dung' }, 400);
      if (len > MAX_BYTES) return json({ error: 'File quá lớn (tối đa 24 MB). Hãy cắt nhạc ngắn hơn hoặc bật nén nhạc.' }, 413);
      const days = Math.min(365, Math.max(1, +(url.searchParams.get('days') || 60)));
      let title = '';
      try { title = decodeURIComponent(req.headers.get('X-Title') || '').slice(0, 160); } catch (e) {}
      const id = newId();
      await env.SHARES.put(id, req.body, { expirationTtl: days * 86400, metadata: { title, created: Date.now(), bytes: len, days } });
      return json({ ok: true, id, url: `${url.origin}/s/${id}`, days });
    }

    // App xoá một link
    if (path.startsWith('/api/share/') && req.method === 'DELETE') {
      if (!authed(req, env)) return json({ error: 'Sai mã bí mật' }, 401);
      const id = path.slice(11).replace(/[^a-z0-9]/g, '');
      if (id) await env.SHARES.delete(id);
      return json({ ok: true });
    }

    return page('Sổ Cue', 'Máy chủ link chia sẻ đang chạy.', 200);
  }
};
