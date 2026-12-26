// ===== Trang chủ: sách nổi bật + popup quảng cáo =====
// Dùng khi kiểm tra (chỉ cần thêm vào địa chỉ trang chủ):
//   /?popup=test  -> popup hiện sau 3 giây (vẫn tôn trọng cookie "đã đóng")
//   /?popup=reset -> xóa cookie "đã đóng" rồi hiện popup sau 3 giây
const POPUP_MODE = new URLSearchParams(location.search).get('popup');
const POPUP_DELAY_MS = POPUP_MODE ? 3000 : 60 * 1000;   // mặc định: 1 phút sau khi mở trang
const POPUP_COOKIE = 'ad_popup_closed';
if (POPUP_MODE === 'reset') setCookie(POPUP_COOKIE, '', -1);

api('/api/books')
  .then(books => {
    document.getElementById('book-list').innerHTML =
      books.slice(0, 4).map(bookCard).join('') || 'Chưa có sách';
  })
  .catch(e => { document.getElementById('book-list').textContent = e.message; });

async function showAdPopup() {
  if (getCookie(POPUP_COOKIE)) {                  // đã đóng popup trước đó -> không hiện lại
    console.info('Popup không hiện vì cookie ad_popup_closed đã có. Mở /?popup=reset để xóa cookie.');
    return;
  }
  if (document.querySelector('.popup-overlay')) return;
  let book;
  try { book = (await api('/api/ad')).book; } catch (e) { console.warn('Popup: không lấy được sách quảng cáo:', e.message); return; }
  if (!book) { console.warn('Popup: chưa có sách nào để quảng cáo'); return; }

  const overlay = document.createElement('div');
  overlay.className = 'popup-overlay';
  overlay.innerHTML = `
    <div class="popup" role="dialog" aria-modal="true">
      <button class="popup-close" aria-label="Đóng">&times;</button>
      <span class="tag">Quảng cáo</span>
      ${coverHtml(book)}
      <h2>${esc(book.title)}</h2>
      <p><b>Tác giả:</b> ${esc(book.author)}</p>
      <p>${esc(book.description)}</p>
      <a class="btn" href="/book-detail.html?id=${book.id}">Xem sách ngay</a>
    </div>`;
  overlay.querySelector('.popup-close').onclick = () => {
    setCookie(POPUP_COOKIE, '1');                  // lưu session cookie: không hiện lại trong phiên, đóng trình duyệt sẽ tự xóa
    overlay.remove();
  };
  document.body.appendChild(overlay);
}

setTimeout(showAdPopup, POPUP_DELAY_MS);