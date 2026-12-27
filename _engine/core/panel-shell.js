// Mounts the Mini-Astro Studio UI strictly inside a Shadow DOM boundary.
import { on } from './bus.js';
import { PANEL_MODULE_STYLES } from './panel-module-styles.js';
import { PANEL_STYLES } from './panel-styles.js';
import {
  STUDIO_TABS,
  renderPlaceholderTab,
  renderTabHeaderMarkup,
  renderTabsMarkup,
  renderToolbarMarkup
} from './panel-template.js';
import {
  getState,
  setActiveTab,
  setPage,
  setViewMode,
  setViewport,
  toggleSidebar,
  toggleStudioTheme,
  toggleXray
} from './state.js';

const tabModules = new Map();
let shadowRoot = null;
let openHelpTab = null;
let toastTimer = null;

// Public hook API for modules (mod-01-theme.js to mod-05-export.js).
export function registerTabModule(tabId, renderFn) {
  if (typeof renderFn !== 'function') return;
  tabModules.set(tabId, renderFn);
  if (shadowRoot) renderPanelBody(getState());
}

function showShadowToast(message) {
  const el = shadowRoot?.querySelector('[data-toast]');
  if (!el) return;
  el.textContent = message;
  el.classList.add('is-visible');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove('is-visible'), 2200);
}

function renderPanelBody(state) {
  const bodyEl = shadowRoot?.querySelector('[data-panel-body]');
  if (!bodyEl) return;

  const tabMeta = STUDIO_TABS.find((t) => t.id === state.activeTab) || STUDIO_TABS[0];
  const customRenderer = tabModules.get(tabMeta.id);
  const showHelp = openHelpTab === tabMeta.id;
  const headerHtml = renderTabHeaderMarkup(tabMeta, showHelp);

  if (customRenderer) {
    bodyEl.innerHTML = `${headerHtml}<div data-module-slot></div>`;
    bindHelpButton();
    const slot = bodyEl.querySelector('[data-module-slot]');
    customRenderer(slot, state);
    return;
  }

  bodyEl.innerHTML = `${headerHtml}${renderPlaceholderTab(tabMeta, state)}`;
  bindHelpButton();
}

function bindHelpButton() {
  shadowRoot?.querySelector('[data-action="help"]')?.addEventListener('click', (e) => {
    const targetId = e.currentTarget.dataset.value;
    openHelpTab = openHelpTab === targetId ? null : targetId;
    renderPanelBody(getState());
  });
}

function renderShell(state, onHealthCheck) {
  if (!shadowRoot) return;
  const rootClass = state.studioTheme === 'light' ? 'studio-root theme-light' : 'studio-root';
  const sidebarClass = state.sidebarOpen ? 'sidebar' : 'sidebar is-collapsed';

  shadowRoot.innerHTML = `
    <style>${PANEL_STYLES}\n${PANEL_MODULE_STYLES}</style>
    <div class="${rootClass}">
      ${renderToolbarMarkup(state)}
      <aside class="${sidebarClass}" aria-label="Studio settings sidebar">
        ${renderTabsMarkup(state.activeTab)}
        <div class="panel-body" data-panel-body></div>
      </aside>
      <div class="toast" data-toast role="status" aria-live="polite"></div>
    </div>
  `;

  renderPanelBody(state);
  bindEvents(onHealthCheck);
}

function updateHealthBadge(state) {
  const btn = shadowRoot?.querySelector('[data-action="health"]');
  if (!btn) return;
  btn.textContent = state.healthMessage;
  btn.classList.toggle('is-error', state.healthStatus === 'error');
  btn.classList.toggle('is-warning', state.healthStatus === 'warning');
}

function bindEvents(onHealthCheck) {
  if (!shadowRoot) return;

  const select = shadowRoot.querySelector('[data-action="page-select"]');
  if (select) select.addEventListener('change', (e) => setPage(e.target.value));

  shadowRoot.querySelectorAll('[data-action="mode"]').forEach((btn) => {
    btn.addEventListener('click', () => setViewMode(btn.dataset.value));
  });
  shadowRoot.querySelectorAll('[data-action="viewport"]').forEach((btn) => {
    btn.addEventListener('click', () => setViewport(btn.dataset.value));
  });
  shadowRoot.querySelectorAll('[data-action="tab"]').forEach((btn) => {
    btn.addEventListener('click', () => {
      openHelpTab = null;
      setActiveTab(btn.dataset.value);
    });
  });

  shadowRoot.querySelector('[data-action="xray"]')?.addEventListener('click', toggleXray);
  shadowRoot.querySelector('[data-action="theme"]')?.addEventListener('click', toggleStudioTheme);
  shadowRoot.querySelector('[data-action="sidebar"]')?.addEventListener('click', toggleSidebar);
  if (onHealthCheck) {
    shadowRoot.querySelector('[data-action="health"]')?.addEventListener('click', onHealthCheck);
  }
}

export function mountPanelShell(hostElement, options = {}) {
  if (!hostElement) throw new Error('Studio shell mount element was not found.');

  shadowRoot = hostElement.shadowRoot || hostElement.attachShadow({ mode: 'open' });
  const redraw = () => renderShell(getState(), options.onHealthCheck);

  on('state:change', (payload) => {
    // Skip full shell redraw for lightweight health-only updates to preserve input focus.
    const keys = Object.keys(payload?.patch || {});
    if (keys.length && keys.every((k) => ['healthStatus', 'healthMessage', 'healthIssues', 'lastError'].includes(k))) {
      updateHealthBadge(getState());
      return;
    }
    if (keys.length && keys.every((k) => ['baseTokensCss', 'baseTokens', 'failedSections', 'exportFormat', 'activeSectionId'].includes(k))) {
      return;
    }
    redraw();
  });
  on('toast:show', ({ message }) => showShadowToast(message));
  on('health:change', ({ state }) => updateHealthBadge(state));
  redraw();

  return { registerTabModule, redraw, showToast: showShadowToast };
}
