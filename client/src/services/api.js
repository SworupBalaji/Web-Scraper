const BASE = (import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api').replace(/\/$/, '');
const TOKEN_KEY = 'ws_token';

// Only the login token is kept in the browser; all records live in MongoDB.
export function getToken() {
  try { return localStorage.getItem(TOKEN_KEY); } catch { return null; }
}
export function setToken(token) {
  try { if (token) localStorage.setItem(TOKEN_KEY, token); else localStorage.removeItem(TOKEN_KEY); } catch { /* storage unavailable */ }
}

async function request(path, options = {}) {
  const token = getToken();
  let res;
  try {
    res = await fetch(`${BASE}${path}`, {
      headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}) },
      ...options,
    });
  } catch {
    throw new Error('Cannot reach the server. Check that the backend is running.');
  }
  let body = null;
  try { body = await res.json(); } catch { /* non-JSON response */ }
  if (res.status === 401 && token) {
    setToken(null);
    window.dispatchEvent(new Event('auth:expired'));
  }
  if (!res.ok) throw new Error((body && body.message) || `Request failed (${res.status}).`);
  return body.data;
}

export const register = (name, email, password) => request('/auth/register', { method: 'POST', body: JSON.stringify({ name, email, password }) });
export const login = (email, password) => request('/auth/login', { method: 'POST', body: JSON.stringify({ email, password }) });
export const getMe = () => request('/auth/me');
export const scrapeUrl = (url) => request('/scrape', { method: 'POST', body: JSON.stringify({ url }) });
export const getHistory = () => request('/history');
export const getRecord = (id) => request(`/history/${encodeURIComponent(id)}`);
export const deleteRecord = (id) => request(`/history/${encodeURIComponent(id)}`, { method: 'DELETE' });
