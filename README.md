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

## Thư viện dùng kèm
- `vendor/lame.min.js`: [lamejs](https://github.com/zhuker/lamejs), bộ mã hoá MP3 dựa trên LAME (lame.sourceforge.net), giấy phép LGPL — xem `vendor/LICENSE-lamejs.txt`.
