// Section Lab Helper Module: Free-Style vs Theme Lock, Lab Prompts & 2-Mode Export.
import {
  bindExportSwitch,
  openExportMenu,
  renderExportSwitchMarkup
} from '../core/export-helper.js';
import { getState, setLabThemeLock } from '../core/state.js';
import { copyText } from '../core/studio-helpers.js';

function buildNewLabPrompt() {
  return [
    '[MODE: SECTION-LAB | STRICT FIREWALL]',
    'Create a new self-contained HTML+CSS section inside: public/site/sections/lab/',
    'DO NOT edit _engine/, client-admin/, home/, contact/, shared/, or tokens.css.',
    'Use fallback CSS variables so it works standalone in the Vault and adapts inside client sites:',
    '  background: var(--surface-bg, #ecfeff);',
    '  color: var(--text-body, #0e7490);',
    '  heading color: var(--h2-color, #155e75);',
    '  button bg: var(--btn-bg, #0e7490);',
    'Keep the file under 180 lines in 100% Easy English.',
    'Section idea: [Describe your new section here]'
  ].join('\n');
}

export function renderLabControlsMarkup(state) {
  const locked = Boolean(state.labThemeLock);
  return `
    <div class="card control-group" data-lab-controls>
      <div class="card-head">
        <h3>🧪 Section Lab Controls</h3>
        ${renderExportSwitchMarkup(state.exportFormat)}
      </div>
      <p>Header and footer stay hidden so you can test one section safely.</p>
      <div class="seg" style="display:grid;grid-template-columns:1fr 1fr;" role="group" aria-label="Lab style mode">
        <button type="button" class="btn ${!locked ? 'is-active' : ''}" data-lab-lock="false">Free-Style</button>
        <button type="button" class="btn ${locked ? 'is-active' : ''}" data-lab-lock="true">Current Theme</button>
      </div>
      <div class="btn-row">
        <button type="button" class="btn btn-sm btn-accent" data-lab-action="prompt">🛡️ Copy New Lab Section Prompt</button>
        <button type="button" class="btn btn-sm" data-lab-action="export">⬇️ Export Lab Section (.html)</button>
      </div>
      <div class="note-box">
        GitHub Vault Pull/Push module (<code>mod-06-github.js</code>) reserved for future upgrade.
      </div>
    </div>
  `;
}

export function bindLabControls(container) {
  bindExportSwitch(container);

  container.querySelectorAll('[data-lab-lock]').forEach((btn) => {
    btn.addEventListener('click', () => {
      setLabThemeLock(btn.dataset.labLock === 'true');
    });
  });

  container.querySelector('[data-lab-action="prompt"]')?.addEventListener('click', () => {
    copyText(buildNewLabPrompt(), 'Copied Lab Section Prompt!');
  });

  container.querySelector('[data-lab-action="export"]')?.addEventListener('click', (e) => {
    const state = getState();
    const labPage = state.siteConfig?.pages?.find((p) => p.isLab);
    const labSection = labPage?.sections?.[0];
    if (!labSection) return;
    openExportMenu(e.currentTarget, labSection, container.getRootNode());
  });
}
