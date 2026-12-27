// Tab 5 Module: Health Check Runner (including forms.json & widgets.json) + Export + Admin Switch.
import { registerTabModule } from '../core/panel-shell.js';
import { getState, setEnableAdminDraft, setHealth } from '../core/state.js';
import { buildTokensCss, copyText, downloadFile, escapeHtml } from '../core/studio-helpers.js';

const VALID_SURFACES = new Set(['light', 'muted', 'dark', 'brand', 'custom']);
let lastJsonIssues = [];

async function checkFormsAndWidgets(basePath) {
  const found = [];
  if (!basePath) return found;
  const today = new Date().toISOString().slice(0, 10);

  try {
    const res = await fetch(`${basePath}/content/forms.json`, { cache: 'no-store' });
    if (!res.ok) throw new Error('missing');
    const f = await res.json();
    if (!f.destinationEmail || /example\.(edu|com|org)$/i.test(f.destinationEmail)) {
      found.push({ title: 'Placeholder form email', fix: 'Replace destinationEmail in Tab 4 (Forms) before launch.' });
    }
    if ((f.provider === 'web3forms' || f.provider === 'both') && /YOUR_WEB3FORMS/i.test(f.web3formsKey || '')) {
      found.push({ title: 'Placeholder Web3Forms key', fix: 'Add a free key from web3forms.com or switch to FormSubmit.' });
    }
    if ((f.provider === 'whatsapp' || f.provider === 'both') && /0000000$/.test(String(f.whatsappNumber || ''))) {
      found.push({ title: 'Placeholder WhatsApp number', fix: 'Update whatsappNumber in Tab 4 (Forms) with your real number.' });
    }
  } catch {
    found.push({ title: 'forms.json missing or invalid', fix: 'Check public/site/content/forms.json syntax.' });
  }

  try {
    const res = await fetch(`${basePath}/content/widgets.json`, { cache: 'no-store' });
    if (!res.ok) throw new Error('missing');
    const w = await res.json();
    const popDate = w.announcementPopup?.autoCloseAfterDate;
    if (w.announcementPopup?.enabled && popDate && today > popDate) {
      found.push({ title: 'Popup autoCloseAfterDate expired', fix: 'Pick a future date or turn off WDG-01 in Tab 4.' });
    }
  } catch {
    found.push({ title: 'widgets.json missing or invalid', fix: 'Check public/site/content/widgets.json syntax.' });
  }

  lastJsonIssues = found;
  return found;
}

export function runHealthChecks(state = getState()) {
  const issues = [...lastJsonIssues];
  const config = state.siteConfig;
  const doc = document.getElementById('preview-frame')?.contentDocument;

  if (!config) {
    issues.push({ title: 'Missing site.config.json', fix: 'Restore public/site/site.config.json and reload.' });
  } else {
    if (!config.siteMeta?.title?.trim()) issues.push({ title: 'Missing siteMeta.title', fix: 'Add a short site title in site.config.json.' });
    if (!config.siteMeta?.description?.trim()) issues.push({ title: 'Missing siteMeta.description', fix: 'Add a 1-sentence description for search engines.' });
    const seenIds = new Set();
    const allEntries = [...(config.shared || []), ...(config.pages || []).flatMap((p) => p.sections || [])];
    for (const s of allEntries) {
      if (seenIds.has(s.id)) issues.push({ title: `Duplicate ID: ${s.id}`, fix: 'Give each section a unique ID in site.config.json.' });
      seenIds.add(s.id);
      if (!VALID_SURFACES.has(s.surface)) issues.push({ title: `Invalid surface on ${s.id}`, fix: 'Use light, muted, dark, brand, or custom.' });
    }
  }

  for (const failed of state.failedSections || []) {
    issues.push({ title: `Section failed: ${failed.id}`, fix: `Check that public/site/${failed.file} exists.` });
  }
  if (doc) {
    doc.querySelectorAll('img').forEach((img) => {
      if (img.naturalWidth === 0 && !img.hidden) {
        issues.push({ title: `Broken image: ${img.alt || img.getAttribute('src') || 'unnamed'}`, fix: 'Fix the image path or remove the unused tag.' });
      }
    });
    doc.querySelectorAll('[data-sec]').forEach((el) => {
      if (!VALID_SURFACES.has(el.getAttribute('data-surface'))) {
        issues.push({ title: `Missing data-surface on ${el.getAttribute('data-sec')}`, fix: 'Set surface to light, muted, dark, brand, or custom.' });
      }
    });
  }

  if (issues.length === 0) setHealth('ok', 'Health OK', null, []);
  else setHealth('warning', `${issues.length} Issue${issues.length > 1 ? 's' : ''}`, null, issues);
  return issues;
}

export async function runFullHealthChecks(state = getState()) {
  await checkFormsAndWidgets(state.basePath);
  return runHealthChecks(getState());
}

function buildConfigJson(state) {
  const next = JSON.parse(JSON.stringify(state.siteConfig || {}));
  next.enableAdmin = Boolean(state.enableAdminDraft);
  return JSON.stringify(next, null, 2) + '\n';
}

function renderExportTab(container, state) {
  const issues = state.healthIssues || [];
  const statusTag = issues.length === 0
    ? '<span class="badge-tag">All Clear</span>'
    : `<span class="badge-tag" style="color:#f59e0b;background:rgba(245,158,11,0.16);">${issues.length} Issue${issues.length > 1 ? 's' : ''}</span>`;
  const issuesHtml = issues.length === 0
    ? '<p>No broken images, missing metadata, duplicate IDs, invalid surfaces, or form/widget warnings found.</p>'
    : issues.map((i) => `<div class="issue-item"><strong>${escapeHtml(i.title)}</strong><span>Fix: ${escapeHtml(i.fix)}</span></div>`).join('');

  container.innerHTML = `
    <div class="mod-stack">
      <div class="card control-group">
        <div class="card-head"><h3>🩺 Health Check Runner</h3>${statusTag}</div>
        ${issuesHtml}
        <button type="button" class="btn btn-sm btn-accent" data-run-health>Run Health Check</button>
      </div>
      <div class="card control-group">
        <div class="switch-row">
          <strong>Include Client Admin Panel</strong>
          <label class="sec-toggle"><input type="checkbox" data-admin-toggle ${state.enableAdminDraft ? 'checked' : ''} />${state.enableAdminDraft ? 'ON' : 'OFF'}</label>
        </div>
        <p><strong>OFF = Static Only</strong> (pure <code>dist/</code> HTML/CSS for Cloudflare Pages).<br/><strong>ON = Site + Admin Package</strong> (<code>public/site/</code> + <code>client-admin/</code> in Step 5).</p>
      </div>
      <div class="card control-group">
        <h3>Download & Apply Drafts</h3>
        <div class="btn-row">
          <button type="button" class="btn btn-sm" data-dl-tokens>⬇️ tokens.css</button>
          <button type="button" class="btn btn-sm" data-dl-config>⬇️ site.config.json</button>
          <button type="button" class="btn btn-sm btn-accent" data-copy-cfg-prompt>✨ Copy Apply Config Prompt</button>
        </div>
      </div>
      <div class="card control-group">
        <h3>Future Export Hooks</h3>
        <div class="issue-item"><strong>Export Static Site (ZIP)</strong><span>Planned — bundles clean dist/ files.</span></div>
        <div class="issue-item"><strong>Export Site + Admin (ZIP)</strong><span>Planned — reserved for Step 5.</span></div>
        <div class="issue-item"><strong>Push to Client GitHub (mod-06-github.js)</strong><span>Planned — direct repo sync helper.</span></div>
      </div>
    </div>
  `;

  const on = (sel, evt, fn) => container.querySelector(sel)?.addEventListener(evt, fn);
  on('[data-run-health]', 'click', async () => { await runFullHealthChecks(getState()); renderExportTab(container, getState()); });
  on('[data-admin-toggle]', 'change', (e) => setEnableAdminDraft(e.target.checked));
  on('[data-dl-tokens]', 'click', () => {
    const s = getState();
    downloadFile('tokens.css', buildTokensCss(s.baseTokensCss, s.draftTokens), 'text/css;charset=utf-8');
  });
  on('[data-dl-config]', 'click', () => downloadFile('site.config.json', buildConfigJson(getState()), 'application/json;charset=utf-8'));
  on('[data-copy-cfg-prompt]', 'click', () => copyText(
    `[MODE: SITE-EDIT | STRICT FIREWALL]\nTarget ONLY: public/site/site.config.json\nSet "enableAdmin": ${Boolean(getState().enableAdminDraft)} and save updated section settings.`,
    'Copied Apply Config Prompt!'
  ));
}

export function initExportModule() {
  registerTabModule('export', renderExportTab);
}
