// ===== Trang quản trị =====
const $ = id => document.getElementById(id);
const bookForm = $('book-form');
let books = [];

function note(text, isError) {
  $('msg').className = 'message' + (isError ? ' error' : '');
  $('msg').textContent = text;
}

async function loadStats() {
  const s = await api('/api/admin/stats');
  const items = [['Lượt xem website', s.views], ['Sách', s.books], ['Tài khoản', s.users],
  ['Bình luận', s.comments], ['Liên hệ', s.contacts]];
  $('stats').innerHTML = items.map(([k, v]) => `<div class="stat">${k}<strong>${v}</strong></div>`).join('');
}

async function loadBooks() {
  books = await api('/api/admin/books');
  $('cat-list').innerHTML = [...new Set(books.map(b => b.category))].map(c => `<option value="${esc(c)}">`).join('');
  $('books-table').innerHTML = `<div class="table-wrap"><table>
    <tr><th>Bìa</th><th>Tên sách</th><th>Tác giả</th><th>Thể loại</th><th>Quảng cáo</th><th>Thao tác</th></tr>
    ${books.map(b => `<tr><td>${b.cover_url ? `<img src="${esc(b.cover_url)}" alt="" style="width:40px">` : ''}</td>
      <td>${esc(b.title)}</td><td>${esc(b.author)}</td><td>${esc(b.category)}</td>
      <td>${b.is_ad ? 'Có' : ''}</td>
      <td><button data-edit="${b.id}">Sửa</button> <button class="danger" data-del-book="${b.id}">Xóa</button></td></tr>`).join('')}
    </table></div>`;
}

async function loadComments() {
  const rows = await api('/api/admin/comments');
  $('comments-table').innerHTML = `<div class="table-wrap"><table>
    <tr><th>Sách</th><th>Người gửi</th><th>Email</th><th>Điểm</th><th>Nội dung</th><th>Ngày</th><th></th></tr>
    ${rows.map(c => `<tr><td>${esc(c.book_title)}</td><td>${esc(c.name)}</td><td>${esc(c.email)}</td>
      <td>${c.rating}/5</td><td>${esc(c.content)}</td>
      <td>${new Date(c.created_at).toLocaleString('vi-VN')}</td>
      <td><button class="danger" data-del-comment="${c.id}">Xóa</button></td></tr>`).join('')}
    </table></div>`;
}

async function loadContacts() {
  const rows = await api('/api/admin/contacts');
  $('contacts-table').innerHTML = `<div class="table-wrap"><table>
    <tr><th>Tên</th><th>Email</th><th>Tiêu đề</th><th>Nội dung</th><th>Ngày</th></tr>
    ${rows.map(c => `<tr><td>${esc(c.name)}</td><td>${esc(c.email)}</td><td>${esc(c.subject)}</td>
      <td>${esc(c.message)}</td><td>${new Date(c.created_at).toLocaleString('vi-VN')}</td></tr>`).join('')}
    </table></div>`;
}

// Sửa / xóa dùng data-attribute (không nhúng dữ liệu vào onclick)
document.addEventListener('click', async e => {
  const t = e.target;
  try {
    if (t.dataset.edit) {
      const b = books.find(x => String(x.id) === t.dataset.edit);
      bookForm.elements.id.value = b.id;
      bookForm.elements.title.value = b.title;
      bookForm.elements.author.value = b.author;
      bookForm.elements.description.value = b.description || '';
      bookForm.elements.category.value = b.category;
      bookForm.elements.cover_url.value = b.cover_url || '';
      showPreview(b.cover_url);
      bookForm.elements.is_ad.checked = !!b.is_ad;
      bookForm.scrollIntoView({ behavior: 'smooth' });
    } else if (t.dataset.delBook && confirm('Xóa sách này (kèm bình luận của sách)?')) {
      await api('/api/admin/books/' + t.dataset.delBook, { method: 'DELETE' });
      await Promise.all([loadBooks(), loadComments(), loadStats()]);
    } else if (t.dataset.delComment && confirm('Xóa bình luận này?')) {
      await api('/api/admin/comments/' + t.dataset.delComment, { method: 'DELETE' });
      await Promise.all([loadComments(), loadStats()]);
    }
  } catch (err) { note(err.message, true); }
});

function showPreview(url) {
  $('cover-preview').hidden = !url;
  if (url) $('cover-preview').src = url;
}
bookForm.elements.cover_url.oninput = e => showPreview(e.target.value.trim());

// Chọn ảnh từ máy -> gửi lên server -> điền đường dẫn vào ô ảnh bìa
$('cover-file').onchange = e => {
  const file = e.target.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = async () => {
    try {
      const r = await api('/api/admin/upload', { method: 'POST', body: JSON.stringify({ data: reader.result }) });
      bookForm.elements.cover_url.value = r.url;
      showPreview(r.url);
      note('Đã tải ảnh lên');
    } catch (err) { note(err.message, true); }
  };
  reader.readAsDataURL(file);
};

$('clear').onclick = () => { bookForm.reset(); showPreview(''); };

bookForm.onsubmit = async e => {
  e.preventDefault();
  const d = Object.fromEntries(new FormData(bookForm));
  d.is_ad = bookForm.elements.is_ad.checked;
  const id = d.id;
  try {
    await api(id ? '/api/admin/books/' + id : '/api/admin/books',
      { method: id ? 'PUT' : 'POST', body: JSON.stringify(d) });
    bookForm.reset();
    showPreview('');
    note('Đã lưu sách');
    await Promise.all([loadBooks(), loadStats()]);
  } catch (err) { note(err.message, true); }
};

// Nội dung giới thiệu + liên hệ
const siteForm = $('site-form');
async function loadSite() {
  const s = await api('/api/site');
  for (const el of siteForm.elements) if (el.name) el.value = s[el.name] || '';
}
siteForm.onsubmit = async e => {
  e.preventDefault();
  try {
    const r = await api('/api/admin/site', { method: 'PUT', body: JSON.stringify(Object.fromEntries(new FormData(siteForm))) });
    note(r.message);
  } catch (err) { note(err.message, true); }
};

document.addEventListener('layout-ready', async () => {
  const u = window.currentUser;
  if (!u || u.role !== 'admin') {
    $('admin-content').hidden = true;
    note('Bạn cần đăng nhập bằng tài khoản admin để vào trang này.', true);
    return;
  }
  try { await Promise.all([loadStats(), loadBooks(), loadComments(), loadContacts(), loadSite()]); }
  catch (err) { note(err.message, true); }
});