// Tab 1 Module: Live Theme Presets, Color Pickers, Typography & Token Export.
import { registerTabModule } from '../core/panel-shell.js';
import { getState, resetDraftTokens, updateDraftTokens } from '../core/state.js';
import {
  buildTokensApplyPrompt,
  buildTokensCss,
  copyText
} from '../core/studio-helpers.js';

const THEME_PRESETS = [
  {
    id: 'minimal', label: 'Minimal', swatch: '#111827',
    tokens: {
      '--color-primary': '#111827', '--color-secondary': '#374151', '--color-accent': '#4b5563',
      '--h1-color': '#111827', '--h2-color': '#1f2937', '--text-body': '#374151',
      '--text-muted': '#6b7280', '--btn-bg': '#111827', '--btn-bg-hover': '#030712', '--btn-text': '#ffffff'
    }
  },
  {
    id: 'emerald', label: 'Emerald', swatch: '#047857',
    tokens: {
      '--color-primary': '#047857', '--color-secondary': '#064e3b', '--color-accent': '#10b981',
      '--h1-color': '#064e3b', '--h2-color': '#065f46', '--text-body': '#1f2937',
      '--text-muted': '#475569', '--btn-bg': '#047857', '--btn-bg-hover': '#065f46', '--btn-text': '#ffffff'
    }
  },
  {
    id: 'royal', label: 'Royal', swatch: '#1d4ed8',
    tokens: {
      '--color-primary': '#1d4ed8', '--color-secondary': '#0f172a', '--color-accent': '#0ea5e9',
      '--h1-color': '#0f172a', '--h2-color': '#1e3a8a', '--text-body': '#334155',
      '--text-muted': '#64748b', '--btn-bg': '#1d4ed8', '--btn-bg-hover': '#1e40af', '--btn-text': '#ffffff'
    }
  },
  {
    id: 'maroon', label: 'Maroon', swatch: '#881337',
    tokens: {
      '--color-primary': '#881337', '--color-secondary': '#4c0519', '--color-accent': '#e11d48',
      '--h1-color': '#4c0519', '--h2-color': '#881337', '--text-body': '#334155',
      '--text-muted': '#64748b', '--btn-bg': '#881337', '--btn-bg-hover': '#9f1239', '--btn-text': '#ffffff'
    }
  }
];

const COLOR_FIELDS = [
  { key: '--color-primary', label: 'Primary Brand' },
  { key: '--color-secondary', label: 'Secondary' },
  { key: '--color-accent', label: 'Accent' },
  { key: '--h1-color', label: 'Heading H1' },
  { key: '--h2-color', label: 'Heading H2' },
  { key: '--text-body', label: 'Body Text' },
  { key: '--text-muted', label: 'Muted Text' },
  { key: '--btn-bg', label: 'Button BG' },
  { key: '--btn-text', label: 'Button Text' }
];

const FONT_STACKS = [
  { id: 'sans', label: 'Clean Sans (System)', value: '"Segoe UI", system-ui, -apple-system, "Noto Sans Bengali", "Noto Sans Arabic", sans-serif' },
  { id: 'serif', label: 'Classic Serif (Local)', value: 'Georgia, "Times New Roman", "Noto Serif Bengali", "Amiri", serif' },
  { id: 'modern', label: 'Modern UI (Humanist)', value: '"Avenir Next", "Trebuchet MS", "Segoe UI", "Hind Siliguri", "Tahoma", sans-serif' }
];

const THEME_TOKEN_KEYS = [
  ...COLOR_FIELDS.map((f) => f.key), '--btn-bg-hover', '--font-heading', '--font-body'
];

function getTokenValue(state, key, fallback = '#1d4ed8') {
  const raw = state.draftTokens?.[key] ?? state.baseTokens?.[key] ?? fallback;
  return /^#[0-9a-fA-F]{6}$/.test(raw) ? raw.toLowerCase() : raw;
}

function normalizeHex(val) {
  return /^#[0-9a-fA-F]{6}$/.test(val) ? val : '#1d4ed8';
}

function renderThemeTab(container, state) {
  const currentHeadingFont = state.draftTokens?.['--font-heading'] ?? state.baseTokens?.['--font-heading'] ?? '';
  const currentBodyFont = state.draftTokens?.['--font-body'] ?? state.baseTokens?.['--font-body'] ?? '';

  const presetsHtml = THEME_PRESETS.map((p) => `
    <button type="button" class="preset-btn" data-preset="${p.id}">
      <span class="swatch-dot" style="background:${p.swatch}"></span>
      <span>${p.label}</span>
    </button>
  `).join('');

  const colorRowsHtml = COLOR_FIELDS.map((f) => {
    const val = getTokenValue(state, f.key);
    const pickerVal = normalizeHex(val);
    return `
      <label class="color-row">
        <span>${f.label}</span>
        <input type="color" data-color-key="${f.key}" value="${pickerVal}" />
        <input type="text" class="hex-input" data-hex-key="${f.key}" value="${val}" maxlength="7" aria-label="${f.label} hex" />
      </label>
    `;
  }).join('');

  const buildFontOptions = (selected) => FONT_STACKS.map(
    (f) => `<option value='${f.value}' ${selected === f.value ? 'selected' : ''}>${f.label}</option>`
  ).join('');

  container.innerHTML = `
    <div class="mod-stack">
      <div class="card">
        <h3>1-Click Theme Presets</h3>
        <div class="preset-grid">${presetsHtml}</div>
      </div>

      <div class="card">
        <h3>Live Color Tokens</h3>
        <div class="color-list">${colorRowsHtml}</div>
      </div>

      <div class="card">
        <h3>Typography (Local System Stacks)</h3>
        <label class="field-label" for="font-heading-sel">Heading Font</label>
        <select id="font-heading-sel" class="select full-select" data-font-key="--font-heading">
          ${buildFontOptions(currentHeadingFont)}
        </select>
        <label class="field-label" for="font-body-sel" style="margin-top:8px">Body Font</label>
        <select id="font-body-sel" class="select full-select" data-font-key="--font-body">
          ${buildFontOptions(currentBodyFont)}
        </select>
      </div>

      <div class="card">
        <h3>Save & Apply Actions</h3>
        <p>Changes preview live in draft mode without editing source files.</p>
        <div class="btn-row">
          <button type="button" class="btn btn-sm" data-theme-action="reset">↺ Reset</button>
          <button type="button" class="btn btn-sm" data-theme-action="copy-css">📋 Copy tokens.css</button>
          <button type="button" class="btn btn-sm btn-accent" data-theme-action="copy-prompt">✨ Copy Apply Prompt</button>
        </div>
      </div>
    </div>
  `;

  container.querySelectorAll('[data-preset]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const preset = THEME_PRESETS.find((p) => p.id === btn.dataset.preset);
      if (preset) updateDraftTokens(preset.tokens, true);
    });
  });
  container.querySelectorAll('[data-color-key]').forEach((input) => {
    input.addEventListener('input', () => {
      const key = input.dataset.colorKey, val = input.value.toLowerCase();
      const hexEl = container.querySelector(`[data-hex-key="${key}"]`);
      if (hexEl) hexEl.value = val;
      updateDraftTokens({ [key]: val }, false);
    });
  });
  container.querySelectorAll('[data-hex-key]').forEach((input) => {
    input.addEventListener('change', () => {
      const key = input.dataset.hexKey, val = input.value.trim();
      if (!/^#[0-9a-fA-F]{6}$/.test(val)) return;
      const picker = container.querySelector(`[data-color-key="${key}"]`);
      if (picker) picker.value = val.toLowerCase();
      updateDraftTokens({ [key]: val.toLowerCase() }, false);
    });
  });
  container.querySelectorAll('[data-font-key]').forEach((sel) => {
    sel.addEventListener('change', () => updateDraftTokens({ [sel.dataset.fontKey]: sel.value }, false));
  });
  container.querySelector('[data-theme-action="reset"]')?.addEventListener('click', () => resetDraftTokens(THEME_TOKEN_KEYS));
  container.querySelector('[data-theme-action="copy-css"]')?.addEventListener('click', () => {
    const s = getState();
    copyText(buildTokensCss(s.baseTokensCss, s.draftTokens), 'Copied tokens.css!');
  });
  container.querySelector('[data-theme-action="copy-prompt"]')?.addEventListener('click', () => {
    copyText(buildTokensApplyPrompt(getState().draftTokens), 'Copied Apply Prompt!');
  });
}

export function initThemeModule() {
  registerTabModule('theme', renderThemeTab);
}
