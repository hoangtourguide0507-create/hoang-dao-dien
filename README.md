# Sổ Cue · bảng chạy nhạc cho đạo diễn sự kiện

Một trang HTML duy nhất (`index.html`), không cần cài đặt hay build.

- Bảng 4 cột: Thời gian · Nội dung · Script MC (ẩn/hiện được) · Nhạc
- Bấm tên bài để phát, bấm lần nữa để dừng (có fade khi dừng, phím Esc dừng mọi nhạc)
- Thanh đang phát: kéo hoặc bấm để tua (rê chuột xem trước thời điểm), lùi/tới 10 giây, tạm dừng / phát tiếp; phím ← → tua 5 giây (Shift: 15 giây), phím P tạm dừng
- Thêm nhạc bằng file trong máy (lưu trong trình duyệt, chạy offline) hoặc link mp3 / Google Drive / Dropbox (cần mạng)
- Sửa kịch bản: chèn dòng trên/dưới (Ctrl/⌘+Enter), nhân bản dòng, tiêu đề phân đoạn, thêm cột riêng (Ánh sáng, LED, Phụ trách…) và ẩn/hiện cột, hoàn tác (Ctrl/⌘+Z), xuất lại ra Excel
- Nhập kịch bản từ Excel (tự nhận cột Start, End, Category, Activities, Script, Note); file có nhiều trang cùng chương trình (vd TIMELINE + SCRIPT MC) được gộp thành một bảng đầy đủ
- Kho nhạc sân khấu chia theo tình huống (lãnh đạo lên sân khấu, khai mạc, trao giải, mini game, suy nghĩ, hồi hộp, cảm xúc, nghi lễ cưới, nâng ly, cắt băng, nhạc nền, bế mạc) + nhóm tự tạo; nhóm "Hiệu ứng ngắn" tự phát chồng lên nhạc đang chạy
- Nghe thử trong kho (tua, tạm dừng) không ảnh hưởng nhạc show; thả tim; album theo mood cố định (Hùng tráng, Sang trọng, Lãng mạn, Cảm động, Vui nhộn, Sôi động, Hồi hộp, Nhẹ nhàng) + album tự tạo; lưu bài/đoạn cắt từ kịch bản vào kho
- Nhập hàng loạt: chọn hoặc kéo thả cả thư mục vài trăm bài, mỗi thư mục con thành một nhóm, tự bỏ bài trùng, hiện dung lượng còn trống
- Cắt đoạn không phá file gốc: sóng nhạc, kéo vạch Đầu/Cuối, nghe và bấm "Đặt đầu/cuối tại đây", bỏ khoảng lặng, fade cuối đoạn
- Tuỳ chỉnh từng bài: tên, âm lượng, to ngay từ đầu hoặc fade vào, tắt ngay hoặc fade ra khi dừng, lặp lại, phát chồng
- Chia sẻ cho khách bằng link (Cloudflare Worker, xem mục bên dưới) hoặc xuất một file .html gồm kịch bản và các đoạn nhạc đã cắt (nén MP3), khách mở bằng trình duyệt để xem và nghe thử. Trong bảng Chia sẻ có danh sách "Bài gửi khách": bỏ tích để ẩn bài khỏi trang nghe thử mà không phải gỡ bài khỏi kịch bản
- Giao diện Sáng / Tối / Tự động (theo máy), mặc định Sáng
- Danh sách show (nút trên cùng hoặc phím L): ngày diễn, đếm ngược, Sắp diễn / Đã diễn, tìm không cần dấu, số dòng đã có nhạc, nhân bản làm mẫu, xoá
- Nhiều show, tự lưu, chế độ "Khoá sửa" khi chạy show
- Đồng bộ giữa các máy (nút đám mây trên cùng): show, kho nhạc (danh sách bài, đoạn cắt, album) và cài đặt tự đồng bộ qua máy chủ Cloudflare của bạn vài giây sau mỗi lần sửa, không cần đăng nhập; máy mới dán "mã kết nối" là có kịch bản
- Sao lưu nhạc (Danh sách show → Sao lưu nhạc): bấm một nút để tải các bài mới lên Google Drive, hoặc tải file .socue; app nhắc khi có nhạc chưa sao lưu quá 7 ngày; máy mới bấm "Lấy nhạc còn thiếu từ Drive"
- Sao lưu / Khôi phục (trong Danh sách show): một file `.socue` chứa toàn bộ show, kho nhạc, album và cài đặt, để chuyển sang máy khác hoặc địa chỉ web khác. Khôi phục chỉ thêm phần còn thiếu, không ghi đè

## Đưa lên web
Settings → Pages → Source: *Deploy from a branch* → Branch: `main` / `(root)` → Save.

## Link chia sẻ cho khách

App tải trang nghe thử lên máy chủ nhỏ trên tài khoản Cloudflare của bạn (gói miễn phí), rồi trả về link để gửi khách. Chỉ cài đặt **một lần**:

1. **Tạo nơi lưu (KV):** đăng nhập dash.cloudflare.com → menu **Storage & Databases** → **KV** → **Create** → đặt tên `socue-shares` → Create.
2. **Tạo Worker:** menu **Workers & Pages** → **Create** → chọn **Worker** (mẫu Hello World) → đặt tên `socue-share` → **Deploy**.
3. **Dán code:** trong Worker vừa tạo bấm **Edit code** → xoá hết code mẫu → mở file [`worker/socue-share.js`](worker/socue-share.js) trong repo này, bấm nút sao chép (Copy raw file) → dán vào → **Deploy**.
4. **Gắn nơi lưu:** trong Worker → **Settings** → **Bindings** → **Add** → **KV namespace** → Variable name: `SHARES` → chọn `socue-shares` → Save/Deploy.
5. **Tạo mã bí mật:** mở app → **Chia sẻ** → **Cài đặt và quản lý link** → bấm **Tạo mã ngẫu nhiên** → **Chép mã**. Trong Cloudflare: Worker → **Settings** → **Variables and Secrets** → **Add** → Type: **Secret**, Name: `SHARE_KEY`, Value: dán mã → Save/Deploy.
6. **Kết nối app:** chép địa chỉ Worker (dạng `https://socue-share.<tên>.workers.dev`) dán vào ô **Địa chỉ máy chủ** trong app → **Lưu và kiểm tra**. Thấy "Kết nối thành công" là xong.

Link gửi khách có thể mang tên miền riêng: điền ô **Mẫu link gửi khách**, ví dụ `https://event.mcthienan.com/nghe/?` (trang `nghe/` nằm trong repo website `mcthienan`).

Từ đó: **Chia sẻ** → **Tạo link chia sẻ** → link được chép sẵn, dán vào Zalo gửi khách. Link tự hết hạn theo số ngày bạn chọn; xoá sớm trong **Cài đặt và quản lý link** (xoá cả nhạc của link đó).

Mỗi bài nhạc được lưu riêng nên một link chứa được cả chương trình dài: giới hạn 24 MB tính cho **từng bài** (khoảng 25 phút nhạc nén). Gói miễn phí của Cloudflare KV có tổng 1 GB cho mọi link, thỉnh thoảng hãy xoá link cũ.

### Cập nhật máy chủ lên bản mới
Khi code trong `worker/socue-share.js` thay đổi: Cloudflare → **Workers & Pages** → `socue-share` → **Edit code** → xoá hết → dán bản mới → **Deploy**. Không cần làm lại KV hay mã bí mật. Máy chủ bản cũ vẫn tạo được link, nhưng cả trang (gồm nhạc) chỉ tối đa 24 MB.

## Đồng bộ giữa các máy

Dùng chính máy chủ Cloudflare của mục "Link chia sẻ cho khách" (cần code `worker/socue-share.js` từ phiên bản 3 trở lên, xem "Cập nhật máy chủ lên bản mới"). Không cần cài thêm gì.

- Show, kho nhạc (danh sách bài, đoạn cắt, album) và cài đặt được lưu ở khoá `sync:v1` trong KV, vài giây sau mỗi lần sửa. File nhạc không nằm ở đây.
- Mỗi lần ghi kèm số phiên bản; máy nào ghi sau mà chưa có thay đổi của máy kia thì app tự gộp (show sửa sau thì giữ bản đó, show đã xoá ở máy này cũng xoá ở máy kia) rồi ghi lại.
- Mỗi ngày máy chủ giữ một bản cũ (`sync:h:<ngày>`) trong 30 ngày.
- Thêm máy: trên máy đang dùng bấm nút đám mây → **Chép mã kết nối** → gửi sang máy kia → mở app trên máy đó → nút đám mây → dán mã → **Kết nối**. Mã chứa địa chỉ máy chủ và mã bí mật, đừng gửi cho người khác.
- Gói miễn phí của Cloudflare KV cho 1.000 lần ghi mỗi ngày (dùng chung với link khách); app gộp các lần sửa liên tiếp, tối đa khoảng 1 lần ghi mỗi phút khi đang sửa.

## Sao lưu nhạc lên Google Drive

Danh sách show → **Sao lưu nhạc**. Lần đầu bấm **Kết nối Google Drive** (chọn tài khoản, cho phép), sau đó mỗi lần bấm **Lưu nhạc mới lên Drive** chỉ tải những bài chưa có. Máy mới bấm **Lấy nhạc còn thiếu từ Drive**. Google cần xác nhận lại khi đã quá khoảng 1 giờ kể từ lần trước; vì chỉ chạy khi bạn bấm nên cửa sổ Google chỉ hiện lúc đó. App nhắc khi có nhạc chưa sao lưu quá 7 ngày.

App chỉ xin quyền `drive.file`: chỉ thấy và sửa các file do chính Sổ Cue tạo (thư mục `Sổ Cue`, nhạc trong `Sổ Cue/Nhạc`). App đã gắn sẵn Client ID của dự án Google Cloud **So Cue** (ở chế độ chính thức, chạy trên `https://director.mcthienan.com`); chính sách bảo mật ở [`privacy.html`](privacy.html).

### Tự tạo Client ID riêng (khi đổi tên miền hoặc dùng tài khoản Google Cloud khác)

1. Vào **console.cloud.google.com**, đăng nhập Gmail sẽ dùng để lưu → chọn dự án ở góc trên → **New project** → đặt tên `So Cue` → Create.
2. Ô tìm kiếm trên cùng gõ **Google Drive API** → mở → **Enable**.
3. Menu → **Google Auth Platform** (hoặc **APIs & Services → OAuth consent screen**) → **Get started**: App name `Sổ Cue`, chọn email hỗ trợ → Audience: **External** → điền email liên hệ → đồng ý → Create.
4. Mục **Audience**: bấm **Publish app** → Confirm (quyền `drive.file` không cần Google duyệt). Nếu muốn để chế độ Testing thì thêm Gmail của bạn vào **Test users**, nhưng Google sẽ hỏi lại quyền mỗi 7 ngày.
5. Mục **Clients** → **Create client** → Application type: **Web application** → tên `Sổ Cue web` → **Authorized JavaScript origins** → **Add URI** → `https://director.mcthienan.com` → Create.
6. Chép **Client ID** (dạng `123…-abc….apps.googleusercontent.com`; không cần Client secret).
7. Mở app → **Danh sách show** → **Sao lưu nhạc** → dán Client ID → **Kết nối Google Drive** → chọn tài khoản → cho phép. Lần đầu app tải toàn bộ nhạc lên, nhiều nhạc có thể mất vài phút.

Trên máy khác (hoặc trình duyệt khác): mở app → làm bước 7 với cùng Client ID và cùng tài khoản Google. App gộp dữ liệu: show nào sửa sau thì giữ bản đó, show đã xoá ở máy này cũng được xoá ở máy kia, nhạc còn thiếu tự tải về.

## Thư viện dùng kèm
- `vendor/lame.min.js`: [lamejs](https://github.com/zhuker/lamejs), bộ mã hoá MP3 dựa trên LAME (lame.sourceforge.net), giấy phép LGPL — xem `vendor/LICENSE-lamejs.txt`.
