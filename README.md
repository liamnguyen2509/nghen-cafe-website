# NGHEN — Trà & Cà phê
## Mã nguồn website tĩnh, phiên bản 2
Bản website gồm trang chủ, NGHEN kể (bản kể dài Hành trình trở về), Chuyện bên gánh, Menu, Ưu đãi & Tích lá, Cửa hàng, Đồng hành, và trang biên tập nội dung. Toàn bộ HTML, CSS, JavaScript, JSON, 16 ảnh WebP, font tiếng Việt và giấy phép font nằm trong thư mục dist/.

## Chạy trên máy tính
1. Giải nén tệp ZIP.
2. Mở thư mục NGHEN_Website trong Visual Studio Code, Terminal hoặc PowerShell.
3. Chạy:
   `py serve.py` (Windows, hoặc mở START_LOCAL.bat)
   Hoặc:
   `python3 serve.py` (macOS/Linux)
4. Mở http://localhost:8000/ trong trình duyệt.
Dùng serve.py vì link trong trang là địa chỉ gọn (/menu thay cho /menu.html), giống hosting. Không mở trực tiếp index.html bằng file://.

## Cập nhật nội dung
- Mở http://localhost:8000/editor.html để biên tập và xem bản nháp. Trang này nằm trong thư mục editor/, chỉ chạy trên máy bằng serve.py và không được đưa lên hosting.
- Tải content.json từ trang biên tập rồi thay thế dist/content.json, sau đó chạy `node build.mjs` để tạo lại các trang HTML.
- Khi push content.json lên nhánh main, GitHub Actions tự chạy bước build và commit HTML mới.
- Không sửa tay các file HTML trong dist/ (trừ editor.html): build sẽ ghi đè.
- Chỉnh nội dung, ảnh, câu chuyện chi nhánh, lịch khuyến mãi và chính sách thành viên trong config. Trang biên tập chỉ lưu bản nháp local; không tự cập nhật lên server khi không có backend.
- Hình ảnh tại dist/assets/images; font tại dist/assets/fonts. Không cần kết nối mạng để tải ảnh/font.
- Trạng thái khuyến mãi: draft = ẩn; pending = lịch đang cập nhật; published = công bố nếu trong khoảng thời gian áp dụng.
- Nút đăng ký thành viên dẫn sang iPOS. Kiểm tra chính sách và đường dẫn trước khi công bố thực tế; ảnh chi nhánh là hình minh họa concept.

## Triển khai
- Cloudflare Workers: `npx wrangler deploy` (cấu hình trong wrangler.jsonc).
- Hosting khác cần hỗ trợ mở /menu bằng file menu.html. Upload toàn bộ NỘI DUNG bên trong dist/ lên thư mục public_html / webroot của hosting.
- Hoặc đặt dist/ là thư mục publish của static hosting.
- Website thuần HTML/CSS/JS: không cần database hay backend. Node.js 22 chỉ dùng để build.
- Cấu hình hosting riêng của ChatGPT Sites không được đóng gói vì không cần cho hosting độc lập.

## SEO
- Tên miền, title và description từng trang nằm trong site.config.json. **Khi đổi tên miền, sửa `siteUrl` rồi chạy `node build.mjs`.**
- Build tạo canonical, Open Graph, dữ liệu cửa hàng cho Google (schema.org), sitemap.xml, robots.txt và 404.html.
- Ảnh hiện khi chia sẻ link: dist/assets/share/ (1200×630, mỗi trang một ảnh).

## Bảo mật
- Security header nằm trong dist/_headers (Cloudflare tự áp dụng; hosting khác phải khai báo lại theo cách của hosting đó).
- Content-Security-Policy chỉ cho phép file của chính website. Muốn thêm dịch vụ ngoài (Google Analytics, Cloudflare Web Analytics, bản đồ nhúng...) phải thêm đúng tên miền của dịch vụ đó, không dùng `unsafe-inline`.
- Chạy test: `node --test`. GitHub tự chạy test này cho mỗi pull request.
