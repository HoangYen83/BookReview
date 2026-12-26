import { REQUEST_TIMEOUT } from './config';
import { getServer, getToken, saveLogin, clearLogin } from './session';

// Toàn bộ giao tiếp với website BookReview bằng REST API (fetch + JSON).

async function request(method, path, body) {
  const base = getServer();
  const headers = { Accept: 'application/json' };
  if (body !== undefined) headers['Content-Type'] = 'application/json';
  const token = getToken();
  if (token) headers.Authorization = 'Bearer ' + token; // server nhận token cho app mobile

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), REQUEST_TIMEOUT);
  let res;
  try {
    res = await fetch(base + path, {
      method,
      headers,
      body: body !== undefined ? JSON.stringify(body) : undefined,
      signal: controller.signal,
    });
  } catch (e) {
    throw new Error(`Không kết nối được máy chủ (${base}). Hãy kiểm tra server đã chạy và địa chỉ đúng.`);
  } finally {
    clearTimeout(timer);
  }

  const text = await res.text();
  let data = null;
  try {
    data = JSON.parse(text);
  } catch (e) {
    data = null;
  }
  if (!res.ok) throw new Error((data && data.message) || `Lỗi máy chủ (${res.status})`);
  if (data === null) throw new Error('Dữ liệu máy chủ trả về không hợp lệ');
  return data;
}

const toBook = (b) => ({
  id: b.id,
  title: b.title || '',
  author: b.author || '',
  category: b.category || '',
  description: b.description || '',
  coverUrl: b.cover_url || '',
  avgRating: Number(b.avg_rating) || 0, // server có thể trả chuỗi "4.5" hoặc null
  reviewCount: Number(b.review_count) || 0,
});

// GET /api/books?q=&category=&min_rating=
export async function getBooks({ q = '', category = '', minRating = 0 } = {}) {
  const qs = `q=${encodeURIComponent(q)}&category=${encodeURIComponent(category)}&min_rating=${minRating}`;
  const list = await request('GET', '/api/books?' + qs);
  return list.map(toBook);
}

// GET /api/filters -> danh sách thể loại
export async function getCategories() {
  const data = await request('GET', '/api/filters');
  return data.categories || [];
}

// GET /api/books/:id -> sách + bình luận
export async function getBookDetail(id) {
  const data = await request('GET', '/api/books/' + id);
  return {
    book: toBook(data.book),
    comments: (data.comments || []).map((c) => ({
      id: c.id,
      name: c.name,
      content: c.content,
      rating: Number(c.rating) || 0,
      createdAt: c.created_at,
    })),
  };
}

// POST /api/books/:id/comments -> gửi bình luận + đánh giá
export async function postComment(bookId, { name, email, content, rating }) {
  const data = await request('POST', `/api/books/${bookId}/comments`, { name, email, content, rating });
  return data.message || '';
}

// POST /api/login -> lưu token để các request sau gửi kèm
export async function login(username, password) {
  const data = await request('POST', '/api/login', { username, password, client: 'mobile' });
  if (data.user.role === 'admin') {
    // Phòng hờ: tài khoản quản trị không dùng trên điện thoại
    saveLogin(data.token, data.user);
    logout();
    throw new Error('Tài khoản quản trị chỉ đăng nhập trên website');
  }
  saveLogin(data.token, data.user);
  return data.user;
}

// POST /api/register -> tạo tài khoản (role user) và đăng nhập luôn
export async function register({ username, name, email, password }) {
  const data = await request('POST', '/api/register', { username, name, email, password });
  saveLogin(data.token, data.user);
  return data.user;
}

// POST /api/logout rồi xóa đăng nhập trong máy
export function logout() {
  request('POST', '/api/logout', {}).catch(() => { });
  clearLogin();
}

// POST /api/contact -> gửi ý kiến liên hệ
export async function sendContact({ name, email, subject, message }) {
  const data = await request('POST', '/api/contact', { name, email, subject, message });
  return data.message || '';
}