// ===== Hàm dùng chung cho mọi trang =====

// Gọi API (cookie phiên được trình duyệt tự gửi kèm)
async function api(url, options = {}) {
  const res = await fetch(url, { headers: { 'Content-Type': 'application/json' }, ...options });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.message || 'Có lỗi xảy ra');
  return data;
}

// Chống XSS: escape dữ liệu trước khi chèn vào HTML
function esc(v) {
  return String(v == null ? '' : v).replace(/[&<>"']/g,
    c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

// Ảnh bìa sách (nếu chưa có ảnh thì hiện khung chữ thay thế)
function coverHtml(b) {
  if (b.cover_url) return `<img class="cover" src="${esc(b.cover_url)}" alt="Bìa sách ${esc(b.title)}" loading="lazy">`;
  return `<div class="cover cover-empty">${esc(b.title)}</div>`;
}

// Thẻ sách dùng chung cho trang chủ, danh sách, sách liên quan
function bookCard(b) {
  return `<article class="book">
    <a href="/book-detail.html?id=${b.id}" class="cover-link">${coverHtml(b)}</a>
    <h3><a href="/book-detail.html?id=${b.id}">${esc(b.title)}</a></h3>
    <p class="muted">${esc(b.author)} · ${esc(b.category)}</p>
    <p><span class="stars">★</span> ${b.avg_rating || 'Chưa có'} <span class="muted">(${b.review_count} đánh giá)</span></p>
  </article>`;
}

function stars(n) { return '★'.repeat(n) + '☆'.repeat(5 - n); }

// ----- Cookie (không truyền days -> session cookie, tự xóa khi đóng trình duyệt) -----
function setCookie(name, value, days) {
  const maxAge = days == null ? '' : `; max-age=${days * 86400}`;
  document.cookie = `${name}=${encodeURIComponent(value)}; path=/${maxAge}; SameSite=Lax`;
}
function getCookie(name) {
  const hit = document.cookie.split('; ').find(c => c.startsWith(name + '='));
  return hit ? decodeURIComponent(hit.split('=').slice(1).join('=')) : null;
}

// ----- Header + footer -----
const MENU = [
  ['/', 'Trang chủ'], ['/books.html', 'Sách'],
  ['/about.html', 'Giới thiệu'], ['/contact.html', 'Liên hệ']
];

async function renderLayout() {
  const page = location.pathname === '/index.html' ? '/' : location.pathname;
  const links = MENU.map(([href, label]) =>
    `<a href="${href}" class="${href === page ? 'active' : ''}">${label}</a>`).join('');
  document.getElementById('site-header').innerHTML =
    `<header><div class="container nav"><a class="logo" href="/">📚 BookReview</a>
     <nav>${links}<span id="user-area"></span></nav></div></header>`;
  document.getElementById('site-footer').innerHTML = '<footer>© 2026 BookReview</footer>';

  let user = null;
  try { user = (await api('/api/me')).user; } catch (e) { /* bỏ qua */ }
  window.currentUser = user;
  const area = document.getElementById('user-area');
  if (user) {
    area.innerHTML = `Xin chào <b>${esc(user.name)}</b>` +
      (user.role === 'admin' ? ' | <a href="/admin.html">Quản trị</a>' : '') +
      ' | <a href="#" id="logout">Đăng xuất</a>';
    document.getElementById('logout').onclick = async e => {
      e.preventDefault();
      await api('/api/logout', { method: 'POST' });
      location.href = '/';
    };
  } else {
    area.innerHTML = '<a href="/login.html">Đăng nhập</a> | <a href="/register.html">Đăng ký</a>';
  }
  document.dispatchEvent(new Event('layout-ready'));
}
renderLayout();

// ----- Nội dung giới thiệu / liên hệ do admin chỉnh (lấy từ database) -----
//   data-site="address"               -> chèn văn bản
//   data-site-paragraphs="about_text" -> chèn thành các đoạn <p>
//   data-site-mail                    -> chèn email và gắn link mailto
async function applySite() {
  if (!document.querySelector('[data-site],[data-site-paragraphs],[data-site-mail]')) return;
  try {
    const s = await api('/api/site');
    document.querySelectorAll('[data-site]').forEach(el => { el.textContent = s[el.dataset.site] || ''; });
    document.querySelectorAll('[data-site-paragraphs]').forEach(el => {
      el.innerHTML = (s[el.dataset.siteParagraphs] || '').split(/\n+/).filter(Boolean)
        .map(p => `<p>${esc(p)}</p>`).join('');
    });
    document.querySelectorAll('[data-site-mail]').forEach(el => {
      el.textContent = s.email || '';
      el.href = 'mailto:' + (s.email || '');
    });
  } catch (e) { /* giữ nguyên nội dung trống */ }
}
applySite();