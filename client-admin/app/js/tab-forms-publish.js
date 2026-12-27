// Client Admin Tab 5: forms.json settings, WebP upload tester, and Publish/Save All summary.
import { CONTENT_FILES, esc, uploadImageFile } from './api.js';
import { compressToWebP } from './image-compressor.js';

let testerStatus = '';
let testerPreviewUrl = '';

export function renderFormsPublishTab(container, ctx) {
  const form = ctx.data.forms || {};
  const dirtyKeys = [...ctx.dirty];
  const fileKeys = Object.keys(CONTENT_FILES);

  const summaryRows = fileKeys.map((key) => {
    const isDirty = ctx.dirty.has(key);
    return `<div class="item-row">
      <div class="item-main">
        <div class="item-title">
          <span class="pill ${isDirty ? 'pill-warn' : 'pill-live'}">${isDirty ? 'Unsaved' : 'Synced'}</span>
          <span><code>${esc(CONTENT_FILES[key].replace(/^public\/site\//, ''))}</code></span>
        </div>
      </div>
      <div class="item-actions">
        <button type="button" class="btn btn-sm ${isDirty ? 'btn-primary' : ''}" data-save-one="${key}">${isDirty ? 'Save Now' : 'Re-save'}</button>
      </div>
    </div>`;
  }).join('');

  container.innerHTML = `<div class="stack">
    <div class="card">
      <div class="card-head">
        <h2>Save &amp; Publish Status</h2>
        <span class="pill ${dirtyKeys.length ? 'pill-warn' : 'pill-live'}">${dirtyKeys.length ? `${dirtyKeys.length} unsaved file${dirtyKeys.length > 1 ? 's' : ''}` : 'All saved'}</span>
      </div>
      <div class="banner banner-info">
        After saving, Cloudflare Pages automatically rebuilds your live website in about <strong>15–30 seconds</strong>.
      </div>
      <div class="item-list">${summaryRows}</div>
      <div class="row-btns">
        <button type="button" class="btn btn-primary" data-save-all ${dirtyKeys.length ? '' : 'disabled'}>Save All Changed Files (${dirtyKeys.length})</button>
      </div>
    </div>

    <div class="card">
      <div class="card-head"><h2>Contact Form Settings (forms.json)</h2><button type="button" class="btn btn-outline btn-sm" data-save-forms>Save forms.json</button></div>
      <div class="grid-2">
        <label class="field"><span>Form Provider</span><select data-f-provider>
          <option value="both" ${form.provider === 'both' ? 'selected' : ''}>Email + WhatsApp Both</option>
          <option value="web3forms" ${form.provider === 'web3forms' ? 'selected' : ''}>Web3Forms (Email Key)</option>
          <option value="formsubmit" ${form.provider === 'formsubmit' ? 'selected' : ''}>FormSubmit (Zero Key)</option>
          <option value="whatsapp" ${form.provider === 'whatsapp' ? 'selected' : ''}>WhatsApp Only</option>
        </select></label>
        <label class="field"><span>Destination Email</span><input type="email" data-f-email value="${esc(form.destinationEmail || '')}" placeholder="office@yourschool.edu" /></label>
        <label class="field"><span>Web3Forms Access Key</span><input data-f-key value="${esc(form.web3formsKey || '')}" placeholder="Paste key from web3forms.com" /></label>
        <label class="field"><span>WhatsApp Number</span><input data-f-wa value="${esc(form.whatsappNumber || '')}" placeholder="+8801700000000" /></label>
        <label class="field"><span>Form Heading</span><input data-f-title value="${esc(form.formTitle || '')}" /></label>
        <label class="field"><span>Submit Button Label</span><input data-f-submit value="${esc(form.submitLabel || '')}" /></label>
      </div>
      <p class="muted">Tip: Keep placeholders replaced before launch so visitors receive real replies.</p>
    </div>

    <div class="card">
      <div class="card-head"><h2>Photo Upload Tester (WebP Compressor)</h2><span class="pill pill-muted">assets/uploads/</span></div>
      <p class="muted">Select any large photo to test browser-side resizing (max 1000px option or 1400px) and WebP compression.</p>
      <div class="upload-box">
        <div class="row-btns">
          <select id="test-max-w" class="btn btn-sm" aria-label="Max photo width">
            <option value="1400">Max 1400px (Hero / Cover)</option>
            <option value="1000">Max 1000px (Inline Photo)</option>
          </select>
          <input type="file" accept="image/*" id="test-img-input" />
        </div>
        <div id="test-img-status" class="muted">${esc(testerStatus || 'No photo tested yet.')}</div>
        <img id="test-img-preview" class="thumb-preview" src="${esc(testerPreviewUrl)}" alt="Compressed preview" ${testerPreviewUrl ? '' : 'hidden'} />
      </div>
    </div>
  </div>`;

  const bindField = (sel, key) => {
    const el = container.querySelector(sel);
    if (!el) return;
    const evt = el.tagName === 'SELECT' ? 'change' : 'input';
    el.addEventListener(evt, () => ctx.updateData('forms', { ...(ctx.data.forms || {}), [key]: el.value }));
  };
  bindField('[data-f-provider]', 'provider');
  bindField('[data-f-email]', 'destinationEmail');
  bindField('[data-f-key]', 'web3formsKey');
  bindField('[data-f-wa]', 'whatsappNumber');
  bindField('[data-f-title]', 'formTitle');
  bindField('[data-f-submit]', 'submitLabel');

  container.querySelector('[data-save-forms]').addEventListener('click', () => ctx.saveKey('forms'));
  container.querySelector('[data-save-all]').addEventListener('click', () => ctx.saveAll());
  container.querySelectorAll('[data-save-one]').forEach((btn) => btn.addEventListener('click', () => ctx.saveKey(btn.dataset.saveOne)));

  container.querySelector('#test-img-input').addEventListener('change', async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const maxWidth = Number(container.querySelector('#test-max-w').value) || 1400;
    const status = container.querySelector('#test-img-status');
    status.textContent = 'Compressing photo...';
    try {
      const comp = await compressToWebP(file, { maxWidth, targetKB: 145 });
      const res = await uploadImageFile(comp.filename, comp.base64, comp.dataUrl);
      testerPreviewUrl = comp.dataUrl;
      testerStatus = `${comp.label} · ${comp.width}x${comp.height}px · Target: ${res.path}`;
      status.textContent = testerStatus;
      const img = container.querySelector('#test-img-preview');
      img.src = testerPreviewUrl;
      img.hidden = false;
      ctx.toast(`WebP ready: ${comp.label}`);
    } catch (err) {
      status.textContent = err.message;
      ctx.toast(err.message);
    }
  });
}
