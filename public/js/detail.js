// Trang nội dung: chi tiết sách + form bình luận/đánh giá
const bookId = new URLSearchParams(location.search).get('id');
const form = document.getElementById('review-form');
const msg = document.getElementById('review-msg');

async function load() {
  try {
    const { book, comments, related } = await api('/api/books/' + encodeURIComponent(bookId));
    document.title = book.title + ' - BookReview';
    document.getElementById('detail').innerHTML = `
      <div class="detail-top">
        <div>${coverHtml(book)}</div>
        <div>
          <h1>${esc(book.title)}</h1>
          <p><b>Tác giả:</b> ${esc(book.author)}</p>
          <p><span class="badge">${esc(book.category)}</span></p>
          <p>${esc(book.description)}</p>
          <p><span class="stars">★</span> Đánh giá trung bình: <b>${book.avg_rating || 'Chưa có'}</b> / 5 (${book.review_count} đánh giá)</p>
        </div>
      </div>`;
    document.getElementById('related').innerHTML = related.map(bookCard).join('');
    document.getElementById('related-box').hidden = related.length === 0;
    document.getElementById('reviews').innerHTML = comments.map(c => `
      <div class="review">
        <b>${esc(c.name)}</b> <span class="stars">${stars(c.rating)}</span>
        <p>${esc(c.content)}</p>
        <span class="muted">${new Date(c.created_at).toLocaleString('vi-VN')}</span>
      </div>`).join('') || '<p>Chưa có bình luận nào. Hãy là người đầu tiên!</p>';
    form.hidden = false;
  } catch (e) {
    document.getElementById('detail').textContent = e.message;
    form.hidden = true;
  }
}

form.onsubmit = async e => {
  e.preventDefault();
  msg.className = 'message';
  try {
    await api(`/api/books/${encodeURIComponent(bookId)}/comments`, {
      method: 'POST', body: JSON.stringify(Object.fromEntries(new FormData(form)))
    });
    form.reset();
    msg.textContent = 'Đã gửi bình luận. Cảm ơn bạn!';
    load();
  } catch (err) {
    msg.className = 'message error';
    msg.textContent = err.message;
  }
};

// Nếu đã đăng nhập thì điền sẵn tên + email
document.addEventListener('layout-ready', () => {
  const u = window.currentUser;
  if (u) { form.elements.name.value = u.name; form.elements.email.value = u.email; }
});

load();