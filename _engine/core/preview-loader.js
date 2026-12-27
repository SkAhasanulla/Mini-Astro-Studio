// Smart base-path detector and isolated preview iframe loader.
import { emit } from './bus.js';
import { getState, setHealth, setPage, setState } from './state.js';
import { applyDraftTokensToFrame, parseRootTokens } from './studio-helpers.js';

const BASE_CANDIDATES = ['./site', './public/site'];
const rawSectionCache = new Map();

async function fetchText(url) {
  const response = await fetch(url, { cache: 'no-store' });
  if (!response.ok) throw new Error(`HTTP ${response.status} for ${url}`);
  return response.text();
}

export function getCachedSectionHtml(filePath) {
  return rawSectionCache.get(filePath) || '';
}

export async function fetchSectionHtml(basePath, filePath) {
  const html = await fetchText(`${basePath}/${filePath}`);
  rawSectionCache.set(filePath, html);
  return html;
}

// Auto-detects whether client files live at ./site or ./public/site.
export async function loadSiteConfig() {
  let lastError = null;
  for (const basePath of BASE_CANDIDATES) {
    try {
      const raw = await fetchText(`${basePath}/site.config.json`);
      const config = JSON.parse(raw);
      setState(
        { siteConfig: config, basePath, enableAdminDraft: Boolean(config.enableAdmin) },
        'config:loaded'
      );
      return { config, basePath };
    } catch (error) {
      lastError = error;
    }
  }
  setHealth('error', 'Config Missing', lastError);
  throw new Error(`Could not find site.config.json. Last error: ${lastError?.message}`);
}

function escapeAttr(value) {
  return String(value ?? '')
    .replaceAll('&', '&amp;').replaceAll('"', '&quot;')
    .replaceAll('<', '&lt;').replaceAll('>', '&gt;');
}

export function getEffectiveSections(config, pageSlug, sectionDrafts = {}) {
  const page = config?.pages?.find((p) => p.slug === pageSlug);
  const draft = sectionDrafts[pageSlug] || {};
  const mapItem = (s, isShared) => ({
    ...s,
    isShared,
    enabled: draft.items?.[s.id]?.enabled ?? s.enabled !== false,
    surface: draft.items?.[s.id]?.surface ?? s.surface ?? 'light'
  });
  const shared = (config?.shared || []).map((s) => mapItem(s, true));
  const rawPage = (page?.sections || []).map((s) => mapItem(s, false));
  const pageSections = Array.isArray(draft.order)
    ? draft.order.map((id) => rawPage.find((s) => s.id === id)).filter(Boolean)
        .concat(rawPage.filter((s) => !draft.order.includes(s.id)))
    : rawPage;
  return { shared, pageSections, page };
}

function wrapSection(section, html) {
  const attrs = `data-sec="${escapeAttr(section.id)}" data-sec-name="${escapeAttr(section.name)}" data-sec-file="${escapeAttr(section.file)}" data-surface="${escapeAttr(section.surface || 'light')}"`;
  return `<div ${attrs}>\n${html}\n</div>`;
}

function wirePreviewInteractions(doc, activeSlug) {
  doc.querySelectorAll('[data-page-link]').forEach((link) => {
    if (link.getAttribute('data-page-link') === activeSlug) link.classList.add('is-active');
  });
  doc.addEventListener('click', (e) => {
    const link = e.target.closest?.('[data-page-link]');
    if (!link) return;
    e.preventDefault();
    doc.body.classList.remove('menu-open');
    setPage(link.getAttribute('data-page-link'));
  });
}

export async function renderPreview(frame, state) {
  const { siteConfig: config, basePath, page, viewMode, xrayEnabled } = state;
  if (!frame || !config || !basePath) return;

  const targetSlug = viewMode === 'lab'
    ? (config.pages.find((p) => p.isLab)?.slug || 'lab')
    : page;
  const { shared, pageSections, page: activePage } = getEffectiveSections(
    config, targetSlug, state.sectionDrafts
  );
  if (!activePage) {
    setHealth('error', 'Page Not Found');
    return;
  }

  try {
    const [tokensCss, baseCss] = await Promise.all([
      fetchText(`${basePath}/styles/tokens.css`),
      fetchText(`${basePath}/styles/base.css`)
    ]);
    const [runtimeJs, formsJs, widgetsJs] = await Promise.all([
      fetchText(`${basePath}/scripts/site-runtime.js`).catch(() => ''),
      fetchText(`${basePath}/scripts/forms-runtime.js`).catch(() => ''),
      fetchText(`${basePath}/scripts/widgets-runtime.js`).catch(() => '')
    ]);
    setState({ baseTokensCss: tokensCss, baseTokens: parseRootTokens(tokensCss) }, 'tokens:loaded');

    const header = shared.find((s) => s.id === 'SHARED-HEADER' && s.enabled);
    const footer = shared.find((s) => s.id === 'SHARED-FOOTER' && s.enabled);
    const enabledSections = pageSections.filter((s) => s.enabled);
    const list = activePage.isLab ? enabledSections : [header, ...enabledSections, footer].filter(Boolean);

    const failed = [];
    const loadedHtml = await Promise.all(list.map(async (section) => {
      try {
        return wrapSection(section, await fetchSectionHtml(basePath, section.file));
      } catch (err) {
        failed.push({ id: section.id, file: section.file, message: err.message });
        return wrapSection(section, `<div style="padding:24px;border:1px solid #ef4444;color:#b91c1c;">Missing section: ${escapeAttr(section.file)}</div>`);
      }
    }));

    const widgetList = activePage.isLab ? [] : (config.widgets || []).filter((w) => w.enabled !== false);
    const widgetsHtml = await Promise.all(widgetList.map((w) => fetchSectionHtml(basePath, w.file).catch(() => '')));
    const widgetsMount = widgetsHtml.length ? `<div id="site-widgets-root">${widgetsHtml.join('\n')}</div>` : '';

    setState({ failedSections: failed }, 'sections:fetched');
    const title = escapeAttr(activePage.title || config.siteMeta?.title || 'Preview');
    const contentBase = new URL(`${basePath}/content`, window.location.href).href;
    const scripts = [runtimeJs, formsJs, widgetsJs].filter(Boolean).map((js) => `<script>${js}</script>`).join('');
    const runtimeTag = `<script>window.__SITE_BASE__=${JSON.stringify(contentBase)};window.__ACTIVE_PAGE__=${JSON.stringify(activePage.slug)};</script>${scripts}`;
    const docHtml = `<!doctype html><html lang="en"><head>
<meta charset="UTF-8" /><meta name="viewport" content="width=device-width, initial-scale=1.0" />
<title>${title}</title><style id="site-tokens">${tokensCss}</style><style id="site-base">${baseCss}</style>
</head><body${xrayEnabled ? ' class="studio-xray"' : ''}>${loadedHtml.join('\n')}${widgetsMount}${runtimeTag}</body></html>`;

    frame.onload = () => {
      const latest = getState();
      if (frame.contentDocument) {
        wirePreviewInteractions(frame.contentDocument, activePage.slug);
        const applyDrafts = !activePage.isLab || latest.labThemeLock;
        applyDraftTokensToFrame(frame, latest.draftTokens, applyDrafts);
      }
      emit('preview:ready', { frame, state: latest, page: activePage });
    };
    frame.srcdoc = docHtml;
    if (failed.length) setHealth('warning', `${failed.length} Issue${failed.length > 1 ? 's' : ''}`);
  } catch (error) {
    console.error('[Preview Loader] Failed to render preview:', error);
    setHealth('error', 'Load Error', error);
  }
}

export function syncPreviewXray(frame, enabled) {
  const doc = frame?.contentDocument;
  if (doc?.body) doc.body.classList.toggle('studio-xray', Boolean(enabled));
}
