// Shared utilities
const getAuthToken = () => localStorage.getItem('authToken');

const api = (path, opts={}) => {
  const token = getAuthToken();
  if (token) {
    opts.headers = opts.headers || {};
    opts.headers['Authorization'] = `Bearer ${token}`;
  }
  return fetch(path, opts).then(async r => {
    if (r.status === 401) {
      localStorage.removeItem('authToken');
      window.location.href = '/login.html';
      return {};
    }
    try { return await r.json(); } catch(e) { return {}; }
  });
};

const el = id => document.getElementById(id);

function escapeHtml(s) {
  if (!s) return '';
  return s.replace(/[&<>'"]/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;","'":"&#39;","\"":"&quot;"})[c]);
}

function logout() {
  localStorage.removeItem('authToken');
  fetch('/api/logout', { method: 'POST', headers: { 'Authorization': `Bearer ${getAuthToken()}` } }).then(() => {
    window.location.href = '/login.html';
  });
}

function scheduleNotification(goal) {
  if (!('Notification' in window)) return;
  if (Notification.permission !== 'granted') return;
  if (!goal.notify_time) return;
  const when = new Date(goal.notify_time).getTime();
  const now = Date.now();
  const delta = when - now;
  if (delta <= 0) return;
  const max = 2147483647;
  const timeout = Math.min(delta, max);
  setTimeout(() => {
    try { new Notification(goal.title, {body: goal.description || 'Goal reminder'}); } catch(e) {}
  }, timeout);
}

async function ensureNotificationPermission() {
  if (!('Notification' in window)) return;
  if (Notification.permission === 'default') await Notification.requestPermission();
}

function applyTheme() {
  const accent = localStorage.getItem('accent');
  if (accent) document.documentElement.style.setProperty('--accent', accent);
}

// Check if logged in, redirect to login if not
if (!getAuthToken() && !window.location.pathname.includes('login')) {
  window.location.href = '/login.html';
}

applyTheme();
ensureNotificationPermission();
