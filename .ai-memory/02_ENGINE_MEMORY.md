# Engine Memory — Core Files & Studio Modules

Do NOT modify any file listed here unless `[MODE: ENGINE-UPGRADE]` is active.

## Active Core Files (`_engine/core/`)

| File | Responsibility | Status |
| --- | --- | --- |
| `_engine/core/bus.js` | Lightweight pub/sub Event Bus | Active (Step 1) |
| `_engine/core/state.js` | Central state, `localStorage` theme & token drafts, section drafts | Active (Step 2) |
| `_engine/core/studio-helpers.js` | Copy, download, token parser/patcher, Safe Prompt & export helpers | Active (Step 2) |
| `_engine/core/preview-loader.js` | Auto base-path detector, raw HTML cache & isolated preview iframe | Active (Step 2) |
| `_engine/core/panel-styles.js` | Shadow DOM base styles (dark & light studio themes) | Active (Step 1) |
| `_engine/core/panel-module-styles.js` | Shadow DOM styles for module controls & toast bar | Active (Step 2) |
| `_engine/core/panel-template.js` | Toolbar, 5-tab markup, help tooltips & placeholders | Active (Step 2) |
| `_engine/core/panel-shell.js` | Shadow DOM shell, toast alerts & `registerTabModule()` | Active (Step 2) |
| `_engine/core/studio-boot.js` | Studio entry point, module loader & shortcuts | Active (Step 2) |
| `_engine/core/build.mjs` | Zero-dependency whitelist static builder for `dist/` | Active (Step 1) |

## Active Studio Modules (`_engine/modules/`)

| Module File | Target Tab / Layer | Purpose | Status |
| --- | --- | --- | --- |
| `_engine/modules/mod-01-theme.js` | `theme` | 4 theme presets, live color pickers, system font stacks, copy CSS/prompt | Active (Step 2) |
| `_engine/modules/mod-02-layout.js` | `layout` | Width, padding, button/card radius & header/footer chrome styles | Active (Step 2) |
| `_engine/modules/mod-03-sections.js` | `sections` | Toggle, reorder, 5-surface switch, focus, Safe Prompt & export | Active (Step 2) |
| `_engine/modules/mod-03-xray.js` | Floating overlay | Shadow DOM X-Ray outlines, surface pills, Safe Prompt & Export chips | Active (Step 2) |
| `_engine/modules/mod-04-lab.js` | `sections` (Lab mode) | Free-Style vs Current Theme toggle, Lab prompt & standalone export | Active (Step 2) |
| `_engine/modules/mod-05-export.js` | `forms` & `export` | Forms Step 4 card, Health Check runner, admin flag & downloads | Active (Step 2) |

## Reserved Future Slots

| Module File | Planned Purpose | Status |
| --- | --- | --- |
| `_engine/modules/mod-06-github.js` | GitHub Vault Pull/Push & client repo sync | Reserved (Future) |

## Keyboard Shortcuts
- **`Ctrl+Shift+D`** — Toggle interactive X-Ray Inspector Overlay.
- **`Ctrl+Shift+T`** — Collapse or expand the right Studio Sidebar.
