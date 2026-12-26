const mysql = require('mysql2/promise');
const { db } = require('./config');

// MySQL 8.4 mặc định dùng caching_sha2_password: khi kết nối vào chính máy mình (localhost)
// qua TCP không có SSL thì cần cho phép lấy public key. Với server ở xa thì không bật.
const isLocal = ['localhost', '127.0.0.1', '::1'].includes(db.host);

module.exports = mysql.createPool({
  ...db,
  allowPublicKeyRetrieval: isLocal,
  ssl: process.env.DB_SSL === '1' ? { rejectUnauthorized: true } : undefined, // đặt DB_SSL=1 nếu MySQL online yêu cầu SSL
  waitForConnections: true,
  connectionLimit: 10,
  charset: 'utf8mb4'
});