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

## 🔍 Active Section, X-Ray Overlay & 2-Mode Export (Step 4.5)

- **Active Section Highlight:** Every section card in **`Sections`** shows its 1-line Easy English purpose right beneath the file path. Click any card (or click a section while **`X-Ray`** is on) to smoothly scroll to it and highlight it with an **`Active`** badge in both the sidebar and the live preview canvas. Press the tiny **`×`** on the preview label to clear the highlight anytime.
- **Interactive X-Ray (`Ctrl+Shift+D`):** Shows dashed outlines, `[ID: Name]`, file path, surface badge, **`🛡️ Safe Prompt`**, and **`⬇️ Export`** chips over every section. Press **`Ctrl+Shift+T`** to hide or show the right Studio sidebar.
- **Cleaner Tab Header Help (`?`):** All 5 tabs (`Theme`, `Layout`, `Sections`, `Forms`, `Export`) are evenly spaced, and the **`?`** help button sits neatly inside the top header of the active tab.
- **2-Mode Export (`⬇️ Export`):** Use the compact **`Export: [Preview] [Vault]`** switch in **`Sections`** or **`Section Lab`**, then click any **`⬇️ Export`** button to choose:
  - **`Standalone Preview (.html)`:** Complete styled web page with your current `tokens.css` colors, `base.css`, and `data-surface="..."` included (double-click to open directly in any browser; widgets open visibly inside a clean preview card).
  - **`Vault Snippet (.html)`:** Clean reusable HTML + CSS snippet keeping `var(--token, fallback)` variables for pasting into future client sites.

> 💡 **Tip:** The compact export menu closes automatically when you click outside or press **`Escape`**.

📸 **[Screenshot: Sections tab showing Active card highlight, purpose line, 2-mode export menu, and evenly spaced tabs]**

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

## 🧭 Plug-and-Play Menu, Notices & Auto Events (Step 3)

Your website now loads its navigation, notices, and events from simple JSON files inside `public/site/content/`:

- **`menu.json`** — Edit your brand name, top button label, main links, and the `Academic` dropdown menu without touching HTML.
- **80% Right-Side Mobile Drawer** — On phones (`375px`), tap **`☰ Menu`** to open a smooth 80% wide right slide drawer with dark backdrop, expandable submenus, and `Escape` key closing.
- **`notices.json`** — Add or update school notices (`General`, `Exam`, `Admission`, `Holiday`). Pinned notices appear first, and notices with a `pdfUrl` show a **`Download PDF`** button.
- **`events.json`** — Set `startDate` and `endDate` (`YYYY-MM-DD`). The tiny `site-runtime.js` script updates each event badge automatically against today's date:
  - **`Upcoming · X days left`** (blue)
  - **`Running Now`** (green)
  - **`Completed`** (gray)

> 💡 **Tip:** Static fallback HTML stays inside every section file so search engines and browsers without JavaScript still read all content cleanly.

📸 **[Screenshot: Desktop header with crisp links and open Academic dropdown]**

📸 **[Screenshot: Mobile 375px view showing the 80% right-side slide drawer]**

📸 **[Screenshot: Notice Board and Events Calendar showing all 3 auto-status badges]**

---

## ✉️ Contact Form Routing, 🪟 Popup & 💬 Floating Help (Step 4)

Open the **`Forms`** tab (Tab 4) to customize your inquiry form, announcement popup, and corner help widget live without touching code:

- **Form Provider Options (`public/site/content/forms.json`):**
  - **`Web3Forms`:** Free access key from `web3forms.com`. Sends visitor `replyto` email cleanly so clicking **Reply** answers the visitor directly.
  - **`FormSubmit`:** Zero-key email routing to your `destinationEmail` using `_replyto` so replies go straight to the visitor.
  - **`WhatsApp Only`:** Formats all filled fields into a clean `wa.me` chat link.
  - **`Email + WhatsApp Both`:** Shows both buttons side by side so visitors pick their favorite way to reach you.

> 💡 **Tip:** While `destinationEmail` or `web3formsKey` still uses a placeholder, submitting the form shows a calm **Demo Mode** success notice instead of firing a broken request.

- **🪟 Announcement Popup (`WDG-01`):** Edit the badge, title, auto-close date, and once-per-day toggle. Click **`👁️ Preview Popup`** to open it instantly (bypasses delay and daily limits) and press **`×`** or **`Escape`** to close.
- **💬 Floating Help Widget (`WDG-02`):** Opens a crisp corner card listing direct WhatsApp, phone, and email desks from `widgets.json`. Click **`👁️ Toggle Help Card`** to preview it anytime.
- **Safe Prompts & Export:** Download `forms.json` / `widgets.json`, copy locked Safe Prompts for `CONTACT-02`, `WDG-01`, or `WDG-02`, or export any widget as a clean portable `.html` snippet.

> ⚠️ **Important:** Always run **Health Check** in Tab 5 (`Export`) before launch so placeholder emails, keys, WhatsApp numbers, or expired popup dates get flagged early.

📸 **[Screenshot: Contact page CONTACT-02 showing 2-column form and Demo Mode notice]**

📸 **[Screenshot: Tab 4 Forms panel in Dark mode with WDG-01 popup preview open]**

📸 **[Screenshot: Floating Help Widget WDG-02 popover showing contact desks]**

---

## 🛠️ Building Pure Static Files for Cloudflare Pages

Run the zero-dependency builder script:

```bash
npm run build:site
```

This creates pure static files inside `dist/`:
- `dist/index.html` & `dist/contact.html` (with enabled widgets embedded)
- `dist/styles/` (`tokens.css`, `base.css`)
- `dist/content/` (`menu.json`, `notices.json`, `events.json`, `forms.json`, `widgets.json`)
- `dist/scripts/` (`site-runtime.js`, `forms-runtime.js`, `widgets-runtime.js`)

All `_engine/`, `lab/`, `docs/`, and `.ai-memory/` files are stripped automatically.

> ⚠️ **Important:** Always verify the `Health OK` badge in the top toolbar before running a production build.

---

## 🔐 Client Admin Dashboard & Dual Delivery (Step 5)

Mini-Astro Studio supports **two clean delivery options** for clients:

1. **Static Only (`enableAdmin: false`)** — Run `node _engine/core/build.mjs`. Ships pure HTML/CSS/JS inside `dist/` with **zero** admin files.
2. **Site + Admin Package (`enableAdmin: true`)** — Run `node _engine/core/build.mjs --package-admin`. Creates a clean `client-package/` folder ready for Cloudflare Pages:
   - `public/site/` (website design + `notices.json`, `events.json`, `posts.json`, `menu.json`, `widgets.json`, `forms.json`)
   - `client-admin/app/` (non-developer Light/Dark dashboard with 5 tabs and Auto WebP photo compressor)
   - `functions/api/admin.js` (secure login & GitHub save API)
   - `build.mjs` (slim standalone builder — zero Studio files!)
   - `ADMIN_SETUP.md` (4-step Cloudflare Pages deployment guide)

> 💡 **Tip:** Open **`Tab 5 → Export`** and click **`👁️ Open /admin Preview`** to try all 5 admin tabs in **Preview Demo Mode** right inside your browser (local `localStorage` only).

> ⚠️ **Important:** Never hardcode passwords or GitHub tokens in any file. Set `ADMIN_USER`, `ADMIN_PASS`, `SESSION_SECRET`, `GITHUB_TOKEN`, and `GITHUB_REPO` inside Cloudflare Pages Environment Variables.

📸 **[Screenshot: Client Admin Dashboard showing Notices, Events live status badges, and Posts WebP upload]**

📸 **[Screenshot: Export tab showing Include Client Admin Panel toggle, Open /admin Preview, and ADMIN_SETUP.md download]**
