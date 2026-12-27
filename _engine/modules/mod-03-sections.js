// Tab 3 Module: Section List, Enable/Disable, Reorder, 5-Surface Switch, Focus & Safe Export.
import { registerTabModule } from '../core/panel-shell.js';
import {
  fetchSectionHtml,
  getCachedSectionHtml,
  getEffectiveSections
} from '../core/preview-loader.js';
import { getState, setSectionDraft } from '../core/state.js';
import {
  buildSafePrompt,
  buildSectionExportHtml,
  copyText,
  downloadFile,
  escapeHtml,
  showToast
} from '../core/studio-helpers.js';
import { bindLabControls, renderLabControlsMarkup } from './mod-04-lab.js';

const SURFACES = ['light', 'muted', 'dark', 'brand', 'custom'];

function focusSectionInPreview(sectionId) {
  const frame = document.getElementById('preview-frame');
  const el = frame?.contentDocument?.querySelector(`[data-sec="${sectionId}"]`);
  if (!el) {
    showToast('Enable this section to focus it');
    return;
  }
  el.scrollIntoView({ behavior: 'smooth', block: 'center' });
  const prevOutline = el.style.outline;
  const prevOffset = el.style.outlineOffset;
  el.style.outline = '3px solid #38bdf8';
  el.style.outlineOffset = '-3px';
  setTimeout(() => {
    el.style.outline = prevOutline;
    el.style.outlineOffset = prevOffset;
  }, 1100);
}

async function exportSection(section) {
  const state = getState();
  let raw = getCachedSectionHtml(section.file);
  if (!raw && state.basePath) {
    raw = await fetchSectionHtml(state.basePath, section.file);
  }
  const fileName = section.file.split('/').pop() || `${section.id.toLowerCase()}.html`;
  downloadFile(fileName, buildSectionExportHtml(section, raw), 'text/html;charset=utf-8');
}

function buildConfigPrompt(state) {
  const { page, siteConfig, sectionDrafts } = state;
  const { shared, pageSections } = getEffectiveSections(siteConfig, page, sectionDrafts);
  const summary = [...shared, ...pageSections].map(
    (s) => `- ${s.id} (${s.name}): enabled=${s.enabled}, surface="${s.surface}"`
  );
  const order = pageSections.map((s) => s.id).join(' -> ');
  return [
    '[MODE: SITE-EDIT | STRICT FIREWALL]',
    'Target ONLY: public/site/site.config.json',
    'DO NOT modify _engine/, client-admin/, or any section HTML files.',
    `Update page "${page}" section order to: ${order}`,
    'Apply these enabled/surface settings:',
    ...summary
  ].join('\n');
}

function renderRow(section, idx, total) {
  const surfaceOpts = SURFACES.map(
    (s) => `<option value="${s}" ${section.surface === s ? 'selected' : ''}>${s[0].toUpperCase() + s.slice(1)}</option>`
  ).join('');
  const orderBtns = section.isShared
    ? '<span class="badge-tag badge-muted">Shared</span>'
    : `<button type="button" class="btn btn-sm" data-move="up" data-id="${escapeHtml(section.id)}" ${idx === 0 ? 'disabled' : ''} title="Move up">↑</button>
       <button type="button" class="btn btn-sm" data-move="down" data-id="${escapeHtml(section.id)}" ${idx === total - 1 ? 'disabled' : ''} title="Move down">↓</button>`;

  return `
    <div class="sec-item">
      <div class="sec-head">
        <button type="button" class="sec-title" data-focus="${escapeHtml(section.id)}" title="Click to focus in preview">
          ${escapeHtml(section.id)}: ${escapeHtml(section.name)}
        </button>
        <label class="sec-toggle">
          <input type="checkbox" data-toggle="${escapeHtml(section.id)}" ${section.enabled ? 'checked' : ''} />
          On
        </label>
      </div>
      <div class="sec-sub">${escapeHtml(section.file)}</div>
      <div class="sec-controls">
        <select class="select" data-surface="${escapeHtml(section.id)}" aria-label="Surface for ${escapeHtml(section.id)}">
          ${surfaceOpts}
        </select>
        ${orderBtns}
      </div>
      <div class="btn-row" style="margin-top:2px">
        <button type="button" class="btn btn-sm" data-copy-id="${escapeHtml(section.id)}">📋 ID</button>
        <button type="button" class="btn btn-sm btn-accent" data-safe-prompt="${escapeHtml(section.id)}">🛡️ Safe Prompt</button>
        <button type="button" class="btn btn-sm" data-export="${escapeHtml(section.id)}">⬇️ Export</button>
      </div>
    </div>
  `;
}

function renderSectionsTab(container, state) {
  const isLab = state.viewMode === 'lab';
  const targetSlug = isLab ? (state.siteConfig?.pages?.find((p) => p.isLab)?.slug || 'lab') : state.page;
  const { shared, pageSections, page } = getEffectiveSections(state.siteConfig, targetSlug, state.sectionDrafts);
  const allList = isLab ? pageSections : [...shared, ...pageSections];
  const byId = new Map(allList.map((s) => [s.id, s]));

  const listHtml = isLab
    ? pageSections.map((s, i) => renderRow(s, i, pageSections.length)).join('')
    : shared.map((s) => renderRow(s, 0, 1)).join('') +
      pageSections.map((s, i) => renderRow(s, i, pageSections.length)).join('');

  const widgets = state.siteConfig?.widgets || [];
  const widgetById = new Map(widgets.map((w) => [w.id, w]));
  const widgetsHtml = widgets.length
    ? widgets.map((w) => `
      <div class="sec-item">
        <div class="sec-head"><strong>${escapeHtml(w.id)}: ${escapeHtml(w.name)}</strong><span class="badge-tag badge-muted">${w.enabled === false ? 'Off' : 'On'}</span></div>
        <p style="margin:0;font-size:11px;color:var(--st-muted);">${escapeHtml(w.purpose || '')}</p>
        <div class="btn-row" style="margin-top:2px">
          <button type="button" class="btn btn-sm btn-accent" data-w-prev="${escapeHtml(w.id)}">👁️ Preview</button>
          <button type="button" class="btn btn-sm" data-w-sp="${escapeHtml(w.id)}">🛡️ Safe Prompt</button>
          <button type="button" class="btn btn-sm" data-w-exp="${escapeHtml(w.id)}">⬇️ Export</button>
        </div>
      </div>`).join('')
    : '<p>No widgets registered in site.config.json.</p>';

  container.innerHTML = `
    <div class="mod-stack">
      ${isLab ? renderLabControlsMarkup(state) : ''}
      <div class="card control-group">
        <div class="card-head"><h3>${escapeHtml(page?.label || 'Page')} Sections</h3><span class="badge-tag badge-muted">${allList.length}</span></div>
        ${listHtml}
        <button type="button" class="btn btn-sm btn-accent" data-copy-config-prompt>✨ Copy Config Prompt</button>
      </div>
      <div class="card control-group">
        <div class="card-head"><h3>Popups & Floating Widgets</h3><span class="badge-tag">${widgets.length}</span></div>
        ${widgetsHtml}
      </div>
    </div>
  `;

  if (isLab) bindLabControls(container);

  const onAll = (sel, evt, fn) => container.querySelectorAll(sel).forEach((el) => el.addEventListener(evt, () => fn(el)));
  onAll('[data-focus]', 'click', (el) => focusSectionInPreview(el.dataset.focus));
  onAll('[data-toggle]', 'change', (el) => setSectionDraft(targetSlug, (d) => { d.items[el.dataset.toggle] = { ...(d.items[el.dataset.toggle] || {}), enabled: el.checked }; return d; }));
  onAll('[data-surface]', 'change', (el) => setSectionDraft(targetSlug, (d) => { d.items[el.dataset.surface] = { ...(d.items[el.dataset.surface] || {}), surface: el.value }; return d; }));
  onAll('[data-move]', 'click', (el) => {
    const order = pageSections.map((s) => s.id), idx = order.indexOf(el.dataset.id), swap = el.dataset.move === 'up' ? idx - 1 : idx + 1;
    if (idx < 0 || swap < 0 || swap >= order.length) return;
    [order[idx], order[swap]] = [order[swap], order[idx]];
    setSectionDraft(targetSlug, (d) => ({ ...d, order }));
  });
  onAll('[data-copy-id]', 'click', (el) => { const s = byId.get(el.dataset.copyId); if (s) copyText(`${s.id} | public/site/${s.file}`, `Copied ${s.id}!`); });
  onAll('[data-safe-prompt]', 'click', (el) => { const s = byId.get(el.dataset.safePrompt); if (s) copyText(buildSafePrompt(s), 'Copied Safe Prompt!'); });
  onAll('[data-export]', 'click', (el) => { const s = byId.get(el.dataset.export); if (s) exportSection(s); });
  onAll('[data-w-prev]', 'click', (el) => {
    const api = document.getElementById('preview-frame')?.contentWindow?.MiniAstroWidgets;
    if (!api) { showToast('Open Home or Contact page first'); return; }
    if (el.dataset.wPrev === 'WDG-01') api.previewPopup();
    else api.previewHelp();
  });
  onAll('[data-w-sp]', 'click', (el) => { const w = widgetById.get(el.dataset.wSp); if (w) copyText(buildSafePrompt(w), 'Copied Safe Prompt!'); });
  onAll('[data-w-exp]', 'click', (el) => { const w = widgetById.get(el.dataset.wExp); if (w) exportSection(w); });
  container.querySelector('[data-copy-config-prompt]')?.addEventListener('click', () => copyText(buildConfigPrompt(getState()), 'Copied Config Prompt!'));
}

export function initSectionsModule() {
  registerTabModule('sections', renderSectionsTab);
}
