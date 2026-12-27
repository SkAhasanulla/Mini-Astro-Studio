// Client Admin Tab 2: Events CRUD with live status badge preview matching site-runtime.js.
import { esc } from './api.js';

let editingId = null;

function nextId(list) {
  const nums = list.map((e) => parseInt(String(e.id || '').replace(/\D/g, ''), 10) || 0);
  return `E-${String((nums.length ? Math.max(...nums) : 0) + 1).padStart(2, '0')}`;
}

export function getEventStatus(startDate, endDate) {
  const todayStr = new Date().toISOString().slice(0, 10);
  const start = String(startDate || '').slice(0, 10);
  const end = String(endDate || start).slice(0, 10);
  if (!start) return { label: 'Draft Date', cls: 'pill-muted' };
  if (todayStr > end) return { label: 'Completed', cls: 'pill-muted' };
  if (todayStr >= start && todayStr <= end) return { label: 'Running Now', cls: 'pill-live' };
  const diffDays = Math.max(1, Math.round((Date.parse(`${start}T00:00:00Z`) - Date.parse(`${todayStr}T00:00:00Z`)) / 86400000));
  return { label: `Upcoming · ${diffDays} day${diffDays === 1 ? '' : 's'} left`, cls: 'pill-demo' };
}

export function renderEventsTab(container, ctx) {
  const list = Array.isArray(ctx.data.events) ? ctx.data.events : [];
  const editing = editingId ? list.find((ev) => ev.id === editingId) : null;

  const rowsHtml = list.length
    ? list.map((ev) => {
        const st = getEventStatus(ev.startDate, ev.endDate);
        return `<div class="item-row">
          <div class="item-main">
            <div class="item-title">
              <span class="pill ${st.cls}">${esc(st.label)}</span>
              <span>${esc(ev.title)}</span>
            </div>
            <div class="item-meta">${esc(ev.startDate)} → ${esc(ev.endDate || ev.startDate)} · ${esc(ev.location || '')}</div>
            <div class="muted">${esc(ev.summary || '')}</div>
          </div>
          <div class="item-actions">
            <button type="button" class="btn btn-sm" data-edit="${esc(ev.id)}">Edit</button>
            <button type="button" class="btn btn-sm btn-danger" data-del="${esc(ev.id)}">Delete</button>
          </div>
        </div>`;
      }).join('')
    : '<p class="muted">No events yet. Add your first event above.</p>';

  const today = new Date().toISOString().slice(0, 10);

  container.innerHTML = `<div class="stack">
    <div class="card">
      <div class="card-head">
        <h2>${editing ? `Edit Event (${esc(editing.id)})` : 'Add New Event'}</h2>
        ${editing ? '<button type="button" class="btn btn-sm btn-ghost" data-cancel>Cancel Edit</button>' : ''}
      </div>
      <form data-form class="stack">
        <div class="grid-2">
          <label class="field"><span>Event Title</span><input name="title" required value="${esc(editing?.title || '')}" placeholder="e.g., Annual Science Fair" /></label>
          <label class="field"><span>Location</span><input name="location" value="${esc(editing?.location || '')}" placeholder="Main Auditorium" /></label>
          <label class="field"><span>Start Date</span><input type="date" name="startDate" required value="${esc(editing?.startDate || today)}" /></label>
          <label class="field"><span>End Date</span><input type="date" name="endDate" required value="${esc(editing?.endDate || today)}" /></label>
        </div>
        <label class="field"><span>Short Summary</span><textarea name="summary" required placeholder="Briefly describe what visitors can expect...">${esc(editing?.summary || '')}</textarea></label>
        <div class="row-btns">
          <button type="submit" class="btn btn-primary">${editing ? 'Update Event' : 'Add Event'}</button>
          <button type="button" class="btn btn-outline" data-save-file>Save events.json</button>
        </div>
      </form>
    </div>
    <div class="card">
      <div class="card-head"><h3>Events Calendar</h3><span class="pill pill-muted">${list.length}</span></div>
      <p class="muted">Status badges update automatically based on today's date.</p>
      <div class="item-list">${rowsHtml}</div>
    </div>
  </div>`;

  container.querySelector('[data-form]').addEventListener('submit', (e) => {
    e.preventDefault();
    const f = new FormData(e.target);
    const startDate = String(f.get('startDate') || '').trim();
    const endDate = String(f.get('endDate') || startDate).trim();
    if (endDate < startDate) { ctx.toast('End date cannot be earlier than start date.'); return; }
    const entry = {
      id: editing ? editing.id : nextId(list),
      title: String(f.get('title') || '').trim(),
      location: String(f.get('location') || '').trim(),
      summary: String(f.get('summary') || '').trim(),
      startDate,
      endDate
    };
    editingId = null;
    ctx.updateData('events', editing ? list.map((ev) => (ev.id === editing.id ? entry : ev)) : [entry, ...list]);
    ctx.toast(editing ? 'Event updated.' : 'Event added.');
    renderEventsTab(container, ctx);
  });

  container.querySelector('[data-cancel]')?.addEventListener('click', () => { editingId = null; renderEventsTab(container, ctx); });
  container.querySelector('[data-save-file]')?.addEventListener('click', () => ctx.saveKey('events'));
  container.querySelectorAll('[data-edit]').forEach((btn) => btn.addEventListener('click', () => {
    editingId = btn.dataset.edit;
    renderEventsTab(container, ctx);
  }));
  container.querySelectorAll('[data-del]').forEach((btn) => btn.addEventListener('click', () => {
    ctx.updateData('events', list.filter((ev) => ev.id !== btn.dataset.del));
    if (editingId === btn.dataset.del) editingId = null;
    ctx.toast('Event removed.');
    renderEventsTab(container, ctx);
  }));
}
