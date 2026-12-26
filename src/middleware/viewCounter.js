const db = require('../../config/db');

// Mỗi lần mở một trang HTML của website thì tăng tổng lượt xem lên 1
module.exports = (req, res, next) => {
  const p = req.path;
  if (req.method === 'GET' && (p === '/' || p.endsWith('.html'))) {
    db.query('UPDATE site_stats SET views = views + 1 WHERE id = 1').catch(() => {});
  }
  next();
};
