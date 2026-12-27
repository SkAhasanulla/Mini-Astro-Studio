# Lessons & Changelog

## Step 1 — Core Foundation (Completed)
- Created strict 5-zone folder structure (`_engine/`, `public/site/`, `client-admin/`, `docs/`, `.ai-memory/`).
- Built client website config (`public/site/site.config.json`) with `home`, `contact`, and `lab` pages plus shared header and footer.
- Added design tokens (`tokens.css`) with built-in 5-surface automatic contrast system (`light`, `muted`, `dark`, `brand`, `custom`).
- Added minimal CSS3 base (`base.css`) with `.container`, `.btn`, `--z-header: 900`, `--z-drawer: 1000`, and `body.menu-open`.
- Built starter self-contained sections for shared header/footer, Home hero (`dark`), Home highlights (`muted`), Contact info (`light`), and Section Lab sandbox (`custom`).
- Built modular Studio Engine inside `_engine/core/` with Shadow DOM isolation, Event Bus, State Manager, Smart Base-Path Preview Loader, X-Ray outlines, Light/Dark Studio Theme toggle, and `registerTabModule()` API.
- Built zero-dependency whitelist static builder (`_engine/core/build.mjs`) outputting pure static HTML/CSS to `dist/`.
- Added beginner user guide (`docs/USER_GUIDE.md`), Step 5 placeholder (`client-admin/README.md`), and 4 separate `.ai-memory/` files.

## Step 2 — Studio Modules, Theme Customizer, X-Ray Inspector & Health Check (Completed)
- Built `_engine/core/studio-helpers.js` and `_engine/core/panel-module-styles.js` to share clipboard/download, token parsing, Safe Prompt generation, and dual-theme Shadow DOM styles cleanly.
- Created `mod-01-theme.js` (4 presets: Minimal, Emerald, Royal, Maroon + live color pickers, local system fonts, Reset, Copy `tokens.css`, Copy Apply Prompt).
- Created `mod-02-layout.js` (width, section padding, button/card radius, header & footer chrome styles).
- Created `mod-03-sections.js` (enable/disable, move up/down, 5-surface dropdown, click-to-focus highlight, copy ID, Safe Prompt, clean `.html` export, Widgets Step 4 slot, Copy Config Prompt).
- Created `mod-03-xray.js` (floating Shadow DOM overlay synced on scroll/resize/viewport/page changes with Safe Prompt & Export chips; works cleanly via `Ctrl+Shift+D`).
- Created `mod-04-lab.js` (Free-Style vs Current Theme lock, `[MODE: SECTION-LAB]` prompt copy, standalone `.html` export, `mod-06-github.js` reserved note).
- Created `mod-05-export.js` (Forms Step 4 placeholder card, Health Check runner updating top toolbar badge, `enableAdmin` draft toggle, download `tokens.css` & `site.config.json`, future ZIP/GitHub cards).
- Wired `Ctrl+Shift+D` (X-Ray) and `Ctrl+Shift+T` (Sidebar collapse), plus Shadow DOM toast notifications in `panel-shell.js` and `studio-boot.js`.
- Kept `public/site/` and `client-admin/` 100% untouched (strict firewall respected).

## Step 3 — Plug-and-Play Menu, Institutional Core Sections, Notice Board & Auto Event Status (Completed)
- Created structured content layer inside `public/site/content/`: `menu.json` (`Northwind Academy`, `Academic` dropdown), `notices.json` (4 notices with pinned & PDF links), and `events.json` (1 completed, 1 running now, 1 upcoming 24 days out).
- Built tiny pure vanilla JS runtime `public/site/scripts/site-runtime.js` for menu hydration, 80% right-side mobile drawer (`Escape`, backdrop, `body.menu-open`, submenu toggles), notice board rendering, and automatic event status badges.
- Built institutional sections: `header.html` (crisp high-contrast links against `--header-bg`, dropdown, 80% drawer), `footer.html` (3-column footer), `01-hero.html` (2 CTAs + quick updates card), `02-notices.html` (`HOME-02`, muted surface), and `03-events.html` (`HOME-03`, light surface).
- Updated `public/site/site.config.json` with `HOME-03` and a 1-line Easy English `purpose` field on every section entry.
- **Minimal Core Hooks Used (Rule 3 Exception):**
  - `_engine/core/preview-loader.js`: delegated `[data-page-link]` clicks (so hydrated menu links still switch pages), removed old duplicate drawer listener, and injected `window.__SITE_BASE__` + `site-runtime.js` before `</body>` in `frame.srcdoc`.
  - `_engine/core/build.mjs`: whitelist-copied `public/site/content/` and `public/site/scripts/` into `dist/` and linked `<script src="./scripts/site-runtime.js" defer></script>`.

## Step 4 — Contact Form Router, Announcement Popup, Floating Help Widget & Tab 4 (Completed)
- Created `public/site/content/forms.json` (`both` provider, dynamic fields, placeholders) and `public/site/content/widgets.json` (`announcementPopup`, `floatingHelp`).
- Created `public/site/sections/contact/02-contact-form.html` (`CONTACT-02`, muted surface, 2-column responsive layout, honeypot anti-spam, inline status banner, safe token fallbacks).
- Created `public/site/widgets/popup-notice.html` (`WDG-01`, `z-index: 1100`, modal notice) and `public/site/widgets/floating-whatsapp.html` (`WDG-02`, `z-index: 1050`, inline SVG corner button + contact desks popover).
- Created pure vanilla JS runtimes `public/site/scripts/forms-runtime.js` (Web3Forms/FormSubmit/WhatsApp/Both routing, Demo Mode guard for placeholders, Reply-To header fields, double-submit lock) and `public/site/scripts/widgets-runtime.js` (popup delay/daily cap/auto-close date, help popover, `window.MiniAstroWidgets` API).
- Registered `CONTACT-02` and top-level `widgets` array (`WDG-01`, `WDG-02`) with `purpose` notes in `public/site/site.config.json`.
- Created `_engine/modules/mod-04-forms.js` (Tab 4 Forms & Widgets live draft editor, dynamic fields add/remove/required toggle, live popup/help preview buttons, downloads, Safe Prompts).
- Updated `_engine/core/preview-loader.js` (`#site-widgets-root`, injects `forms-runtime.js` & `widgets-runtime.js`), `_engine/core/studio-boot.js` (loads `mod-04-forms.js` & `runFullHealthChecks`), `_engine/modules/mod-03-sections.js` (live `WDG-01`/`WDG-02` list), `_engine/modules/mod-05-export.js` (removed temporary Tab 4 card + added `forms.json`/`widgets.json` health checks), and `_engine/core/build.mjs` (embeds enabled widgets and links both new runtimes in `dist/`).

## Step 4.5 — Quick Polish Pass (Completed)
- Created `_engine/core/export-helper.js` shared by `mod-03-sections.js`, `mod-03-xray.js`, and `mod-04-lab.js` with 2 export modes:
  - **Standalone Preview (.html):** Full `<!DOCTYPE html>` file embedding live `tokens.css` (with Studio draft overrides), `base.css`, and `<div data-surface="...">` (or a visible preview shell for `WDG-01`/`WDG-02`).
  - **Vault Snippet (.html):** Clean reusable HTML + scoped `<style>` keeping `var(--token, fallback)` variables and metadata comments.
- Added `exportFormat` (`localStorage` persisted, default `"preview"`) and `activeSectionId` (broadcast via `bus.js`) in `_engine/core/state.js`.
- Added compact `Export: [Preview] [Vault]` pill switch in `Sections` and `Section Lab` controls, plus a 2-option Shadow DOM export menu closing on outside click or `Escape`.
- Added 1-line Easy English `purpose` text beneath every section file path in `mod-03-sections.js`, plus persistent Active Section highlight in both sidebar (`.is-active-sec` + `Active` pill badge) and preview canvas (`Active: ID · Name` + `×` clear button in `mod-03-xray.js`).
- Evenly spaced the 5 sidebar tabs (`flex: 1; min-width: 0; overflow: hidden;`) in `panel-styles.js`/`panel-template.js` and moved the `?` help button cleanly onto the right edge of the active tab's top header bar inside `panel-shell.js`.
- Noted harmless external notices: the Chrome extension `window.fetch` error (`hoklmmgfnpapgjgcpechhaamimifchmp/frame_ant/frame_ant.js`) and the `vite.config.ts` `__dirname` notice are outside Mini-Astro Studio code.

## Planned Polish Backlog
1. `[DONE]` Export 2-mode fix in `export-helper.js`, `mod-03-xray.js`, `mod-03-sections.js` & `mod-04-lab.js`: `Vault Snippet (.html)` vs `Standalone Preview (.html)` embedding `tokens.css`, `base.css`, and `data-surface="..."`.
2. `[DONE]` Active Section clarity in `mod-03-sections.js` & `mod-03-xray.js`: persistent highlight in both sidebar list and preview canvas, plus 1-line `purpose` text from `site.config.json`.
3. `[DONE]` Sidebar tab edge spacing in `panel-shell.js`, `panel-template.js` & `panel-styles.js`: evenly spaced 5-tab bar and `?` help moved into active tab header bar.

## Lessons Learned
- Suppressing the Step 1 CSS pseudo-badge (`body.studio-xray [data-sec]::before`) via an injected `<style id="studio-xray-suppress">` inside `mod-03-xray.js` prevents duplicate badges while keeping `public/site/styles/base.css` untouched and keeping exported section HTML clean.
- Skipping full Shadow DOM shell redraws on lightweight health, draft token, `exportFormat`, and `activeSectionId` updates preserves keyboard focus, color-picker focus, and sidebar scroll position.
- Using event delegation for `[data-page-link]` in `preview-loader.js` ensures dynamically hydrated menu items from `menu.json` continue switching Studio pages cleanly without re-binding.
- Reusing a single floating Shadow DOM overlay (`mod-03-xray.js`) for both full X-Ray mode and persistent Active Section outlines avoids injecting temporary inline styles into client DOM nodes.
