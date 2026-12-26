// Trang danh sách sách: tìm kiếm + bộ lọc (thể loại, tác giả, điểm đánh giá)
const list = document.getElementById('book-list');
const f = {
  q: document.getElementById('search'),
  category: document.getElementById('f-category'),
  author: document.getElementById('f-author'),
  rating: document.getElementById('f-rating')
};

function fillSelect(select, firstLabel, values) {
  select.innerHTML = `<option value="">${firstLabel}</option>` +
    values.map(v => `<option value="${esc(v)}">${esc(v)}</option>`).join('');
}

async function load() {
  const params = new URLSearchParams({
    q: f.q.value.trim(), category: f.category.value,
    author: f.author.value, min_rating: f.rating.value
  });
  try {
    const books = await api('/api/books?' + params);
    list.innerHTML = books.map(bookCard).join('') || '<p>Không tìm thấy sách phù hợp.</p>';
    document.getElementById('count').textContent = `${books.length} sách`;
  } catch (e) { list.textContent = e.message; }
}

let timer;
f.q.oninput = () => { clearTimeout(timer); timer = setTimeout(load, 250); };
[f.category, f.author, f.rating].forEach(el => el.onchange = load);
document.getElementById('reset').onclick = () => {
  f.q.value = ''; f.category.value = ''; f.author.value = ''; f.rating.value = '';
  load();
};

api('/api/filters').then(d => {
  fillSelect(f.category, 'Tất cả thể loại', d.categories);
  fillSelect(f.author, 'Tất cả tác giả', d.authors);
}).catch(() => { });
load();