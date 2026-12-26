export const isEmail = (s) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(s || '').trim());

// 4 -> "★★★★☆"
export const stars = (n) => '★'.repeat(n) + '☆'.repeat(Math.max(0, 5 - n));

// 4.5 -> "4.5", 0 -> "Chưa có"
export const ratingText = (avg) => (avg > 0 ? avg.toFixed(1) : 'Chưa có');

// "2026-12-02T02:42:05.000Z" -> "02/12/2026 09:42" (giờ máy)
export function dateTime(iso) {
  const d = new Date(iso);
  if (isNaN(d.getTime())) return String(iso || '');
  const p = (n) => String(n).padStart(2, '0');
  return `${p(d.getDate())}/${p(d.getMonth() + 1)}/${d.getFullYear()} ${p(d.getHours())}:${p(d.getMinutes())}`;
}
