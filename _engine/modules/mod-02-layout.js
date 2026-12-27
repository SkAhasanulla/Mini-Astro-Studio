// Tab 2 Module: Layout Sizing, Corner Radii & Quick Header/Footer Chrome Styles.
import { registerTabModule } from '../core/panel-shell.js';
import { getState, resetDraftTokens, updateDraftTokens } from '../core/state.js';
import { buildTokensApplyPrompt, copyText } from '../core/studio-helpers.js';

const WIDTH_OPTIONS = [
  { label: 'Boxed 1080', value: '1080px' },
  { label: 'Std 1200', value: '1200px' },
  { label: 'Wide 1360', value: '1360px' }
];

const PADDING_OPTIONS = [
  { label: 'Compact 40', value: '40px' },
  { label: 'Normal 64', value: '64px' },
  { label: 'Spacious 96', value: '96px' }
];

const BTN_RADIUS_OPTIONS = [
  { label: 'Sharp 0', value: '0px' },
  { label: 'Soft 8', value: '8px' },
  { label: 'Pill 999', value: '999px' }
];

const CARD_RADIUS_OPTIONS = [
  { label: '0px', value: '0px' },
  { label: '10px', value: '10px' },
  { label: '20px', value: '20px' }
];

const CHROME_STYLES = {
  light: { label: 'Light', bg: '#ffffff', text: '#0f172a' },
  dark: { label: 'Dark', bg: '#0f172a', text: '#f8fafc' },
  brand: { label: 'Brand', bg: '#1d4ed8', text: '#ffffff' },
  muted: { label: 'Muted', bg: '#f1f5f9', text: '#0f172a' }
};

const LAYOUT_KEYS = [
  '--container-width', '--section-padding', '--btn-radius', '--card-radius',
  '--header-bg', '--header-text', '--footer-bg', '--footer-text'
];

function getVal(state, key, fallback) {
  return state.draftTokens?.[key] ?? state.baseTokens?.[key] ?? fallback;
}

function renderSeg(groupKey, options, current) {
  return `
    <div class="seg seg-full" role="group">
      ${options.map((o) => `
        <button type="button" class="btn ${current === o.value ? 'is-active' : ''}" data-layout-key="${groupKey}" data-layout-val="${o.value}">
          ${o.label}
        </button>
      `).join('')}
    </div>
  `;
}

function renderChromeSeg(kind, currentBg) {
  return `
    <div class="seg seg-4" role="group">
      ${Object.entries(CHROME_STYLES).map(([id, s]) => `
        <button type="button" class="btn ${currentBg === s.bg ? 'is-active' : ''}" data-chrome="${kind}" data-style="${id}">
          ${s.label}
        </button>
      `).join('')}
    </div>
  `;
}

function renderLayoutTab(container, state) {
  const width = getVal(state, '--container-width', '1120px');
  const padding = getVal(state, '--section-padding', '64px');
  const btnRadius = getVal(state, '--btn-radius', '8px');
  const cardRadius = getVal(state, '--card-radius', '10px');
  const headerBg = getVal(state, '--header-bg', '#ffffff');
  const footerBg = getVal(state, '--footer-bg', '#0f172a');

  container.innerHTML = `
    <div class="mod-stack">
      <div class="card control-group">
        <h3>Container & Spacing</h3>
        <div>
          <span class="field-label">Container Width</span>
          ${renderSeg('--container-width', WIDTH_OPTIONS, width)}
        </div>
        <div>
          <span class="field-label">Section Vertical Padding</span>
          ${renderSeg('--section-padding', PADDING_OPTIONS, padding)}
        </div>
      </div>

      <div class="card control-group">
        <h3>Corner Radius</h3>
        <div>
          <span class="field-label">Button Corners</span>
          ${renderSeg('--btn-radius', BTN_RADIUS_OPTIONS, btnRadius)}
        </div>
        <div>
          <span class="field-label">Card Corners</span>
          ${renderSeg('--card-radius', CARD_RADIUS_OPTIONS, cardRadius)}
        </div>
      </div>

      <div class="card control-group">
        <h3>Header & Footer Chrome</h3>
        <div>
          <span class="field-label">Header Background</span>
          ${renderChromeSeg('header', headerBg)}
        </div>
        <div>
          <span class="field-label">Footer Background</span>
          ${renderChromeSeg('footer', footerBg)}
        </div>
      </div>

      <div class="card">
        <h3>Save Layout Draft</h3>
        <p>Updates only public/site/styles/tokens.css when applied.</p>
        <div class="btn-row">
          <button type="button" class="btn btn-sm" data-layout-action="reset">↺ Reset</button>
          <button type="button" class="btn btn-sm btn-accent" data-layout-action="copy-prompt">✨ Copy Apply Prompt</button>
        </div>
      </div>
    </div>
  `;

  container.querySelectorAll('[data-layout-key]').forEach((btn) => {
    btn.addEventListener('click', () => {
      updateDraftTokens({ [btn.dataset.layoutKey]: btn.dataset.layoutVal }, true);
    });
  });

  container.querySelectorAll('[data-chrome]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const style = CHROME_STYLES[btn.dataset.style];
      if (!style) return;
      const isHeader = btn.dataset.chrome === 'header';
      updateDraftTokens(
        isHeader
          ? { '--header-bg': style.bg, '--header-text': style.text }
          : { '--footer-bg': style.bg, '--footer-text': style.text },
        true
      );
    });
  });

  container.querySelector('[data-layout-action="reset"]')?.addEventListener('click', () => {
    resetDraftTokens(LAYOUT_KEYS);
  });
  container.querySelector('[data-layout-action="copy-prompt"]')?.addEventListener('click', () => {
    const s = getState();
    const subset = {};
    for (const key of LAYOUT_KEYS) {
      if (s.draftTokens?.[key]) subset[key] = s.draftTokens[key];
    }
    copyText(buildTokensApplyPrompt(Object.keys(subset).length ? subset : s.draftTokens), 'Copied Layout Prompt!');
  });
}

export function initLayoutModule() {
  registerTabModule('layout', renderLayoutTab);
}
