// Smart base-path detector and isolated preview iframe loader.
import { setHealth, setPage, setState } from './state.js';

const BASE_CANDIDATES = ['./site', './public/site'];

async function fetchText(url) {
  const response = await fetch(url, { cache: 'no-store' });
  if (!response.ok) {
    throw new Error(`HTTP ${response.status} for ${url}`);
  }
  return response.text();
}

// Auto-detects whether client files live at ./site or ./public/site.
export async function loadSiteConfig() {
  let lastError = null;

  for (const basePath of BASE_CANDIDATES) {
    try {
      const raw = await fetchText(`${basePath}/site.config.json`);
      const config = JSON.parse(raw);
      setState({ siteConfig: config, basePath }, 'config:loaded');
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
    .replaceAll('&', '&amp;')
    .replaceAll('"', '&quot;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;');
}

function wrapSection(section, html) {
  const id = escapeAttr(section.id);
  const name = escapeAttr(section.name);
  const file = escapeAttr(section.file);
  const surface = escapeAttr(section.surface || 'light');
  return `<div data-sec="${id}" data-sec-name="${name}" data-sec-file="${file}" data-surface="${surface}">\n${html}\n</div>`;
}

function findActivePage(config, slug, viewMode) {
  if (viewMode === 'lab') {
    return config.pages.find((p) => p.isLab) || config.pages[0];
  }
  return config.pages.find((p) => p.slug === slug && !p.isLab) || config.pages[0];
}

function wirePreviewInteractions(doc, activeSlug) {
  // Highlight current page link and route internal clicks through studio state.
  doc.querySelectorAll('[data-page-link]').forEach((link) => {
    const targetSlug = link.getAttribute('data-page-link');
    if (targetSlug === activeSlug) {
      link.classList.add('is-active');
    }
    link.addEventListener('click', (event) => {
      event.preventDefault();
      doc.body.classList.remove('menu-open');
      setPage(targetSlug);
    });
  });

  // Wire mobile menu drawer buttons inside the preview iframe.
  const drawer = doc.querySelector('[data-drawer]');
  const openBtn = doc.querySelector('[data-drawer-open]');
  const closeBtn = doc.querySelector('[data-drawer-close]');

  if (drawer && openBtn) {
    openBtn.addEventListener('click', () => {
      drawer.classList.add('is-open');
      drawer.setAttribute('aria-hidden', 'false');
      openBtn.setAttribute('aria-expanded', 'true');
      doc.body.classList.add('menu-open');
    });
  }

  if (drawer && closeBtn) {
    closeBtn.addEventListener('click', () => {
      drawer.classList.remove('is-open');
      drawer.setAttribute('aria-hidden', 'true');
      if (openBtn) openBtn.setAttribute('aria-expanded', 'false');
      doc.body.classList.remove('menu-open');
    });
  }
}

export async function renderPreview(frame, state) {
  const { siteConfig: config, basePath, page, viewMode, xrayEnabled } = state;
  if (!frame || !config || !basePath) return;

  const activePage = findActivePage(config, page, viewMode);
  if (!activePage) {
    setHealth('error', 'Page Not Found');
    return;
  }

  try {
    const [tokensCss, baseCss] = await Promise.all([
      fetchText(`${basePath}/styles/tokens.css`),
      fetchText(`${basePath}/styles/base.css`)
    ]);

    const header = config.shared?.find((s) => s.id === 'SHARED-HEADER' && s.enabled);
    const footer = config.shared?.find((s) => s.id === 'SHARED-FOOTER' && s.enabled);
    const pageSections = (activePage.sections || []).filter((s) => s.enabled !== false);

    const sectionsToLoad = activePage.isLab
      ? pageSections
      : [header, ...pageSections, footer].filter(Boolean);

    const loadedHtml = await Promise.all(
      sectionsToLoad.map(async (section) => {
        const html = await fetchText(`${basePath}/${section.file}`);
        return wrapSection(section, html);
      })
    );

    const bodyClass = xrayEnabled ? ' class="studio-xray"' : '';
    const title = escapeAttr(activePage.title || config.siteMeta?.title || 'Preview');

    const docHtml = `<!doctype html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${title}</title>
  <style id="site-tokens">${tokensCss}</style>
  <style id="site-base">${baseCss}</style>
</head>
<body${bodyClass}>
  ${loadedHtml.join('\n')}
</body>
</html>`;

    frame.onload = () => {
      if (frame.contentDocument) {
        wirePreviewInteractions(frame.contentDocument, activePage.slug);
      }
    };
    frame.srcdoc = docHtml;
    setHealth('ok', 'Health OK');
  } catch (error) {
    console.error('[Preview Loader] Failed to render preview:', error);
    setHealth('error', 'Load Error', error);
  }
}

export function syncPreviewXray(frame, enabled) {
  const doc = frame?.contentDocument;
  if (!doc?.body) return;
  doc.body.classList.toggle('studio-xray', Boolean(enabled));
}
