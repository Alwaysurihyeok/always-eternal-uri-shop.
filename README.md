# Always Eternal Urihyeok ♡ — catalog website

## Chức năng
- Khách truy cập chỉ xem, tìm kiếm và lọc sản phẩm.
- Admin đăng nhập để thêm, sửa, xóa sản phẩm.
- Mỗi sản phẩm có nhiều ảnh, giá, danh mục, số lượng, Rules, DLCK và trạng thái.
- Dữ liệu lưu bền vững trong Netlify Blobs, không liên kết Google Sheets.

## Triển khai
1. Giải nén ZIP.
2. Đưa toàn bộ thư mục lên GitHub hoặc dùng Netlify deploy từ repository.
3. Trong Netlify, vào Site configuration → Environment variables, tạo:
   - `ADMIN_PASSWORD`: mật khẩu riêng của admin.
   - `SESSION_SECRET`: chuỗi bí mật dài, ngẫu nhiên, không trùng mật khẩu.
4. Build command: `npm install` (nếu Netlify hỏi); Publish directory: `.`.
5. Deploy site. Netlify Blobs cần site được deploy trên Netlify để lưu dữ liệu.
6. Mở website. Khách chỉ xem. Bấm Admin để đăng nhập và quản lý sản phẩm.

## Lưu ý
- Không chia sẻ ADMIN_PASSWORD hoặc SESSION_SECRET.
- Ảnh được lưu dạng data URL trong Netlify Blobs. Nên nén ảnh trước khi tải lên để website tải nhanh.
- Mẫu này là bộ khởi đầu. Nên bật giới hạn truy cập admin/2FA ở tài khoản Netlify và giữ mật khẩu mạnh.
