// Section Lab Helper Module: Free-Style vs Theme Lock, Lab Prompts & Standalone Export.
import { fetchSectionHtml, getCachedSectionHtml } from '../core/preview-loader.js';
import { getState, setLabThemeLock } from '../core/state.js';
import {
  buildSectionExportHtml,
  copyText,
  downloadFile
} from '../core/studio-helpers.js';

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
        <span class="badge-tag">Sandbox</span>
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
  container.querySelectorAll('[data-lab-lock]').forEach((btn) => {
    btn.addEventListener('click', () => {
      setLabThemeLock(btn.dataset.labLock === 'true');
    });
  });

  container.querySelector('[data-lab-action="prompt"]')?.addEventListener('click', () => {
    copyText(buildNewLabPrompt(), 'Copied Lab Section Prompt!');
  });

  container.querySelector('[data-lab-action="export"]')?.addEventListener('click', async () => {
    const state = getState();
    const labPage = state.siteConfig?.pages?.find((p) => p.isLab);
    const labSection = labPage?.sections?.[0];
    if (!labSection) return;
    let raw = getCachedSectionHtml(labSection.file);
    if (!raw && state.basePath) {
      raw = await fetchSectionHtml(state.basePath, labSection.file);
    }
    const fileName = labSection.file.split('/').pop() || 'lab-section.html';
    downloadFile(fileName, buildSectionExportHtml(labSection, raw), 'text/html;charset=utf-8');
  });
}
