// Đăng nhập / đăng ký
const forms = [['login-form', '/api/login'], ['register-form', '/api/register']];
for (const [id, url] of forms) {
  const form = document.getElementById(id);
  if (!form) continue;
  form.onsubmit = async e => {
    e.preventDefault();
    const msg = document.getElementById('msg');
    msg.className = 'message';
    try {
      const data = await api(url, { method: 'POST', body: JSON.stringify(Object.fromEntries(new FormData(form))) });
      location.href = data.user.role === 'admin' ? '/admin.html' : '/';
    } catch (err) {
      msg.className = 'message error';
      msg.textContent = err.message;
    }
  };
}
