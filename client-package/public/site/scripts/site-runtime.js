// Tiny pure vanilla JS runtime for Northwind Academy (menu, 80% drawer, notices, auto events).
(function () {
  var d = document, b = d.body;
  var esc = function (s) {
    return String(s || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  };
  var bases = window.__SITE_BASE__ ? [window.__SITE_BASE__] : ['./content', './site/content', './public/site/content'];

  function loadJson(file) {
    var i = 0;
    return (function next() {
      if (i >= bases.length) return Promise.reject(new Error('Missing ' + file));
      return fetch(bases[i++] + '/' + file, { cache: 'no-store' })
        .then(function (r) { if (!r.ok) throw 0; return r.json(); })
        .catch(next);
    })();
  }

  function linkAttrs(item) {
    var active = (window.__ACTIVE_PAGE__ && item.page === window.__ACTIVE_PAGE__) ||
      (!window.__ACTIVE_PAGE__ && item.href && location.pathname.endsWith('/' + item.href));
    return 'href="' + esc(item.href || '#') + '"' + (item.page ? ' data-page-link="' + esc(item.page) + '"' : '') +
      (active ? ' data-is-active="1"' : '');
  }

  // Hydrate desktop/mobile menus and CTA from menu.json while preserving static fallback HTML.
  function hydrateMenu(data) {
    var brand = d.querySelector('[data-menu-brand]');
    if (brand && data.brand && data.brand.name) brand.textContent = data.brand.name;
    var mark = d.querySelector('[data-menu-mark]');
    if (mark && data.brand && data.brand.mark) mark.textContent = data.brand.mark;
    d.querySelectorAll('[data-menu-cta]').forEach(function (el) {
      if (!data.cta) return;
      el.textContent = data.cta.label;
      el.setAttribute('href', data.cta.href || 'contact.html');
      if (data.cta.page) el.setAttribute('data-page-link', data.cta.page);
    });
    var desk = d.querySelector('[data-menu-slot="desktop"]');
    if (desk && Array.isArray(data.items)) {
      desk.innerHTML = data.items.map(function (it) {
        if (it.children && it.children.length) {
          var sub = it.children.map(function (c) { return '<a ' + linkAttrs(c) + ' class="na-drop-link">' + esc(c.label) + '</a>'; }).join('');
          return '<div class="na-drop"><button type="button" class="na-nav-link na-drop-btn" aria-expanded="false">' +
            esc(it.label) + ' ▾</button><div class="na-drop-menu">' + sub + '</div></div>';
        }
        var cls = linkAttrs(it).indexOf('data-is-active="1"') > -1 ? 'na-nav-link is-active' : 'na-nav-link';
        return '<a ' + linkAttrs(it) + ' class="' + cls + '">' + esc(it.label) + '</a>';
      }).join('');
    }

    var mob = d.querySelector('[data-menu-slot="mobile"]');
    if (mob && Array.isArray(data.items)) {
      mob.innerHTML = data.items.map(function (it) {
        if (it.children && it.children.length) {
          var sub = it.children.map(function (c) {
            return '<a ' + linkAttrs(c) + ' class="na-mob-sublink">' + esc(c.label) + '</a>';
          }).join('');
          return '<div class="na-mob-group"><button type="button" class="na-mob-link na-mob-toggle" aria-expanded="false">' +
            esc(it.label) + ' <span>+</span></button><div class="na-mob-sub">' + sub + '</div></div>';
        }
        return '<a ' + linkAttrs(it) + ' class="na-mob-link">' + esc(it.label) + '</a>';
      }).join('');
    }
    bindDropdowns();
  }

  function bindDropdowns() {
    d.querySelectorAll('.na-drop-btn').forEach(function (btn) {
      btn.addEventListener('click', function (e) {
        e.stopPropagation();
        var wrap = btn.parentElement, open = !wrap.classList.contains('is-open');
        d.querySelectorAll('.na-drop.is-open').forEach(function (el) {
          el.classList.remove('is-open');
          var t = el.querySelector('.na-drop-btn');
          if (t) t.setAttribute('aria-expanded', 'false');
        });
        wrap.classList.toggle('is-open', open);
        btn.setAttribute('aria-expanded', String(open));
      });
    });
    d.querySelectorAll('.na-mob-toggle').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var grp = btn.parentElement, open = !grp.classList.contains('is-open');
        grp.classList.toggle('is-open', open);
        btn.setAttribute('aria-expanded', String(open));
      });
    });
  }

  function bindDrawer() {
    var drawer = d.querySelector('[data-drawer]');
    var backdrop = d.querySelector('[data-drawer-backdrop]');
    var openBtn = d.querySelector('[data-drawer-open]');
    if (!drawer || !openBtn) return;
    function setOpen(open) {
      drawer.classList.toggle('is-open', open);
      if (backdrop) backdrop.classList.toggle('is-open', open);
      drawer.setAttribute('aria-hidden', String(!open));
      openBtn.setAttribute('aria-expanded', String(open));
      b.classList.toggle('menu-open', open);
    }
    openBtn.addEventListener('click', function () { setOpen(true); });
    d.querySelectorAll('[data-drawer-close]').forEach(function (el) {
      el.addEventListener('click', function () { setOpen(false); });
    });
    if (backdrop) backdrop.addEventListener('click', function () { setOpen(false); });
    d.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') {
        setOpen(false);
        d.querySelectorAll('.na-drop.is-open').forEach(function (el) { el.classList.remove('is-open'); });
      }
    });
    d.addEventListener('click', function (e) {
      if (!e.target.closest('.na-drop')) {
        d.querySelectorAll('.na-drop.is-open').forEach(function (el) { el.classList.remove('is-open'); });
      }
    });
  }

  function hydrateNotices(list) {
    var slot = d.querySelector('[data-notices-slot]');
    if (!slot || !Array.isArray(list)) return;
    var sorted = list.slice().sort(function (a, z) {
      return (z.pinned ? 1 : 0) - (a.pinned ? 1 : 0) || String(z.date).localeCompare(String(a.date));
    });
    slot.innerHTML = sorted.map(function (n) {
      var cat = String(n.category || 'General').toLowerCase();
      var pin = n.pinned ? '<span class="na-pin">Pinned</span>' : '';
      var pdf = n.pdfUrl ? '<a href="' + esc(n.pdfUrl) + '" class="na-notice-pdf">Download PDF</a>' : '';
      return '<article class="na-notice-card' + (n.pinned ? ' is-pinned' : '') + '">' +
        '<div class="na-notice-top">' + pin + '<span class="na-cat na-cat-' + esc(cat) + '">' + esc(n.category) + '</span>' +
        '<span class="na-notice-date">' + esc(n.date) + '</span></div>' +
        '<h3>' + esc(n.title) + '</h3><p>' + esc(n.summary) + '</p>' + pdf + '</article>';
    }).join('');
  }

  function eventBadge(startStr, endStr) {
    var now = new Date(); now.setHours(0, 0, 0, 0);
    var s = new Date(startStr + 'T00:00:00'), e = new Date((endStr || startStr) + 'T23:59:59');
    if (now < s) {
      var days = Math.max(1, Math.ceil((s - now) / 86400000));
      return { cls: 'is-upcoming', label: 'Upcoming · ' + days + ' day' + (days > 1 ? 's' : '') + ' left' };
    }
    if (now <= e) return { cls: 'is-running', label: 'Running Now' };
    return { cls: 'is-completed', label: 'Completed' };
  }

  function applyEventBadges() {
    d.querySelectorAll('[data-start]').forEach(function (card) {
      var badge = card.querySelector('[data-event-badge]');
      if (!badge) return;
      var res = eventBadge(card.getAttribute('data-start'), card.getAttribute('data-end'));
      badge.className = 'na-ev-badge ' + res.cls;
      badge.textContent = res.label;
    });
  }

  function hydrateEvents(list) {
    var slot = d.querySelector('[data-events-slot]');
    if (!slot || !Array.isArray(list)) { applyEventBadges(); return; }
    slot.innerHTML = list.map(function (ev) {
      return '<article class="na-ev-card" data-start="' + esc(ev.startDate) + '" data-end="' + esc(ev.endDate) + '">' +
        '<div class="na-ev-top"><span class="na-ev-badge" data-event-badge></span>' +
        '<span class="na-ev-dates">' + esc(ev.startDate) + ' to ' + esc(ev.endDate) + '</span></div>' +
        '<h3>' + esc(ev.title) + '</h3><p class="na-ev-loc">' + esc(ev.location) + '</p>' +
        '<p class="na-ev-desc">' + esc(ev.summary) + '</p></article>';
    }).join('');
    applyEventBadges();
  }

  bindDrawer();
  bindDropdowns();
  applyEventBadges();
  loadJson('menu.json').then(hydrateMenu).catch(function () {});
  if (d.querySelector('[data-notices-slot]')) loadJson('notices.json').then(hydrateNotices).catch(function () {});
  if (d.querySelector('[data-events-slot]')) loadJson('events.json').then(hydrateEvents).catch(function () {});
})();
