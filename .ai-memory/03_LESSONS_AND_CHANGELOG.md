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

## Lessons Learned
*(Empty — record future self-healing fixes and discoveries here.)*
