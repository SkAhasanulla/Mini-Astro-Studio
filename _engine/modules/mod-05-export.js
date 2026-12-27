// Tab 4 (Forms placeholder) & Tab 5 (Health Check Runner + Export + Admin Switch).
import { registerTabModule } from '../core/panel-shell.js';
import { getState, setEnableAdminDraft, setHealth } from '../core/state.js';
import {
  buildSafePrompt,
  buildTokensCss,
  copyText,
  downloadFile,
  escapeHtml
} from '../core/studio-helpers.js';

const VALID_SURFACES = new Set(['light', 'muted', 'dark', 'brand', 'custom']);

export function runHealthChecks(state = getState()) {
  const issues = [];
  const config = state.siteConfig;
  const frame = document.getElementById('preview-frame');
  const doc = frame?.contentDocument;

  if (!config) {
    issues.push({ title: 'Missing site.config.json', fix: 'Restore public/site/site.config.json and reload.' });
  } else {
    if (!config.siteMeta?.title?.trim()) {
      issues.push({ title: 'Missing siteMeta.title', fix: 'Add a short site title in site.config.json.' });
    }
    if (!config.siteMeta?.description?.trim()) {
      issues.push({ title: 'Missing siteMeta.description', fix: 'Add a clear 1-sentence description for search engines.' });
    }

    const seenIds = new Set();
    const allEntries = [
      ...(config.shared || []),
      ...(config.pages || []).flatMap((p) => p.sections || [])
    ];
    for (const s of allEntries) {
      if (seenIds.has(s.id)) {
        issues.push({ title: `Duplicate ID: ${s.id}`, fix: 'Give each section a unique ID in site.config.json.' });
      }
      seenIds.add(s.id);
      if (!VALID_SURFACES.has(s.surface)) {
        issues.push({ title: `Invalid surface on ${s.id}`, fix: 'Use light, muted, dark, brand, or custom.' });
      }
    }
  }

  for (const failed of state.failedSections || []) {
    issues.push({ title: `Section failed: ${failed.id}`, fix: `Check that public/site/${failed.file} exists.` });
  }

  if (doc) {
    doc.querySelectorAll('img').forEach((img) => {
      if (img.naturalWidth === 0) {
        issues.push({ title: `Broken image: ${img.alt || img.getAttribute('src') || 'unnamed'}`, fix: 'Fix the image path or remove the unused tag.' });
      }
    });
    doc.querySelectorAll('[data-sec]').forEach((el) => {
      const surf = el.getAttribute('data-surface');
      if (!VALID_SURFACES.has(surf)) {
        issues.push({ title: `Missing data-surface on ${el.getAttribute('data-sec')}`, fix: 'Set surface to light, muted, dark, brand, or custom.' });
      }
    });
  }

  if (issues.length === 0) {
    setHealth('ok', 'Health OK', null, []);
  } else {
    setHealth('warning', `${issues.length} Issue${issues.length > 1 ? 's' : ''}`, null, issues);
  }
  return issues;
}

function buildConfigJson(state) {
  const next = JSON.parse(JSON.stringify(state.siteConfig || {}));
  next.enableAdmin = Boolean(state.enableAdminDraft);
  return JSON.stringify(next, null, 2) + '\n';
}

function renderFormsTab(container, state) {
  const contactSec = state.siteConfig?.pages
    ?.find((p) => p.slug === 'contact')?.sections
    ?.find((s) => s.id === 'CONTACT-01') || {
      id: 'CONTACT-01', name: 'Contact Info', file: 'sections/contact/01-contact-info.html'
    };

  container.innerHTML = `
    <div class="mod-stack">
      <div class="card">
        <div class="card-head">
          <h3>Forms & Popups</h3>
          <span class="badge-tag">Step 4</span>
        </div>
        <p>Form Router & Popup Config ready for Step 4 (<code>forms.json</code>, <code>widgets.json</code>).</p>
        <div class="btn-row">
          <button type="button" class="btn btn-sm btn-accent" data-copy-contact-prompt>
            🛡️ Copy CONTACT-01 Prompt
          </button>
        </div>
      </div>
    </div>
  `;

  container.querySelector('[data-copy-contact-prompt]')?.addEventListener('click', () => {
    copyText(buildSafePrompt(contactSec), 'Copied CONTACT-01 Prompt!');
  });
}

function renderExportTab(container, state) {
  const issues = state.healthIssues || [];
  const statusTag = issues.length === 0
    ? '<span class="badge-tag">All Clear</span>'
    : `<span class="badge-tag" style="color:#f59e0b;background:rgba(245,158,11,0.16);">${issues.length} Issue${issues.length > 1 ? 's' : ''}</span>`;

  const issuesHtml = issues.length === 0
    ? '<p>No broken images, missing metadata, duplicate IDs, or invalid surfaces found.</p>'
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
          <label class="sec-toggle">
            <input type="checkbox" data-admin-toggle ${state.enableAdminDraft ? 'checked' : ''} />
            ${state.enableAdminDraft ? 'ON' : 'OFF'}
          </label>
        </div>
        <p>
          <strong>OFF = Static Only</strong> (pure <code>dist/</code> HTML/CSS for Cloudflare Pages).<br/>
          <strong>ON = Site + Admin Package</strong> (<code>public/site/</code> + <code>client-admin/</code> + Cloudflare Function in Step 5).
        </p>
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
  on('[data-run-health]', 'click', () => { runHealthChecks(getState()); renderExportTab(container, getState()); });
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
  registerTabModule('forms', renderFormsTab);
  registerTabModule('export', renderExportTab);
}
