// Interactive Floating X-Ray Inspector Overlay (Shadow DOM isolated, Ctrl+Shift+D).
import { on } from '../core/bus.js';
import { fetchSectionHtml, getCachedSectionHtml } from '../core/preview-loader.js';
import { getState } from '../core/state.js';
import {
  buildSafePrompt,
  buildSectionExportHtml,
  copyText,
  downloadFile,
  escapeHtml
} from '../core/studio-helpers.js';

const XRAY_STYLES = `
:host { all: initial; pointer-events: none; font-family: "Segoe UI", system-ui, sans-serif; }
.layer { position: fixed; inset: 0; pointer-events: none; z-index: 15; overflow: hidden; }
.box {
  position: fixed; border: 2px dashed #38bdf8; box-sizing: border-box;
  pointer-events: none; transition: none;
}
.light .box { border-color: #1d4ed8; }
.badge {
  position: absolute; top: 6px; left: 6px; max-width: calc(100% - 12px);
  display: inline-flex; align-items: center; gap: 6px; flex-wrap: wrap;
  padding: 4px 8px; border-radius: 6px; background: rgba(15, 23, 42, 0.94);
  border: 1px solid rgba(56, 189, 248, 0.6); color: #e2e8f0;
  font-size: 11px; pointer-events: auto; box-shadow: 0 6px 18px rgba(0,0,0,0.3);
}
.light .badge {
  background: rgba(255, 255, 255, 0.96); border-color: rgba(29, 78, 216, 0.55); color: #0f172a;
}
.label { font-weight: 700; white-space: nowrap; }
.path { font-family: ui-monospace, SFMono-Regular, Menlo, monospace; font-size: 10px; opacity: 0.8; }
.surf {
  padding: 1px 6px; border-radius: 4px; font-size: 10px; font-weight: 700;
  background: rgba(56, 189, 248, 0.18); color: #38bdf8;
}
.light .surf { background: rgba(29, 78, 216, 0.12); color: #1d4ed8; }
.chip {
  height: 22px; padding: 0 7px; border-radius: 4px; border: 1px solid rgba(148,163,184,0.4);
  background: rgba(30, 41, 59, 0.9); color: #f8fafc; font-family: inherit;
  font-size: 10.5px; font-weight: 600; cursor: pointer; white-space: nowrap;
}
.chip:hover { border-color: #38bdf8; color: #38bdf8; }
.light .chip { background: #f1f5f9; color: #0f172a; }
.light .chip:hover { border-color: #1d4ed8; color: #1d4ed8; }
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
    style.textContent = 'body.studio-xray [data-sec] { outline: none !important; } body.studio-xray [data-sec]::before { content: none !important; }';
  } else if (style) {
    style.remove();
  }
}

function updateOverlay() {
  if (!shadow || !frameEl) return;
  const state = getState();
  suppressNativePseudoBadge(state.xrayEnabled);

  if (!state.xrayEnabled) {
    shadow.innerHTML = `<style>${XRAY_STYLES}</style><div class="layer"></div>`;
    return;
  }

  const doc = frameEl.contentDocument;
  if (!doc) return;
  const frameRect = frameEl.getBoundingClientRect();
  const sections = [...doc.querySelectorAll('[data-sec]')];
  const themeClass = state.studioTheme === 'light' ? 'layer light' : 'layer';

  const boxesHtml = sections.map((el) => {
    const r = el.getBoundingClientRect();
    const top = Math.max(52, frameRect.top + r.top);
    const bottom = Math.min(window.innerHeight, frameRect.top + r.bottom);
    const height = bottom - top;
    if (height < 14 || r.width < 10) return '';

    const id = el.getAttribute('data-sec') || '';
    const name = el.getAttribute('data-sec-name') || '';
    const file = el.getAttribute('data-sec-file') || '';
    const surface = el.getAttribute('data-surface') || 'light';
    const left = frameRect.left + r.left;

    return `
      <div class="box" style="top:${top}px;left:${left}px;width:${r.width}px;height:${height}px;">
        <div class="badge">
          <span class="label">[${escapeHtml(id)}: ${escapeHtml(name)}]</span>
          <span class="path">${escapeHtml(file)}</span>
          <span class="surf">${escapeHtml(surface)}</span>
          <button type="button" class="chip" data-xray-prompt="${escapeHtml(id)}" data-name="${escapeHtml(name)}" data-file="${escapeHtml(file)}">🛡️ Safe Prompt</button>
          <button type="button" class="chip" data-xray-export="${escapeHtml(id)}" data-name="${escapeHtml(name)}" data-file="${escapeHtml(file)}" data-surface="${escapeHtml(surface)}">⬇️ Export</button>
        </div>
      </div>
    `;
  }).join('');

  shadow.innerHTML = `<style>${XRAY_STYLES}</style><div class="${themeClass}">${boxesHtml}</div>`;

  shadow.querySelectorAll('[data-xray-prompt]').forEach((btn) => {
    btn.addEventListener('click', () => {
      copyText(buildSafePrompt({ id: btn.dataset.xrayPrompt, name: btn.dataset.name, file: btn.dataset.file }), 'Copied Safe Prompt!');
    });
  });

  shadow.querySelectorAll('[data-xray-export]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const s = { id: btn.dataset.xrayExport, name: btn.dataset.name, file: btn.dataset.file, surface: btn.dataset.surface };
      let raw = getCachedSectionHtml(s.file);
      if (!raw && getState().basePath) raw = await fetchSectionHtml(getState().basePath, s.file);
      const name = s.file.split('/').pop() || 'section.html';
      downloadFile(name, buildSectionExportHtml(s, raw), 'text/html;charset=utf-8');
    });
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

  const bindIframeScroll = () => {
    frameEl.contentWindow?.addEventListener('scroll', scheduleUpdate, { passive: true });
    scheduleUpdate();
  };

  on('preview:ready', bindIframeScroll);
  on('xray:change', scheduleUpdate);
  on('theme:change', scheduleUpdate);
  on('viewport:change', () => setTimeout(scheduleUpdate, 200));
  on('sidebar:change', () => setTimeout(scheduleUpdate, 200));
  window.addEventListener('resize', scheduleUpdate, { passive: true });
  scheduleUpdate();
}
