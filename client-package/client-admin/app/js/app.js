// Client Admin App Boot: Session Gate, Light/Dark Switch, Tab Router, Unsaved Tracker & Toasts.
import {
  CONTENT_FILES,
  checkSession,
  enableDemoMode,
  isDemoMode,
  login,
  logout,
  readContent,
  saveContent
} from './api.js';
import { renderEventsTab } from './tab-events.js';
import { renderFormsPublishTab } from './tab-forms-publish.js';
import { renderMenuWidgetsTab } from './tab-menu-widgets.js';
import { renderNoticesTab } from './tab-notices.js';
import { renderPostsTab } from './tab-posts.js';

const THEME_KEY = 'ma_admin_theme';
const TABS = {
  notices: renderNoticesTab,
  events: renderEventsTab,
  posts: renderPostsTab,
  menu: renderMenuWidgetsTab,
  forms: renderFormsPublishTab
};

const state = { activeTab: 'notices', data: {}, dirty: new Set(), theme: 'light' };
let toastTimer = null;

const $ = (id) => document.getElementById(id);

function showToast(msg) {
  const el = $('toast');
  if (!el) return;
  el.textContent = msg;
  el.classList.add('is-visible');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove('is-visible'), 2500);
}

function applyTheme(theme) {
  state.theme = theme === 'dark' ? 'dark' : 'light';
  document.body.setAttribute('data-theme', state.theme);
  try { localStorage.setItem(THEME_KEY, state.theme); } catch { /* ignore */ }
  const label = state.theme === 'light' ? 'Dark Mode' : 'Light Mode';
  if ($('theme-toggle')) $('theme-toggle').textContent = label;
  if ($('login-theme-btn')) $('login-theme-btn').textContent = label;
}

function updateBadges() {
  const badge = $('mode-badge');
  const demo = isDemoMode();
  badge.textContent = demo ? 'Demo Mode' : 'Live Mode';
  badge.className = `pill ${demo ? 'pill-demo' : 'pill-live'}`;
  $('demo-banner').hidden = !demo;
  $('dirty-badge').hidden = state.dirty.size === 0;
  $('dirty-badge').textContent = `${state.dirty.size} Unsaved`;
  const siteName = state.data.menu?.brand?.name || 'Website Admin';
  $('top-site-name').textContent = siteName;
}

const ctx = {
  get data() { return state.data; },
  get dirty() { return state.dirty; },
  toast: showToast,
  updateData(key, value) {
    state.data[key] = value;
    state.dirty.add(key);
    updateBadges();
  },
  async saveKey(key) {
    try {
      await saveContent(key, state.data[key], `Admin update: ${key}.json`);
      state.dirty.delete(key);
      updateBadges();
      showToast(isDemoMode() ? `Saved ${key}.json locally (Demo Mode).` : `Saved ${key}.json! Live site rebuilds in ~15–30s.`);
      if (state.activeTab === 'forms') renderActiveTab();
    } catch (err) {
      showToast(`Save failed: ${err.message}`);
    }
  },
  async saveAll() {
    const keys = [...state.dirty];
    if (!keys.length) return;
    let saved = 0;
    for (const key of keys) {
      try {
        await saveContent(key, state.data[key], `Admin publish: ${key}.json`);
        state.dirty.delete(key);
        saved++;
      } catch (err) {
        showToast(`Failed on ${key}.json: ${err.message}`);
        break;
      }
    }
    updateBadges();
    renderActiveTab();
    if (saved) showToast(isDemoMode() ? `Saved ${saved} file(s) in browser Demo Mode.` : `Published ${saved} file(s)! Rebuild takes ~15–30s.`);
  }
};

function renderActiveTab() {
  document.querySelectorAll('.tab-btn').forEach((btn) => btn.classList.toggle('is-active', btn.dataset.tab === state.activeTab));
  const renderer = TABS[state.activeTab] || TABS.notices;
  renderer($('tab-content'), ctx);
}

async function enterDashboard() {
  $('login-view').hidden = true;
  $('app-view').hidden = false;
  $('tab-content').innerHTML = '<div class="card"><p class="muted">Loading website content...</p></div>';
  const keys = Object.keys(CONTENT_FILES);
  const loaded = await Promise.all(keys.map(async (k) => [k, await readContent(k)]));
  for (const [k, v] of loaded) state.data[k] = v;
  state.dirty.clear();
  updateBadges();
  renderActiveTab();
}

function showLoginError(msg) {
  const el = $('login-error');
  el.textContent = msg;
  el.hidden = !msg;
}

async function boot() {
  try { applyTheme(localStorage.getItem(THEME_KEY) || 'light'); } catch { applyTheme('light'); }

  const toggleTheme = () => applyTheme(state.theme === 'light' ? 'dark' : 'light');
  $('theme-toggle').addEventListener('click', toggleTheme);
  $('login-theme-btn').addEventListener('click', toggleTheme);

  document.querySelectorAll('.tab-btn').forEach((btn) => btn.addEventListener('click', () => {
    state.activeTab = btn.dataset.tab;
    renderActiveTab();
  }));

  $('logout-btn').addEventListener('click', async () => {
    try { await logout(); } catch { /* ignore */ }
    state.dirty.clear();
    $('app-view').hidden = true;
    $('login-view').hidden = false;
    $('login-pass').value = '';
    showToast('Signed out.');
  });

  $('login-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    showLoginError('');
    const btn = $('login-submit');
    btn.disabled = true;
    try {
      await login($('login-user').value.trim(), $('login-pass').value);
      await enterDashboard();
    } catch (err) {
      showLoginError(err.unreachable ? 'Live /api/admin is not reachable here. Use Preview Demo Mode below.' : err.message);
    } finally {
      btn.disabled = false;
    }
  });

  $('demo-enter').addEventListener('click', async () => {
    enableDemoMode();
    await enterDashboard();
    showToast('Entered Preview Demo Mode.');
  });

  const session = await checkSession();
  if (session.reachable && session.authenticated) {
    await enterDashboard();
  } else if (!session.reachable) {
    $('demo-box').hidden = false;
  } else {
    $('demo-box').hidden = true;
  }
}

boot();
