# 🚀 Client Admin Dashboard — Easy Setup Guide

This short 4-step guide shows how to launch your website **plus** the private `/admin` content panel on **Cloudflare Pages** (free tier works great!).

> 💡 **Tip:** The Client Admin only edits approved text, lists, and photos (`notices.json`, `events.json`, `posts.json`, `menu.json`, `widgets.json`, `forms.json`, and `assets/uploads/`). Your website design files stay locked and safe.

---

## Step 1 — Push Your `client-package/` to GitHub

1. Create a **new private GitHub repository** for this client (for example: `northwind-academy-site`).
2. Upload everything inside the generated **`client-package/`** folder to the root of that repo:
   - `public/site/` (design, sections, JSON content)
   - `client-admin/app/` (the admin panel UI)
   - `functions/api/admin.js` (the secure Cloudflare login & save API)
   - `build.mjs` (the slim static builder)
   - `ADMIN_SETUP.md` (this guide)

> ⚠️ **Important:** Do **not** upload `_engine/`, `docs/`, `.ai-memory/`, or `sections/lab/`. The `--package-admin` command already strips them for you.

📸 **[Screenshot: GitHub repository root showing public/site, client-admin/app, functions/api/admin.js, and build.mjs]**

---

## Step 2 — Create a Fine-Grained GitHub Token 🔐

1. On GitHub, open **Settings → Developer settings → Personal access tokens → Fine-grained tokens**.
2. Click **Generate new token**:
   - **Repository access:** Select **Only select repositories** → pick this client's single repo.
   - **Repository permissions:** Set **Contents** to **Read and write** (leave everything else on No access).
3. Copy the token right away and keep it private.

> 💡 **Tip:** Using a Fine-Grained Token scoped to **one repo only** keeps all your other client websites safe even if the token ever needs to be rotated.

📸 **[Screenshot: GitHub Fine-Grained Token screen showing Contents set to Read and write]**

---

## Step 3 — Connect to Cloudflare Pages ☁️

1. Open the **Cloudflare Dashboard → Workers & Pages → Create → Pages → Connect to Git**.
2. Pick the client's GitHub repository and use these **exact build settings**:
   - **Framework preset:** `None`
   - **Build command:** `node build.mjs`
   - **Build output directory:** `dist`
3. Before clicking Deploy (or right after under **Settings → Environment variables**), add these **6 variables** (mark secrets as **Encrypt**):

| Variable Name | Required? | Example Value | Purpose |
| --- | --- | --- | --- |
| `ADMIN_USER` | Yes | `schooladmin` | Login username for `/admin` |
| `ADMIN_PASS` | Yes | *(strong random password)* | Login password for `/admin` |
| `SESSION_SECRET` | Yes | *(32+ random characters)* | Signs the private login cookie |
| `GITHUB_TOKEN` | Yes | `github_pat_...` | Fine-grained token from Step 2 |
| `GITHUB_REPO` | Yes | `yourname/northwind-site` | Target repo (`owner/repo-name`) |
| `GITHUB_BRANCH` | Optional | `main` | Branch name (defaults to `main`) |

> ⚠️ **Important:** Never put passwords or GitHub tokens inside any `.js`, `.html`, or `.json` file. Store them strictly inside Cloudflare Pages Environment Variables.

📸 **[Screenshot: Cloudflare Pages Build Settings showing node build.mjs and dist]**

📸 **[Screenshot: Cloudflare Pages Environment Variables table with encrypted secrets]**

---

## Step 4 — Test Your Live `/admin` Login ✅

1. After deployment finishes, open: `https://your-site.pages.dev/admin/`
2. You should see the **Website Content Admin** sign-in screen (with **zero** Demo Mode button because `/api/admin` is live!).
3. Sign in with your `ADMIN_USER` and `ADMIN_PASS`.
4. Edit a notice, event, or post → click **Save** (or **Save All Changed Files** in Tab 5).
5. Wait **15–30 seconds** while Cloudflare Pages rebuilds automatically, then refresh your live website to see the update!

> 💡 **Tip:** Photos uploaded inside **Posts** or the **Photo Upload Tester** are resized and compressed to WebP right in the browser before saving to `public/site/assets/uploads/`.

📸 **[Screenshot: Live /admin login screen and dashboard showing Live Mode badge]**
