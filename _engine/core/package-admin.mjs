// Standalone Client Admin Packager (outputs clean client-package/ for Cloudflare Pages).
import fs from 'node:fs';
import path from 'node:path';

function copyTree(srcDir, destDir, skipNames = new Set()) {
  if (!fs.existsSync(srcDir)) return;
  fs.mkdirSync(destDir, { recursive: true });
  for (const entry of fs.readdirSync(srcDir, { withFileTypes: true })) {
    if (skipNames.has(entry.name)) continue;
    const src = path.join(srcDir, entry.name);
    const dest = path.join(destDir, entry.name);
    if (entry.isDirectory()) copyTree(src, dest, skipNames);
    else fs.copyFileSync(src, dest);
  }
}

const SLIM_BUILD_MJS = `// Standalone static site builder for Cloudflare Pages (Build: node build.mjs, Out: dist).
import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const SITE = path.join(ROOT, 'public', 'site');
const DIST = path.join(ROOT, 'dist');
const ADMIN_APP = path.join(ROOT, 'client-admin', 'app');
const read = (p) => fs.readFileSync(p, 'utf8');
const esc = (v) => String(v ?? '').replaceAll('&', '&amp;').replaceAll('"', '&quot;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
const wrap = (s, html) => \`<div data-sec="\${esc(s.id)}" data-sec-name="\${esc(s.name)}" data-sec-file="\${esc(s.file)}" data-surface="\${esc(s.surface || 'light')}">\\n\${html}\\n</div>\`;

function copyDir(src, dest) {
  if (!fs.existsSync(src)) return;
  fs.mkdirSync(dest, { recursive: true });
  for (const e of fs.readdirSync(src, { withFileTypes: true })) {
    const s = path.join(src, e.name), d = path.join(dest, e.name);
    if (e.isDirectory()) copyDir(s, d); else fs.copyFileSync(s, d);
  }
}

const cfg = JSON.parse(read(path.join(SITE, 'site.config.json')));
fs.rmSync(DIST, { recursive: true, force: true });
copyDir(path.join(SITE, 'styles'), path.join(DIST, 'styles'));
copyDir(path.join(SITE, 'content'), path.join(DIST, 'content'));
copyDir(path.join(SITE, 'scripts'), path.join(DIST, 'scripts'));
copyDir(path.join(SITE, 'assets'), path.join(DIST, 'assets'));

const hdrMeta = (cfg.shared || []).find((s) => s.id === 'SHARED-HEADER' && s.enabled !== false);
const ftrMeta = (cfg.shared || []).find((s) => s.id === 'SHARED-FOOTER' && s.enabled !== false);
const hdr = hdrMeta ? wrap(hdrMeta, read(path.join(SITE, hdrMeta.file))) : '';
const ftr = ftrMeta ? wrap(ftrMeta, read(path.join(SITE, ftrMeta.file))) : '';
const widgets = (cfg.widgets || []).filter((w) => w.enabled !== false && fs.existsSync(path.join(SITE, w.file))).map((w) => read(path.join(SITE, w.file))).join('\\n\\n');

for (const page of (cfg.pages || []).filter((p) => p.output)) {
  const secs = (page.sections || []).filter((s) => s.enabled !== false).map((s) => wrap(s, read(path.join(SITE, s.file))));
  const activeHdr = hdr ? hdr.replaceAll(\`data-page-link="\${page.slug}"\`, \`data-page-link="\${page.slug}" class="is-active"\`) : '';
  const body = [activeHdr, ...secs, ftr].filter(Boolean).join('\\n\\n') + (widgets ? \`\\n<div id="site-widgets-root">\\n\${widgets}\\n</div>\` : '');
  const html = \`<!doctype html><html lang="en"><head><meta charset="UTF-8" /><meta name="viewport" content="width=device-width, initial-scale=1.0" /><title>\${esc(page.title || cfg.siteMeta?.title)}</title><meta name="description" content="\${esc(cfg.siteMeta?.description || '')}" /><link rel="stylesheet" href="./styles/tokens.css" /><link rel="stylesheet" href="./styles/base.css" /></head><body>\\n\${body}\\n<script src="./scripts/site-runtime.js" defer></script><script src="./scripts/forms-runtime.js" defer></script><script src="./scripts/widgets-runtime.js" defer></script></body></html>\\n\`;
  fs.writeFileSync(path.join(DIST, page.output), html, 'utf8');
}

if (cfg.enableAdmin === true && fs.existsSync(ADMIN_APP)) {
  copyDir(ADMIN_APP, path.join(DIST, 'admin'));
  fs.writeFileSync(path.join(DIST, '_routes.json'), JSON.stringify({ version: 1, include: ['/api/*'], exclude: [] }, null, 2) + '\\n', 'utf8');
}
console.log('[build] Static output ready in dist/.');
`;

export function buildClientPackage(rootDir) {
  const siteDir = path.join(rootDir, 'public', 'site');
  const adminDir = path.join(rootDir, 'client-admin');
  const outDir = path.join(rootDir, 'client-package');

  fs.rmSync(outDir, { recursive: true, force: true });
  copyTree(siteDir, path.join(outDir, 'public', 'site'), new Set(['lab']));

  // Filter out lab page entry inside the packaged site.config.json copy.
  const pkgCfgPath = path.join(outDir, 'public', 'site', 'site.config.json');
  if (fs.existsSync(pkgCfgPath)) {
    const cfg = JSON.parse(fs.readFileSync(pkgCfgPath, 'utf8'));
    cfg.enableAdmin = true;
    cfg.pages = (cfg.pages || []).filter((p) => !p.isLab);
    fs.writeFileSync(pkgCfgPath, JSON.stringify(cfg, null, 2) + '\n', 'utf8');
  }

  copyTree(path.join(adminDir, 'app'), path.join(outDir, 'client-admin', 'app'));
  fs.mkdirSync(path.join(outDir, 'functions', 'api'), { recursive: true });
  fs.copyFileSync(path.join(adminDir, 'api', 'admin.js'), path.join(outDir, 'functions', 'api', 'admin.js'));
  fs.writeFileSync(path.join(outDir, 'build.mjs'), SLIM_BUILD_MJS, 'utf8');
  if (fs.existsSync(path.join(adminDir, 'ADMIN_SETUP.md'))) {
    fs.copyFileSync(path.join(adminDir, 'ADMIN_SETUP.md'), path.join(outDir, 'ADMIN_SETUP.md'));
  }

  console.log('[package] Ready: client-package/ (excludes _engine/, lab/, docs/, .ai-memory/).');
}
