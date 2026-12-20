# NGHEN — Trà & Cà phê
## Mã nguồn website tĩnh, phiên bản 2
Bản website gồm trang chủ, NGHEN kể (bản kể dài Hành trình trở về), Chuyện bên gánh, Menu, Ưu đãi & Tích lá, Cửa hàng, Đồng hành, và trang biên tập nội dung. Toàn bộ HTML, CSS, JavaScript, JSON, 16 ảnh WebP, font tiếng Việt và giấy phép font nằm trong thư mục dist/.

## Chạy trên máy tính
1. Giải nén tệp ZIP.
2. Mở thư mục NGHEN_Website trong Visual Studio Code, Terminal hoặc PowerShell.
3. Chạy:
   `py -m http.server 8000 --bind 127.0.0.1 --directory dist` (Windows)
   Hoặc:
   `python3 -m http.server 8000 --bind 127.0.0.1 --directory dist` (macOS/Linux)
4. Mở http://localhost:8000/ trong trình duyệt.
Có thể dùng VS Code Live Server với thư mục dist/ hoặc bất kỳ static web server nào. Không mở trực tiếp index.html bằng file:// vì website tải nội dung từ JSON.

## Cập nhật nội dung
- Mở http://localhost:8000/editor.html để biên tập và xem bản nháp.
- Tải content.json từ trang biên tập rồi thay thế dist/content.json. Làm mới trình duyệt.
- Chỉnh nội dung, ảnh, câu chuyện chi nhánh, lịch khuyến mãi và chính sách thành viên trong config. Trang biên tập chỉ lưu bản nháp local; không tự cập nhật lên server khi không có backend.
- Hình ảnh tại dist/assets/images; font tại dist/assets/fonts. Không cần kết nối mạng để tải ảnh/font.
- Trạng thái khuyến mãi: draft = ẩn; pending = lịch đang cập nhật; published = công bố nếu trong khoảng thời gian áp dụng.
- Nút đăng ký thành viên dẫn sang iPOS. Kiểm tra chính sách và đường dẫn trước khi công bố thực tế; ảnh chi nhánh là hình minh họa concept.

## Triển khai
- Upload toàn bộ NỘI DUNG bên trong dist/ lên thư mục public_html / webroot của hosting.
- Hoặc đặt dist/ là thư mục publish của static hosting.
- Website thuần HTML/CSS/JS: không cần Node.js, database, backend hoặc build.
- Cấu hình hosting riêng của ChatGPT Sites không được đóng gói vì không cần cho hosting độc lập.

