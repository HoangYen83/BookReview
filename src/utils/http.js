// Bọc handler async để lỗi được chuyển vào error handler chung
exports.wrap = fn => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
exports.isEmail = v => EMAIL_RE.test(String(v || ''));
exports.text = v => String(v == null ? '' : v).trim();
