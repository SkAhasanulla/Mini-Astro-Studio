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

## Lessons Learned
- Suppressing the Step 1 CSS pseudo-badge (`body.studio-xray [data-sec]::before`) via an injected `<style id="studio-xray-suppress">` inside `mod-03-xray.js` prevents duplicate badges while keeping `public/site/styles/base.css` untouched and keeping exported section HTML clean.
- Skipping full Shadow DOM shell redraws on lightweight health/draft token updates preserves keyboard and color-picker focus while dragging sliders or colors.
