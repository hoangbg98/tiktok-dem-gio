# TikTok Đếm Giờ

Đồng hồ đếm ngược cho TikTok LIVE: tự cộng/trừ giờ theo quà, follow và tim. Trả lời người dùng bằng tiếng Việt, ngắn gọn, tránh thuật ngữ.

## Lệnh
- Cài lần đầu: cần Node.js LTS, chạy `npm install --ignore-scripts`. Không cần tài khoản hay mật khẩu TikTok
- Chạy app: `node server.js` (người dùng bấm đúp `BAT-DAU.bat`). Bảng điều khiển `http://localhost:3939/`, overlay cho OBS `/overlay`
- Test luật tính giờ: `node --test`
- Dựng lại file HTML độc lập: `node tao-html.js [tên-chủ-đề]` (mặc định `giang-sinh-do`)

## KHÔNG thử nghiệm trên cổng 3939
Cổng 3939 là app thật, có thể đang live. Lệnh gửi vào đó đổi giờ thật. Luôn chạy bản riêng với cổng và file dữ liệu khác:
```
DEMGIO_DATA=<thư-mục-tạm>/thu.json PORT=3942 node server.js
```
PowerShell: `$env:DEMGIO_DATA="$env:TEMP\thu.json"; $env:PORT=3942; node server.js`
Không sửa hay xoá `du-lieu.json`: đó là giờ còn lại, nhật ký và danh sách follow thật.

## Cấu trúc
Node.js ES modules, không framework, không bước build.
- `engine.js`: toàn bộ luật cộng/trừ, không đụng mạng hay file. Sửa luật thì thêm test vào `engine.test.js`
- `server.js`: HTTP chỉ mở trên 127.0.0.1, đẩy trạng thái qua SSE `/events`, nhận lệnh `POST /api/<lệnh>`, kết nối TikTok
- `public/overlay.html`: màn hình cho OBS, sân khấu 1344 × 756 tự co giãn. `public/dieu-khien.html`: bảng điều khiển
- `config.json`: luật, bảng quà (`ids`, `gio`, `tiLeTrungLon`, `o` = [cột, hàng]), giờ ban đầu, cổng. Đọc một lần lúc mở app
- `danh-muc-qua.json`: tra ID quà TikTok. `public/qua/<cột>-<hàng>.png`: hình quà
- `public/chu-de/<tên>/`: `1-nen`, `2-khung`, `3-trang-tri`, `4-logo`, tuỳ chọn `5-canh-hoa`, và `theme.json`. Thiếu lớp 1–4 thì lấy của `giang-sinh-do`

## Điều dễ sai
- Combo quà: TikTok gửi `repeatCount` tăng dần, chỉ tính phần tăng thêm. Combo thiếu `groupId` thì chờ tin chốt `repeatEnd`
- `tiktok-live-connector` là thư viện không chính thức. Tên trường thực tế khác tài liệu: tim là `count`/`total`; quà là `gift.name`/`gift.type` và `gift` có thể vắng mặt, khi đó tra `danh-muc-qua.json`
- Mỗi lần chỉ mở một kết nối TikTok. Mở nhiều cùng lúc từng bị trả về `DEVICE_BLOCKED`
- Mở lại app thì đồng hồ luôn ở trạng thái tạm dừng. Giờ không xuống dưới 0
- `theme.json` được đọc khi mở app hoặc khi chọn chủ đề / bấm **Nạp lại ảnh**. Sửa `server.js` thì phải mở lại app
- Overlay tự xoá nền phẳng (`#0000FF`, `#00FF00`, `#FF00FF`), không xoá nền trắng
- Hiệu ứng động là khối `FX` trong `overlay.html`, nằm trên lớp nền và dưới khung. Đừng gọi `getImageData` trên `FX.c` mỗi khung hình: rất chậm

## Làm chủ đề mới
Không tự vẽ hình. Viết prompt để người dùng tạo ảnh bằng Gemini, kèm ảnh mẫu, rồi ghép ảnh họ gửi vào. Xem `TAO-CHU-DE.md` và `PROMPT-TET-GEMINI.md`.
