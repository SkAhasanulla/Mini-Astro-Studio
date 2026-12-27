// Client Admin Tab 3: Posts CRUD + Auto-Slug + Auto WebP Cover Image Upload.
import { esc, safeImgSrc, uploadImageFile } from './api.js';
import { compressToWebP } from './image-compressor.js';

let editingId = null;
let uploadStatus = '';

function makeSlug(text) {
  return String(text || '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 60);
}

function nextId(list) {
  const nums = list.map((p) => parseInt(String(p.id || '').replace(/\D/g, ''), 10) || 0);
  return `P-${String((nums.length ? Math.max(...nums) : 0) + 1).padStart(2, '0')}`;
}

export function renderPostsTab(container, ctx) {
  const list = Array.isArray(ctx.data.posts) ? ctx.data.posts : [];
  const editing = editingId ? list.find((p) => p.id === editingId) : null;
  const coverSrc = safeImgSrc(editing?.coverImage || '');

  const rowsHtml = list.length
    ? list.map((p) => `<div class="item-row">
        <div class="item-main">
          <div class="item-title">
            <span class="pill ${p.published !== false ? 'pill-live' : 'pill-muted'}">${p.published !== false ? 'Published' : 'Draft'}</span>
            <span class="pill pill-muted">${esc(p.category || 'News')}</span>
            <span>${esc(p.title)}</span>
          </div>
          <div class="item-meta">${esc(p.date || '')} · /${esc(p.slug || '')}${p.coverImage ? ' · Cover image set' : ''}</div>
          <div class="muted">${esc(p.excerpt || '')}</div>
        </div>
        <div class="item-actions">
          <button type="button" class="btn btn-sm" data-edit="${esc(p.id)}">Edit</button>
          <button type="button" class="btn btn-sm btn-danger" data-del="${esc(p.id)}">Delete</button>
        </div>
      </div>`).join('')
    : '<p class="muted">No posts yet. Write your first article above.</p>';

  container.innerHTML = `<div class="stack">
    <div class="card">
      <div class="card-head">
        <h2>${editing ? `Edit Post (${esc(editing.id)})` : 'Write New Post'}</h2>
        ${editing ? '<button type="button" class="btn btn-sm btn-ghost" data-cancel>Cancel Edit</button>' : ''}
      </div>
      <form data-form class="stack">
        <div class="grid-2">
          <label class="field"><span>Post Title</span><input name="title" data-title required value="${esc(editing?.title || '')}" placeholder="e.g., Welcome to Spring Term" /></label>
          <label class="field"><span>URL Slug (auto-filled)</span><input name="slug" data-slug required value="${esc(editing?.slug || '')}" placeholder="welcome-spring-term" /></label>
          <label class="field"><span>Date</span><input type="date" name="date" required value="${esc(editing?.date || new Date().toISOString().slice(0, 10))}" /></label>
          <label class="field"><span>Category</span><input name="category" value="${esc(editing?.category || 'Campus News')}" placeholder="Campus News" /></label>
        </div>
        <div class="upload-box">
          <strong>Cover Photo (Auto WebP Compressor)</strong>
          <div class="row-btns">
            <input type="file" accept="image/*" data-cover-file />
            <span class="muted" data-upload-note>${esc(uploadStatus || 'Photos resize to max 1400px WebP (~100–150 KB).')}</span>
          </div>
          <input type="hidden" name="coverImage" data-cover-val value="${esc(editing?.coverImage || '')}" />
          <img class="thumb-preview" data-cover-img src="${esc(coverSrc)}" alt="Cover preview" ${coverSrc ? '' : 'hidden'} />
        </div>
        <label class="field"><span>Short Excerpt</span><textarea name="excerpt" required placeholder="One or two sentences shown in post lists...">${esc(editing?.excerpt || '')}</textarea></label>
        <label class="field"><span>Full Article Body</span><textarea name="body" rows="5" required placeholder="Write the full article here...">${esc(editing?.body || '')}</textarea></label>
        <label class="check-line"><input type="checkbox" name="published" ${editing?.published !== false ? 'checked' : ''} /> Published (visible to visitors)</label>
        <div class="row-btns">
          <button type="submit" class="btn btn-primary">${editing ? 'Update Post' : 'Add Post'}</button>
          <button type="button" class="btn btn-outline" data-save-file>Save posts.json</button>
        </div>
      </form>
    </div>
    <div class="card">
      <div class="card-head"><h3>All Posts</h3><span class="pill pill-muted">${list.length}</span></div>
      <div class="item-list">${rowsHtml}</div>
    </div>
  </div>`;

  const titleEl = container.querySelector('[data-title]');
  const slugEl = container.querySelector('[data-slug]');
  titleEl.addEventListener('input', () => {
    if (!editing && !slugEl.dataset.manual) slugEl.value = makeSlug(titleEl.value);
  });
  slugEl.addEventListener('input', () => { slugEl.dataset.manual = '1'; });

  container.querySelector('[data-cover-file]').addEventListener('change', async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const note = container.querySelector('[data-upload-note]');
    note.textContent = 'Compressing photo to WebP...';
    try {
      const comp = await compressToWebP(file, { maxWidth: 1400, targetKB: 145 });
      const res = await uploadImageFile(comp.filename, comp.base64, comp.dataUrl);
      const url = res.publicUrl || comp.dataUrl;
      container.querySelector('[data-cover-val]').value = url;
      const img = container.querySelector('[data-cover-img]');
      img.src = comp.dataUrl;
      img.hidden = false;
      uploadStatus = `Ready: ${comp.label} (${comp.filename})`;
      note.textContent = uploadStatus;
      ctx.toast(`Compressed ${comp.label}!`);
    } catch (err) {
      note.textContent = err.message;
      ctx.toast(err.message);
    }
  });

  container.querySelector('[data-form]').addEventListener('submit', (e) => {
    e.preventDefault();
    const f = new FormData(e.target);
    const entry = {
      id: editing ? editing.id : nextId(list),
      title: String(f.get('title') || '').trim(),
      slug: makeSlug(String(f.get('slug') || f.get('title') || '')),
      date: String(f.get('date') || '').trim(),
      category: String(f.get('category') || 'Campus News').trim(),
      coverImage: String(f.get('coverImage') || '').trim(),
      excerpt: String(f.get('excerpt') || '').trim(),
      body: String(f.get('body') || '').trim(),
      published: f.get('published') === 'on'
    };
    editingId = null;
    uploadStatus = '';
    ctx.updateData('posts', editing ? list.map((p) => (p.id === editing.id ? entry : p)) : [entry, ...list]);
    ctx.toast(editing ? 'Post updated.' : 'Post added.');
    renderPostsTab(container, ctx);
  });

  container.querySelector('[data-cancel]')?.addEventListener('click', () => { editingId = null; uploadStatus = ''; renderPostsTab(container, ctx); });
  container.querySelector('[data-save-file]')?.addEventListener('click', () => ctx.saveKey('posts'));
  container.querySelectorAll('[data-edit]').forEach((btn) => btn.addEventListener('click', () => { editingId = btn.dataset.edit; uploadStatus = ''; renderPostsTab(container, ctx); }));
  container.querySelectorAll('[data-del]').forEach((btn) => btn.addEventListener('click', () => {
    ctx.updateData('posts', list.filter((p) => p.id !== btn.dataset.del));
    if (editingId === btn.dataset.del) editingId = null;
    ctx.toast('Post removed.');
    renderPostsTab(container, ctx);
  }));
}
