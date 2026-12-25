# Tạo chủ đề mới bằng Gemini / Codex

Mỗi chủ đề là một thư mục trong `public/chu-de/`. Chữ, icon quà, số giờ và đồng hồ do app tự vẽ, **không** đưa vào ảnh.

| File (xếp từ dưới lên) | Nội dung | Cỡ | Nền |
|---|---|---|---|
| `1-nen` | Phông nền kín | 1344 × 756 (16:9) | đặc |
| `2-khung` | Bảng chứa quà | 1344 × 756, đúng toạ độ mẫu | tách nền |
| `3-trang-tri` | Đồ trang trí quanh mép | 1344 × 756 | tách nền |
| `4-logo` | Tên kênh, giờ live | tuỳ ý, app tự cắt và canh giữa | tách nền |

Đuôi file: `.png`, `.webp` hoặc `.jpg`. Thiếu lớp nào thì app dùng lớp đó của `giang-sinh-do`.

**Tách nền:** nếu công cụ không xuất được nền trong suốt, để nền một màu hồng cánh sen `#FF00FF`, app tự xoá. Nền trắng thì app không xoá (sẽ mất tuyết, mất chữ trắng).
Chủ đề có nhiều màu hồng/tím: đổi `#FF00FF` trong prompt thành xanh lá `#00FF00`.

## Các bước
1. Chép thư mục `giang-sinh-do`, đổi tên, ví dụ `tet`.
2. Tạo ảnh bằng prompt bên dưới, luôn **đính kèm ảnh mẫu tương ứng** trong `giang-sinh-do`. Xoá file cũ cùng số rồi chép ảnh mới vào (mỗi lớp chỉ giữ một file).
3. Sửa màu trong `theme.json` cho hợp.
4. Ở bảng điều khiển, chọn chủ đề. Vừa thay ảnh thì bấm **Nạp lại ảnh**.

## Prompt cho Gemini
Thay `[CHỦ ĐỀ]`, ví dụ: Tết Nguyên Đán, hoa mai hoa đào, đỏ và vàng.

**1-nen** (đính kèm `1-nen`)
> Dựa trên bố cục ảnh đính kèm, vẽ lại phông nền livestream theo chủ đề [CHỦ ĐỀ], cùng phong cách minh hoạ dễ thương. Tỉ lệ 16:9, 1344x756. Vùng giữa (x 77–1228, y 144–710) để hoạ tiết đơn giản vì sẽ bị bảng che. Không có chữ, không có khung, không có logo.

**2-khung** (đính kèm `2-khung`)
> Chỉ đổi màu và chất liệu của bảng này theo chủ đề [CHỦ ĐỀ]. Giữ NGUYÊN tuyệt đối kích thước, vị trí, bo góc, đường đứt nét và 5 vạch dọc. Bên trong bảng để màu nhạt, trơn để đọc được chữ. Không thêm chữ, icon hay hoạ tiết. Toàn bộ bên ngoài bảng là một màu phẳng #FF00FF, không đổ bóng. Ảnh 1344x756.

**3-trang-tri** (đính kèm `3-trang-tri`)
> Vẽ bộ trang trí viền livestream theo chủ đề [CHỦ ĐỀ], cùng phong cách và bố cục ảnh đính kèm: đồ vật chỉ nằm sát mép trái, mép phải, hai góc trên và hai góc dưới. Vùng giữa x 145–1160, y 60–690 để trống hoàn toàn. Nền một màu phẳng #FF00FF, không đổ bóng, không loang màu, không dùng màu hồng cánh sen trong hình. Không có chữ. Ảnh 1344x756.

**4-logo** (đính kèm `4-logo`)
> Vẽ lại logo này theo chủ đề [CHỦ ĐỀ]. Giữ đúng nguyên văn các chữ: "LIVE", "19:00", "Hằng ngày", "Bánh Ngọt Liqi", đúng dấu tiếng Việt. Xếp ngang thành một hàng, viền trắng dày để nổi trên mọi nền. Nền một màu phẳng #FF00FF, không đổ bóng.

## Prompt cho Codex
Mở Codex trong thư mục `TikTok-Dem-Gio`:
> Đọc TAO-CHU-DE.md. Tạo chủ đề "[CHỦ ĐỀ]" trong public/chu-de/[ten-thu-muc] gồm đủ 4 lớp ảnh và theme.json, dùng ảnh trong public/chu-de/giang-sinh-do làm mẫu. Không sửa file nào ngoài thư mục chủ đề mới. Không chạy hay gửi lệnh tới app ở cổng 3939.

## Màu trong theme.json
`chu` chữ thường · `oGio` / `chuOGio` ô số giờ và dải thông báo · `soDongHo` / `vienDongHo` đồng hồ · `nhan` / `chuNhan` nhãn TRÚNG LỚN

`chuDongHoHaiDong: true` xếp chữ "THỜI GIAN CÒN LẠI" thành hai dòng, dùng khi phụ kiện góc dưới trái lấn sang.

`nangDongHo: 12` nâng dòng đồng hồ lên 12 điểm ảnh, dùng khi viền dưới của khung dày.

## Hiệu ứng động (tuỳ chọn)
Thêm `hieuUng` vào `theme.json` (xem mẫu ở `tet-gemini`). Hiệu ứng nằm trên phông nền, dưới khung.
- `canhHoa`: số cánh hoa rơi, cắt tự động từ ảnh `5-canh-hoa` (mỗi hình rời trên nền phẳng là một cánh)
- `buiVang`: số hạt bụi vàng · `phaoHoa`: `true`/`false`, bắn lớn khi có người trúng lớn
- `coHoa`: cỡ cánh hoa hoặc lá, mặc định 42 · `laBay`: số lá ào xuống khi có người trúng lớn, thay cho pháo hoa (xem `rung-tre`)
- `denLong`: các đèn cần lung linh, mỗi đèn `[x, y, bán kính]` theo toạ độ 1344 × 756
Bỏ hẳn `hieuUng` để tắt.
