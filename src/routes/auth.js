const express = require('express');
const crypto = require('crypto');
const db = require('../../config/db');
const { sessionDays } = require('../../config/config');
const { hashPassword, verifyPassword } = require('../utils/password');
const { wrap, text, isEmail } = require('../utils/http');
const { loadUser } = require('../middleware/auth');

const router = express.Router();

async function createSession(userId, res) {
  const token = crypto.randomBytes(32).toString('hex');
  await db.query(
    'INSERT INTO sessions (token, user_id, expires_at) VALUES (?, ?, DATE_ADD(NOW(), INTERVAL ? DAY))',
    [token, userId, sessionDays]);
  res.setHeader('Set-Cookie',
    `sid=${token}; HttpOnly; Path=/; SameSite=Lax; Max-Age=${sessionDays * 86400}`);
  return token;
}

// Đăng ký (tài khoản mới luôn là "user")
router.post('/register', wrap(async (req, res) => {
  const username = text(req.body.username), name = text(req.body.name);
  const email = text(req.body.email), password = String(req.body.password || '');
  if (!/^[A-Za-z0-9_]{3,30}$/.test(username))
    return res.status(400).json({ message: 'Tên đăng nhập 3-30 ký tự: chữ, số hoặc dấu _' });
  if (!name || !isEmail(email) || password.length < 6)
    return res.status(400).json({ message: 'Nhập đủ họ tên, email hợp lệ, mật khẩu tối thiểu 6 ký tự' });
  try {
    const [r] = await db.query(
      'INSERT INTO users (username, name, email, password) VALUES (?,?,?,?)',
      [username, name, email, hashPassword(password)]);
    const token = await createSession(r.insertId, res);
    res.json({ message: 'Đăng ký thành công', token, user: { id: r.insertId, username, name, email, role: 'user' } });
  } catch (e) {
    if (e.code === 'ER_DUP_ENTRY') return res.status(400).json({ message: 'Tên đăng nhập đã tồn tại' });
    throw e;
  }
}));

// Đăng nhập bằng username + password
router.post('/login', wrap(async (req, res) => {
  const username = text(req.body.username), password = String(req.body.password || '');
  const [rows] = await db.query('SELECT * FROM users WHERE username = ?', [username]);
  if (!rows.length || !verifyPassword(password, rows[0].password))
    return res.status(401).json({ message: 'Tên đăng nhập hoặc mật khẩu không đúng' });
  const u = rows[0];
  // Tài khoản quản trị chỉ dùng trên website, không cho đăng nhập từ app di động
  if (u.role === 'admin' && req.body.client === 'mobile')
    return res.status(403).json({ message: 'Tài khoản quản trị chỉ đăng nhập trên website' });
  const token = await createSession(u.id, res);
  res.json({
    message: 'Đăng nhập thành công', token,
    user: { id: u.id, username: u.username, name: u.name, email: u.email, role: u.role }
  });
}));

router.post('/logout', loadUser, wrap(async (req, res) => {
  if (req.token) await db.query('DELETE FROM sessions WHERE token = ?', [req.token]);
  res.setHeader('Set-Cookie', 'sid=; HttpOnly; Path=/; Max-Age=0');
  res.json({ message: 'Đã đăng xuất' });
}));

router.get('/me', loadUser, (req, res) => res.json({ user: req.user }));

module.exports = router;