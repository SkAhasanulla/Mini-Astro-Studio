// Pure vanilla JS runtime for WDG-01 Announcement Popup & WDG-02 Floating Help Widget.
(function () {
  var d = document;
  var esc = function (s) {
    return String(s || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  };
  var bases = window.__SITE_BASE__ ? [window.__SITE_BASE__] : ['./content', './site/content', './public/site/content'];
  var popupTimer = null, configCache = null, POP_KEY = 'na-popup-dismissed-date';

  function loadJson(file) {
    var i = 0;
    return (function next() {
      if (i >= bases.length) return Promise.reject(new Error('Missing ' + file));
      return fetch(bases[i++] + '/' + file, { cache: 'no-store' })
        .then(function (r) { if (!r.ok) throw 0; return r.json(); }).catch(next);
    })();
  }

  function todayStr() { return new Date().toISOString().slice(0, 10); }

  function wasSeenToday() {
    try { return window.localStorage.getItem(POP_KEY) === todayStr(); } catch { return false; }
  }

  function markSeenToday() {
    try { window.localStorage.setItem(POP_KEY, todayStr()); } catch {}
  }

  function hydratePopup(cfg) {
    var ov = d.querySelector('[data-widget="announcement"]');
    if (!ov || !cfg) return;
    var badge = ov.querySelector('[data-pop-badge]');
    var title = ov.querySelector('[data-pop-title]');
    var msg = ov.querySelector('[data-pop-message]');
    var img = ov.querySelector('[data-pop-image]');
    var cta = ov.querySelector('[data-pop-cta]');
    var dismiss = ov.querySelector('[data-pop-dismiss]');

    if (badge) { badge.textContent = cfg.badge || ''; badge.hidden = !cfg.badge; }
    if (title) title.textContent = cfg.title || '';
    if (msg) msg.textContent = cfg.message || '';
    if (img) {
      if (cfg.imageUrl) { img.src = cfg.imageUrl; img.alt = cfg.title || 'Announcement'; img.hidden = false; }
      else { img.hidden = true; img.removeAttribute('src'); }
    }
    if (cta) {
      cta.textContent = cfg.ctaLabel || 'Learn More';
      cta.setAttribute('href', cfg.ctaHref || 'contact.html');
      if (cfg.ctaHref && /contact/i.test(cfg.ctaHref)) cta.setAttribute('data-page-link', 'contact');
    }
    if (dismiss) dismiss.textContent = cfg.dismissLabel || 'Close';
  }

  function openPopup(force) {
    var ov = d.querySelector('[data-widget="announcement"]');
    if (!ov) return;
    if (force && configCache?.announcementPopup) hydratePopup(configCache.announcementPopup);
    ov.hidden = false;
  }

  function closePopup(saveSeen) {
    var ov = d.querySelector('[data-widget="announcement"]');
    if (!ov) return;
    ov.hidden = true;
    if (saveSeen !== false && configCache?.announcementPopup?.showOncePerDay) markSeenToday();
  }

  function hydrateHelp(cfg) {
    var wrap = d.querySelector('[data-widget="floating-help"]');
    if (!wrap || !cfg) return;
    wrap.hidden = cfg.enabled === false;
    wrap.classList.toggle('is-left', cfg.position === 'bottom-left');
    var lbl = wrap.querySelector('[data-help-label]');
    var title = wrap.querySelector('[data-help-title]');
    var sub = wrap.querySelector('[data-help-subtitle]');
    var list = wrap.querySelector('[data-help-contacts]');
    if (lbl && cfg.buttonLabel) lbl.textContent = cfg.buttonLabel;
    if (title && cfg.greetingTitle) title.textContent = cfg.greetingTitle;
    if (sub && cfg.greetingSubtitle) sub.textContent = cfg.greetingSubtitle;
    if (list && Array.isArray(cfg.contacts)) {
      list.innerHTML = cfg.contacts.map(function (c) {
        var href = '#';
        var tag = 'Link';
        if (c.type === 'whatsapp') {
          var digits = String(c.value || '').replace(/\D/g, '');
          href = 'https://wa.me/' + digits + (c.message ? '?text=' + encodeURIComponent(c.message) : '');
          tag = 'WhatsApp';
        } else if (c.type === 'tel') {
          href = 'tel:' + String(c.value || '').replace(/\s+/g, '');
          tag = 'Call';
        } else if (c.type === 'mailto') {
          href = 'mailto:' + String(c.value || '');
          tag = 'Email';
        }
        var extra = c.type === 'whatsapp' ? ' target="_blank" rel="noopener noreferrer"' : '';
        return '<a class="na-help-item" href="' + esc(href) + '"' + extra + '><div><strong>' +
          esc(c.label) + '</strong><small>' + esc(c.role || '') + '</small></div><span class="na-help-type">' + tag + '</span></a>';
      }).join('');
    }
  }

  function setHelpOpen(open) {
    var wrap = d.querySelector('[data-widget="floating-help"]');
    var panel = wrap?.querySelector('[data-help-panel]');
    var btn = wrap?.querySelector('[data-help-toggle]');
    if (!panel || !btn) return;
    panel.hidden = !open;
    btn.setAttribute('aria-expanded', String(open));
  }

  function bindEvents() {
    if (d.body.dataset.widgetsInit === '1') return;
    d.body.dataset.widgetsInit = '1';

    d.addEventListener('click', function (e) {
      var popOv = d.querySelector('[data-widget="announcement"]');
      if (e.target.closest('[data-pop-close]') || (popOv && e.target === popOv)) closePopup(true);
      if (e.target.closest('[data-pop-cta]')) closePopup(true);
      if (e.target.closest('[data-help-toggle]')) {
        var panel = d.querySelector('[data-help-panel]');
        setHelpOpen(panel ? panel.hidden : false);
      } else if (e.target.closest('[data-help-close]')) {
        setHelpOpen(false);
      } else if (!e.target.closest('[data-widget="floating-help"]')) {
        setHelpOpen(false);
      }
    });

    d.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') { closePopup(true); setHelpOpen(false); }
    });
  }

  function applyConfig(cfg, skipTimer) {
    configCache = cfg;
    clearTimeout(popupTimer);
    if (cfg.announcementPopup) {
      hydratePopup(cfg.announcementPopup);
      var pop = cfg.announcementPopup;
      var expired = pop.autoCloseAfterDate && todayStr() > pop.autoCloseAfterDate;
      if (!skipTimer && pop.enabled && !expired && !(pop.showOncePerDay && wasSeenToday())) {
        popupTimer = setTimeout(function () { openPopup(false); }, Math.max(0, Number(pop.delaySeconds || 0)) * 1000);
      }
    }
    if (cfg.floatingHelp) hydrateHelp(cfg.floatingHelp);
  }

  function refresh(overrideCfg) {
    bindEvents();
    if (overrideCfg) { applyConfig(overrideCfg, true); return; }
    if (window.__WIDGETS_DRAFT__) { applyConfig(window.__WIDGETS_DRAFT__, true); return; }
    loadJson('widgets.json').then(function (cfg) { applyConfig(cfg, false); }).catch(function () {});
  }

  window.MiniAstroWidgets = {
    previewPopup: function (draftCfg) {
      if (draftCfg) applyConfig(draftCfg, true);
      openPopup(true);
    },
    closePopup: function () { closePopup(false); },
    previewHelp: function (draftCfg) {
      if (draftCfg) applyConfig(draftCfg, true);
      var panel = d.querySelector('[data-help-panel]');
      setHelpOpen(panel ? panel.hidden : true);
    },
    closeHelp: function () { setHelpOpen(false); },
    refresh: refresh
  };

  refresh();
})();
