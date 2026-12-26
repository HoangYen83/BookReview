import { DEFAULT_SERVER } from './config';

// Lưu địa chỉ server + thông tin đăng nhập trong bộ nhớ (mất khi tắt hẳn app).
const state = { server: DEFAULT_SERVER, token: null, user: null };

export const getServer = () => state.server;
export const getToken = () => state.token;
export const getUser = () => state.user;

export function setServer(url) {
  let u = String(url || '').trim();
  if (!u) u = DEFAULT_SERVER;
  if (!/^https?:\/\//i.test(u)) u = 'http://' + u;
  state.server = u.replace(/\/+$/, '');
}

export function saveLogin(token, user) {
  state.token = token;
  state.user = user;
}

export function clearLogin() {
  state.token = null;
  state.user = null;
}

// Ghép đường dẫn tương đối (/uploads/a.png) thành địa chỉ đầy đủ
export function resolveUrl(path) {
  if (!path) return '';
  if (/^https?:\/\//i.test(path)) return path;
  return state.server + (path.startsWith('/') ? path : '/' + path);
}
