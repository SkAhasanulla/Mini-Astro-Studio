// Pure vanilla JS runtime for CONTACT-02 dynamic fields and Email/WhatsApp routing.
(function () {
  var d = document;
  var esc = function (s) {
    return String(s || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  };
  var bases = window.__SITE_BASE__ ? [window.__SITE_BASE__] : ['./content', './site/content', './public/site/content'];
  var activeConfig = null, isSubmitting = false;

  function loadJson(file) {
    var i = 0;
    return (function next() {
      if (i >= bases.length) return Promise.reject(new Error('Missing ' + file));
      return fetch(bases[i++] + '/' + file, { cache: 'no-store' })
        .then(function (r) { if (!r.ok) throw 0; return r.json(); }).catch(next);
    })();
  }

  function isPlaceholderEmail(email) {
    return !email || /example\.(edu|com|org)$/i.test(String(email).trim());
  }

  function isPlaceholderKey(key) {
    return !key || /YOUR_WEB3FORMS/i.test(String(key).trim());
  }

  function setStatus(form, cls, html) {
    var box = form.querySelector('[data-form-status]');
    if (!box) return;
    box.className = 'na-form-status ' + cls;
    box.innerHTML = html;
    box.hidden = false;
  }

  function renderFields(form, cfg) {
    var wrap = form.querySelector('[data-form-fields]');
    if (!wrap || !Array.isArray(cfg.fields)) return;
    wrap.innerHTML = cfg.fields.map(function (f) {
      var id = 'cf-' + esc(f.name), req = f.required ? ' required' : '';
      var star = f.required ? ' <span class="na-req">*</span>' : '';
      var cls = f.width === 'half' ? 'na-field is-half' : 'na-field';
      var ctrl = f.type === 'textarea'
        ? '<textarea id="' + id + '" name="' + esc(f.name) + '" placeholder="' + esc(f.placeholder) + '"' + req + '></textarea>'
        : '<input id="' + id + '" name="' + esc(f.name) + '" type="' + esc(f.type || 'text') + '" placeholder="' + esc(f.placeholder) + '"' + req + ' />';
      return '<div class="' + cls + '"><label for="' + id + '">' + esc(f.label) + star + '</label>' + ctrl + '</div>';
    }).join('');
  }

  function hydrate(form, cfg) {
    activeConfig = cfg;
    var sec = form.closest('.na-cform-card') || d;
    var titleEl = sec.querySelector('[data-form-title]');
    var subEl = sec.querySelector('[data-form-subtitle]');
    var submitBtn = form.querySelector('[data-form-submit]');
    var waBtn = form.querySelector('[data-form-whatsapp]');
    var waLbl = form.querySelector('[data-form-wa-label]');

    if (titleEl && cfg.formTitle) titleEl.textContent = cfg.formTitle;
    if (subEl && cfg.formSubtitle) subEl.textContent = cfg.formSubtitle;
    if (submitBtn && cfg.submitLabel) submitBtn.textContent = cfg.submitLabel;
    if (waLbl && cfg.whatsappButtonLabel) waLbl.textContent = cfg.whatsappButtonLabel;
    renderFields(form, cfg);

    var p = cfg.provider || 'both';
    if (submitBtn) submitBtn.hidden = p === 'whatsapp';
    if (waBtn) waBtn.hidden = p === 'web3forms' || p === 'formsubmit';
  }

  function collectData(form, cfg) {
    var data = {}, missing = [], fd = new FormData(form);
    if (fd.get('botcheck') || fd.get('_honey')) return { spam: true };
    (cfg.fields || []).forEach(function (f) {
      var val = String(fd.get(f.name) || '').trim();
      data[f.name] = val;
      if (f.required && !val) missing.push(f.label);
    });
    return { data: data, missing: missing, spam: false };
  }

  function buildWhatsAppUrl(data, cfg) {
    var digits = String(cfg.whatsappNumber || '').replace(/\D/g, '');
    var lines = [cfg.subject || 'New Website Inquiry', ''];
    (cfg.fields || []).forEach(function (f) {
      if (data[f.name]) lines.push(f.label + ': ' + data[f.name]);
    });
    return 'https://wa.me/' + digits + '?text=' + encodeURIComponent(lines.join('\n'));
  }

  function openWhatsApp(form, cfg) {
    var res = collectData(form, cfg);
    if (res.spam) return;
    if (res.missing.length) {
      setStatus(form, 'is-err', 'Please fill required fields: ' + esc(res.missing.join(', ')));
      return;
    }
    var url = buildWhatsAppUrl(res.data, cfg);
    window.open(url, '_blank', 'noopener,noreferrer');
    setStatus(form, 'is-ok', 'WhatsApp draft is ready. <a href="' + esc(url) + '" target="_blank" rel="noopener noreferrer">Open WhatsApp link</a>');
  }

  function sendEmail(form, cfg) {
    if (isSubmitting) return;
    var res = collectData(form, cfg);
    if (res.spam) return;
    if (res.missing.length) {
      setStatus(form, 'is-err', 'Please fill required fields: ' + esc(res.missing.join(', ')));
      return;
    }
    var useWeb3 = cfg.provider === 'web3forms' || (cfg.provider === 'both' && !isPlaceholderKey(cfg.web3formsKey));
    var visitorEmail = res.data.email || '';
    var visitorName = res.data.fullName || 'Website Visitor';
    var submitBtn = form.querySelector('[data-form-submit]');

    if (useWeb3 && isPlaceholderKey(cfg.web3formsKey)) {
      setStatus(form, 'is-demo', '<strong>Demo Mode:</strong> Add a real Web3Forms access key in Tab 4 (Forms) to send live emails. Your message passed validation!');
      return;
    }
    if (!useWeb3 && isPlaceholderEmail(cfg.destinationEmail)) {
      setStatus(form, 'is-demo', '<strong>Demo Mode:</strong> Replace the placeholder email (<code>' + esc(cfg.destinationEmail) + '</code>) in Tab 4 (Forms) to send live emails via FormSubmit. Your message passed validation!');
      return;
    }

    var endpoint = useWeb3 ? 'https://api.web3forms.com/submit' : 'https://formsubmit.co/ajax/' + encodeURIComponent(cfg.destinationEmail);
    var payload = useWeb3
      ? Object.assign({ access_key: cfg.web3formsKey, subject: cfg.subject, from_name: visitorName, replyto: visitorEmail }, res.data)
      : Object.assign({ _subject: cfg.subject, _replyto: visitorEmail, _template: 'table' }, res.data);

    isSubmitting = true;
    var prevText = submitBtn ? submitBtn.textContent : '';
    if (submitBtn) { submitBtn.disabled = true; submitBtn.textContent = 'Sending...'; }

    fetch(endpoint, { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify(payload) })
      .then(function (r) { if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); })
      .then(function () {
        setStatus(form, 'is-ok', esc(cfg.successMessage || 'Thank you! Your inquiry has been sent.'));
        form.reset();
      })
      .catch(function () {
        setStatus(form, 'is-err', esc(cfg.errorMessage || 'Could not send email right now. Please try WhatsApp.'));
      })
      .finally(function () {
        isSubmitting = false;
        if (submitBtn) { submitBtn.disabled = false; submitBtn.textContent = prevText; }
      });
  }

  function bindForm(form) {
    if (!form || form.dataset.formsInit === '1') return;
    form.dataset.formsInit = '1';
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (!activeConfig) return;
      if (activeConfig.provider === 'whatsapp') openWhatsApp(form, activeConfig);
      else sendEmail(form, activeConfig);
    });
    var waBtn = form.querySelector('[data-form-whatsapp]');
    if (waBtn) waBtn.addEventListener('click', function () { if (activeConfig) openWhatsApp(form, activeConfig); });
  }

  function init(overrideCfg) {
    var form = d.querySelector('[data-form-slot="contact"]');
    if (!form) return;
    bindForm(form);
    if (overrideCfg) { hydrate(form, overrideCfg); return; }
    if (window.__FORMS_DRAFT__) { hydrate(form, window.__FORMS_DRAFT__); return; }
    loadJson('forms.json').then(function (cfg) { hydrate(form, cfg); }).catch(function () {});
  }

  window.MiniAstroForms = { applyDraft: init, getConfig: function () { return activeConfig; } };
  init();
})();
