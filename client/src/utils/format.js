export function formatDate(value) {
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return '—';
  return d.toLocaleString('en-IN', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit', hour12: true });
}

export function formatPrice(price, currency = 'INR') {
  if (price == null) return '—';
  try { return new Intl.NumberFormat('en-IN', { style: 'currency', currency, maximumFractionDigits: 0 }).format(price); }
  catch { return `${price} ${currency}`; }
}

/** Mirrors the server rules. Returns an error message or '' when valid. */
export function validateUrl(input) {
  const value = input.trim();
  if (!value) return 'Enter a website URL.';
  let u;
  try { u = new URL(value); } catch { return 'Enter a full URL such as https://www.example.com.'; }
  if (!['http:', 'https:'].includes(u.protocol)) return 'Only http:// and https:// URLs are supported.';
  if (!u.hostname.includes('.') && u.hostname !== 'localhost') return 'The URL needs a valid domain, for example example.com.';
  return '';
}
