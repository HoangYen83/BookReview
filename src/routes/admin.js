const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const express = require('express');
const db = require('../../config/db');
const { requireAdmin } = require('../middleware/auth');
const { wrap, text, isEmail } = require('../utils/http');

const router = express.Router();
router.use(requireAdmin);

// Thống kê: tổng lượt xem toàn website + số lượng dữ liệu
router.get('/stats', wrap(async (req, res) => {
  const [[v]] = await db.query('SELECT views FROM site_stats WHERE id = 1');
  const [[b]] = await db.query('SELECT COUNT(*) n FROM books');
  const [[u]] = await db.query('SELECT COUNT(*) n FROM users');
  const [[c]] = await db.query('SELECT COUNT(*) n FROM comments');
  const [[t]] = await db.query('SELECT COUNT(*) n FROM contacts');
  res.json({ views: Number(v.views), books: b.n, users: u.n, comments: c.n, contacts: t.n });
}));

// Quản lý nội dung (sách)
router.get('/books', wrap(async (req, res) => {
  const [rows] = await db.query('SELECT * FROM books ORDER BY id DESC');
  res.json(rows);
}));

async function saveBook(req, res, id) {
  const title = text(req.body.title), author = text(req.body.author);
  const description = text(req.body.description), isAd = req.body.is_ad ? 1 : 0;
  const category = text(req.body.category) || 'Khác', cover = text(req.body.cover_url) || null;
  if (!title || !author) return res.status(400).json({ message: 'Nhập tên sách và tác giả' });
  if (cover && !/^(\/|https?:\/\/)/.test(cover)) return res.status(400).json({ message: 'Ảnh bìa phải là đường dẫn hợp lệ' });
  if (isAd) await db.query('UPDATE books SET is_ad = 0'); // chỉ 1 sách được quảng cáo
  if (id) {
    const [r] = await db.query(
      'UPDATE books SET title=?, author=?, category=?, description=?, cover_url=?, is_ad=? WHERE id=?',
      [title, author, category, description, cover, isAd, id]);
    if (!r.affectedRows) return res.status(404).json({ message: 'Không tìm thấy sách' });
    return res.json({ message: 'Đã cập nhật sách' });
  }
  const [r] = await db.query(
    'INSERT INTO books (title, author, category, description, cover_url, is_ad) VALUES (?,?,?,?,?,?)',
    [title, author, category, description, cover, isAd]);
  res.json({ message: 'Đã thêm sách', id: r.insertId });
}
router.post('/books', wrap((req, res) => saveBook(req, res, null)));
router.put('/books/:id', wrap((req, res) => saveBook(req, res, req.params.id)));
router.delete('/books/:id', wrap(async (req, res) => {
  await db.query('DELETE FROM books WHERE id = ?', [req.params.id]);
  res.json({ message: 'Đã xóa sách' });
}));

// Tải ảnh bìa lên (nhận ảnh dạng data URL base64, lưu vào public/uploads)
const UPLOAD_DIR = path.join(__dirname, '..', '..', 'public', 'uploads');
router.post('/upload', wrap(async (req, res) => {
  const m = /^data:image\/(png|jpeg|gif|webp);base64,([A-Za-z0-9+/=]+)$/.exec(String(req.body.data || ''));
  if (!m) return res.status(400).json({ message: 'Chỉ nhận ảnh png, jpg, gif, webp' });
  const buf = Buffer.from(m[2], 'base64');
  if (buf.length > 2 * 1024 * 1024) return res.status(400).json({ message: 'Ảnh tối đa 2MB' });
  const ext = m[1] === 'jpeg' ? 'jpg' : m[1];
  const name = `${Date.now()}-${crypto.randomBytes(4).toString('hex')}.${ext}`;
  fs.mkdirSync(UPLOAD_DIR, { recursive: true });
  fs.writeFileSync(path.join(UPLOAD_DIR, name), buf);
  res.json({ url: '/uploads/' + name });
}));

// Sửa nội dung trang giới thiệu + thông tin liên hệ
const SITE_KEYS = ['about_title', 'about_text', 'address', 'email', 'phone', 'hours'];
router.put('/site', wrap(async (req, res) => {
  const data = {};
  for (const k of SITE_KEYS) data[k] = text(req.body[k]).slice(0, k === 'about_text' ? 3000 : 255);
  if (!data.about_title) return res.status(400).json({ message: 'Nhập tiêu đề giới thiệu' });
  if (data.email && !isEmail(data.email)) return res.status(400).json({ message: 'Email liên hệ không hợp lệ' });
  for (const k of SITE_KEYS)
    await db.query('INSERT INTO site_settings (k, v) VALUES (?, ?) ON DUPLICATE KEY UPDATE v = VALUES(v)', [k, data[k]]);
  res.json({ message: 'Đã cập nhật nội dung giới thiệu' });
}));

// Danh sách + xóa bình luận
router.get('/comments', wrap(async (req, res) => {
  const [rows] = await db.query(
    `SELECT c.id, c.name, c.email, c.content, c.rating, c.created_at, b.title AS book_title
     FROM comments c JOIN books b ON b.id = c.book_id ORDER BY c.created_at DESC, c.id DESC`);
  res.json(rows);
}));
router.delete('/comments/:id', wrap(async (req, res) => {
  await db.query('DELETE FROM comments WHERE id = ?', [req.params.id]);
  res.json({ message: 'Đã xóa bình luận' });
}));

// Ý kiến liên hệ
router.get('/contacts', wrap(async (req, res) => {
  const [rows] = await db.query('SELECT * FROM contacts ORDER BY created_at DESC, id DESC');
  res.json(rows);
}));

module.exports = router;