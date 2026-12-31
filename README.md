# Always Eternal Urihyeok Shop

Website danh mục sản phẩm và tra cứu tình trạng đơn hàng bằng Tên Facebook. Chạy trên Netlify, lưu dữ liệu bằng Netlify Blobs (không phụ thuộc Google Sheets).

## Có gì trong website?

- Trang khách: lưới 4 cột trên máy tính, album ảnh chuyển trái/phải, đơn giá, danh mục, số lượng đã gom.
- Tìm kiếm tên sản phẩm, lọc danh mục, tổng số sản phẩm.
- Tra cứu đơn hàng bằng Tên Facebook.
- Admin: đăng nhập riêng; thêm/sửa/xóa sản phẩm; thêm nhiều ảnh; cập nhật giá, DLCK, Rules; thêm/sửa/xóa đơn hàng và cập nhật 5 trạng thái.
- Dữ liệu lưu trong Netlify Blobs, không mất khi tải lại trang.

## 1. Đưa mã nguồn lên GitHub

1. Giải nén file ZIP.
2. Đăng nhập GitHub, tạo repository mới (ví dụ `always-eternal-uri-shop`).
3. Mở repository → **Add file → Upload files**.
4. Kéo toàn bộ nội dung bên trong thư mục đã giải nén lên GitHub (cần thấy `index.html`, `admin.html`, `netlify.toml`, `netlify/`, `package.json` ở thư mục gốc).
5. Chọn **Commit changes**.

## 2. Kết nối Netlify

1. Đăng nhập Netlify → **Add new site → Import an existing project**.
2. Chọn GitHub và repository vừa tạo.
3. Build command để trống; Publish directory nhập `.`.
4. Deploy site.

## 3. Cài mật khẩu Admin

Trong Netlify, mở site → **Site configuration → Environment variables** (hoặc **Environment variables**) → thêm:

- `ADMIN_PASSWORD`: mật khẩu Admin do bạn tự đặt.
- `SESSION_SECRET`: một chuỗi bí mật dài, khó đoán (ít nhất 32 ký tự).

Lưu biến môi trường rồi vào **Deploys → Trigger deploy → Clear cache and deploy site** để áp dụng.

Sau khi deploy, trang khách ở địa chỉ website; trang quản trị ở `/admin.html`.

## 4. Dùng website

1. Mở `/admin.html` và đăng nhập bằng `ADMIN_PASSWORD`.
2. Vào tab **Sản phẩm** để thêm sản phẩm, chọn nhiều ảnh, nhập giá, danh mục, số lượng đã gom, DLCK và Rules.
3. Vào tab **Đơn hàng** để thêm tên Facebook, chọn sản phẩm, số lượng và tình trạng.
4. Khách mở trang chủ, kéo xuống **Kiểm tra tình trạng đơn hàng**, nhập tên Facebook đã dùng khi đặt.

## Lưu ý

- Tên Facebook được tìm theo chuỗi gần đúng, không phân biệt chữ hoa/thường và dấu tiếng Việt. Nếu nhiều người trùng tên, kết quả có thể gồm nhiều đơn; Admin nên ghi tên Facebook đủ rõ.
- Mỗi ảnh tải lên giới hạn 1,4 MB; có thể chọn nhiều ảnh cho một sản phẩm. Để website tải nhanh, nên nén ảnh trước khi tải.
- Dữ liệu sản phẩm và đơn hàng là dữ liệu thật trên website; chỉ nhập thông tin cần thiết, không nhập mật khẩu hoặc dữ liệu nhạy cảm của khách.
- Trang tra cứu công khai chỉ trả về tên Facebook, sản phẩm, số lượng, trạng thái và ghi chú của các đơn khớp. Tránh ghi thông tin riêng tư vào ghi chú.
- Mật khẩu Admin không đặt trong mã nguồn; hãy giữ bí mật các biến môi trường Netlify.
- Đây là bản khởi tạo: chưa có dữ liệu mẫu. Hãy đăng nhập Admin và tạo sản phẩm/đơn hàng của bạn.
