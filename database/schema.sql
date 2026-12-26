SET NAMES utf8mb4;
CREATE DATABASE IF NOT EXISTS bookreview CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE bookreview;

CREATE TABLE IF NOT EXISTS users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  username VARCHAR(50) NOT NULL UNIQUE,
  name VARCHAR(120) NOT NULL,
  email VARCHAR(180) NOT NULL,
  password VARCHAR(255) NOT NULL,
  role ENUM('user','admin') NOT NULL DEFAULT 'user',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS sessions (
  token CHAR(64) PRIMARY KEY,
  user_id INT NOT NULL,
  expires_at DATETIME NOT NULL,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS books (
  id INT AUTO_INCREMENT PRIMARY KEY,
  title VARCHAR(255) NOT NULL,
  author VARCHAR(255) NOT NULL,
  category VARCHAR(80) NOT NULL DEFAULT 'Khác',
  description TEXT,
  cover_url VARCHAR(255) NULL,              -- ảnh bìa
  is_ad TINYINT(1) NOT NULL DEFAULT 0,      -- 1 = sách được quảng cáo ở popup trang chủ
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Bình luận + đánh giá: ai cũng gửi được (tên, email, nội dung, điểm)
CREATE TABLE IF NOT EXISTS comments (
  id INT AUTO_INCREMENT PRIMARY KEY,
  book_id INT NOT NULL,
  name VARCHAR(120) NOT NULL,
  email VARCHAR(180) NOT NULL,
  content TEXT NOT NULL,
  rating TINYINT NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (book_id) REFERENCES books(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS contacts (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(120) NOT NULL,
  email VARCHAR(180) NOT NULL,
  subject VARCHAR(255),
  message TEXT NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Tổng lượt xem toàn website (1 dòng duy nhất)
CREATE TABLE IF NOT EXISTS site_stats (
  id TINYINT PRIMARY KEY,
  views BIGINT NOT NULL DEFAULT 0
);
INSERT IGNORE INTO site_stats (id, views) VALUES (1, 0);
-- Nội dung trang giới thiệu + thông tin liên hệ (admin chỉnh sửa được)
CREATE TABLE IF NOT EXISTS site_settings (
  k VARCHAR(50) PRIMARY KEY,
  v TEXT
);

-- Sách mẫu và tài khoản mẫu được server tự tạo khi chạy lần đầu (src/seed.js)