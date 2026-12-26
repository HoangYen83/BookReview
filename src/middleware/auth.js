const db = require('../../config/db');

function readCookie(req, name) {
  const raw = req.headers.cookie || '';
  for (const part of raw.split(';')) {
    const [k, ...v] = part.trim().split('=');
    if (k === name) return decodeURIComponent(v.join('='));
  }
  return null;
}

// Lấy token từ cookie (website) hoặc header "Authorization: Bearer <token>" (app mobile)
function getToken(req) {
  const h = req.headers.authorization || '';
  if (h.startsWith('Bearer ')) return h.slice(7).trim();
  return readCookie(req, 'sid');
}

async function loadUser(req, res, next) {
  req.user = null;
  const token = getToken(req);
  if (token) {
    try {
      const [rows] = await db.query(
        `SELECT u.id, u.username, u.name, u.email, u.role
         FROM sessions s JOIN users u ON u.id = s.user_id
         WHERE s.token = ? AND s.expires_at > NOW()`, [token]);
      if (rows.length) req.user = rows[0];
    } catch (e) { return next(e); }
  }
  req.token = token;
  next();
}

const requireLogin = (req, res, next) =>
  req.user ? next() : res.status(401).json({ message: 'Vui lòng đăng nhập' });

const requireAdmin = (req, res, next) => {
  if (!req.user) return res.status(401).json({ message: 'Vui lòng đăng nhập' });
  if (req.user.role !== 'admin') return res.status(403).json({ message: 'Bạn không có quyền quản trị' });
  next();
};

module.exports = { loadUser, requireLogin, requireAdmin };
