// Client Admin Tab 1: Notices CRUD + Pin/Unpin for notices.json.
import { esc, safeUrl } from './api.js';

const CATEGORIES = ['General', 'Exam', 'Admission', 'Holiday'];
let editingId = null;

function nextId(list) {
  const nums = list.map((n) => parseInt(String(n.id || '').replace(/\D/g, ''), 10) || 0);
  return `N-${String((nums.length ? Math.max(...nums) : 0) + 1).padStart(2, '0')}`;
}

export function renderNoticesTab(container, ctx) {
  const list = Array.isArray(ctx.data.notices) ? ctx.data.notices : [];
  const editing = editingId ? list.find((n) => n.id === editingId) : null;
  const sorted = [...list].sort((a, b) => Number(Boolean(b.pinned)) - Number(Boolean(a.pinned)) || String(b.date || '').localeCompare(String(a.date || '')));

  const rowsHtml = sorted.length
    ? sorted.map((n) => {
        const pdf = safeUrl(n.pdfUrl);
        return `<div class="item-row">
          <div class="item-main">
            <div class="item-title">
              ${n.pinned ? '<span class="pill pill-warn">Pinned</span>' : ''}
              <span class="pill pill-muted">${esc(n.category || 'General')}</span>
              <span>${esc(n.title)}</span>
            </div>
            <div class="item-meta">${esc(n.date || '')}${pdf ? ' · PDF link attached' : ''}</div>
            <div class="muted">${esc(n.summary || '')}</div>
          </div>
          <div class="item-actions">
            <button type="button" class="btn btn-sm" data-pin="${esc(n.id)}">${n.pinned ? 'Unpin' : 'Pin'}</button>
            <button type="button" class="btn btn-sm" data-edit="${esc(n.id)}">Edit</button>
            <button type="button" class="btn btn-sm btn-danger" data-del="${esc(n.id)}">Delete</button>
          </div>
        </div>`;
      }).join('')
    : '<p class="muted">No notices yet. Add your first notice below.</p>';

  const formTitle = editing ? `Edit Notice (${esc(editing.id)})` : 'Add New Notice';
  const catOpts = CATEGORIES.map((c) => `<option value="${c}" ${(editing?.category || 'General') === c ? 'selected' : ''}>${c}</option>`).join('');

  container.innerHTML = `<div class="stack">
    <div class="card">
      <div class="card-head">
        <h2>${formTitle}</h2>
        ${editing ? '<button type="button" class="btn btn-sm btn-ghost" data-cancel>Cancel Edit</button>' : ''}
      </div>
      <form data-form class="stack">
        <div class="grid-2">
          <label class="field"><span>Notice Title</span><input name="title" required value="${esc(editing?.title || '')}" placeholder="e.g., Spring Term Admission Open" /></label>
          <label class="field"><span>Category</span><select name="category">${catOpts}</select></label>
          <label class="field"><span>Date</span><input type="date" name="date" required value="${esc(editing?.date || new Date().toISOString().slice(0, 10))}" /></label>
          <label class="field"><span>Optional PDF Link</span><input name="pdfUrl" value="${esc(editing?.pdfUrl || '')}" placeholder="https://... or #guide" /></label>
        </div>
        <label class="field"><span>Short Summary</span><textarea name="summary" required placeholder="Write a short clear message...">${esc(editing?.summary || '')}</textarea></label>
        <label class="check-line"><input type="checkbox" name="pinned" ${editing?.pinned ? 'checked' : ''} /> Pin this notice at the top of the board</label>
        <div class="row-btns">
          <button type="submit" class="btn btn-primary">${editing ? 'Update Notice' : 'Add Notice'}</button>
          <button type="button" class="btn btn-outline" data-save-file>Save notices.json</button>
        </div>
      </form>
    </div>
    <div class="card">
      <div class="card-head"><h3>All Notices</h3><span class="pill pill-muted">${list.length}</span></div>
      <div class="item-list">${rowsHtml}</div>
    </div>
  </div>`;

  container.querySelector('[data-form]').addEventListener('submit', (e) => {
    e.preventDefault();
    const f = new FormData(e.target);
    const pdfRaw = String(f.get('pdfUrl') || '').trim();
    if (pdfRaw && !safeUrl(pdfRaw)) { ctx.toast('Please use a valid http(s), relative, or # link.'); return; }
    const entry = {
      id: editing ? editing.id : nextId(list),
      title: String(f.get('title') || '').trim(),
      date: String(f.get('date') || '').trim(),
      category: String(f.get('category') || 'General'),
      pinned: f.get('pinned') === 'on',
      summary: String(f.get('summary') || '').trim(),
      pdfUrl: pdfRaw
    };
    const next = editing ? list.map((n) => (n.id === editing.id ? entry : n)) : [entry, ...list];
    editingId = null;
    ctx.updateData('notices', next);
    ctx.toast(editing ? 'Notice updated (click Save to publish).' : 'Notice added (click Save to publish).');
    renderNoticesTab(container, ctx);
  });

  container.querySelector('[data-cancel]')?.addEventListener('click', () => { editingId = null; renderNoticesTab(container, ctx); });
  container.querySelector('[data-save-file]')?.addEventListener('click', () => ctx.saveKey('notices'));
  container.querySelectorAll('[data-pin]').forEach((btn) => btn.addEventListener('click', () => {
    ctx.updateData('notices', list.map((n) => (n.id === btn.dataset.pin ? { ...n, pinned: !n.pinned } : n)));
    renderNoticesTab(container, ctx);
  }));
  container.querySelectorAll('[data-edit]').forEach((btn) => btn.addEventListener('click', () => {
    editingId = btn.dataset.edit;
    renderNoticesTab(container, ctx);
    container.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }));
  container.querySelectorAll('[data-del]').forEach((btn) => btn.addEventListener('click', () => {
    ctx.updateData('notices', list.filter((n) => n.id !== btn.dataset.del));
    if (editingId === btn.dataset.del) editingId = null;
    ctx.toast('Notice removed.');
    renderNoticesTab(container, ctx);
  }));
}
