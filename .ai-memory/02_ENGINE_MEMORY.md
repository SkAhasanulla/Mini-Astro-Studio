# Engine Memory — Core Files & Studio Modules

Do NOT modify any file listed here unless `[MODE: ENGINE-UPGRADE]` is active.

## Active Core Files (`_engine/core/`)

| File | Responsibility | Status |
| --- | --- | --- |
| `_engine/core/bus.js` | Lightweight pub/sub Event Bus | Active (Step 1) |
| `_engine/core/state.js` | Central state, `localStorage` theme, token drafts, `exportFormat` & `activeSectionId` | Active (Step 4.5) |
| `_engine/core/export-helper.js` | Shared 2-mode export (`Standalone Preview` / `Vault Snippet`), Shadow DOM menu & switch | Active (Step 4.5) |
| `_engine/core/studio-helpers.js` | Copy, download, token parser/patcher, Safe Prompt & export helpers | Active (Step 2) |
| `_engine/core/preview-loader.js` | Auto base-path detector, `#site-widgets-root`, injects `site-runtime.js`, `forms-runtime.js` & `widgets-runtime.js` | Active (Step 4) |
| `_engine/core/panel-styles.js` | Shadow DOM base styles, evenly spaced 5-tab bar & active tab header `?` button (dark & light) | Active (Step 4.5) |
| `_engine/core/panel-module-styles.js` | Shadow DOM styles for module controls, Active Section card, 2-mode export UI & toasts | Active (Step 4.5) |
| `_engine/core/panel-template.js` | Toolbar, clean 5-tab strip, tab header bar with right-edge `?` help & placeholders | Active (Step 4.5) |
| `_engine/core/panel-shell.js` | Shadow DOM shell, toast alerts, tab-header help toggle & `registerTabModule()` | Active (Step 4.5) |
| `_engine/core/studio-boot.js` | Entry point, module loader (`mod-01` to `mod-05`), `runFullHealthChecks` & shortcuts | Active (Step 4) |
| `_engine/core/build.mjs` | Zero-dependency whitelist builder (`enableAdmin` -> `dist/admin/` + `_routes.json`, `--package-admin` flag) | Active (Step 5) |
| `_engine/core/package-admin.mjs` | Generates clean `client-package/` with slim `build.mjs`, `functions/api/admin.js` & `ADMIN_SETUP.md` | Active (Step 5) |

## Active Studio Modules (`_engine/modules/`)

| Module File | Target Tab / Layer | Purpose | Status |
| --- | --- | --- | --- |
| `_engine/modules/mod-01-theme.js` | `theme` | 4 theme presets, live color pickers, system font stacks, copy CSS/prompt | Active (Step 2) |
| `_engine/modules/mod-02-layout.js` | `layout` | Width, padding, button/card radius & header/footer chrome styles | Active (Step 2) |
| `_engine/modules/mod-03-sections.js` | `sections` | Section toggles/order/surfaces, 1-line `purpose`, Active Section card, 2-mode export & widgets | Active (Step 4.5) |
| `_engine/modules/mod-03-xray.js` | Floating overlay | Shadow DOM X-Ray outlines, persistent Active Section highlight, click-to-select & 2-mode export | Active (Step 4.5) |
| `_engine/modules/mod-04-lab.js` | `sections` (Lab mode) | Free-Style vs Current Theme toggle, Lab prompt & 2-mode export switch/menu | Active (Step 4.5) |
| `_engine/modules/mod-04-forms.js` | `forms` | Form Router, Dynamic Fields Editor, `WDG-01` Popup & `WDG-02` Help live controls & downloads | Active (Step 4) |
| `_engine/modules/mod-05-export.js` | `export` | Health Check runner, `enableAdmin` switch, `/admin` preview check, `ADMIN_SETUP.md` download | Active (Step 5) |

## Separate Client Admin Zone (`client-admin/`)
- `client-admin/app/` — `index.html`, `admin.css`, `js/api.js`, `image-compressor.js`, `tab-notices.js`, `tab-events.js`, `tab-posts.js`, `tab-menu-widgets.js`, `tab-forms-publish.js`, `app.js`.
- `client-admin/api/admin.js` — Web Crypto HMAC-SHA256 Cloudflare Pages Function (`POST /api/admin`) with strict 6-file JSON allowlist & GitHub REST API commits.
- `client-admin/ADMIN_SETUP.md` — 4-step Easy English Cloudflare Pages setup guide.

## Reserved Future Slots

| Module File | Planned Purpose | Status |
| --- | --- | --- |
| `_engine/modules/mod-06-github.js` | GitHub Vault Pull/Push & client repo sync | Reserved (Future) |

## Keyboard Shortcuts
- **`Ctrl+Shift+D`** — Toggle interactive X-Ray Inspector Overlay.
- **`Ctrl+Shift+T`** — Collapse or expand the right Studio Sidebar.
