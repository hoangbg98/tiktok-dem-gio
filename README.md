# TikTok Đếm Giờ

**[Tải TikTok-Dem-Gio.zip](https://github.com/hoangbg98/tiktok-dem-gio/releases/latest/download/TikTok-Dem-Gio.zip)**

Đồng hồ đếm ngược cho buổi live TikTok. Người xem tặng quà, follow hoặc thả tim thì giờ tự cộng hoặc trừ.

## Cài lần đầu (Windows)
1. Giải nén file zip ra một thư mục, ví dụ Desktop. Đừng chạy khi còn nằm trong zip.
2. Cài Node.js bản LTS từ https://nodejs.org
3. Bấm đúp `BAT-DAU.bat`. Lần đầu cần có mạng để tải thư viện. Bảng điều khiển tự mở; nếu trang báo lỗi vì tải chưa xong, đợi rồi tải lại trang.
4. Ở mục chủ đề, chọn `tet-gemini` (Tết) hoặc `giang-sinh-do` (Giáng sinh).
5. Trong OBS: Sources > + > Browser, URL `http://localhost:3939/overlay`, Width 1920, Height 1080.

OBS và app phải ở cùng một máy.

## Mỗi buổi live
1. Mở `BAT-DAU.bat`, giữ cửa sổ đen mở suốt buổi.
2. Bắt đầu live trên TikTok, nhập tên TikTok vào bảng điều khiển, bấm **Kết nối**. Chỉ cần tên, không cần mật khẩu.
3. Bấm **Bắt đầu** để đồng hồ chạy.

Tắt app thì giờ còn lại được lưu. Mở lại thì đồng hồ tạm dừng ở đúng số giờ đó.

## Luật
Quà ở hàng trên cộng giờ, hàng dưới trừ giờ:

| Tỉ lệ trúng lớn | Cộng | Trừ |
|---|---|---|
| 25% | Bánh sinh nhật +1h | Kem ốc quế −1h |
| 40% | Thả tim +100h | Bó hoa −100h |
| 50% | Mãi bên nhau +200h | Sao đêm −200h |
| 60% | Súng bắn tiền +500h | Bóng Tình Yêu −500h |
| 80% | Thiên hà +1.000h | Sứa phát sáng −1.000h |
| 90% | Pháo hoa bí ẩn +2.000h | Cooper bay về nhà −2.000h |

- Trúng lớn thì số giờ của món đó nhân đôi, cả cộng lẫn trừ. Tặng nhiều món thì mỗi món quay riêng.
- Follow: +1h, mỗi người một lần. Đủ 1.000 tim cả phòng: −1h.
- Quà ngoài bảng chỉ ghi nhật ký, không đổi giờ.

## Cần đổi cho kênh của bạn
- **Logo:** cả hai chủ đề đang ghi "Bánh Ngọt Liqi, 19:00 Hằng ngày". Kênh khác thì thay `4-logo` trong thư mục chủ đề, prompt có trong `TAO-CHU-DE.md`.
- **Giờ ban đầu:** đang là 2001:22:41. Đặt lại ngay ở bảng điều khiển.
- **Quà và số giờ:** sửa `config.json` rồi mở lại app.

## Đã kiểm tra và chưa kiểm tra
- **Đã kiểm tra:** luật tính giờ (10 bài test tự động), kết nối phòng live thật, nhận quà và tim thật, lưu giờ khi tắt mở, hiển thị trong trình duyệt.
- **Chưa kiểm tra:** chạy trong OBS thật, một món quà trong bảng được tặng thật (mới thử bằng quà giả lập), một lượt follow thật.

Trước buổi live chính, hãy bấm vài món ở **Thử quà**, xem OBS có đổi giờ và có mượt không, rồi bấm **Hoàn tác**.

## Khi có trục trặc
- **Không kết nối được:** kiểm tra đã live chưa và tên có đúng không. App tự thử lại.
- **Quà tặng lúc mất mạng** không được tính. Cộng tay ở bảng điều khiển.
- **Báo cổng 3939 đang bận:** app đã mở ở một cửa sổ khác.
- **OBS không đổi theo:** làm mới nguồn Browser.
- **OBS bị giật:** giảm `canhHoa` và `buiVang` trong `public/chu-de/tet-gemini/theme.json`, rồi bấm **Nạp lại ảnh**.
- **TikTok thay đổi làm app không nhận quà:** thư viện đọc TikTok là loại không chính thức. Thử chạy `npm install tiktok-live-connector@latest --ignore-scripts` trong thư mục app.

## Tài liệu khác
`HUONG-DAN.md` dùng hằng ngày · `TAO-CHU-DE.md` làm chủ đề mới · `PROMPT-TET-GEMINI.md` prompt bộ Tết · `CLAUDE.md` cho người sửa code bằng Claude Code
