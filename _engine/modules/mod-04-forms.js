// Tab 4 Module: Forms & Floating Widgets Controls (Shadow DOM, dark/light safe).
import { registerTabModule } from '../core/panel-shell.js';
import { getState } from '../core/state.js';
import { buildSafePrompt, copyText, downloadFile, escapeHtml, showToast } from '../core/studio-helpers.js';

const FORMS_DRAFT_KEY = 'mini-astro-forms-draft';
const WIDGETS_DRAFT_KEY = 'mini-astro-widgets-draft';

let formsDraft = null;
let widgetsDraft = null;
let loadedOnce = false;

function readLs(key) {
  try { return JSON.parse(window.localStorage.getItem(key) || 'null'); } catch { return null; }
}
function saveLs(key, obj) {
  try { window.localStorage.setItem(key, JSON.stringify(obj)); } catch {}
}

async function ensureDraftsLoaded(basePath) {
  if (loadedOnce) return;
  loadedOnce = true;
  const lsF = readLs(FORMS_DRAFT_KEY), lsW = readLs(WIDGETS_DRAFT_KEY);
  if (lsF) formsDraft = lsF;
  if (lsW) widgetsDraft = lsW;
  if (!basePath) return;
  try {
    if (!formsDraft) {
      const r = await fetch(`${basePath}/content/forms.json`, { cache: 'no-store' });
      if (r.ok) formsDraft = await r.json();
    }
    if (!widgetsDraft) {
      const r = await fetch(`${basePath}/content/widgets.json`, { cache: 'no-store' });
      if (r.ok) widgetsDraft = await r.json();
    }
  } catch {}
}

function getPreviewWin() { return document.getElementById('preview-frame')?.contentWindow || null; }

function pushDraftsToPreview() {
  const win = getPreviewWin();
  if (!win) return;
  if (formsDraft) { win.__FORMS_DRAFT__ = formsDraft; win.MiniAstroForms?.applyDraft?.(formsDraft); }
  if (widgetsDraft) { win.__WIDGETS_DRAFT__ = widgetsDraft; win.MiniAstroWidgets?.refresh?.(widgetsDraft); }
}

const inputStyle = 'width:100%;height:28px;padding:0 8px;border-radius:6px;border:1px solid var(--st-border);background:var(--st-bg);color:var(--st-text);font-family:inherit;font-size:12px;';

function renderFormsTab(container, state) {
  if (!formsDraft || !widgetsDraft) {
    container.innerHTML = '<div class="card"><p>Loading forms & widgets config...</p></div>';
    ensureDraftsLoaded(state.basePath).then(() => renderFormsTab(container, getState()));
    return;
  }

  const f = formsDraft, pop = widgetsDraft.announcementPopup, help = widgetsDraft.floatingHelp;
  const fieldsHtml = (f.fields || []).map((fld, idx) => `
    <div style="display:flex;align-items:center;justify-content:space-between;gap:6px;padding:6px 0;border-bottom:1px solid var(--st-border);font-size:11.5px;">
      <span style="min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;"><strong>${escapeHtml(fld.label)}</strong> <span style="color:var(--st-muted)">(${escapeHtml(fld.type)})</span></span>
      <span style="display:flex;align-items:center;gap:6px;flex-shrink:0;">
        <label class="sec-toggle"><input type="checkbox" data-f-req="${idx}" ${fld.required ? 'checked' : ''} />Req</label>
        <button type="button" class="btn btn-sm" style="height:22px;padding:0 6px;" data-f-del="${idx}" title="Remove field">×</button>
      </span>
    </div>
  `).join('');

  container.innerHTML = `
    <div class="mod-stack">
      <div class="card control-group">
        <div class="card-head"><h3>✉️ Form Router</h3><span class="badge-tag">CONTACT-02</span></div>
        <div><label class="field-label">Provider</label>
          <select class="select full-select" data-f-prop="provider">
            <option value="both" ${f.provider === 'both' ? 'selected' : ''}>Email + WhatsApp Both</option>
            <option value="web3forms" ${f.provider === 'web3forms' ? 'selected' : ''}>Web3Forms (Email)</option>
            <option value="formsubmit" ${f.provider === 'formsubmit' ? 'selected' : ''}>FormSubmit (Email)</option>
            <option value="whatsapp" ${f.provider === 'whatsapp' ? 'selected' : ''}>WhatsApp Only</option>
          </select>
        </div>
        <div><label class="field-label">Destination Email</label><input style="${inputStyle}" data-f-prop="destinationEmail" value="${escapeHtml(f.destinationEmail)}" /></div>
        <div><label class="field-label">Web3Forms Access Key</label><input style="${inputStyle}" data-f-prop="web3formsKey" value="${escapeHtml(f.web3formsKey)}" /><div style="font-size:10.5px;color:var(--st-muted);margin-top:3px;">Free key from web3forms.com</div></div>
        <div><label class="field-label">WhatsApp Number</label><input style="${inputStyle}" data-f-prop="whatsappNumber" value="${escapeHtml(f.whatsappNumber)}" /></div>
        <div><label class="field-label">Form Title</label><input style="${inputStyle}" data-f-prop="formTitle" value="${escapeHtml(f.formTitle)}" /></div>
        <div><label class="field-label">Submit Button Label</label><input style="${inputStyle}" data-f-prop="submitLabel" value="${escapeHtml(f.submitLabel)}" /></div>
      </div>

      <div class="card control-group">
        <h3>Dynamic Fields</h3>
        <div>${fieldsHtml || '<p>No fields added.</p>'}</div>
        <div style="display:grid;grid-template-columns:1fr 78px auto;gap:6px;">
          <input style="${inputStyle}" data-new-label placeholder="Field label" />
          <select class="select" style="height:28px;font-size:11px;padding:0 4px;" data-new-type>
            <option value="text">Text</option><option value="email">Email</option><option value="tel">Phone</option><option value="textarea">Message</option>
          </select>
          <button type="button" class="btn btn-sm btn-accent" data-add-field style="height:28px;">Add</button>
        </div>
        <div class="note-box">Draft updates preview live on Contact page. Use Copy Apply Prompt to save into <code>forms.json</code>.</div>
      </div>

      <div class="card control-group">
        <div class="card-head"><h3>🪟 Announcement Popup</h3><label class="sec-toggle"><input type="checkbox" data-p-bool="enabled" ${pop.enabled ? 'checked' : ''} />On</label></div>
        <div><label class="field-label">Badge</label><input style="${inputStyle}" data-p-prop="badge" value="${escapeHtml(pop.badge)}" /></div>
        <div><label class="field-label">Title</label><input style="${inputStyle}" data-p-prop="title" value="${escapeHtml(pop.title)}" /></div>
        <div><label class="field-label">Auto-Close Date</label><input type="date" style="${inputStyle}" data-p-prop="autoCloseAfterDate" value="${escapeHtml(pop.autoCloseAfterDate)}" /></div>
        <label class="sec-toggle"><input type="checkbox" data-p-bool="showOncePerDay" ${pop.showOncePerDay ? 'checked' : ''} />Show Once Per Day</label>
        <div class="btn-row">
          <button type="button" class="btn btn-sm btn-accent" data-preview-pop>👁️ Preview Popup</button>
          <button type="button" class="btn btn-sm" data-close-pop>Close</button>
        </div>
      </div>

      <div class="card control-group">
        <div class="card-head"><h3>💬 Floating Help Widget</h3><label class="sec-toggle"><input type="checkbox" data-h-bool="enabled" ${help.enabled ? 'checked' : ''} />On</label></div>
        <div><label class="field-label">Button Label</label><input style="${inputStyle}" data-h-prop="buttonLabel" value="${escapeHtml(help.buttonLabel)}" /></div>
        <div><label class="field-label">Greeting Title</label><input style="${inputStyle}" data-h-prop="greetingTitle" value="${escapeHtml(help.greetingTitle)}" /></div>
        <div class="btn-row"><button type="button" class="btn btn-sm btn-accent" data-toggle-help>👁️ Toggle Help Card</button></div>
      </div>

      <div class="card control-group">
        <h3>Save & Safe Prompts</h3>
        <div class="btn-row">
          <button type="button" class="btn btn-sm btn-accent" data-copy-apply>✨ Copy Apply Config Prompt</button>
          <button type="button" class="btn btn-sm" data-dl-forms>⬇️ forms.json</button>
          <button type="button" class="btn btn-sm" data-dl-widgets>⬇️ widgets.json</button>
          <button type="button" class="btn btn-sm" data-sp="form">🛡️ Design Form</button>
          <button type="button" class="btn btn-sm" data-sp="popup">🛡️ Design Popup</button>
          <button type="button" class="btn btn-sm" data-sp="help">🛡️ Design Help</button>
        </div>
      </div>
    </div>
  `;

  const saveF = () => { saveLs(FORMS_DRAFT_KEY, formsDraft); pushDraftsToPreview(); };
  const saveW = () => { saveLs(WIDGETS_DRAFT_KEY, widgetsDraft); pushDraftsToPreview(); };
  const onAll = (sel, evt, fn) => container.querySelectorAll(sel).forEach((el) => el.addEventListener(evt, () => fn(el)));

  container.querySelectorAll('[data-f-prop]').forEach((el) => el.addEventListener(el.tagName === 'SELECT' ? 'change' : 'input', () => { formsDraft[el.dataset.fProp] = el.value; saveF(); }));
  onAll('[data-f-req]', 'change', (el) => { formsDraft.fields[Number(el.dataset.fReq)].required = el.checked; saveF(); });
  onAll('[data-f-del]', 'click', (el) => { formsDraft.fields.splice(Number(el.dataset.fDel), 1); saveF(); renderFormsTab(container, getState()); });
  container.querySelector('[data-add-field]')?.addEventListener('click', () => {
    const lbl = container.querySelector('[data-new-label]').value.trim(), type = container.querySelector('[data-new-type]').value;
    if (!lbl) return;
    const name = lbl.toLowerCase().replace(/[^a-z0-9]+/g, '_') || 'field';
    formsDraft.fields.push({ name, label: lbl, type, placeholder: lbl, required: false, width: type === 'textarea' ? 'full' : 'half' });
    saveF(); renderFormsTab(container, getState());
  });
  onAll('[data-p-prop]', 'input', (el) => { widgetsDraft.announcementPopup[el.dataset.pProp] = el.value; saveW(); });
  onAll('[data-p-bool]', 'change', (el) => { widgetsDraft.announcementPopup[el.dataset.pBool] = el.checked; saveW(); });
  onAll('[data-h-prop]', 'input', (el) => { widgetsDraft.floatingHelp[el.dataset.hProp] = el.value; saveW(); });
  onAll('[data-h-bool]', 'change', (el) => { widgetsDraft.floatingHelp[el.dataset.hBool] = el.checked; saveW(); });
  container.querySelector('[data-preview-pop]')?.addEventListener('click', () => {
    const win = getPreviewWin();
    if (!win?.MiniAstroWidgets) { showToast('Open Home or Contact page first'); return; }
    win.MiniAstroWidgets.previewPopup(widgetsDraft);
  });
  container.querySelector('[data-close-pop]')?.addEventListener('click', () => getPreviewWin()?.MiniAstroWidgets?.closePopup());
  container.querySelector('[data-toggle-help]')?.addEventListener('click', () => {
    const win = getPreviewWin();
    if (!win?.MiniAstroWidgets) { showToast('Open Home or Contact page first'); return; }
    win.MiniAstroWidgets.previewHelp(widgetsDraft);
  });
  container.querySelector('[data-dl-forms]')?.addEventListener('click', () => downloadFile('forms.json', JSON.stringify(formsDraft, null, 2) + '\n', 'application/json'));
  container.querySelector('[data-dl-widgets]')?.addEventListener('click', () => downloadFile('widgets.json', JSON.stringify(widgetsDraft, null, 2) + '\n', 'application/json'));
  container.querySelector('[data-copy-apply]')?.addEventListener('click', () => copyText(
    `[MODE: SITE-EDIT | STRICT FIREWALL]\nTarget ONLY: public/site/content/forms.json and public/site/content/widgets.json\nApply these draft settings:\n\nforms.json:\n${JSON.stringify(formsDraft, null, 2)}\n\nwidgets.json:\n${JSON.stringify(widgetsDraft, null, 2)}`,
    'Copied Forms & Widgets Prompt!'
  ));
  const promptMap = {
    form: { id: 'CONTACT-02', name: 'Inquiry Form', file: 'sections/contact/02-contact-form.html' },
    popup: { id: 'WDG-01', name: 'Announcement Popup', file: 'widgets/popup-notice.html' },
    help: { id: 'WDG-02', name: 'Floating Help Widget', file: 'widgets/floating-whatsapp.html' }
  };
  onAll('[data-sp]', 'click', (el) => copyText(buildSafePrompt(promptMap[el.dataset.sp]), 'Copied Safe Prompt!'));
}

export function initFormsModule() { registerTabModule('forms', renderFormsTab); }
