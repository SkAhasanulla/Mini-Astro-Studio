// Interactive Floating X-Ray Inspector & Persistent Active Section Highlight (Shadow DOM).
import { on } from '../core/bus.js';
import { EXPORT_MENU_CSS, openExportMenu } from '../core/export-helper.js';
import { getState, setActiveSection } from '../core/state.js';
import { buildSafePrompt, copyText, escapeHtml } from '../core/studio-helpers.js';

const XRAY_STYLES = `
:host{all:initial;pointer-events:none;font-family:"Segoe UI",system-ui,sans-serif;}
.layer{position:fixed;inset:0;pointer-events:none;z-index:15;overflow:hidden;}
.box,.active-box{position:fixed;box-sizing:border-box;pointer-events:none;}
.box{border:2px dashed #38bdf8;}.light .box{border-color:#1d4ed8;}
.active-box{border:2px solid #38bdf8;background:rgba(56,189,248,.06);}
.light .active-box{border-color:#1d4ed8;background:rgba(29,78,216,.06);}
.active-tag{position:absolute;bottom:8px;right:8px;display:inline-flex;align-items:center;gap:6px;padding:4px 8px;border-radius:6px;background:rgba(15,23,42,.94);color:#e2e8f0;border:1px solid #38bdf8;font-size:11px;font-weight:700;pointer-events:auto;box-shadow:0 6px 18px rgba(0,0,0,.3);max-width:calc(100% - 16px);}
.light .active-tag{background:rgba(255,255,255,.96);color:#0f172a;border-color:#1d4ed8;}
.active-x{border:0;background:transparent;color:inherit;font-size:14px;line-height:1;padding:0 2px;cursor:pointer;opacity:.8;}
.active-x:hover{opacity:1;color:#38bdf8;}.light .active-x:hover{color:#1d4ed8;}
.badge{position:absolute;top:6px;left:6px;max-width:calc(100% - 12px);display:inline-flex;align-items:center;gap:6px;flex-wrap:wrap;padding:4px 8px;border-radius:6px;background:rgba(15,23,42,.94);border:1px solid rgba(56,189,248,.6);color:#e2e8f0;font-size:11px;pointer-events:auto;box-shadow:0 6px 18px rgba(0,0,0,.3);cursor:pointer;}
.light .badge{background:rgba(255,255,255,.96);border-color:rgba(29,78,216,.55);color:#0f172a;}
.label{font-weight:700;white-space:nowrap;}
.path{font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-size:10px;opacity:.8;}
.surf{padding:1px 6px;border-radius:4px;font-size:10px;font-weight:700;background:rgba(56,189,248,.18);color:#38bdf8;}
.light .surf{background:rgba(29,78,216,.12);color:#1d4ed8;}
.chip{height:22px;padding:0 7px;border-radius:4px;border:1px solid rgba(148,163,184,.4);background:rgba(30,41,59,.9);color:#f8fafc;font-family:inherit;font-size:10.5px;font-weight:600;cursor:pointer;white-space:nowrap;}
.chip:hover{border-color:#38bdf8;color:#38bdf8;}
.light .chip{background:#f1f5f9;color:#0f172a;}.light .chip:hover{border-color:#1d4ed8;color:#1d4ed8;}
${EXPORT_MENU_CSS}
`;

let shadow = null;
let frameEl = null;
let rafId = null;

function suppressNativePseudoBadge(enabled) {
  const doc = frameEl?.contentDocument;
  if (!doc?.head) return;
  let style = doc.getElementById('studio-xray-suppress');
  if (enabled) {
    if (!style) {
      style = doc.createElement('style');
      style.id = 'studio-xray-suppress';
      doc.head.appendChild(style);
    }
    style.textContent = 'body.studio-xray [data-sec]{outline:none!important;}body.studio-xray [data-sec]::before{content:none!important;}';
  } else if (style) {
    style.remove();
  }
}

function getClippedRect(el, frameRect) {
  const r = el.getBoundingClientRect();
  const top = Math.max(52, frameRect.top + r.top);
  const bottom = Math.min(window.innerHeight, frameRect.top + r.bottom);
  const height = bottom - top;
  return height < 14 || r.width < 10 ? null : { top, left: frameRect.left + r.left, width: r.width, height };
}

function updateOverlay() {
  if (!shadow || !frameEl) return;
  const state = getState();
  suppressNativePseudoBadge(state.xrayEnabled);
  const doc = frameEl.contentDocument;
  const themeClass = state.studioTheme === 'light' ? 'layer light' : 'layer';

  if (!doc || (!state.xrayEnabled && !state.activeSectionId)) {
    shadow.innerHTML = `<style>${XRAY_STYLES}</style><div class="${themeClass}"></div>`;
    return;
  }

  const frameRect = frameEl.getBoundingClientRect();
  const sections = [...doc.querySelectorAll('[data-sec]')];
  let html = '';

  if (state.activeSectionId) {
    const target = sections.find((el) => el.getAttribute('data-sec') === state.activeSectionId);
    const rect = target ? getClippedRect(target, frameRect) : null;
    if (target && rect) {
      const id = target.getAttribute('data-sec') || '';
      const name = target.getAttribute('data-sec-name') || '';
      html += `<div class="active-box" style="top:${rect.top}px;left:${rect.left}px;width:${rect.width}px;height:${rect.height}px;">
        <div class="active-tag"><span>Active: ${escapeHtml(id)} · ${escapeHtml(name)}</span>
          <button type="button" class="active-x" data-clear-active aria-label="Clear active section" title="Clear highlight">×</button>
        </div></div>`;
    }
  }

  if (state.xrayEnabled) {
    html += sections.map((el) => {
      const rect = getClippedRect(el, frameRect);
      if (!rect) return '';
      const id = el.getAttribute('data-sec') || '';
      const name = el.getAttribute('data-sec-name') || '';
      const file = el.getAttribute('data-sec-file') || '';
      const surface = el.getAttribute('data-surface') || 'light';
      return `<div class="box" style="top:${rect.top}px;left:${rect.left}px;width:${rect.width}px;height:${rect.height}px;">
        <div class="badge" data-xray-select="${escapeHtml(id)}">
          <span class="label">[${escapeHtml(id)}: ${escapeHtml(name)}]</span>
          <span class="path">${escapeHtml(file)}</span>
          <span class="surf">${escapeHtml(surface)}</span>
          <button type="button" class="chip" data-xray-prompt="${escapeHtml(id)}" data-name="${escapeHtml(name)}" data-file="${escapeHtml(file)}">🛡️ Safe Prompt</button>
          <button type="button" class="chip" data-xray-export="${escapeHtml(id)}" data-name="${escapeHtml(name)}" data-file="${escapeHtml(file)}" data-surface="${escapeHtml(surface)}">⬇️ Export</button>
        </div></div>`;
    }).join('');
  }

  shadow.innerHTML = `<style>${XRAY_STYLES}</style><div class="${themeClass}">${html}</div>`;
  shadow.querySelector('[data-clear-active]')?.addEventListener('click', (e) => { e.stopPropagation(); setActiveSection(null); });
  shadow.querySelectorAll('[data-xray-select]').forEach((badge) => {
    badge.addEventListener('click', (e) => { if (!e.target.closest('button')) setActiveSection(badge.dataset.xraySelect, true); });
  });
  shadow.querySelectorAll('[data-xray-prompt]').forEach((btn) => {
    btn.addEventListener('click', () => copyText(buildSafePrompt({ id: btn.dataset.xrayPrompt, name: btn.dataset.name, file: btn.dataset.file }), 'Copied Safe Prompt!'));
  });
  shadow.querySelectorAll('[data-xray-export]').forEach((btn) => {
    btn.addEventListener('click', () => openExportMenu(btn, { id: btn.dataset.xrayExport, name: btn.dataset.name, file: btn.dataset.file, surface: btn.dataset.surface }, shadow));
  });
}

function scheduleUpdate() {
  cancelAnimationFrame(rafId);
  rafId = requestAnimationFrame(updateOverlay);
}

export function initXrayOverlay(previewFrame) {
  frameEl = previewFrame;
  let host = document.getElementById('studio-xray-layer');
  if (!host) {
    host = document.createElement('div');
    host.id = 'studio-xray-layer';
    document.body.appendChild(host);
  }
  shadow = host.shadowRoot || host.attachShadow({ mode: 'open' });

  on('preview:ready', () => {
    frameEl.contentWindow?.addEventListener('scroll', scheduleUpdate, { passive: true });
    frameEl.contentDocument?.addEventListener('click', (e) => {
      if (!getState().xrayEnabled) return;
      const sec = e.target.closest?.('[data-sec]');
      if (sec) setActiveSection(sec.getAttribute('data-sec'), false);
    });
    scheduleUpdate();
  });
  on('section:active', ({ id, scroll }) => {
    if (scroll && id) {
      frameEl.contentDocument?.querySelector(`[data-sec="${id}"]`)?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      setTimeout(scheduleUpdate, 280);
    }
    scheduleUpdate();
  });
  on('xray:change', scheduleUpdate);
  on('theme:change', scheduleUpdate);
  on('viewport:change', () => setTimeout(scheduleUpdate, 200));
  on('sidebar:change', () => setTimeout(scheduleUpdate, 200));
  window.addEventListener('resize', scheduleUpdate, { passive: true });
  scheduleUpdate();
}
