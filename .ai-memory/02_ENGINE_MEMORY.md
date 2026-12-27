# Engine Memory — Core Files & Reserved Module Slots

Do NOT modify any file listed here unless `[MODE: ENGINE-UPGRADE]` is active.

## Active Core Files (`_engine/core/`)

| File | Responsibility | Status |
| --- | --- | --- |
| `_engine/core/bus.js` | Lightweight pub/sub Event Bus | Active (Step 1) |
| `_engine/core/state.js` | Central studio state + `localStorage` theme | Active (Step 1) |
| `_engine/core/preview-loader.js` | Auto base-path detector + isolated preview iframe | Active (Step 1) |
| `_engine/core/panel-styles.js` | Shadow DOM styles (dark & light studio themes) | Active (Step 1) |
| `_engine/core/panel-template.js` | Toolbar, 5-tab markup, help tooltips & placeholders | Active (Step 1) |
| `_engine/core/panel-shell.js` | Shadow DOM shell + `registerTabModule(tabId, renderFn)` | Active (Step 1) |
| `_engine/core/studio-boot.js` | Studio entry point & `window.MiniAstroStudio` API | Active (Step 1) |
| `_engine/core/build.mjs` | Zero-dependency whitelist static builder for `dist/` | Active (Step 1) |

## Reserved Module Slots (`_engine/modules/`)

| Module File | Target Tab | Planned Purpose | Status |
| --- | --- | --- | --- |
| `_engine/modules/mod-01-theme.js` | `theme` | Live color, font, and button token controls | Reserved (Step 2) |
| `_engine/modules/mod-02-layout.js` | `layout` | Container width, spacing, header & footer controls | Reserved (Step 2) |
| `_engine/modules/mod-03-sections.js` | `sections` | Toggle sections, swap surfaces, add/edit cards | Reserved (Step 3) |
| `_engine/modules/mod-04-forms.js` | `forms` | Contact form builder & validation settings | Reserved (Step 4) |
| `_engine/modules/mod-05-export.js` | `export` | Static export checklist & Cloudflare Pages guide | Reserved (Step 4) |
| `_engine/modules/mod-06-github.js` | `export` | Optional GitHub sync & deploy helper | Reserved (Future) |
