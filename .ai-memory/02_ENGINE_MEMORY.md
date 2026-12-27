# Engine Memory — Core Files & Studio Modules

Do NOT modify any file listed here unless `[MODE: ENGINE-UPGRADE]` is active.

## Active Core Files (`_engine/core/`)

| File | Responsibility | Status |
| --- | --- | --- |
| `_engine/core/bus.js` | Lightweight pub/sub Event Bus | Active (Step 1) |
| `_engine/core/state.js` | Central state, `localStorage` theme & token drafts, section drafts | Active (Step 2) |
| `_engine/core/studio-helpers.js` | Copy, download, token parser/patcher, Safe Prompt & export helpers | Active (Step 2) |
| `_engine/core/preview-loader.js` | Auto base-path detector, `#site-widgets-root`, injects `site-runtime.js`, `forms-runtime.js` & `widgets-runtime.js` | Active (Step 4) |
| `_engine/core/panel-styles.js` | Shadow DOM base styles (dark & light studio themes) | Active (Step 1) |
| `_engine/core/panel-module-styles.js` | Shadow DOM styles for module controls & toast bar | Active (Step 2) |
| `_engine/core/panel-template.js` | Toolbar, 5-tab markup, help tooltips & placeholders | Active (Step 2) |
| `_engine/core/panel-shell.js` | Shadow DOM shell, toast alerts & `registerTabModule()` | Active (Step 2) |
| `_engine/core/studio-boot.js` | Entry point, module loader (`mod-01` to `mod-05`), `runFullHealthChecks` & shortcuts | Active (Step 4) |
| `_engine/core/build.mjs` | Zero-dependency whitelist builder copying `content/`, `scripts/` & embedding enabled `widgets/` into `dist/` | Active (Step 4) |

## Active Studio Modules (`_engine/modules/`)

| Module File | Target Tab / Layer | Purpose | Status |
| --- | --- | --- | --- |
| `_engine/modules/mod-01-theme.js` | `theme` | 4 theme presets, live color pickers, system font stacks, copy CSS/prompt | Active (Step 2) |
| `_engine/modules/mod-02-layout.js` | `layout` | Width, padding, button/card radius & header/footer chrome styles | Active (Step 2) |
| `_engine/modules/mod-03-sections.js` | `sections` | Section toggles/order/surfaces + registered `WDG-01`/`WDG-02` Preview/Safe Prompt/Export list | Active (Step 4) |
| `_engine/modules/mod-03-xray.js` | Floating overlay | Shadow DOM X-Ray outlines, surface pills, Safe Prompt & Export chips | Active (Step 2) |
| `_engine/modules/mod-04-lab.js` | `sections` (Lab mode) | Free-Style vs Current Theme toggle, Lab prompt & standalone export | Active (Step 2) |
| `_engine/modules/mod-04-forms.js` | `forms` | Form Router, Dynamic Fields Editor, `WDG-01` Popup & `WDG-02` Help live controls & downloads | Active (Step 4) |
| `_engine/modules/mod-05-export.js` | `export` | Health Check runner (incl. `forms.json` & `widgets.json` checks), admin flag & downloads | Active (Step 4) |

## Reserved Future Slots

| Module File | Planned Purpose | Status |
| --- | --- | --- |
| `_engine/modules/mod-06-github.js` | GitHub Vault Pull/Push & client repo sync | Reserved (Future) |

## Keyboard Shortcuts
- **`Ctrl+Shift+D`** — Toggle interactive X-Ray Inspector Overlay.
- **`Ctrl+Shift+T`** — Collapse or expand the right Studio Sidebar.
