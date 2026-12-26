# BookReview

Hệ thống giới thiệu và đánh giá sách gồm **Website + REST API** (Node.js, Express, MySQL, HTML/CSS/JS thuần) và **App Mobile** (React Native / Expo trong thư mục `mobile/`).

---

## Cấu trúc dự án

```text
BookReview/
├── server.js            # Khởi động server, gắn middleware và routes
├── config/              # Cấu hình ứng dụng và kết nối MySQL
├── database/schema.sql  # Tạo database, bảng và dữ liệu mẫu
├── src/
│   ├── middleware/      # Xác thực token/cookie, đếm lượt xem
│   ├── routes/          # API & route: auth, books, contact, admin, site
│   ├── utils/           # Băm mật khẩu, tiện ích HTTP
│   └── seed.js          # Tạo tài khoản mẫu khi khởi động lần đầu
├── public/              # Giao diện web (HTML, CSS, JS, ảnh uploads)
└── mobile/              # Ứng dụng di động React Native (Expo)
    ├── App.js
    └── src/             # config, api, session, theme, components, screens
```

---

## Yêu cầu

- **Node.js** (khuyến nghị `>= 22.13.0` cho bản mobile Expo mới nhất)
- **MySQL**
- **Expo Go** trên điện thoại (hoặc Android Emulator / iOS Simulator) để chạy app mobile

---

## 1. Chạy Website & Backend

1. **Khởi tạo database MySQL**:
   Chạy file `database/schema.sql` bằng MySQL Workbench hoặc CLI:
   ```bash
   mysql -u root -p < database/schema.sql
   ```
2. **Cấu hình mật khẩu DB** (nếu MySQL có mật khẩu):
   Đặt biến môi trường `DB_PASSWORD` hoặc chỉnh trực tiếp trong `config/config.js`.
3. **Cài dependencies và chạy server** tại thư mục gốc `BookReview/`:
   ```bash
   npm install
   npm start
   ```
4. Mở trình duyệt tại: **http://localhost:3000**

### Tài khoản mẫu
Lần chạy đầu tiên, server tự tạo 2 tài khoản:
- **Admin:** `admin` / `admin123` (quản trị tại `http://localhost:3000/admin.html`)
- **User:** `user` / `user123`

> **Kiểm tra nhanh popup quảng cáo:** mở `http://localhost:3000/?popup=test` để popup hiện sau 3 giây (mặc định 1 phút). Đóng bằng nút `×` sẽ lưu cookie `ad_popup_closed`.

---

## 2. Chạy App Mobile (Expo)

> **Lưu ý:** Cần bật MySQL và chạy Backend (`npm start` ở thư mục gốc) trước khi mở app.

1. Di chuyển vào thư mục `mobile` và cài dependencies:
   ```bash
   cd mobile
   npm install
   ```
2. Khởi chạy Expo:
   ```bash
   npm start
   ```
   *(tương đương `npx expo start`)*
3. Mở app trên thiết bị:
   - **Điện thoại thật:** Cài **Expo Go**, kết nối **cùng Wi-Fi** với máy tính và quét mã QR trên terminal.
   - **Android Emulator:** Nhấn `a` trong terminal (hoặc chạy `npm run android`).
   - **iOS Simulator (macOS):** Nhấn `i` trong terminal (hoặc chạy `npm run ios`).

### Kết nối Mobile tới Backend
- App tự động lấy IP của máy chạy Expo (Metro) để gọi API ở cổng `3000` (xem `mobile/src/config.js`). Nếu không đoán được, app dùng `http://10.0.2.2:3000` (Android Emulator) hoặc `http://localhost:3000` (iOS Simulator).
- Nếu lỗi kết nối trên điện thoại thật: kiểm tra chung Wi-Fi, cho phép Node.js qua Windows Firewall, hoặc vào menu **⋮ > Địa chỉ server** trong app để nhập thủ công `http://<IP-máy-tính>:3000` (xem IP bằng `ipconfig`).
- Tài khoản thử trên app: `user` / `user123` (hoặc tự đăng ký). Tài khoản `admin` chỉ đăng nhập trên website.

---

## API chính

Đăng nhập trả về `token`; các API cần xác thực gửi kèm header `Authorization: Bearer <token>`.

| Method | Endpoint | Mô tả |
|---|---|---|
| POST | `/api/login` | Đăng nhập `{username, password}`, trả `token` + `user` |
| POST | `/api/register` | Đăng ký tài khoản |
| POST | `/api/logout` | Đăng xuất |
| GET | `/api/me` | Thông tin người dùng hiện tại |
| GET | `/api/books?q=&category=&author=&min_rating=` | Danh sách / tìm kiếm / lọc sách |
| GET | `/api/filters` | Danh sách thể loại, tác giả |
| GET | `/api/books/:id` | Chi tiết sách, bình luận và sách liên quan |
| POST | `/api/books/:id/comments` | Gửi bình luận & đánh giá `{name, email, content, rating}` |
| GET | `/api/ad` | Lấy sách quảng cáo |
| POST | `/api/contact` | Gửi ý kiến liên hệ `{name, email, subject, message}` |
| GET/POST/PUT/DELETE | `/api/admin/...` | API quản trị (chỉ `admin`) |

---

## Ghi chú
- Phiên đăng nhập trên app mobile chỉ lưu trong bộ nhớ (tắt hẳn app cần đăng nhập lại).
- Ảnh bìa `.svg` không hiển thị trực tiếp trên React Native nên app sẽ hiển thị tên sách thay thế; ảnh `.png`/`.jpg`/`.webp` hiển thị bình thường.
- Nếu nâng cấp từ database cũ gặp lỗi thiếu cột, có thể chạy `DROP DATABASE bookreview;` rồi chạy lại `database/schema.sql`.
