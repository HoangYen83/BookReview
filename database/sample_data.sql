-- DỮ LIỆU MẪU cho BookReview.
-- Cách dùng: chạy database/schema.sql trước, rồi chạy file này MỘT LẦN trên database còn trống.
-- Tài khoản: admin/admin123 (quản trị), user/user123, lan/lan12345, minh/minh12345.
-- Mật khẩu được băm (scrypt + salt), không lưu dạng chữ thường.
SET NAMES utf8mb4;
USE bookreview;

-- 1. Tài khoản (1 admin, 3 user)
INSERT IGNORE INTO users (username, name, email, password, role) VALUES ('admin', 'Quản trị viên', 'admin@bookreview.local', 'a2b992fd91aa3ca57e62f169d72b9c3e:67974379ef276533942082249832c13369cdd3060626605c67ba746e81f8b01734e78d07217f50dc3e95eb3643c761502ad3cb351f76878dd35cbc2b505130b1', 'admin');
INSERT IGNORE INTO users (username, name, email, password, role) VALUES ('user', 'Người dùng mẫu', 'user@bookreview.local', 'c45ae5965f434dda5ac89b4d5e4f31f1:8d0fe2816fc3f65b14e7cfa60a509691681d6d5472ef9eb6f5c972a35ee54c949984e14503e69bf63db6d1c6b9a8c4b46d6c3f50b86f89198a185c8b79a04ebd', 'user');
INSERT IGNORE INTO users (username, name, email, password, role) VALUES ('lan', 'Nguyễn Thị Lan', 'lan@example.com', '5e5653b460828a9e018f7c6308659bb0:93ec72093470ee81dde15452b45388ba24bd3fb16db15dcf0bd4e7a6f7a018f2de0289ef795d6d070c4388ea3ec0abf79aada24a8f744f78912de169bf542cc6', 'user');
INSERT IGNORE INTO users (username, name, email, password, role) VALUES ('minh', 'Trần Quang Minh', 'minh@example.com', '9d75427209dfaef917483f62dea35806:25c484c95101cb262dd6a756f331deb9ce14b0bdbee06e74a3ff0856699a555fb4db8d9a24a50af366f1bcce19ef9c79a8613eabc6400d3abfec0cdcc97b0781', 'user');

-- 2. Sách (6 cuốn, 3 thể loại; Đắc Nhân Tâm là sách quảng cáo ở popup trang chủ)
INSERT INTO books (title, author, category, description, cover_url, is_ad)
SELECT 'Đắc Nhân Tâm', 'Dale Carnegie', 'Kỹ năng sống', 'Cuốn sách kinh điển về nghệ thuật giao tiếp và ứng xử.', '/uploads/1796565133672-392f0189.jpg', 1 FROM DUAL WHERE NOT EXISTS (SELECT 1 FROM books WHERE title = 'Đắc Nhân Tâm');
INSERT INTO books (title, author, category, description, cover_url, is_ad)
SELECT 'Nhà Giả Kim', 'Paulo Coelho', 'Tiểu thuyết', 'Câu chuyện về hành trình theo đuổi ước mơ của chàng chăn cừu Santiago.', '/uploads/1796565102518-b98debae.jpg', 0 FROM DUAL WHERE NOT EXISTS (SELECT 1 FROM books WHERE title = 'Nhà Giả Kim');
INSERT INTO books (title, author, category, description, cover_url, is_ad)
SELECT 'Tuổi Trẻ Đáng Giá Bao Nhiêu', 'Rosie Nguyễn', 'Kỹ năng sống', 'Chia sẻ về học tập, trải nghiệm và những lựa chọn của tuổi trẻ.', '/uploads/1796565071960-21787234.jpg', 0 FROM DUAL WHERE NOT EXISTS (SELECT 1 FROM books WHERE title = 'Tuổi Trẻ Đáng Giá Bao Nhiêu');
INSERT INTO books (title, author, category, description, cover_url, is_ad)
SELECT 'Dế Mèn Phiêu Lưu Ký', 'Tô Hoài', 'Thiếu nhi', 'Tác phẩm thiếu nhi nổi tiếng kể về cuộc phiêu lưu của chú Dế Mèn.', '/uploads/1796565043862-51c55b42.webp', 0 FROM DUAL WHERE NOT EXISTS (SELECT 1 FROM books WHERE title = 'Dế Mèn Phiêu Lưu Ký');
INSERT INTO books (title, author, category, description, cover_url, is_ad)
SELECT 'Hoàng Tử Bé', 'Antoine de Saint-Exupéry', 'Tiểu thuyết', 'Câu chuyện triết lý nhẹ nhàng về tình bạn, tình yêu và cách nhìn cuộc sống.', '/uploads/1796564996424-6dac8a91.jpg', 0 FROM DUAL WHERE NOT EXISTS (SELECT 1 FROM books WHERE title = 'Hoàng Tử Bé');
INSERT INTO books (title, author, category, description, cover_url, is_ad)
SELECT 'Tôi Thấy Hoa Vàng Trên Cỏ Xanh', 'Nguyễn Nhật Ánh', 'Tiểu thuyết', 'Những ký ức tuổi thơ trong trẻo ở một vùng quê Việt Nam.', '/uploads/1796564965675-db78667a.jpg', 0 FROM DUAL WHERE NOT EXISTS (SELECT 1 FROM books WHERE title = 'Tôi Thấy Hoa Vàng Trên Cỏ Xanh');

-- UPDATE books SET cover_url = CASE id
--   WHEN 1 THEN '/uploads/1796565133672-392f0189.jpg'
--   WHEN 2 THEN '/uploads/1796565102518-b98debae.jpg'
--   WHEN 3 THEN '/uploads/1796565071960-21787234.jpg'
--   WHEN 4 THEN '/uploads/1796565043862-51c55b42.webp'
--   WHEN 5 THEN '/uploads/1796564996424-6dac8a91.jpg'
--   WHEN 6 THEN '/uploads/1796564965675-db78667a.jpg'
--   ELSE cover_url
-- END
-- WHERE id IN (1,2,3,4,5,6);

-- 3. Bình luận và đánh giá (8 bình luận)
INSERT INTO comments (book_id, name, email, content, rating)
SELECT id, 'Nguyễn Thị Lan', 'lan@example.com', 'Sách rất hữu ích, đọc xong thay đổi cách giao tiếp của mình.', 5 FROM books WHERE title = 'Đắc Nhân Tâm';
INSERT INTO comments (book_id, name, email, content, rating)
SELECT id, 'Trần Quang Minh', 'minh@example.com', 'Nhiều ví dụ dễ hiểu, hơi dài ở vài chương.', 4 FROM books WHERE title = 'Đắc Nhân Tâm';
INSERT INTO comments (book_id, name, email, content, rating)
SELECT id, 'Nguyễn Thị Lan', 'lan@example.com', 'Truyền cảm hứng theo đuổi ước mơ, đọc một mạch hết sách.', 5 FROM books WHERE title = 'Nhà Giả Kim';
INSERT INTO comments (book_id, name, email, content, rating)
SELECT id, 'Lê Hoàng Nam', 'nam@example.com', 'Hay nhưng mình thấy cốt truyện hơi đơn giản.', 3 FROM books WHERE title = 'Nhà Giả Kim';
INSERT INTO comments (book_id, name, email, content, rating)
SELECT id, 'Phạm Thu Hà', 'ha@example.com', 'Phù hợp cho sinh viên sắp ra trường.', 4 FROM books WHERE title = 'Tuổi Trẻ Đáng Giá Bao Nhiêu';
INSERT INTO comments (book_id, name, email, content, rating)
SELECT id, 'Trần Quang Minh', 'minh@example.com', 'Đọc lại vẫn thấy thích như hồi nhỏ.', 5 FROM books WHERE title = 'Dế Mèn Phiêu Lưu Ký';
INSERT INTO comments (book_id, name, email, content, rating)
SELECT id, 'Phạm Thu Hà', 'ha@example.com', 'Cuốn sách nhỏ nhưng chứa rất nhiều điều sâu sắc.', 5 FROM books WHERE title = 'Hoàng Tử Bé';
INSERT INTO comments (book_id, name, email, content, rating)
SELECT id, 'Lê Hoàng Nam', 'nam@example.com', 'Văn phong nhẹ nhàng, gợi nhớ tuổi thơ.', 4 FROM books WHERE title = 'Tôi Thấy Hoa Vàng Trên Cỏ Xanh';

-- 4. Ý kiến liên hệ (3 ý kiến)
INSERT INTO contacts (name, email, subject, message) VALUES ('Nguyễn Văn An', 'an@example.com', 'Đề xuất thêm sách', 'Mong website bổ sung thêm nhiều sách về lập trình.');
INSERT INTO contacts (name, email, subject, message) VALUES ('Lê Thu Trang', 'trang@example.com', 'Báo lỗi', 'Ảnh bìa một số sách tải hơi chậm.');
INSERT INTO contacts (name, email, subject, message) VALUES ('Phạm Đức Huy', 'huy@example.com', 'Cảm ơn', 'Website dễ dùng, giao diện đẹp.');

-- 5. Nội dung trang giới thiệu và thông tin liên hệ
INSERT INTO site_settings (k, v) VALUES ('about_title', 'Giới thiệu BookReview') ON DUPLICATE KEY UPDATE v = VALUES(v);
INSERT INTO site_settings (k, v) VALUES ('about_text', 'BookReview là website giới thiệu sách, nơi độc giả tham khảo thông tin và chia sẻ đánh giá về những cuốn sách đã đọc.
Bạn có thể tìm sách theo thể loại, tác giả, xem điểm đánh giá và để lại bình luận cho từng cuốn sách.') ON DUPLICATE KEY UPDATE v = VALUES(v);
INSERT INTO site_settings (k, v) VALUES ('address', '1 Đại Cồ Việt, Hai Bà Trưng, Hà Nội') ON DUPLICATE KEY UPDATE v = VALUES(v);
INSERT INTO site_settings (k, v) VALUES ('email', 'contact@bookreview.local') ON DUPLICATE KEY UPDATE v = VALUES(v);
INSERT INTO site_settings (k, v) VALUES ('phone', '0123 456 789') ON DUPLICATE KEY UPDATE v = VALUES(v);
INSERT INTO site_settings (k, v) VALUES ('hours', '8:00 - 17:00, Thứ Hai đến Thứ Sáu') ON DUPLICATE KEY UPDATE v = VALUES(v);
