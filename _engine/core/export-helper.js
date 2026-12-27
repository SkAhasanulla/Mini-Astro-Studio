// Shared 2-mode export helper for Sections, Widgets, X-Ray, and Section Lab.
import { fetchSectionHtml, getCachedSectionHtml } from './preview-loader.js';
import { getState, setExportFormat } from './state.js';
import { buildTokensCss, downloadFile, showToast } from './studio-helpers.js';

let activeCleanup = null;

export const EXPORT_MENU_CSS = `
.exp-menu{position:fixed;z-index:120;width:232px;padding:6px;border-radius:9px;background:#16233d;border:1px solid #38bdf8;box-shadow:0 14px 32px rgba(0,0,0,.42);display:flex;flex-direction:column;gap:4px;pointer-events:auto;}
.exp-menu.is-light{background:#fff;border-color:#1d4ed8;box-shadow:0 14px 32px rgba(15,23,42,.2);}
.exp-menu-item{width:100%;text-align:left;padding:8px 10px;border-radius:6px;border:1px solid transparent;background:transparent;color:#e2e8f0;font-family:inherit;cursor:pointer;display:flex;flex-direction:column;gap:2px;}
.exp-menu.is-light .exp-menu-item{color:#0f172a;}
.exp-menu-item strong{font-size:12px;font-weight:700;}
.exp-menu-sub{font-size:10.5px;color:#94a3b8;}
.exp-menu.is-light .exp-menu-sub{color:#475569;}
.exp-menu-item:hover,.exp-menu-item.is-default{background:rgba(56,189,248,.14);border-color:rgba(56,189,248,.45);}
.exp-menu.is-light .exp-menu-item:hover,.exp-menu.is-light .exp-menu-item.is-default{background:rgba(29,78,216,.1);border-color:rgba(29,78,216,.4);}
`;

async function fetchCssSafe(url) {
  try {
    const res = await fetch(url, { cache: 'no-store' });
    return res.ok ? await res.text() : '';
  } catch { return ''; }
}

function isWidgetItem(item) {
  return String(item?.id || '').startsWith('WDG-') || String(item?.file || '').startsWith('widgets/');
}

function escapeAttr(val) {
  return String(val ?? '').replaceAll('&', '&amp;').replaceAll('"', '&quot;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
}

export function buildVaultSnippetHtml(item, rawHtml) {
  const cleanHtml = String(rawHtml || '').trim();
  const surface = item?.surface || 'light';
  return [
    `<!-- Mini-Astro Vault Snippet: ${item.id} | ${item.name} -->`,
    '<!-- Mode: Reusable Vault Snippet (keeps var(--token, fallback) variables) -->',
    `<!-- Surface: ${surface} | Source: public/site/${item.file} -->`,
    cleanHtml
  ].join('\n') + '\n';
}

export function buildStandalonePreviewHtml(item, rawHtml, opts = {}) {
  const tokensCss = buildTokensCss(opts.tokensCss || '', opts.draftTokens || {});
  const baseCss = opts.baseCss || '';
  const surface = item?.surface || 'light';
  const title = escapeAttr(`${item.id}: ${item.name} — Standalone Preview`);
  const cardRadius = opts.draftTokens?.['--card-radius'];
  const radiusRule = cardRadius
    ? `\n[data-sec] .nw-card, [data-sec] .nw-hero-panel, [data-sec] .nw-contact-card, [data-sec] .nw-lab-card { border-radius: ${cardRadius}; }`
    : '';
  let bodyContent = String(rawHtml || '').trim();
  let extraCss = '';
  let wrapped;

  if (isWidgetItem(item)) {
    bodyContent = bodyContent
      .replace(/(class="na-pop-overlay"[^>]*?)\s+hidden\b/, '$1')
      .replace(/(class="na-help-card"[^>]*?)\s+hidden\b/, '$1');
    extraCss = '\nbody{min-height:100vh;background:var(--surface-muted,#f1f5f9);}'
      + '\n.ma-preview-note{max-width:520px;margin:40px auto;padding:20px 24px;border-radius:12px;background:#fff;border:1px solid #cbd5e1;color:#334155;font-family:var(--font-body,system-ui,sans-serif);font-size:14px;line-height:1.5;}'
      + '\n.ma-preview-note strong{display:block;color:#0f172a;margin-bottom:4px;}';
    wrapped = `<div class="ma-preview-note"><strong>Widget Standalone Preview (${escapeAttr(item.id)})</strong>This page embeds your current site colors so you can inspect the widget directly in any browser.</div>\n<div id="site-widgets-root">\n${bodyContent}\n</div>`;
  } else {
    wrapped = `<div data-sec="${escapeAttr(item.id)}" data-surface="${escapeAttr(surface)}">\n${bodyContent}\n</div>`;
  }

  return `<!DOCTYPE html><html lang="en"><head>
<meta charset="UTF-8" /><meta name="viewport" content="width=device-width, initial-scale=1.0" />
<title>${title}</title><!-- Mini-Astro Standalone Preview: ${item.id} | ${item.name} | surface=${surface} -->
<style id="site-tokens">\n${tokensCss}${radiusRule}\n</style>
<style id="site-base">\n${baseCss}${extraCss}\n</style>
</head><body>\n${wrapped}\n</body></html>\n`;
}

export async function exportItem(item, format = getState().exportFormat || 'preview') {
  const state = getState();
  let raw = getCachedSectionHtml(item.file);
  if (!raw && state.basePath) raw = await fetchSectionHtml(state.basePath, item.file);
  const mode = format === 'vault' ? 'vault' : 'preview';
  const baseName = (String(item?.file || item?.id || 'section').split('/').pop() || 'section.html').replace(/\.html$/i, '');
  if (mode === 'vault') {
    downloadFile(`${baseName}-vault.html`, buildVaultSnippetHtml(item, raw), 'text/html;charset=utf-8');
    showToast(`Downloaded ${baseName}-vault.html (Vault Snippet)`);
    return;
  }
  const tokensCss = state.baseTokensCss || (state.basePath ? await fetchCssSafe(`${state.basePath}/styles/tokens.css`) : '');
  const baseCss = state.basePath ? await fetchCssSafe(`${state.basePath}/styles/base.css`) : '';
  const html = buildStandalonePreviewHtml(item, raw, { tokensCss, baseCss, draftTokens: state.draftTokens || {} });
  downloadFile(`${baseName}-preview.html`, html, 'text/html;charset=utf-8');
  showToast(`Downloaded ${baseName}-preview.html (Standalone Preview)`);
}

export function closeExportMenu() {
  if (activeCleanup) { activeCleanup(); activeCleanup = null; }
}

export function renderExportSwitchMarkup(exportFormat = 'preview') {
  const mode = exportFormat === 'vault' ? 'vault' : 'preview';
  return `<div class="export-switch" role="group" aria-label="Default export format">
    <span class="export-switch-label">Export:</span>
    <button type="button" class="export-pill ${mode === 'preview' ? 'is-active' : ''}" data-export-format="preview" title="Full styled HTML page that opens cleanly in any browser">Preview</button>
    <button type="button" class="export-pill ${mode === 'vault' ? 'is-active' : ''}" data-export-format="vault" title="Clean reusable snippet keeping var(--token, fallback) variables">Vault</button>
  </div>`;
}

export function bindExportSwitch(container) {
  container.querySelectorAll('[data-export-format]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const next = btn.dataset.exportFormat === 'vault' ? 'vault' : 'preview';
      setExportFormat(next);
      showToast(next === 'vault' ? 'Default export: Vault Snippet' : 'Default export: Standalone Preview');
    });
  });
}

export function openExportMenu(anchorEl, item, rootNode) {
  closeExportMenu();
  const root = rootNode && rootNode.host ? rootNode : anchorEl.getRootNode();
  const container = root.querySelector?.('.studio-root, .layer') || root;
  if (!container?.appendChild) return;

  const isLight = getState().studioTheme === 'light';
  const current = getState().exportFormat || 'preview';
  const menu = document.createElement('div');
  menu.id = 'studio-export-menu';
  menu.className = `exp-menu${isLight ? ' is-light' : ''}`;
  menu.setAttribute('role', 'menu');
  menu.innerHTML = `
    <button type="button" class="exp-menu-item${current === 'preview' ? ' is-default' : ''}" role="menuitem" data-exp-opt="preview">
      <strong>Standalone Preview (.html)</strong>
      <span class="exp-menu-sub">Includes tokens.css, base.css &amp; surface</span>
    </button>
    <button type="button" class="exp-menu-item${current === 'vault' ? ' is-default' : ''}" role="menuitem" data-exp-opt="vault">
      <strong>Vault Snippet (.html)</strong>
      <span class="exp-menu-sub">Reusable HTML with var(--token) fallbacks</span>
    </button>`;
  container.appendChild(menu);

  const rect = anchorEl.getBoundingClientRect();
  menu.style.left = `${Math.min(Math.max(8, rect.right - 232), window.innerWidth - 240)}px`;
  menu.style.top = `${rect.bottom + 112 > window.innerHeight ? Math.max(8, rect.top - 110) : rect.bottom + 6}px`;

  const onDocClick = (e) => {
    const path = e.composedPath?.() || [];
    if (!path.includes(menu) && !path.includes(anchorEl)) closeExportMenu();
  };
  const onKey = (e) => { if (e.key === 'Escape') closeExportMenu(); };
  menu.querySelectorAll('[data-exp-opt]').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const fmt = btn.dataset.expOpt;
      closeExportMenu();
      exportItem(item, fmt);
    });
  });

  setTimeout(() => document.addEventListener('pointerdown', onDocClick, true), 0);
  document.addEventListener('keydown', onKey);
  activeCleanup = () => {
    document.removeEventListener('pointerdown', onDocClick, true);
    document.removeEventListener('keydown', onKey);
    menu.remove();
  };
}
