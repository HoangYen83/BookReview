const path = require('path');
const express = require('express');
const { port } = require('./config/config');
const { loadUser } = require('./src/middleware/auth');
const viewCounter = require('./src/middleware/viewCounter');
const seed = require('./src/seed');

const app = express();
// Route upload ảnh cần giới hạn body lớn hơn mặc định
app.use('/api/admin/upload', express.json({ limit: '4mb' }));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Đếm lượt xem trang rồi phục vụ file tĩnh (HTML/CSS/JS)
app.use(viewCounter);
app.use(express.static(path.join(__dirname, 'public')));

// Ghi log mỗi request API ra terminal (để kiểm tra app/điện thoại có gọi tới server không)
app.use('/api', (req, res, next) => {
  const t = Date.now();
  res.on('finish', () => {
    const ip = (req.socket.remoteAddress || '').replace('::ffff:', '');
    console.log(`[API] ${new Date().toLocaleTimeString('vi-VN')} ${ip} ${req.method} ${req.originalUrl} -> ${res.statusCode} (${Date.now() - t}ms)`);
  });
  next();
});

// API dùng chung cho website và app mobile
app.get('/api/health', (req, res) => res.json({ message: 'BookReview API OK' }));
app.use('/api', require('./src/routes/auth'));
app.use('/api', loadUser, require('./src/routes/books'));
app.use('/api', require('./src/routes/contact'));
app.use('/api', require('./src/routes/site'));
app.use('/api/admin', loadUser, require('./src/routes/admin'));

app.use('/api', (req, res) => res.status(404).json({ message: 'API không tồn tại' }));

// Xử lý lỗi chung
app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ message: 'Lỗi máy chủ' });
});

seed()
  .then(() => app.listen(port, () => console.log(`BookReview chạy tại http://localhost:${port}`)))
  .catch(err => { console.error('Không kết nối được database:', err.message); process.exit(1); });