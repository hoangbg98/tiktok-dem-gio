# TikTok Đếm Giờ

## Mỗi lần live
1. Bấm đúp `BAT-DAU.bat`. Bảng điều khiển tự mở ở http://localhost:3939/
2. Trong OBS: Sources > + > Browser, URL `http://localhost:3939/overlay`, Width 1920, Height 1080 (chỉ làm lần đầu).
3. Bắt đầu live trên TikTok, sau đó nhập tên TikTok và bấm **Kết nối**.
4. Bấm **Bắt đầu** để đồng hồ chạy. Giữ cửa sổ đen mở suốt buổi live.

Giờ còn lại được lưu liên tục. Mở lại app thì đồng hồ ở trạng thái tạm dừng, đúng số giờ cũ.

## Luật
- Quà: cộng/trừ theo bảng. Mỗi món quay riêng một lần; trúng lớn thì số giờ của món đó x2.
- Follow: +1h, mỗi người chỉ tính một lần.
- Tim: cứ đủ 1.000 tim cả phòng thì -1h, tính từ lúc kết nối.
- Đồng hồ không xuống dưới 0. Quà ngoài bảng chỉ ghi nhật ký.

Đổi luật trong `config.json` rồi mở lại app. Số giờ và % trên màn hình tự đổi theo. Đổi sang món quà khác thì thay thêm hình trong `public/qua/` (cột-hàng, đếm từ 0).

## Khi có trục trặc
- App tự kết nối lại khi rớt mạng. Quà tặng đúng lúc mất kết nối không được tính: cộng tay ở bảng điều khiển.
- Thư viện đọc TikTok là loại không chính thức, có thể hỏng khi TikTok thay đổi. Thử: `npm install tiktok-live-connector@latest --ignore-scripts`

## File dem-gio.html
Một file duy nhất gồm ảnh, font và đồng hồ. Mở bằng trình duyệt, hoặc trong OBS chọn Browser > Local file.
App (`BAT-DAU.bat`) phải đang chạy thì giờ mới tự đổi theo quà. Đổi ảnh/giờ ban đầu/cổng thì chạy `node tao-html.js`.
Muốn file dùng chủ đề khác: `node tao-html.js ten-chu-de`. Cách làm chủ đề mới: xem `TAO-CHU-DE.md`.
