// Cấu hình chung. Có thể đổi bằng biến môi trường hoặc sửa trực tiếp tại đây.
module.exports = {
  port: process.env.PORT || 3000,
  db: {
    host: process.env.DB_HOST || 'localhost',
    port: Number(process.env.DB_PORT || 3306),
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || 'Duynhua0509',
    database: process.env.DB_NAME || 'bookreview'
  },
  sessionDays: 7,
  // Tài khoản mẫu được tạo tự động lần đầu chạy server
  seedUsers: [
    { username: 'admin', name: 'Quản trị viên', email: 'admin@bookreview.local', password: 'admin123', role: 'admin' },
    { username: 'user', name: 'Người dùng mẫu', email: 'user@bookreview.local', password: 'user123', role: 'user' }
  ]
};
