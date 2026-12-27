// Main boot script for Mini-Astro Studio (Step 1 Core Foundation).
import * as bus from './bus.js';
import { mountPanelShell, registerTabModule } from './panel-shell.js';
import { loadSiteConfig, renderPreview, syncPreviewXray } from './preview-loader.js';
import { getState, setHealth } from './state.js';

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

  if (workspace) {
    workspace.classList.toggle('is-desktop', state.viewport === 'desktop');
  }
  if (frameWrap) {
    frameWrap.style.width = VIEWPORT_WIDTHS[state.viewport] || '100%';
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

  const runHealthCheck = async () => {
    try {
      await loadSiteConfig();
      await refreshPreview();
    } catch (error) {
      console.error('[Studio] Health check failed:', error);
    }
  };

  // Mount Studio UI inside Shadow DOM immediately.
  mountPanelShell(shellHost, { onHealthCheck: runHealthCheck });
  syncHostLayout(getState());

  // React to state events cleanly.
  bus.on('page:change', refreshPreview);
  bus.on('viewport:change', ({ state }) => syncHostLayout(state));
  bus.on('theme:change', ({ state }) => syncHostLayout(state));
  bus.on('sidebar:change', ({ state }) => syncHostLayout(state));
  bus.on('xray:change', ({ state }) => syncPreviewXray(previewFrame, state.xrayEnabled));

  // Load client website config and render first preview.
  try {
    await loadSiteConfig();
    await refreshPreview();
  } catch (error) {
    console.error('[Studio] Startup failed:', error);
  }

  // Expose tiny clean API for Step 2 modules.
  window.MiniAstroStudio = {
    bus,
    getState,
    registerTabModule,
    refreshPreview
  };
}

bootStudio();
