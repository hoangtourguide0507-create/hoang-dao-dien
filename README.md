# Sổ Cue · bảng chạy nhạc cho đạo diễn sự kiện

Một trang HTML duy nhất (`index.html`), không cần cài đặt hay build.

- Bảng 4 cột: Thời gian · Nội dung · Script MC (ẩn/hiện được) · Nhạc
- Bấm tên bài để phát, bấm lần nữa để dừng (có fade khi dừng, phím Esc dừng mọi nhạc)
- Thêm nhạc bằng file trong máy (lưu trong trình duyệt, chạy offline) hoặc link mp3 / Google Drive / Dropbox / YouTube (cần mạng)
- Sửa kịch bản: chèn dòng trên/dưới (Ctrl/⌘+Enter), nhân bản dòng, tiêu đề phân đoạn, thêm cột riêng (Ánh sáng, LED, Phụ trách…) và ẩn/hiện cột, hoàn tác (Ctrl/⌘+Z), xuất lại ra Excel
- Nhập kịch bản từ Excel (tự nhận cột Start, End, Category, Activities, Script, Note)
- Kho nhạc sân khấu chia theo tình huống (lãnh đạo lên sân khấu, khai mạc, trao giải, mini game, suy nghĩ, hồi hộp, cảm xúc, nghi lễ cưới, nâng ly, cắt băng, nhạc nền, bế mạc) + nhóm tự tạo
- Nghe thử trong kho (tua, tạm dừng) không ảnh hưởng nhạc show; thả tim; album theo mood cố định (Hùng tráng, Sang trọng, Lãng mạn, Cảm động, Vui nhộn, Sôi động, Hồi hộp, Nhẹ nhàng) + album tự tạo; lưu bài/đoạn cắt từ kịch bản vào kho
- Nhập hàng loạt: chọn hoặc kéo thả cả thư mục vài trăm bài, mỗi thư mục con thành một nhóm, tự bỏ bài trùng, hiện dung lượng còn trống
- Tab "Nhạc miễn phí": tìm và tải bản thu công cộng trên Wikimedia Commons (Musopen…) theo 9 kho chọn sẵn (tứ tấu, piano, violin/cello, valse, baroque, lãng mạn, giao hưởng, nhạc cưới, kèn đồng), nghe thử, lưu từng bài hoặc lưu cả trăm bài về máy để chạy offline
- Danh sách nguồn nhạc miễn phí hợp pháp (Musopen, Wikimedia Commons, FreePD, Pixabay Music, Free Music Archive)
- 15 hiệu ứng tạo sẵn (trống dồn, chũm chọe, dâng trào, boom, vỗ tay, đúng/sai, đếm ngược…), phát chồng lên nhạc đang chạy, không cần file hay mạng
- Cắt đoạn không phá file gốc: sóng nhạc, kéo vạch Đầu/Cuối, nghe và bấm "Đặt đầu/cuối tại đây", bỏ khoảng lặng, fade cuối đoạn
- Tuỳ chỉnh từng bài: tên, âm lượng, to ngay từ đầu hoặc fade vào, tắt ngay hoặc fade ra khi dừng, lặp lại, phát chồng
- Giao diện Sáng / Tối / Tự động (theo máy), mặc định Sáng
- Nhiều show, tự lưu, chế độ "Khoá sửa" khi chạy show

## Đưa lên web
Settings → Pages → Source: *Deploy from a branch* → Branch: `main` / `(root)` → Save.
