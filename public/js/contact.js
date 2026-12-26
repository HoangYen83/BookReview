const form = document.getElementById('contact-form');
const msg = document.getElementById('msg');

form.onsubmit = async e => {
  e.preventDefault();
  msg.className = 'message';
  try {
    const data = await api('/api/contact', { method: 'POST', body: JSON.stringify(Object.fromEntries(new FormData(form))) });
    msg.textContent = data.message;
    form.reset();
  } catch (err) {
    msg.className = 'message error';
    msg.textContent = err.message;
  }
};
