# 🚀 Mini-Astro Studio — Beginner User Guide

Welcome! Mini-Astro Studio helps you build fast, clean websites using **pure HTML and CSS** with zero heavy frameworks.

> 💡 **Tip:** Every change you make to your client website stays separate from the studio tools. When you export, only clean static HTML and CSS files go inside `dist/`.

---

## 📁 5-Zone Folder Map

| Folder | What lives here | Safe to edit? |
| --- | --- | --- |
| `public/site/` | Your website config, colors, styles, and page sections | ✅ Yes — client website zone |
| `_engine/` | Studio toolbar, sidebar, preview loader, and builder script | 🔒 Read-only unless upgrading engine |
| `client-admin/` | Reserved placeholder for Step 5 | ⏳ Not active yet |
| `docs/` | This easy English user guide | ✅ Yes |
| `.ai-memory/` | Firewall rules, registries, and changelog | ✅ Keep updated |

📸 **[Screenshot: Overview of Mini-Astro Studio with top toolbar, live preview, and right sidebar]**

---

## 🎨 Switching Pages, Sizes & Theme

1. **Choose a page** using the dropdown (`Home`, `Contact`).
2. **Switch view mode** between `Site` and `Section Lab`.
3. **Preview screen sizes** with `Desktop 100%`, `Tablet 768px`, and `Mobile 375px`.
4. **Toggle `X-Ray`** to see dashed section outlines, IDs, and surface types.
5. **Toggle `☀️ Light / 🌙 Dark`** to switch ONLY the Studio interface colors. Your client website colors never change.

📸 **[Screenshot: Mobile 375px viewport with X-Ray outlines turned on]**

---

## 🧪 Working in Section Lab

Click **`Section Lab`** in the top bar to test a brand-new section on a clean canvas with no header or footer.

> ⚠️ **Important:** Sections inside `public/site/sections/lab/` are **never** included in the final production `dist/` export.

📸 **[Screenshot: Isolated Section Lab canvas showing LAB-01 card]**

---

## 🛠️ Building Pure Static Files for Cloudflare Pages

Run the zero-dependency builder script:

```bash
npm run build:site
```

This creates pure static files inside `dist/`:
- `dist/index.html`
- `dist/contact.html`
- `dist/styles/tokens.css`
- `dist/styles/base.css`

All `_engine/`, `lab/`, `docs/`, and `.ai-memory/` files are stripped automatically.

> ⚠️ **Important:** Always check the `Health OK` badge in the top toolbar before running a production build.
