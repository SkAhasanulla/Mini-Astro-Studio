// Client Admin Tab 4: Safe content-only editor for menu.json and widgets.json.
import { esc, safeUrl } from './api.js';

export function renderMenuWidgetsTab(container, ctx) {
  const menu = ctx.data.menu || { brand: {}, cta: {}, items: [] };
  const widgets = ctx.data.widgets || { announcementPopup: {}, floatingHelp: { contacts: [] } };
  const pop = widgets.announcementPopup || {};
  const help = widgets.floatingHelp || {};
  const items = Array.isArray(menu.items) ? menu.items : [];
  const desks = Array.isArray(help.contacts) ? help.contacts : [];

  const menuRows = items.map((item, idx) => `
    <div class="item-row">
      <div class="grid-2" style="flex:1;min-width:220px;">
        <label class="field"><span>Label</span><input data-m-label="${idx}" value="${esc(item.label || '')}" /></label>
        <label class="field"><span>Link (href)</span><input data-m-href="${idx}" value="${esc(item.href || (item.children ? '#dropdown' : ''))}" placeholder="index.html or #notices" /></label>
      </div>
      <div class="item-actions">
        <button type="button" class="btn btn-sm" data-m-up="${idx}" ${idx === 0 ? 'disabled' : ''}>↑</button>
        <button type="button" class="btn btn-sm" data-m-down="${idx}" ${idx === items.length - 1 ? 'disabled' : ''}>↓</button>
        <button type="button" class="btn btn-sm btn-danger" data-m-del="${idx}">Remove</button>
      </div>
    </div>`).join('');

  const deskRows = desks.map((d, idx) => `
    <div class="item-row">
      <div class="grid-2" style="flex:1;min-width:220px;">
        <label class="field"><span>Desk Name</span><input data-d-label="${idx}" value="${esc(d.label || '')}" /></label>
        <label class="field"><span>Role</span><input data-d-role="${idx}" value="${esc(d.role || '')}" /></label>
        <label class="field"><span>Type</span><select data-d-type="${idx}">
          <option value="whatsapp" ${d.type === 'whatsapp' ? 'selected' : ''}>WhatsApp</option>
          <option value="tel" ${d.type === 'tel' ? 'selected' : ''}>Phone Call</option>
          <option value="mailto" ${d.type === 'mailto' ? 'selected' : ''}>Email</option>
        </select></label>
        <label class="field"><span>Phone / Email</span><input data-d-val="${idx}" value="${esc(d.value || '')}" /></label>
      </div>
      <div class="item-actions">
        <button type="button" class="btn btn-sm btn-danger" data-d-del="${idx}">Remove</button>
      </div>
    </div>`).join('');

  container.innerHTML = `<div class="stack">
    <div class="card">
      <div class="card-head"><h2>Header Brand &amp; Menu (menu.json)</h2><button type="button" class="btn btn-outline btn-sm" data-save-menu>Save menu.json</button></div>
      <p class="muted">Edit labels, links, and menu order without changing header design.</p>
      <div class="grid-2">
        <label class="field"><span>Brand Name</span><input data-brand-name value="${esc(menu.brand?.name || '')}" /></label>
        <label class="field"><span>Logo Mark (2 letters)</span><input data-brand-mark value="${esc(menu.brand?.mark || '')}" maxlength="4" /></label>
        <label class="field"><span>Button Label</span><input data-cta-label value="${esc(menu.cta?.label || '')}" /></label>
        <label class="field"><span>Button Link</span><input data-cta-href value="${esc(menu.cta?.href || '')}" placeholder="contact.html" /></label>
      </div>
      <div class="item-list">${menuRows || '<p class="muted">No menu links yet.</p>'}</div>
      <div class="row-btns"><button type="button" class="btn btn-sm" data-m-add>+ Add Menu Link</button></div>
    </div>

    <div class="card">
      <div class="card-head"><h2>Announcement Popup (WDG-01)</h2><button type="button" class="btn btn-outline btn-sm" data-save-widgets>Save widgets.json</button></div>
      <label class="check-line"><input type="checkbox" data-p-en ${pop.enabled !== false ? 'checked' : ''} /> Show announcement popup to visitors</label>
      <div class="grid-2">
        <label class="field"><span>Badge Text</span><input data-p-badge value="${esc(pop.badge || '')}" /></label>
        <label class="field"><span>Auto-Close Date</span><input type="date" data-p-date value="${esc(pop.autoCloseAfterDate || '')}" /></label>
      </div>
      <label class="field"><span>Popup Title</span><input data-p-title value="${esc(pop.title || '')}" /></label>
      <label class="field"><span>Popup Message</span><textarea data-p-msg>${esc(pop.message || '')}</textarea></label>
      <label class="check-line"><input type="checkbox" data-p-daily ${pop.showOncePerDay !== false ? 'checked' : ''} /> Show at most once per day per visitor</label>
    </div>

    <div class="card">
      <div class="card-head"><h2>Floating Help Widget (WDG-02)</h2><span class="pill pill-muted">${desks.length} desks</span></div>
      <label class="check-line"><input type="checkbox" data-h-en ${help.enabled !== false ? 'checked' : ''} /> Show floating corner help button</label>
      <div class="grid-2">
        <label class="field"><span>Button Label</span><input data-h-btn value="${esc(help.buttonLabel || 'Help')}" /></label>
        <label class="field"><span>Card Heading</span><input data-h-title value="${esc(help.greetingTitle || '')}" /></label>
      </div>
      <div class="item-list">${deskRows || '<p class="muted">No contact desks yet.</p>'}</div>
      <div class="row-btns"><button type="button" class="btn btn-sm" data-d-add>+ Add Help Desk</button></div>
    </div>
  </div>`;

  const setMenu = (next) => ctx.updateData('menu', next);
  const setWid = (next) => ctx.updateData('widgets', next);
  const bindVal = (sel, fn) => container.querySelector(sel)?.addEventListener('input', (e) => fn(e.target.value));

  bindVal('[data-brand-name]', (v) => setMenu({ ...menu, brand: { ...menu.brand, name: v } }));
  bindVal('[data-brand-mark]', (v) => setMenu({ ...menu, brand: { ...menu.brand, mark: v } }));
  bindVal('[data-cta-label]', (v) => setMenu({ ...menu, cta: { ...menu.cta, label: v } }));
  bindVal('[data-cta-href]', (v) => { if (!v || safeUrl(v)) setMenu({ ...menu, cta: { ...menu.cta, href: v } }); });

  container.querySelectorAll('[data-m-label]').forEach((el) => el.addEventListener('input', () => {
    const next = [...items]; next[+el.dataset.mLabel] = { ...next[+el.dataset.mLabel], label: el.value }; setMenu({ ...menu, items: next });
  }));
  container.querySelectorAll('[data-m-href]').forEach((el) => el.addEventListener('input', () => {
    const next = [...items]; next[+el.dataset.mHref] = { ...next[+el.dataset.mHref], href: el.value }; setMenu({ ...menu, items: next });
  }));
  container.querySelectorAll('[data-m-up],[data-m-down]').forEach((el) => el.addEventListener('click', () => {
    const isUp = 'mUp' in el.dataset, i = +(isUp ? el.dataset.mUp : el.dataset.mDown), s = isUp ? i - 1 : i + 1;
    if (s < 0 || s >= items.length) return;
    const next = [...items]; [next[i], next[s]] = [next[s], next[i]]; setMenu({ ...menu, items: next }); renderMenuWidgetsTab(container, ctx);
  }));
  container.querySelectorAll('[data-m-del]').forEach((el) => el.addEventListener('click', () => {
    setMenu({ ...menu, items: items.filter((_, i) => i !== +el.dataset.mDel) }); renderMenuWidgetsTab(container, ctx);
  }));
  container.querySelector('[data-m-add]').addEventListener('click', () => {
    setMenu({ ...menu, items: [...items, { label: 'New Link', href: '#' }] }); renderMenuWidgetsTab(container, ctx);
  });

  const updPop = (patch) => setWid({ ...widgets, announcementPopup: { ...pop, ...patch } });
  const updHelp = (patch) => setWid({ ...widgets, floatingHelp: { ...help, ...patch } });
  container.querySelector('[data-p-en]').addEventListener('change', (e) => updPop({ enabled: e.target.checked }));
  container.querySelector('[data-p-daily]').addEventListener('change', (e) => updPop({ showOncePerDay: e.target.checked }));
  bindVal('[data-p-badge]', (v) => updPop({ badge: v }));
  bindVal('[data-p-date]', (v) => updPop({ autoCloseAfterDate: v }));
  bindVal('[data-p-title]', (v) => updPop({ title: v }));
  bindVal('[data-p-msg]', (v) => updPop({ message: v }));
  container.querySelector('[data-h-en]').addEventListener('change', (e) => updHelp({ enabled: e.target.checked }));
  bindVal('[data-h-btn]', (v) => updHelp({ buttonLabel: v }));
  bindVal('[data-h-title]', (v) => updHelp({ greetingTitle: v }));

  container.querySelectorAll('[data-d-label],[data-d-role],[data-d-type],[data-d-val]').forEach((el) => {
    const evt = el.tagName === 'SELECT' ? 'change' : 'input';
    el.addEventListener(evt, () => {
      const idx = +(el.dataset.dLabel ?? el.dataset.dRole ?? el.dataset.dType ?? el.dataset.dVal);
      const key = el.dataset.dLabel !== undefined ? 'label' : el.dataset.dRole !== undefined ? 'role' : el.dataset.dType !== undefined ? 'type' : 'value';
      const next = [...desks]; next[idx] = { ...next[idx], [key]: el.value }; updHelp({ contacts: next });
    });
  });
  container.querySelectorAll('[data-d-del]').forEach((el) => el.addEventListener('click', () => {
    updHelp({ contacts: desks.filter((_, i) => i !== +el.dataset.dDel) }); renderMenuWidgetsTab(container, ctx);
  }));
  container.querySelector('[data-d-add]').addEventListener('click', () => {
    updHelp({ contacts: [...desks, { label: 'Support Desk', role: 'General Help', type: 'whatsapp', value: '+8801700000000', message: 'Hello!' }] });
    renderMenuWidgetsTab(container, ctx);
  });

  container.querySelector('[data-save-menu]').addEventListener('click', () => ctx.saveKey('menu'));
  container.querySelector('[data-save-widgets]').addEventListener('click', () => ctx.saveKey('widgets'));
}
