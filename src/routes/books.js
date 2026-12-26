const express = require('express');
const db = require('../../config/db');
const { wrap, text, isEmail } = require('../utils/http');

const router = express.Router();

const BOOK_SELECT = `
  SELECT b.id, b.title, b.author, b.category, b.description, b.cover_url, b.is_ad,
         ROUND(AVG(c.rating), 1) AS avg_rating, COUNT(c.id) AS review_count
  FROM books b LEFT JOIN comments c ON c.book_id = b.id`;

// Danh sách sách + bộ lọc: ?q= (từ khóa) &category= &author= &min_rating=
router.get('/books', wrap(async (req, res) => {
  const q = `%${text(req.query.q)}%`;
  const where = ['(b.title LIKE ? OR b.author LIKE ?)'];
  const params = [q, q];
  const category = text(req.query.category), author = text(req.query.author);
  if (category) { where.push('b.category = ?'); params.push(category); }
  if (author) { where.push('b.author = ?'); params.push(author); }
  let having = '';
  const minRating = Number(req.query.min_rating);
  if (minRating > 0) { having = 'HAVING AVG(c.rating) >= ?'; params.push(minRating); }
  const [rows] = await db.query(
    `${BOOK_SELECT} WHERE ${where.join(' AND ')} GROUP BY b.id ${having} ORDER BY b.id DESC`, params);
  res.json(rows);
}));

// Các giá trị để đổ vào ô lọc (thể loại, tác giả)
router.get('/filters', wrap(async (req, res) => {
  const [cats] = await db.query('SELECT DISTINCT category FROM books ORDER BY category');
  const [auths] = await db.query('SELECT DISTINCT author FROM books ORDER BY author');
  res.json({ categories: cats.map(r => r.category), authors: auths.map(r => r.author) });
}));

// Sách được quảng cáo ở popup trang chủ (nếu chưa chọn thì lấy sách đầu tiên)
router.get('/ad', wrap(async (req, res) => {
  let [rows] = await db.query(`${BOOK_SELECT} WHERE b.is_ad = 1 GROUP BY b.id LIMIT 1`);
  if (!rows.length) [rows] = await db.query(`${BOOK_SELECT} GROUP BY b.id ORDER BY b.id LIMIT 1`);
  res.json({ book: rows[0] || null });
}));

// Trang nội dung theo mã sách: thông tin + bình luận công khai + sách liên quan
router.get('/books/:id', wrap(async (req, res) => {
  const [rows] = await db.query(`${BOOK_SELECT} WHERE b.id = ? GROUP BY b.id`, [req.params.id]);
  if (!rows.length) return res.status(404).json({ message: 'Không tìm thấy sách' });
  const book = rows[0];
  const [comments] = await db.query(
    'SELECT id, name, content, rating, created_at FROM comments WHERE book_id = ? ORDER BY created_at DESC, id DESC',
    [book.id]);
  // Sách liên quan: cùng thể loại hoặc cùng tác giả (cùng tác giả được xếp trước)
  const [related] = await db.query(
    `${BOOK_SELECT} WHERE b.id <> ? AND (b.category = ? OR b.author = ?)
     GROUP BY b.id ORDER BY (b.author = ?) DESC, b.id DESC LIMIT 4`,
    [book.id, book.category, book.author, book.author]);
  res.json({ book, comments, related });
}));

// Gửi bình luận + đánh giá (không cần đăng nhập)
router.post('/books/:id/comments', wrap(async (req, res) => {
  const name = text(req.body.name), email = text(req.body.email), content = text(req.body.content);
  const rating = Number(req.body.rating);
  if (!name || !isEmail(email) || !content)
    return res.status(400).json({ message: 'Nhập đủ tên, email hợp lệ và nội dung bình luận' });
  if (!Number.isInteger(rating) || rating < 1 || rating > 5)
    return res.status(400).json({ message: 'Điểm đánh giá phải từ 1 đến 5' });
  const [b] = await db.query('SELECT id FROM books WHERE id = ?', [req.params.id]);
  if (!b.length) return res.status(404).json({ message: 'Không tìm thấy sách' });
  await db.query(
    'INSERT INTO comments (book_id, name, email, content, rating) VALUES (?,?,?,?,?)',
    [req.params.id, name, email, content, rating]);
  res.json({ message: 'Đã gửi bình luận' });
}));

module.exports = router;