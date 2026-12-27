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

## 🎨 Theme Studio & Live Presets (Tab 1)

Open the **`Theme`** tab in the right sidebar to preview brand colors instantly without touching source files:
- Click any **1-Click Preset**: `Minimal`, `Emerald`, `Royal`, or `Maroon`.
- Fine-tune individual colors (Primary, Secondary, Accent, Headings, Body, Muted, Buttons).
- Pick local system fonts for Headings and Body (includes Bengali and Arabic fallbacks, zero CDN downloads).
- Click **`↺ Reset`** to restore original `tokens.css` values, **`📋 Copy tokens.css`** to copy the CSS, or **`✨ Copy Apply Prompt`** to paste into AI Studio.

> 💡 **Tip:** All live edits are saved in your browser as safe drafts until you apply them to `public/site/styles/tokens.css`.

📸 **[Screenshot: Theme tab showing 4 presets and live color pickers in Dark mode]**

---

## 📐 Layout & 5-Surface Switching (Tabs 2 & 3)

- In **`Layout`**, adjust Container Width, Section Padding, Button/Card Corners, and Header/Footer backgrounds (`Light`, `Dark`, `Brand`, `Muted`).
- In **`Sections`**, turn sections On/Off, move page sections Up/Down, and switch any section's **5-Surface Background** (`Light`, `Muted`, `Dark`, `Brand`, `Custom`).
- Click any section's name to smoothly scroll and highlight it in the live preview.

📸 **[Screenshot: Sections tab showing alternating surfaces and Safe Prompt buttons]**

---

## 🔍 Interactive X-Ray Overlay & Safe Export (`Ctrl+Shift+D`)

Press **`Ctrl+Shift+D`** (or click **`X-Ray`** in the top toolbar) to show a floating inspector over every section:
- Displays `[ID: Name]`, file path, and current surface label.
- Click **`🛡️ Safe Prompt`** to copy a locked prompt that edits **only that one section file**.
- Click **`⬇️ Export`** to download a clean, reusable `.html` section file with no Studio or X-Ray code inside.
- Press **`Ctrl+Shift+T`** at any time to hide or show the right Studio sidebar.

📸 **[Screenshot: Floating X-Ray inspector overlay showing dashed outlines and action chips]**

---

## 🧪 Working in Section Lab

Click **`Section Lab`** in the top bar to test a brand-new section on a clean canvas with no header or footer.
- Switch between **`Free-Style`** (standalone sandbox colors) and **`Current Theme`** (test with your draft brand colors).
- Copy a locked `[MODE: SECTION-LAB]` prompt or export the lab section as a clean `.html` file.

> ⚠️ **Important:** Sections inside `public/site/sections/lab/` are **never** included in the final production `dist/` export.

📸 **[Screenshot: Isolated Section Lab canvas showing LAB-01 card and Lab Controls]**

---

## 🩺 Health Check & Exporting (Tab 5)

Open the **`Export`** tab and click **`Run Health Check`** to scan your site for:
- Missing `siteMeta.title` or `description`
- Broken images (`naturalWidth === 0`)
- Failed section fetches
- Duplicate section IDs
- Missing or invalid `data-surface` values

The top toolbar badge updates automatically (`Health OK` in green, or `X Issues` in amber).
Use **`Include Client Admin Panel`** (`OFF` = Static Only `dist/`, `ON` = Site + Admin Package in Step 5), then download `tokens.css` or `site.config.json`.

📸 **[Screenshot: Export tab showing Health Check Runner and download buttons]**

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

> ⚠️ **Important:** Always verify the `Health OK` badge in the top toolbar before running a production build.
