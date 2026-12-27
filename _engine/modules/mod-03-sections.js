// Tab 3 Module: Section List, Active Highlight, 1-line Purpose, 5-Surface Switch & 2-Mode Export.
import { on } from '../core/bus.js';
import { bindExportSwitch, openExportMenu, renderExportSwitchMarkup } from '../core/export-helper.js';
import { registerTabModule } from '../core/panel-shell.js';
import { getEffectiveSections } from '../core/preview-loader.js';
import { getState, setActiveSection, setSectionDraft } from '../core/state.js';
import { buildSafePrompt, copyText, escapeHtml, showToast } from '../core/studio-helpers.js';
import { bindLabControls, renderLabControlsMarkup } from './mod-04-lab.js';

const SURFACES = ['light', 'muted', 'dark', 'brand', 'custom'];
let lastContainer = null;

function focusSection(sectionId, isEnabled) {
  if (!isEnabled) { showToast('Enable this section to focus it'); return; }
  const el = document.getElementById('preview-frame')?.contentDocument?.querySelector(`[data-sec="${sectionId}"]`);
  if (!el) { showToast('Section is not visible on this page'); return; }
  setActiveSection(sectionId, true);
}

function buildConfigPrompt(state) {
  const { page, siteConfig, sectionDrafts } = state;
  const { shared, pageSections } = getEffectiveSections(siteConfig, page, sectionDrafts);
  const summary = [...shared, ...pageSections].map((s) => `- ${s.id} (${s.name}): enabled=${s.enabled}, surface="${s.surface}"`);
  return [
    '[MODE: SITE-EDIT | STRICT FIREWALL]',
    'Target ONLY: public/site/site.config.json',
    'DO NOT modify _engine/, client-admin/, or any section HTML files.',
    `Update page "${page}" section order to: ${pageSections.map((s) => s.id).join(' -> ')}`,
    'Apply these enabled/surface settings:', ...summary
  ].join('\n');
}

function syncActiveCards(activeId) {
  lastContainer?.querySelectorAll('[data-card-id]').forEach((card) => {
    const isAct = Boolean(activeId) && card.dataset.cardId === activeId;
    card.classList.toggle('is-active-sec', isAct);
    const pill = card.querySelector('[data-active-pill]');
    if (pill) pill.hidden = !isAct;
  });
}

function syncExportPills(fmt) {
  lastContainer?.querySelectorAll('[data-export-format]').forEach((btn) => {
    btn.classList.toggle('is-active', btn.dataset.exportFormat === fmt);
  });
}

function renderRow(section, idx, total, activeId) {
  const isAct = activeId === section.id;
  const surfaceOpts = SURFACES.map((s) => `<option value="${s}" ${section.surface === s ? 'selected' : ''}>${s[0].toUpperCase() + s.slice(1)}</option>`).join('');
  const orderBtns = section.isShared
    ? '<span class="badge-tag badge-muted">Shared</span>'
    : `<button type="button" class="btn btn-sm" data-move="up" data-id="${escapeHtml(section.id)}" ${idx === 0 ? 'disabled' : ''} title="Move up">↑</button>
       <button type="button" class="btn btn-sm" data-move="down" data-id="${escapeHtml(section.id)}" ${idx === total - 1 ? 'disabled' : ''} title="Move down">↓</button>`;
  const purposeHtml = section.purpose ? `<p class="sec-purpose">${escapeHtml(section.purpose)}</p>` : '';

  return `<div class="sec-item${isAct ? ' is-active-sec' : ''}" data-card-id="${escapeHtml(section.id)}">
    <div class="sec-head">
      <button type="button" class="sec-title" data-focus="${escapeHtml(section.id)}" title="Click to focus in preview">${escapeHtml(section.id)}: ${escapeHtml(section.name)}</button>
      <div class="sec-head-badges">
        <span class="badge-tag badge-active" data-active-pill ${isAct ? '' : 'hidden'}>Active</span>
        <label class="sec-toggle"><input type="checkbox" data-toggle="${escapeHtml(section.id)}" ${section.enabled ? 'checked' : ''} />On</label>
      </div>
    </div>
    <div class="sec-sub">${escapeHtml(section.file)}</div>
    ${purposeHtml}
    <div class="sec-controls">
      <select class="select" data-surface="${escapeHtml(section.id)}" aria-label="Surface for ${escapeHtml(section.id)}">${surfaceOpts}</select>
      ${orderBtns}
    </div>
    <div class="btn-row" style="margin-top:2px">
      <button type="button" class="btn btn-sm" data-copy-id="${escapeHtml(section.id)}">📋 ID</button>
      <button type="button" class="btn btn-sm btn-accent" data-safe-prompt="${escapeHtml(section.id)}">🛡️ Safe Prompt</button>
      <button type="button" class="btn btn-sm" data-export="${escapeHtml(section.id)}">⬇️ Export</button>
    </div>
  </div>`;
}

function renderSectionsTab(container, state) {
  lastContainer = container;
  const isLab = state.viewMode === 'lab';
  const targetSlug = isLab ? (state.siteConfig?.pages?.find((p) => p.isLab)?.slug || 'lab') : state.page;
  const { shared, pageSections, page } = getEffectiveSections(state.siteConfig, targetSlug, state.sectionDrafts);
  const allList = isLab ? pageSections : [...shared, ...pageSections];
  const byId = new Map(allList.map((s) => [s.id, s]));
  const listHtml = isLab
    ? pageSections.map((s, i) => renderRow(s, i, pageSections.length, state.activeSectionId)).join('')
    : shared.map((s) => renderRow(s, 0, 1, state.activeSectionId)).join('') +
      pageSections.map((s, i) => renderRow(s, i, pageSections.length, state.activeSectionId)).join('');

  const widgets = state.siteConfig?.widgets || [];
  const widgetById = new Map(widgets.map((w) => [w.id, w]));
  const widgetsHtml = widgets.length
    ? widgets.map((w) => `<div class="sec-item">
        <div class="sec-head"><strong>${escapeHtml(w.id)}: ${escapeHtml(w.name)}</strong><span class="badge-tag badge-muted">${w.enabled === false ? 'Off' : 'On'}</span></div>
        <div class="sec-sub">${escapeHtml(w.file)}</div>
        <p class="sec-purpose">${escapeHtml(w.purpose || '')}</p>
        <div class="btn-row" style="margin-top:2px">
          <button type="button" class="btn btn-sm btn-accent" data-w-prev="${escapeHtml(w.id)}">👁️ Preview</button>
          <button type="button" class="btn btn-sm" data-w-sp="${escapeHtml(w.id)}">🛡️ Safe Prompt</button>
          <button type="button" class="btn btn-sm" data-w-exp="${escapeHtml(w.id)}">⬇️ Export</button>
        </div></div>`).join('')
    : '<p>No widgets registered in site.config.json.</p>';

  container.innerHTML = `<div class="mod-stack">
    ${isLab ? renderLabControlsMarkup(state) : ''}
    <div class="card control-group">
      <div class="card-head">
        <h3>${escapeHtml(page?.label || 'Page')} Sections</h3>
        ${isLab ? `<span class="badge-tag badge-muted">${allList.length}</span>` : renderExportSwitchMarkup(state.exportFormat)}
      </div>
      ${listHtml}
      <button type="button" class="btn btn-sm btn-accent" data-copy-config-prompt>✨ Copy Config Prompt</button>
    </div>
    <div class="card control-group">
      <div class="card-head"><h3>Popups &amp; Floating Widgets</h3><span class="badge-tag">${widgets.length}</span></div>
      ${widgetsHtml}
    </div>
  </div>`;

  if (isLab) bindLabControls(container);
  else bindExportSwitch(container);

  const onAll = (sel, evt, fn) => container.querySelectorAll(sel).forEach((el) => el.addEventListener(evt, (e) => fn(el, e)));
  onAll('[data-card-id]', 'click', (card, e) => {
    if (e.target.closest('button, input, select, label')) return;
    const s = byId.get(card.dataset.cardId);
    if (s) focusSection(s.id, s.enabled);
  });
  onAll('[data-focus]', 'click', (el) => { const s = byId.get(el.dataset.focus); if (s) focusSection(s.id, s.enabled); });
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
  onAll('[data-export]', 'click', (el) => { const s = byId.get(el.dataset.export); if (s) openExportMenu(el, s, container.getRootNode()); });
  onAll('[data-w-prev]', 'click', (el) => {
    const api = document.getElementById('preview-frame')?.contentWindow?.MiniAstroWidgets;
    if (!api) { showToast('Open Home or Contact page first'); return; }
    if (el.dataset.wPrev === 'WDG-01') api.previewPopup(); else api.previewHelp();
  });
  onAll('[data-w-sp]', 'click', (el) => { const w = widgetById.get(el.dataset.wSp); if (w) copyText(buildSafePrompt(w), 'Copied Safe Prompt!'); });
  onAll('[data-w-exp]', 'click', (el) => { const w = widgetById.get(el.dataset.wExp); if (w) openExportMenu(el, w, container.getRootNode()); });
  container.querySelector('[data-copy-config-prompt]')?.addEventListener('click', () => copyText(buildConfigPrompt(getState()), 'Copied Config Prompt!'));
}

export function initSectionsModule() {
  on('section:active', ({ id }) => syncActiveCards(id));
  on('export:format', ({ state }) => syncExportPills(state.exportFormat));
  registerTabModule('sections', renderSectionsTab);
}
