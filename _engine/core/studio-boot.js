// Main boot script for Mini-Astro Studio (Step 2 Core + Modular Extensions).
import * as bus from './bus.js';
import { mountPanelShell, registerTabModule } from './panel-shell.js';
import { loadSiteConfig, renderPreview, syncPreviewXray } from './preview-loader.js';
import { getState, setHealth, toggleSidebar, toggleXray } from './state.js';
import { applyDraftTokensToFrame, showToast } from './studio-helpers.js';
import { initThemeModule } from '../modules/mod-01-theme.js';
import { initLayoutModule } from '../modules/mod-02-layout.js';
import { initSectionsModule } from '../modules/mod-03-sections.js';
import { initXrayOverlay } from '../modules/mod-03-xray.js';
import { initFormsModule } from '../modules/mod-04-forms.js';
import { initExportModule, runFullHealthChecks } from '../modules/mod-05-export.js';

const VIEWPORT_WIDTHS = {
  desktop: '100%',
  tablet: '768px',
  mobile: '375px'
};

function syncHostLayout(state) {
  const workspace = document.getElementById('preview-workspace');
  const frameWrap = document.getElementById('preview-frame-wrap');

  document.body.classList.toggle('studio-theme-light', state.studioTheme === 'light');
  document.body.classList.toggle('studio-theme-dark', state.studioTheme === 'dark');
  document.body.classList.toggle('sidebar-collapsed', !state.sidebarOpen);

  if (workspace) workspace.classList.toggle('is-desktop', state.viewport === 'desktop');
  if (frameWrap) frameWrap.style.width = VIEWPORT_WIDTHS[state.viewport] || '100%';
}

function handleShortcut(event) {
  if (!event.ctrlKey || !event.shiftKey) return;
  const key = event.key.toLowerCase();
  if (key === 'd') {
    event.preventDefault();
    toggleXray();
    showToast(getState().xrayEnabled ? 'X-Ray ON' : 'X-Ray OFF');
  } else if (key === 't') {
    event.preventDefault();
    toggleSidebar();
  }
}

async function bootStudio() {
  const shellHost = document.getElementById('studio-shell');
  const previewFrame = document.getElementById('preview-frame');

  const refreshPreview = async () => {
    try {
      await renderPreview(previewFrame, getState());
    } catch (error) {
      setHealth('error', 'Render Error', error);
    }
  };

  const handleHealthClick = async () => {
    try {
      await loadSiteConfig();
      await refreshPreview();
      setTimeout(() => runFullHealthChecks(getState()), 120);
    } catch (error) {
      console.error('[Studio] Health check failed:', error);
    }
  };

  // Mount Studio UI inside Shadow DOM and register Step 2 modules.
  mountPanelShell(shellHost, { onHealthCheck: handleHealthClick });
  initThemeModule();
  initLayoutModule();
  initSectionsModule();
  initFormsModule();
  initExportModule();
  initXrayOverlay(previewFrame);
  syncHostLayout(getState());

  // Bind global keyboard shortcuts on host page and inside preview iframe.
  window.addEventListener('keydown', handleShortcut);
  bus.on('preview:ready', ({ frame }) => {
    frame.contentWindow?.addEventListener('keydown', handleShortcut);
    runFullHealthChecks(getState());
  });

  // React to state events cleanly.
  bus.on('page:change', refreshPreview);
  bus.on('sections:change', refreshPreview);
  bus.on('lab:theme-lock', refreshPreview);
  bus.on('tokens:draft', ({ state }) => {
    const apply = state.viewMode !== 'lab' || state.labThemeLock;
    applyDraftTokensToFrame(previewFrame, state.draftTokens, apply);
  });
  bus.on('viewport:change', ({ state }) => syncHostLayout(state));
  bus.on('theme:change', ({ state }) => syncHostLayout(state));
  bus.on('sidebar:change', ({ state }) => syncHostLayout(state));
  bus.on('xray:change', ({ state }) => syncPreviewXray(previewFrame, state.xrayEnabled));

  try {
    await loadSiteConfig();
    await refreshPreview();
  } catch (error) {
    console.error('[Studio] Startup failed:', error);
  }

  window.MiniAstroStudio = {
    bus,
    getState,
    registerTabModule,
    refreshPreview,
    runHealthChecks: runFullHealthChecks
  };
}

bootStudio();
