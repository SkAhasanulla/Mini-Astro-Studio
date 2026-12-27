// Smart API adapter for Client Admin (live /api/admin + safe Preview Demo Mode fallback).
const DEMO_PREFIX = 'ma_admin_demo_v1_';
const SEED_BASES = ['/site/content', '../site/content', '../../site/content', '/public/site/content'];

export const CONTENT_FILES = {
  notices: 'public/site/content/notices.json',
  events: 'public/site/content/events.json',
  posts: 'public/site/content/posts.json',
  menu: 'public/site/content/menu.json',
  widgets: 'public/site/content/widgets.json',
  forms: 'public/site/content/forms.json'
};

const FALLBACK_DATA = {
  notices: [{ id: 'N-01', title: 'Sample Welcome Notice', date: '2026-12-27', category: 'General', pinned: true, summary: 'Update this notice inside Client Admin.', pdfUrl: '' }],
  events: [{ id: 'E-01', title: 'Sample Campus Event', location: 'Main Hall', summary: 'A short event description.', startDate: '2027-01-15', endDate: '2027-01-16' }],
  posts: [{ id: 'P-01', title: 'Welcome Post', slug: 'welcome-post', date: '2026-12-27', category: 'News', coverImage: '', excerpt: 'A short article preview.', body: 'Write your article here.', published: true }],
  menu: { brand: { name: 'Northwind Academy', mark: 'NA', href: 'index.html', page: 'home' }, cta: { label: 'Contact Us', href: 'contact.html', page: 'contact' }, items: [{ label: 'Home', href: 'index.html', page: 'home' }] },
  widgets: { announcementPopup: { enabled: true, badge: 'Update', title: 'Notice', message: 'Welcome to our website.', imageUrl: '', ctaLabel: 'Contact', ctaHref: 'contact.html', delaySeconds: 4, showOncePerDay: true, autoCloseAfterDate: '2027-12-31', dismissLabel: 'Close' }, floatingHelp: { enabled: true, position: 'bottom-right', buttonLabel: 'Help', greetingTitle: 'Need Help?', greetingSubtitle: 'Message our desk.', contacts: [] } },
  forms: { formId: 'contact', provider: 'both', destinationEmail: 'admissions@example.edu', web3formsKey: 'YOUR_WEB3FORMS_ACCESS_KEY', whatsappNumber: '+8801700000000', formTitle: 'Send Us a Message', submitLabel: 'Send Email Inquiry', fields: [] }
};

let demoMode = false;
let liveApiAvailable = false;

export function esc(value) {
  return String(value ?? '').replaceAll('&', '&amp;').replaceAll('"', '&quot;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
}

export function safeUrl(url) {
  const s = String(url || '').trim();
  if (!s) return '';
  if (/^(javascript|vbscript|data):/i.test(s)) return '';
  return s;
}

export function safeImgSrc(url) {
  const s = String(url || '').trim();
  if (!s) return '';
  if (/^data:image\/(webp|png|jpeg|jpg);base64,/i.test(s)) return s;
  return safeUrl(s);
}

export function isDemoMode() { return demoMode; }
export function isLiveApiAvailable() { return liveApiAvailable; }
export function enableDemoMode() { demoMode = true; }

async function postApi(payload) {
  const res = await fetch('/api/admin', {
    method: 'POST',
    credentials: 'same-origin',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  });
  const ct = res.headers.get('content-type') || '';
  if (!ct.includes('application/json')) {
    const err = new Error('API endpoint is unavailable in this preview.');
    err.status = res.status;
    err.unreachable = true;
    throw err;
  }
  const data = await res.json();
  if (!res.ok) {
    const err = new Error(data?.error || `Request failed (${res.status}).`);
    err.status = res.status;
    throw err;
  }
  return data;
}

export async function checkSession() {
  try {
    const data = await postApi({ action: 'session' });
    liveApiAvailable = true;
    demoMode = false;
    return { reachable: true, authenticated: Boolean(data.authenticated), user: data.user || null };
  } catch (err) {
    if (err.unreachable || err.status === 404 || err.status === 405 || err.name === 'TypeError') {
      liveApiAvailable = false;
      return { reachable: false, authenticated: false, user: null };
    }
    liveApiAvailable = true;
    return { reachable: true, authenticated: false, user: null, error: err.message };
  }
}

export async function login(username, password) {
  const data = await postApi({ action: 'login', username, password });
  demoMode = false;
  return data;
}

export async function logout() {
  if (demoMode) { demoMode = false; return { ok: true }; }
  return postApi({ action: 'logout' });
}

async function seedDemoFile(key) {
  const saved = localStorage.getItem(DEMO_PREFIX + key);
  if (saved) {
    try { return JSON.parse(saved); } catch { /* fall through */ }
  }
  const fileName = CONTENT_FILES[key].split('/').pop();
  for (const base of SEED_BASES) {
    try {
      const res = await fetch(`${base}/${fileName}`, { cache: 'no-store' });
      if (res.ok && (res.headers.get('content-type') || '').includes('json')) {
        const json = await res.json();
        return json;
      }
    } catch { /* try next base */ }
  }
  return JSON.parse(JSON.stringify(FALLBACK_DATA[key]));
}

export async function readContent(key) {
  if (demoMode) return seedDemoFile(key);
  const res = await postApi({ action: 'read', path: CONTENT_FILES[key] });
  return res.exists && res.data !== null ? res.data : JSON.parse(JSON.stringify(FALLBACK_DATA[key]));
}

export async function saveContent(key, data, message = '') {
  if (demoMode) {
    localStorage.setItem(DEMO_PREFIX + key, JSON.stringify(data));
    return { ok: true, demo: true };
  }
  return postApi({ action: 'save', path: CONTENT_FILES[key], data, message: message || `Update ${key}.json` });
}

export async function uploadImageFile(filename, base64, dataUrl) {
  const cleanName = String(filename || 'image.webp').toLowerCase().replace(/[^a-z0-9.-]/g, '-');
  const fullPath = `public/site/assets/uploads/${cleanName}`;
  if (demoMode) {
    return { ok: true, demo: true, path: fullPath, publicUrl: dataUrl || `./assets/uploads/${cleanName}` };
  }
  return postApi({ action: 'uploadImage', path: fullPath, base64 });
}
