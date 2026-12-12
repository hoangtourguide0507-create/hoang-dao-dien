# Hoàng Đạo Diễn · bảng chạy nhạc cho đạo diễn sự kiện

Một trang HTML duy nhất (`index.html`), không cần cài đặt hay build.

- Bảng 4 cột: Thời gian · Nội dung · Script MC (ẩn/hiện được) · Nhạc
- Bấm tên bài để phát, bấm lần nữa để dừng (có fade khi dừng, phím Esc dừng mọi nhạc)
- Phát lần lượt: ô có từ 2 bài trở lên có nút "Phát lần lượt" để phát nối tiếp các bài (hợp làm nhạc chờ đón khách). Tuỳ chọn Lặp lại (hết danh sách quay lại bài đầu, bật sẵn), Trộn bài, Chuyển mượt (bài sau fade vào khi bài trước còn 3 giây). Nút ⏭ hoặc phím N chuyển bài tiếp; bấm một bài khác trong cùng ô để nhảy tới bài đó; bài "phát chồng" (hiệu ứng) vẫn phát đè lên mà không cắt danh sách
- Đổi thứ tự nhạc: kéo tay nắm ⠿ bên trái mỗi bài (chuột hoặc cảm ứng), kéo được sang ô khác; hoặc chọn tay nắm rồi bấm phím ↑ ↓. Hoàn tác bằng Ctrl/⌘+Z
- Thanh đang phát: kéo hoặc bấm để tua (rê chuột xem trước thời điểm), lùi/tới 10 giây, tạm dừng / phát tiếp; phím ← → tua 5 giây (Shift: 15 giây), phím P tạm dừng, phím N bài tiếp khi đang phát lần lượt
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

Mỗi show một link: sửa show xong, mở **Chia sẻ** → **Cập nhật link đã gửi**. Link giữ nguyên, nội dung được thay bằng bản mới, nhạc của bản trước bị xoá; khách chỉ cần mở lại link cũ (trang không lưu tạm nên luôn thấy bản mới nhất). Chỉ bài thêm mới hoặc sửa cắt/fade/âm lượng mới phải nén và tải lên lại. Hạn của link tính lại từ ngày cập nhật. Muốn đổi sang link khác (ví dụ link cũ lỡ gửi nhầm người), bấm **Tạo link mới**: link cũ bị xoá. Tính năng này cần máy chủ từ phiên bản 5; link tạo trước khi có tính năng này không gắn với show, hãy xoá tay trong **Cài đặt và quản lý link** nếu không dùng nữa.

Mỗi bài nhạc được lưu riêng nên một link chứa được cả chương trình dài: giới hạn 24 MB tính cho **từng bài** (khoảng 25 phút nhạc nén). Gói miễn phí của Cloudflare KV có tổng 1 GB cho mọi link, thỉnh thoảng hãy xoá link cũ.

Tốc độ tạo link:
- App nén nhiều bài cùng lúc trong nền (Web Worker, tối đa 6 bài trên máy tính, 2 bài trên điện thoại) và vừa nén vừa tải lên. Chuyển sang tab khác trong lúc chờ cũng không bị chậm lại.
- Bài MP3 gốc đã nhẹ (từ 200 kbps trở xuống) mà không cắt, không fade thì gửi nguyên file, khỏi nén lại.
- Máy chủ từ phiên bản 4: bài nào không đổi so với lần chia sẻ trước (cùng file, cùng cách cắt) thì máy chủ tự chép bản cũ sang link mới, khỏi nén và tải lên lại. Sửa một bài rồi gửi lại link thì chỉ bài đó phải xử lý. Bản cũ chỉ dùng lại được khi link cũ chứa nó còn hạn và chưa bị xoá.

### Cập nhật máy chủ lên bản mới
Khi code trong `worker/socue-share.js` thay đổi: Cloudflare → **Workers & Pages** → `socue-share` → **Edit code** → xoá hết → dán bản mới → **Deploy**. Không cần làm lại KV hay mã bí mật. Máy chủ bản cũ vẫn tạo được link, nhưng bản 1 chỉ chứa được tối đa 24 MB cho cả trang (gồm nhạc), từ bản 4 trở đi mới dùng lại được các bài không đổi giữa các lần chia sẻ, từ bản 5 mới cập nhật được link đã gửi.

## Đồng bộ giữa các máy

Dùng chính máy chủ Cloudflare của mục "Link chia sẻ cho khách" (cần code `worker/socue-share.js` từ phiên bản 3 trở lên, xem "Cập nhật máy chủ lên bản mới"). Không cần cài thêm gì.

- Show, kho nhạc (danh sách bài, đoạn cắt, album) và cài đặt được lưu ở khoá `sync:v1` trong KV, vài giây sau mỗi lần sửa. File nhạc không nằm ở đây.
- Mỗi lần ghi kèm số phiên bản; máy nào ghi sau mà chưa có thay đổi của máy kia thì app tự gộp (show sửa sau thì giữ bản đó, show đã xoá ở máy này cũng xoá ở máy kia; trong kho nhạc, bài hoặc nhóm sửa sau thì giữ bản đó, bài, nhóm, album đã xoá ở máy này cũng xoá ở máy kia, bấm Hoàn tác thì bài về lại ở mọi máy) rồi ghi lại.
- Mỗi ngày máy chủ giữ một bản cũ (`sync:h:<ngày>`) trong 30 ngày.
- Thêm máy: trên máy đang dùng bấm nút đám mây → **Chép mã kết nối** → gửi sang máy kia → mở app trên máy đó → nút đám mây → dán mã → **Kết nối**. Mã chứa địa chỉ máy chủ và mã bí mật, đừng gửi cho người khác.
- Gói miễn phí của Cloudflare KV cho 1.000 lần ghi mỗi ngày (dùng chung với link khách); app gộp các lần sửa liên tiếp, tối đa khoảng 1 lần ghi mỗi phút khi đang sửa.

## Sao lưu nhạc lên Google Drive

Danh sách show → **Sao lưu nhạc**. Lần đầu bấm **Kết nối Google Drive** (chọn tài khoản, cho phép), sau đó mỗi lần bấm **Lưu nhạc mới lên Drive** chỉ tải những bài chưa có. Máy mới bấm **Lấy nhạc còn thiếu từ Drive**. Google cần xác nhận lại khi đã quá khoảng 1 giờ kể từ lần trước; vì chỉ chạy khi bạn bấm nên cửa sổ Google chỉ hiện lúc đó. App nhắc khi có nhạc chưa sao lưu quá 7 ngày.

App chỉ xin quyền `drive.file`: chỉ thấy và sửa các file do chính Hoàng Đạo Diễn tạo (thư mục `Sổ Cue`, nhạc trong `Sổ Cue/Nhạc`; thư mục trên Drive giữ tên cũ từ khi app còn tên Sổ Cue để không mất dữ liệu đã lưu). App đã gắn sẵn Client ID của dự án Google Cloud **So Cue** (ở chế độ chính thức, chạy trên `https://director.mcthienan.com`); chính sách bảo mật ở [`privacy.html`](privacy.html).

### Tự tạo Client ID riêng (khi đổi tên miền hoặc dùng tài khoản Google Cloud khác)

1. Vào **console.cloud.google.com**, đăng nhập Gmail sẽ dùng để lưu → chọn dự án ở góc trên → **New project** → đặt tên `So Cue` → Create.
2. Ô tìm kiếm trên cùng gõ **Google Drive API** → mở → **Enable**.
3. Menu → **Google Auth Platform** (hoặc **APIs & Services → OAuth consent screen**) → **Get started**: App name `Hoàng Đạo Diễn`, chọn email hỗ trợ → Audience: **External** → điền email liên hệ → đồng ý → Create.
4. Mục **Audience**: bấm **Publish app** → Confirm (quyền `drive.file` không cần Google duyệt). Nếu muốn để chế độ Testing thì thêm Gmail của bạn vào **Test users**, nhưng Google sẽ hỏi lại quyền mỗi 7 ngày.
5. Mục **Clients** → **Create client** → Application type: **Web application** → tên `Hoàng Đạo Diễn web` → **Authorized JavaScript origins** → **Add URI** → `https://director.mcthienan.com` → Create.
6. Chép **Client ID** (dạng `123…-abc….apps.googleusercontent.com`; không cần Client secret).
7. Thay giá trị `GD_CID_DEFAULT` trong `index.html` bằng Client ID mới rồi đưa lên GitHub. Sau đó trong app: **Danh sách show** → **Sao lưu nhạc** → **Kết nối Google Drive**.

## Thư viện dùng kèm
- `vendor/lame.min.js`: [lamejs](https://github.com/zhuker/lamejs), bộ mã hoá MP3 dựa trên LAME (lame.sourceforge.net), giấy phép LGPL — xem `vendor/LICENSE-lamejs.txt`.
