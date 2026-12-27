# Client Admin Dashboard (`client-admin/`)

This folder holds the **separate, non-developer Client Admin Dashboard** built in **Step 5** using pure HTML5, CSS3, and modular vanilla ES6 JavaScript.

- **`client-admin/app/`** — Responsive Light/Dark admin UI with 5 tabs (`Notices`, `Events`, `Posts`, `Menu & Widgets`, `Forms & Publish`) and browser-side WebP image compression.
- **`client-admin/api/admin.js`** — Web Crypto HMAC-SHA256 Cloudflare Pages Function (`POST /api/admin`) with a strict 6-file JSON allowlist and safe GitHub REST API commits.
- **`client-admin/ADMIN_SETUP.md`** — Friendly 4-step Cloudflare Pages deployment guide.

## Packaging Commands
- **Static website only (`enableAdmin: false`):** `node _engine/core/build.mjs`
- **Client delivery package (`client-package/`):** `node _engine/core/build.mjs --package-admin`
