// Zero-dependency Node.js Whitelist Production Builder for Cloudflare Pages.
// Run with: node _engine/core/build.mjs
import fs from 'node:fs';
import path from 'node:path';

const ROOT_DIR = process.cwd();
const SITE_DIR = path.join(ROOT_DIR, 'public', 'site');
const DIST_DIR = path.join(ROOT_DIR, 'dist');
const CONFIG_PATH = path.join(SITE_DIR, 'site.config.json');

function readText(filePath) {
  return fs.readFileSync(filePath, 'utf8');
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

const MOBILE_DRAWER_SCRIPT = `<script>
(function () {
  var drawer = document.querySelector('[data-drawer]');
  var openBtn = document.querySelector('[data-drawer-open]');
  var closeBtn = document.querySelector('[data-drawer-close]');
  if (!drawer || !openBtn) return;
  openBtn.addEventListener('click', function () {
    drawer.classList.add('is-open');
    drawer.setAttribute('aria-hidden', 'false');
    openBtn.setAttribute('aria-expanded', 'true');
    document.body.classList.add('menu-open');
  });
  if (closeBtn) {
    closeBtn.addEventListener('click', function () {
      drawer.classList.remove('is-open');
      drawer.setAttribute('aria-hidden', 'true');
      openBtn.setAttribute('aria-expanded', 'false');
      document.body.classList.remove('menu-open');
    });
  }
})();
</script>`;

function buildPageHtml(page, config, sharedHeader, sharedFooter) {
  const pageTitle = escapeAttr(page.title || config.siteMeta?.title || 'Website');
  const pageDesc = escapeAttr(config.siteMeta?.description || '');
  const sectionsHtml = (page.sections || [])
    .filter((s) => s.enabled !== false)
    .map((section) => {
      const content = readText(path.join(SITE_DIR, section.file));
      return wrapSection(section, content);
    });

  // Mark current page link active inside header navigation.
  const activeHeader = sharedHeader
    ? sharedHeader.replaceAll(
        `data-page-link="${page.slug}"`,
        `data-page-link="${page.slug}" class="is-active"`
      )
    : '';

  const bodyParts = [activeHeader, ...sectionsHtml, sharedFooter].filter(Boolean);

  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${pageTitle}</title>
  <meta name="description" content="${pageDesc}" />
  <link rel="stylesheet" href="./styles/tokens.css" />
  <link rel="stylesheet" href="./styles/base.css" />
</head>
<body>
${bodyParts.join('\n\n')}
${MOBILE_DRAWER_SCRIPT}
</body>
</html>
`;
}

function buildStaticSite() {
  if (!fs.existsSync(CONFIG_PATH)) {
    throw new Error(`Missing config file: ${CONFIG_PATH}`);
  }

  const config = JSON.parse(readText(CONFIG_PATH));

  // Whitelist strategy: start with a completely clean dist/ folder.
  // This guarantees _engine/, lab/, docs/, and .ai-memory/ are NEVER shipped.
  fs.rmSync(DIST_DIR, { recursive: true, force: true });
  fs.mkdirSync(path.join(DIST_DIR, 'styles'), { recursive: true });

  // Copy only approved static client CSS files.
  fs.copyFileSync(
    path.join(SITE_DIR, 'styles', 'tokens.css'),
    path.join(DIST_DIR, 'styles', 'tokens.css')
  );
  fs.copyFileSync(
    path.join(SITE_DIR, 'styles', 'base.css'),
    path.join(DIST_DIR, 'styles', 'base.css')
  );

  const headerMeta = config.shared?.find((s) => s.id === 'SHARED-HEADER' && s.enabled);
  const footerMeta = config.shared?.find((s) => s.id === 'SHARED-FOOTER' && s.enabled);

  const sharedHeader = headerMeta
    ? wrapSection(headerMeta, readText(path.join(SITE_DIR, headerMeta.file)))
    : '';
  const sharedFooter = footerMeta
    ? wrapSection(footerMeta, readText(path.join(SITE_DIR, footerMeta.file)))
    : '';

  // Compile only non-lab pages listed in site.config.json.
  const productionPages = (config.pages || []).filter((p) => !p.isLab && p.output);
  for (const page of productionPages) {
    const html = buildPageHtml(page, config, sharedHeader, sharedFooter);
    fs.writeFileSync(path.join(DIST_DIR, page.output), html, 'utf8');
    console.log(`[build] Generated dist/${page.output}`);
  }

  // Step 5 Hook: Client Admin Dashboard inclusion flag.
  if (config.enableAdmin === true) {
    console.log('[build] Admin hook enabled — reserved for Step 5 (client-admin/).');
  } else {
    console.log('[build] Admin dashboard skipped (enableAdmin: false).');
  }

  console.log('[build] Done. Pure static site ready in dist/ for Cloudflare Pages.');
}

buildStaticSite();
