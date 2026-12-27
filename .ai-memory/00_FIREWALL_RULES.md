# Firewall Rules — Strict Mode Lock

Always check the active mode before editing any file in this project.

## Allowed Modes

### `[MODE: SITE-EDIT]` (Default)
- **Allowed:** `public/site/`, `.ai-memory/01_SITE_MEMORY.md`, `.ai-memory/03_LESSONS_AND_CHANGELOG.md`
- **Read-only:** `_engine/`, `client-admin/`, `.ai-memory/02_ENGINE_MEMORY.md`

### `[MODE: SECTION-LAB]`
- **Allowed:** `public/site/sections/lab/`, `.ai-memory/01_SITE_MEMORY.md`
- **Read-only:** `_engine/`, `public/site/sections/home/`, `public/site/sections/contact/`, `public/site/sections/shared/`

### `[MODE: ENGINE-UPGRADE]`
- **Allowed:** `_engine/`, `.ai-memory/02_ENGINE_MEMORY.md`, `.ai-memory/03_LESSONS_AND_CHANGELOG.md`
- **Read-only:** `public/site/` (unless fixing a verified path contract)

## Hard Rules
1. `_engine/` is **READ-ONLY** unless `[MODE: ENGINE-UPGRADE]` is explicitly requested.
2. Keep every single file focused and strictly under **180 lines**.
3. Use **100% Easy English** across UI labels, comments, docs, and memory files.
4. Keep pure **HTML5 + CSS3 + Modular Vanilla ES6 JS**. No React, Vue, Tailwind, or external CDN frameworks.
5. Never mix the 5 zones (`_engine/`, `public/site/`, `client-admin/`, `docs/`, `.ai-memory/`).
