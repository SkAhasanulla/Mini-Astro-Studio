// Central studio state store. Saved preferences & drafts live in localStorage.
import { emit } from './bus.js';

const THEME_STORAGE_KEY = 'mini-astro-studio-theme';
const DRAFT_TOKENS_KEY = 'mini-astro-draft-tokens';
const EXPORT_FORMAT_KEY = 'mini-astro-export-format';

function readStorage(key, fallback) {
  try {
    const val = window.localStorage.getItem(key);
    return val ?? fallback;
  } catch {
    return fallback;
  }
}

function writeStorage(key, value) {
  try {
    window.localStorage.setItem(key, value);
  } catch {
    // Ignore storage limits or blocked access in private tabs.
  }
}

function loadDraftTokens() {
  try {
    const raw = readStorage(DRAFT_TOKENS_KEY, '{}');
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

const store = {
  page: 'home',
  viewMode: 'site', // 'site' | 'lab'
  viewport: 'desktop', // 'desktop' | 'tablet' | 'mobile'
  studioTheme: readStorage(THEME_STORAGE_KEY, 'dark') === 'light' ? 'light' : 'dark',
  xrayEnabled: false,
  sidebarOpen: true,
  activeTab: 'theme',
  siteConfig: null,
  basePath: '',
  baseTokensCss: '',
  baseTokens: {},
  draftTokens: loadDraftTokens(),
  sectionDrafts: {}, // { [pageSlug]: { order?: string[], items?: { [id]: { enabled?, surface? } } } }
  labThemeLock: false,
  enableAdminDraft: false,
  exportFormat: readStorage(EXPORT_FORMAT_KEY, 'preview') === 'vault' ? 'vault' : 'preview',
  activeSectionId: null,
  healthStatus: 'ok', // 'ok' | 'warning' | 'error'
  healthMessage: 'Health OK',
  healthIssues: [],
  failedSections: [],
  lastError: null
};

export function getState() {
  return { ...store };
}

export function setState(patch, eventName = 'state:change') {
  const prev = { ...store };
  Object.assign(store, patch);

  if (patch.studioTheme && patch.studioTheme !== prev.studioTheme) {
    writeStorage(THEME_STORAGE_KEY, store.studioTheme);
  }
  if (patch.draftTokens) {
    writeStorage(DRAFT_TOKENS_KEY, JSON.stringify(store.draftTokens));
  }
  if (patch.exportFormat) {
    writeStorage(EXPORT_FORMAT_KEY, store.exportFormat);
  }

  emit(eventName, { state: getState(), prev, patch });
  if (eventName !== 'state:change') {
    emit('state:change', { state: getState(), prev, patch });
  }
}

export function setPage(slug) {
  if (!slug) return;
  setState({ page: slug, viewMode: slug === 'lab' ? 'lab' : 'site' }, 'page:change');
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
  setState({ studioTheme: store.studioTheme === 'dark' ? 'light' : 'dark' }, 'theme:change');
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

export function updateDraftTokens(tokenPatch, rerenderPanel = false) {
  const next = { ...store.draftTokens, ...tokenPatch };
  store.draftTokens = next;
  writeStorage(DRAFT_TOKENS_KEY, JSON.stringify(next));
  emit('tokens:draft', { state: getState(), patch: tokenPatch });
  if (rerenderPanel) emit('state:change', { state: getState(), patch: { draftTokens: next } });
}

export function resetDraftTokens(keys = null) {
  if (!keys) {
    store.draftTokens = {};
  } else {
    const next = { ...store.draftTokens };
    for (const k of keys) delete next[k];
    store.draftTokens = next;
  }
  writeStorage(DRAFT_TOKENS_KEY, JSON.stringify(store.draftTokens));
  emit('tokens:draft', { state: getState(), reset: true });
  emit('state:change', { state: getState(), patch: { draftTokens: store.draftTokens } });
}

export function setSectionDraft(pageSlug, updater) {
  const current = store.sectionDrafts[pageSlug] || {};
  const nextDraft = updater({ ...current, items: { ...(current.items || {}) } });
  const nextAll = { ...store.sectionDrafts, [pageSlug]: nextDraft };
  setState({ sectionDrafts: nextAll }, 'sections:change');
}

export function setLabThemeLock(locked) {
  setState({ labThemeLock: Boolean(locked) }, 'lab:theme-lock');
}

export function setEnableAdminDraft(enabled) {
  setState({ enableAdminDraft: Boolean(enabled) }, 'admin:toggle');
}

export function setExportFormat(format) {
  const next = format === 'vault' ? 'vault' : 'preview';
  setState({ exportFormat: next }, 'export:format');
}

export function setActiveSection(sectionId, scroll = false) {
  const next = sectionId || null;
  store.activeSectionId = next;
  emit('section:active', { id: next, scroll, state: getState() });
}

export function setHealth(status, message, error = null, issues = []) {
  setState(
    { healthStatus: status, healthMessage: message, healthIssues: issues, lastError: error },
    'health:change'
  );
}
