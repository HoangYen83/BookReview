const db = require('../config/db');
const { seedUsers } = require('../config/config');
const { hashPassword } = require('./utils/password');

// Sách mẫu (thể loại + ảnh bìa tự thiết kế trong public/img/covers)
const SAMPLE_BOOKS = [
  ['Đắc Nhân Tâm', 'Dale Carnegie', 'Kỹ năng sống', 'Cuốn sách kinh điển về nghệ thuật giao tiếp và ứng xử.', '/uploads/1796565133672-392f0189.jpg', 1],
  ['Nhà Giả Kim', 'Paulo Coelho', 'Tiểu thuyết', 'Câu chuyện về hành trình theo đuổi ước mơ của chàng chăn cừu Santiago.', '/uploads/1796565102518-b98debae.jpg', 0],
  ['Tuổi Trẻ Đáng Giá Bao Nhiêu', 'Rosie Nguyễn', 'Kỹ năng sống', 'Chia sẻ về học tập, trải nghiệm và những lựa chọn của tuổi trẻ.', '/uploads/1796565071960-21787234.jpg', 0],
  ['Dế Mèn Phiêu Lưu Ký', 'Tô Hoài', 'Thiếu nhi', 'Tác phẩm thiếu nhi nổi tiếng kể về cuộc phiêu lưu của chú Dế Mèn.', '/uploads/1796565043862-51c55b42.webp', 0],
  ['Hoàng Tử Bé', 'Antoine de Saint-Exupéry', 'Tiểu thuyết', 'Câu chuyện triết lý nhẹ nhàng về tình bạn, tình yêu và cách nhìn cuộc sống.', '/uploads/1796564996424-6dac8a91.jpg', 0],
  ['Tôi Thấy Hoa Vàng Trên Cỏ Xanh', 'Nguyễn Nhật Ánh', 'Tiểu thuyết', 'Những ký ức tuổi thơ trong trẻo ở một vùng quê Việt Nam.', '/uploads/1796564965675-db78667a.jpg', 0]
];

async function ensureColumn(table, column, ddl) {
  const [r] = await db.query(
    `SELECT 1 FROM information_schema.columns
     WHERE table_schema = DATABASE() AND table_name = ? AND column_name = ?`, [table, column]);
  if (!r.length) await db.query(`ALTER TABLE ${table} ADD COLUMN ${column} ${ddl}`);
}

// Nội dung mặc định của trang giới thiệu / liên hệ
const DEFAULT_SITE = {
  about_title: 'Giới thiệu BookReview',
  about_text: 'BookReview là website giới thiệu sách, nơi độc giả tham khảo thông tin và chia sẻ đánh giá về những cuốn sách đã đọc.\nBạn có thể tìm sách theo thể loại, tác giả, xem điểm đánh giá và để lại bình luận cho từng cuốn sách.',
  address: '1 Đại Cồ Việt, Hai Bà Trưng, Hà Nội',
  email: 'contact@bookreview.local',
  phone: '0123 456 789',
  hours: '8:00 - 17:00, Thứ Hai đến Thứ Sáu'
};

module.exports = async function seed() {
  // Bảng nội dung trang giới thiệu (tự tạo nếu DB cũ chưa có)
  await db.query('CREATE TABLE IF NOT EXISTS site_settings (k VARCHAR(50) PRIMARY KEY, v TEXT)');
  for (const [k, v] of Object.entries(DEFAULT_SITE))
    await db.query('INSERT IGNORE INTO site_settings (k, v) VALUES (?, ?)', [k, v]);

  // Nâng cấp bảng books của bản cũ (nếu thiếu cột)
  await ensureColumn('books', 'is_ad', 'TINYINT(1) NOT NULL DEFAULT 0');
  await ensureColumn('books', 'category', "VARCHAR(80) NOT NULL DEFAULT 'Khác'");
  await ensureColumn('books', 'cover_url', 'VARCHAR(255) NULL');

  for (const [title, author, category, description, cover, isAd] of SAMPLE_BOOKS) {
    const [rows] = await db.query('SELECT id FROM books WHERE title = ?', [title]);
    if (!rows.length) {
      await db.query(
        'INSERT INTO books (title, author, category, description, cover_url, is_ad) VALUES (?,?,?,?,?,?)',
        [title, author, category, description, cover, isAd]);
    } else {
      // sách mẫu đã có từ trước: bổ sung thể loại + ảnh bìa nếu còn trống
      await db.query(
        `UPDATE books SET cover_url = CASE
           WHEN cover_url IS NULL OR cover_url LIKE '/img/covers/%' THEN ?
           ELSE cover_url
         END,
         category = IF(category = 'Khác', ?, category) WHERE id = ?`, [cover, category, rows[0].id]);
    }
  }
  // luôn có 1 sách quảng cáo cho popup
  const [ad] = await db.query('SELECT id FROM books WHERE is_ad = 1 LIMIT 1');
  if (!ad.length) await db.query('UPDATE books SET is_ad = 1 ORDER BY id LIMIT 1');

  for (const u of seedUsers) {
    const [rows] = await db.query('SELECT id FROM users WHERE username = ?', [u.username]);
    if (!rows.length) {
      await db.query(
        'INSERT INTO users (username, name, email, password, role) VALUES (?,?,?,?,?)',
        [u.username, u.name, u.email, hashPassword(u.password), u.role]);
      console.log(`Đã tạo tài khoản mẫu: ${u.username} / ${u.password} (${u.role})`);
    }
  }
  await db.query('DELETE FROM sessions WHERE expires_at < NOW()');
};