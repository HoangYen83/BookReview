const express = require('express');
const db = require('../../config/db');
const { wrap, text, isEmail } = require('../utils/http');

const router = express.Router();

// Form gửi ý kiến liên hệ
router.post('/contact', wrap(async (req, res) => {
  const name = text(req.body.name), email = text(req.body.email);
  const subject = text(req.body.subject), message = text(req.body.message);
  if (!name || !isEmail(email) || !message)
    return res.status(400).json({ message: 'Nhập đủ họ tên, email hợp lệ và nội dung' });
  await db.query('INSERT INTO contacts (name, email, subject, message) VALUES (?,?,?,?)',
    [name, email, subject, message]);
  res.json({ message: 'Cảm ơn bạn! Ý kiến đã được gửi.' });
}));

module.exports = router;
