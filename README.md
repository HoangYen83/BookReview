# BookReview – Website giới thiệu & đánh giá sách

Node.js + Express + MySQL. Giao diện HTML/CSS/JS thuần (không dùng framework/thư viện giao diện).

## Cài đặt
1. Cài Node.js và MySQL.
2. Chạy file `database/schema.sql` (MySQL Workbench hoặc `mysql -u root -p < database/schema.sql`).
3. Nếu MySQL có mật khẩu: đặt biến môi trường `DB_PASSWORD` (hoặc sửa `config/config.js`).
4. `npm install` rồi `npm start`, mở http://localhost:3000

Lần chạy đầu server tự tạo 2 tài khoản mẫu:
- Admin: `admin` / `admin123` → vào http://localhost:3000/admin.html
- User: `user` / `user123`

## Kiểm tra nhanh popup quảng cáo
Mở http://localhost:3000/?popup=test → popup hiện sau 3 giây (bình thường là 1 phút). Bấm × để đóng, lần sau không hiện lại (cookie `ad_popup_closed`; xóa cookie này để xem lại).

## Nâng cấp từ bản cũ
Server tự thêm cột `category`, `cover_url`, `is_ad` cho bảng `books` nếu thiếu. Nếu vẫn lỗi lạ, chạy `DROP DATABASE bookreview;` rồi chạy lại `database/schema.sql`.

## Cấu trúc
```
server.js            khởi động, gắn middleware + route
config/              cấu hình, kết nối database
database/schema.sql  tạo bảng + dữ liệu mẫu
src/middleware/      xác thực, đếm lượt xem
src/routes/          auth, books (+bình luận), contact, admin
src/utils/           băm mật khẩu, tiện ích
public/              HTML, css/style.css, js/
```

## API cho app mobile
Đăng nhập trả về `token`; gửi kèm header `Authorization: Bearer <token>` cho các API cần đăng nhập.

| Method | URL | Mô tả |
|---|---|---|
| POST | /api/login `{username,password}` | Đăng nhập, trả `token` + `user` |
| POST | /api/register | Đăng ký |
| POST | /api/logout | Đăng xuất |
| GET | /api/me | Thông tin người dùng hiện tại |
| GET | /api/books?q=&category=&author=&min_rating= | Danh sách / tìm kiếm / lọc sách |
| GET | /api/filters | Danh sách thể loại, tác giả |
| GET | /api/books/:id | Chi tiết sách + bình luận + sách liên quan |
| POST | /api/books/:id/comments `{name,email,content,rating}` | Bình luận + đánh giá |
| GET | /api/ad | Sách quảng cáo |
| POST | /api/contact `{name,email,subject,message}` | Gửi ý kiến liên hệ |
| GET/POST/PUT/DELETE | /api/admin/... | Chỉ admin |

# BookReview – App React Native

App di động giao tiếp với website BookReview bằng REST API.
Chỉ dùng thành phần có sẵn của `react-native` (fetch, FlatList, TextInput, Modal, BackHandler...).
**Không cần cài thêm thư viện nào** (điều hướng tự viết, không dùng react-navigation).

## Thêm vào project cũ
1. Mở thư mục project React Native của bạn (chỗ có `package.json` và `App.js`).
2. Đổi tên `App.js` cũ thành `App.old.js` (để dự phòng), rồi chép `App.js` mới vào chỗ đó.
3. Tạo thư mục `src` ngay cạnh `App.js` và chép vào đúng cấu trúc:
```
App.js
src/
  config.js  theme.js  session.js  api.js  format.js
  components/  BookCard.js  CoverImage.js  ui.js
  screens/     HomeScreen.js  LoginScreen.js  RegisterScreen.js  BookDetailScreen.js  ContactScreen.js
```
4. Chạy: `npx expo start` (project Expo) hoặc `npx react-native run-android` (project RN CLI).

Lưu ý: nếu project có thư mục `app/` (Expo Router) thì `App.js` sẽ bị bỏ qua. Khi đó hãy tạo project mới
bằng `npx create-expo-app@latest BookReviewApp --template blank` rồi làm lại bước 2–4.

## Kết nối tới website
Chạy website trước (`npm start`, MySQL phải bật). Địa chỉ server mặc định trong `src/config.js`:
- Android Emulator: `http://10.0.2.2:3000` (đã đặt sẵn). iOS Simulator: `http://localhost:3000`.
- Điện thoại thật (Expo Go...): cùng wifi với máy tính, mở menu ⋮ > **Địa chỉ server**, nhập
  `http://IP-máy-tính:3000` (xem IP bằng `ipconfig`). Cho phép Node.js qua Windows Firewall.
- Bản build release trên Android 9+ chặn http; khi chạy thử (Expo Go / debug) thì không sao.

Tài khoản thử trên app: `user / user123` (hoặc tự đăng ký). Tài khoản quản trị `admin` chỉ đăng nhập trên website, app sẽ từ chối.
Đăng nhập / Đăng ký / Đăng xuất nằm trong menu ⋮ ở góc phải thanh tiêu đề.

## Màn hình và API
| Màn hình | File | API |
|---|---|---|
| Chính: danh sách sách, tìm kiếm, lọc thể loại / điểm | `HomeScreen` | GET /api/books, /api/filters |
| Đăng nhập (user/admin) | `LoginScreen` | POST /api/login, /api/logout |
| Đăng ký tài khoản (role user) | `RegisterScreen` | POST /api/register |
| Nội dung sách + bình luận, đánh giá | `BookDetailScreen` | GET /api/books/:id, POST /api/books/:id/comments |
| Ý kiến và liên hệ | `ContactScreen` | POST /api/contact |

Toàn bộ lời gọi API nằm trong `src/api.js`. Đăng nhập xong server trả `token`, app gửi kèm header `Authorization: Bearer <token>`.

## Ghi chú
- Đăng nhập chỉ lưu trong bộ nhớ: tắt hẳn app phải đăng nhập lại (tránh phải dùng thêm thư viện lưu trữ).
- Ảnh bìa `.svg` (ảnh mẫu ban đầu của website) React Native không hiển thị được: app hiện tên sách thay thế.
  Ảnh png/jpg/webp admin tải lên hoặc dán link hiển thị bình thường.
- Số cột lưới sách tự đổi theo chiều rộng màn hình (2 / 3 / 4 cột).