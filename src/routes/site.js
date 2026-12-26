const express = require('express');
const db = require('../../config/db');
const { wrap } = require('../utils/http');

const router = express.Router();

// Nội dung trang giới thiệu + thông tin liên hệ (công khai)
router.get('/site', wrap(async (req, res) => {
  const [rows] = await db.query('SELECT k, v FROM site_settings');
  res.json(Object.fromEntries(rows.map(r => [r.k, r.v])));
}));

module.exports = router;