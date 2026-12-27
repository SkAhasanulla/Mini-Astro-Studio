// Cloudflare Pages Function: POST /api/admin (Web Crypto HMAC-SHA256 + GitHub REST API).
// Required env: ADMIN_USER, ADMIN_PASS, SESSION_SECRET, GITHUB_TOKEN, GITHUB_REPO. Optional: GITHUB_BRANCH.
const COOKIE_NAME = 'ma_admin_session';
const SESSION_TTL_SEC = 12 * 60 * 60;
const MAX_UPLOAD_BYTES = 500 * 1024;
const ALLOWED_CONTENT = new Set([
  'public/site/content/notices.json', 'public/site/content/events.json', 'public/site/content/posts.json',
  'public/site/content/menu.json', 'public/site/content/widgets.json', 'public/site/content/forms.json'
]);
const UPLOAD_PATH_RE = /^public\/site\/assets\/uploads\/[a-z0-9-]+\.(webp|png|jpg|jpeg)$/;
const enc = new TextEncoder();
const dec = new TextDecoder();

const jsonRes = (body, status = 200, extra = {}) => new Response(JSON.stringify(body), {
  status, headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', ...extra }
});

function toBase64Utf8(str) {
  const bytes = enc.encode(str);
  let bin = '';
  for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
  return btoa(bin);
}

function fromBase64Utf8(b64) {
  const bin = atob(String(b64 || '').replace(/\s+/g, ''));
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  return dec.decode(bytes);
}

function toBase64Url(bytes) {
  let bin = '';
  for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
  return btoa(bin).replaceAll('+', '-').replaceAll('/', '_').replaceAll('=', '');
}

function fromBase64Url(str) {
  const pad = str.length % 4 ? '='.repeat(4 - (str.length % 4)) : '';
  const bin = atob(str.replaceAll('-', '+').replaceAll('_', '/') + pad);
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out;
}

function safeEqual(a, b) {
  const ab = enc.encode(String(a ?? ''));
  const bb = enc.encode(String(b ?? ''));
  let diff = ab.length ^ bb.length;
  for (let i = 0; i < Math.max(ab.length, bb.length); i++) diff |= (ab[i] || 0) ^ (bb[i] || 0);
  return diff === 0;
}

async function hmacSign(message, secret) {
  const key = await crypto.subtle.importKey('raw', enc.encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  return toBase64Url(new Uint8Array(await crypto.subtle.sign('HMAC', key, enc.encode(message))));
}

async function createSessionToken(user, secret) {
  const payload = toBase64Url(enc.encode(JSON.stringify({ u: user, exp: Math.floor(Date.now() / 1000) + SESSION_TTL_SEC })));
  return `${payload}.${await hmacSign(payload, secret)}`;
}

async function verifySessionToken(token, secret) {
  const parts = String(token || '').split('.');
  if (parts.length !== 2 || !safeEqual(await hmacSign(parts[0], secret), parts[1])) return null;
  try {
    const data = JSON.parse(dec.decode(fromBase64Url(parts[0])));
    return data?.u && data?.exp >= Math.floor(Date.now() / 1000) ? data : null;
  } catch { return null; }
}

function readCookie(request, name) {
  for (const part of (request.headers.get('Cookie') || '').split(';')) {
    const [k, ...rest] = part.trim().split('=');
    if (k === name) return rest.join('=');
  }
  return '';
}

const buildCookie = (val, maxAge, isHttps) =>
  `${COOKIE_NAME}=${val}; HttpOnly; SameSite=Strict; Path=/; Max-Age=${maxAge}${isHttps ? '; Secure' : ''}`;

const isAllowedContent = (p) => { const s = String(p || ''); return !s.includes('..') && ALLOWED_CONTENT.has(s); };
const isAllowedUpload = (p) => { const s = String(p || ''); return !s.includes('..') && UPLOAD_PATH_RE.test(s); };

function hasValidOrigin(request) {
  const origin = request.headers.get('Origin');
  if (!origin) return true;
  try { return new URL(origin).origin === new URL(request.url).origin; } catch { return false; }
}

function ghFetch(env, apiPath, options = {}) {
  return fetch(`https://api.github.com/repos/${env.GITHUB_REPO}/contents/${apiPath}`, {
    ...options,
    headers: {
      Authorization: `Bearer ${env.GITHUB_TOKEN}`,
      Accept: 'application/vnd.github+json',
      'User-Agent': 'Mini-Astro-Client-Admin',
      'Content-Type': 'application/json',
      ...(options.headers || {})
    }
  });
}

export async function onRequestPost(context) {
  const { request, env } = context;
  if (!hasValidOrigin(request)) return jsonRes({ ok: false, error: 'Cross-site request blocked.' }, 403);
  const missing = ['ADMIN_USER', 'ADMIN_PASS', 'SESSION_SECRET', 'GITHUB_TOKEN', 'GITHUB_REPO'].filter((k) => !String(env?.[k] || '').trim());
  if (missing.length) return jsonRes({ ok: false, error: `Server setup incomplete. Missing: ${missing.join(', ')}` }, 500);

  let body;
  try { body = await request.json(); } catch { return jsonRes({ ok: false, error: 'Invalid JSON request body.' }, 400); }
  const action = String(body?.action || '');
  const isHttps = new URL(request.url).protocol === 'https:';
  const branch = String(env.GITHUB_BRANCH || 'main').trim() || 'main';

  if (action === 'login') {
    const ok = safeEqual(String(body.username || ''), String(env.ADMIN_USER)) && safeEqual(String(body.password || ''), String(env.ADMIN_PASS));
    if (!ok) return jsonRes({ ok: false, error: 'Incorrect username or password.' }, 401);
    const token = await createSessionToken(String(env.ADMIN_USER), String(env.SESSION_SECRET));
    return jsonRes({ ok: true, user: String(env.ADMIN_USER) }, 200, { 'Set-Cookie': buildCookie(token, SESSION_TTL_SEC, isHttps) });
  }
  if (action === 'logout') return jsonRes({ ok: true }, 200, { 'Set-Cookie': buildCookie('', 0, isHttps) });

  const session = await verifySessionToken(readCookie(request, COOKIE_NAME), String(env.SESSION_SECRET));
  if (action === 'session') return jsonRes({ ok: true, authenticated: Boolean(session), user: session?.u || null });
  if (!session) return jsonRes({ ok: false, error: 'Please sign in first.' }, 401);

  if (action === 'read') {
    const filePath = String(body.path || '');
    if (!isAllowedContent(filePath)) return jsonRes({ ok: false, error: 'File path is not allowed.' }, 403);
    const res = await ghFetch(env, `${filePath}?ref=${encodeURIComponent(branch)}`);
    if (res.status === 404) return jsonRes({ ok: true, exists: false, data: null, sha: null });
    if (!res.ok) return jsonRes({ ok: false, error: `GitHub read failed (${res.status}).` }, 502);
    const file = await res.json();
    return jsonRes({ ok: true, exists: true, sha: file.sha, data: JSON.parse(fromBase64Utf8(file.content)) });
  }

  if (action === 'save') {
    const filePath = String(body.path || '');
    if (!isAllowedContent(filePath)) return jsonRes({ ok: false, error: 'File path is protected or not allowed.' }, 403);
    if (body.data === undefined || typeof body.data !== 'object' || body.data === null) return jsonRes({ ok: false, error: 'Invalid JSON data.' }, 400);
    const existing = await ghFetch(env, `${filePath}?ref=${encodeURIComponent(branch)}`);
    const sha = existing.ok ? (await existing.json()).sha : undefined;
    const put = await ghFetch(env, filePath, {
      method: 'PUT',
      body: JSON.stringify({ message: String(body.message || `Admin update: ${filePath}`).slice(0, 120), content: toBase64Utf8(JSON.stringify(body.data, null, 2) + '\n'), branch, ...(sha ? { sha } : {}) })
    });
    if (!put.ok) return jsonRes({ ok: false, error: `GitHub save failed (${put.status}).` }, 502);
    return jsonRes({ ok: true, path: filePath, sha: (await put.json()).content?.sha || null });
  }

  if (action === 'uploadImage') {
    const filePath = String(body.path || '');
    if (!isAllowedUpload(filePath)) return jsonRes({ ok: false, error: 'Upload path must be assets/uploads/[a-z0-9-]+.(webp|png|jpg|jpeg).' }, 403);
    const rawB64 = String(body.base64 || '').replace(/^data:image\/[a-zA-Z0-9.+-]+;base64,/, '').replace(/\s+/g, '');
    if (!rawB64 || !/^[A-Za-z0-9+/=]+$/.test(rawB64)) return jsonRes({ ok: false, error: 'Invalid image data.' }, 400);
    if (Math.floor((rawB64.length * 3) / 4) > MAX_UPLOAD_BYTES) return jsonRes({ ok: false, error: 'Image is too large after compression (max 500 KB).' }, 413);
    const existing = await ghFetch(env, `${filePath}?ref=${encodeURIComponent(branch)}`);
    const sha = existing.ok ? (await existing.json()).sha : undefined;
    const put = await ghFetch(env, filePath, { method: 'PUT', body: JSON.stringify({ message: `Admin upload: ${filePath}`, content: rawB64, branch, ...(sha ? { sha } : {}) }) });
    if (!put.ok) return jsonRes({ ok: false, error: `GitHub upload failed (${put.status}).` }, 502);
    return jsonRes({ ok: true, path: filePath, publicUrl: `./${filePath.replace(/^public\/site\//, '')}` });
  }

  return jsonRes({ ok: false, error: `Unknown action: ${action}` }, 400);
}
