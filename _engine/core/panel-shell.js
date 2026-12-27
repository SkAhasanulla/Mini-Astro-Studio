// Mounts the Mini-Astro Studio UI strictly inside a Shadow DOM boundary.
import { on } from './bus.js';
import { PANEL_STYLES } from './panel-styles.js';
import {
  STUDIO_TABS,
  renderPlaceholderTab,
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

// Public hook API for Step 2 modules (mod-01-theme.js to mod-06-github.js).
export function registerTabModule(tabId, renderFn) {
  if (typeof renderFn !== 'function') return;
  tabModules.set(tabId, renderFn);
  if (shadowRoot) {
    renderPanelBody(getState());
  }
}

function renderPanelBody(state) {
  const bodyEl = shadowRoot?.querySelector('[data-panel-body]');
  if (!bodyEl) return;

  const tabMeta = STUDIO_TABS.find((t) => t.id === state.activeTab) || STUDIO_TABS[0];
  const customRenderer = tabModules.get(tabMeta.id);
  const showHelp = openHelpTab === tabMeta.id;

  if (customRenderer) {
    bodyEl.innerHTML = showHelp
      ? `<div class="tooltip-box" role="note">${tabMeta.help}</div><div data-module-slot></div>`
      : `<div data-module-slot></div>`;
    const slot = bodyEl.querySelector('[data-module-slot]');
    customRenderer(slot, state);
    return;
  }

  bodyEl.innerHTML = renderPlaceholderTab(tabMeta, state, showHelp);
}

function renderShell(state, onHealthCheck) {
  if (!shadowRoot) return;
  const rootClass = state.studioTheme === 'light' ? 'studio-root theme-light' : 'studio-root';
  const sidebarClass = state.sidebarOpen ? 'sidebar' : 'sidebar is-collapsed';

  shadowRoot.innerHTML = `
    <style>${PANEL_STYLES}</style>
    <div class="${rootClass}">
      ${renderToolbarMarkup(state)}
      <aside class="${sidebarClass}" aria-label="Studio settings sidebar">
        ${renderTabsMarkup(state.activeTab)}
        <div class="panel-body" data-panel-body></div>
      </aside>
    </div>
  `;

  renderPanelBody(state);
  bindEvents(onHealthCheck);
}

function bindEvents(onHealthCheck) {
  if (!shadowRoot) return;

  const select = shadowRoot.querySelector('[data-action="page-select"]');
  if (select) {
    select.addEventListener('change', (event) => {
      setPage(event.target.value);
    });
  }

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

  shadowRoot.querySelectorAll('[data-action="help"]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const targetId = btn.dataset.value;
      openHelpTab = openHelpTab === targetId ? null : targetId;
      setActiveTab(targetId);
    });
  });

  const xrayBtn = shadowRoot.querySelector('[data-action="xray"]');
  if (xrayBtn) xrayBtn.addEventListener('click', toggleXray);

  const themeBtn = shadowRoot.querySelector('[data-action="theme"]');
  if (themeBtn) themeBtn.addEventListener('click', toggleStudioTheme);

  const sidebarBtn = shadowRoot.querySelector('[data-action="sidebar"]');
  if (sidebarBtn) sidebarBtn.addEventListener('click', toggleSidebar);

  const healthBtn = shadowRoot.querySelector('[data-action="health"]');
  if (healthBtn && onHealthCheck) {
    healthBtn.addEventListener('click', onHealthCheck);
  }
}

export function mountPanelShell(hostElement, options = {}) {
  if (!hostElement) {
    throw new Error('Studio shell mount element was not found.');
  }

  shadowRoot = hostElement.shadowRoot || hostElement.attachShadow({ mode: 'open' });
  const redraw = () => renderShell(getState(), options.onHealthCheck);

  on('state:change', redraw);
  redraw();

  return { registerTabModule, redraw };
}
