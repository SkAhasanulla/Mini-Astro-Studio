// Central studio state store. Saved preferences live in localStorage.
import { emit } from './bus.js';

const THEME_STORAGE_KEY = 'mini-astro-studio-theme';

function loadSavedTheme() {
  try {
    const saved = window.localStorage.getItem(THEME_STORAGE_KEY);
    return saved === 'light' ? 'light' : 'dark';
  } catch {
    return 'dark';
  }
}

function saveTheme(theme) {
  try {
    window.localStorage.setItem(THEME_STORAGE_KEY, theme);
  } catch {
    // Ignore storage limits or blocked access in private tabs.
  }
}

const store = {
  page: 'home',
  viewMode: 'site', // 'site' | 'lab'
  viewport: 'desktop', // 'desktop' | 'tablet' | 'mobile'
  studioTheme: loadSavedTheme(), // 'dark' | 'light'
  xrayEnabled: false,
  sidebarOpen: true,
  activeTab: 'theme',
  siteConfig: null,
  basePath: '',
  healthStatus: 'ok', // 'ok' | 'warning' | 'error'
  healthMessage: 'Health OK',
  lastError: null
};

export function getState() {
  return { ...store };
}

export function setState(patch, eventName = 'state:change') {
  const prev = { ...store };
  Object.assign(store, patch);

  if (patch.studioTheme && patch.studioTheme !== prev.studioTheme) {
    saveTheme(store.studioTheme);
  }

  emit(eventName, { state: getState(), prev, patch });
  if (eventName !== 'state:change') {
    emit('state:change', { state: getState(), prev, patch });
  }
}

export function setPage(slug) {
  if (!slug) return;
  const isLab = slug === 'lab';
  setState(
    {
      page: slug,
      viewMode: isLab ? 'lab' : 'site'
    },
    'page:change'
  );
}

export function setViewMode(mode) {
  if (mode === 'lab') {
    setState({ viewMode: 'lab', page: 'lab' }, 'page:change');
    return;
  }
  const nextPage = store.page === 'lab' ? 'home' : store.page;
  setState({ viewMode: 'site', page: nextPage }, 'page:change');
}

export function setViewport(viewport) {
  setState({ viewport }, 'viewport:change');
}

export function toggleStudioTheme() {
  const next = store.studioTheme === 'dark' ? 'light' : 'dark';
  setState({ studioTheme: next }, 'theme:change');
}

export function toggleXray() {
  setState({ xrayEnabled: !store.xrayEnabled }, 'xray:change');
}

export function toggleSidebar() {
  setState({ sidebarOpen: !store.sidebarOpen }, 'sidebar:change');
}

export function setActiveTab(tabId) {
  setState({ activeTab: tabId }, 'tab:change');
}

export function setHealth(status, message, error = null) {
  setState(
    {
      healthStatus: status,
      healthMessage: message,
      lastError: error
    },
    'health:change'
  );
}
