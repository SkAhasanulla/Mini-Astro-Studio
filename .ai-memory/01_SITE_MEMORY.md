# Site Memory — Client Website Registry

Source of truth: `public/site/site.config.json`

## Site Settings
- **Title:** Northwind Academy
- **Description:** Clear, fast institutional website built with pure HTML, CSS, and modular vanilla JavaScript.
- **enableAdmin:** `false`

## Content Data (`public/site/content/`)

| File | Purpose |
| --- | --- |
| `public/site/content/menu.json` | Brand name, logo mark, CTA button, and nav items with `Academic` dropdown |
| `public/site/content/notices.json` | 4 institutional notices (`General`, `Exam`, `Admission`, `Holiday`) with `pinned` & `pdfUrl` |
| `public/site/content/events.json` | 3 campus events (`startDate`, `endDate`) powering auto `Upcoming`, `Running Now`, and `Completed` badges |
| `public/site/content/forms.json` | Contact form routing (`web3forms` \| `formsubmit` \| `whatsapp` \| `both`), placeholders & dynamic fields |
| `public/site/content/widgets.json` | Announcement popup timing/content and floating help contact desks |
| `public/site/content/posts.json` | 2 sample English posts/articles managed via Client Admin (`id`, `title`, `slug`, `coverImage`, `published`) |
| `public/site/assets/uploads/` | Target folder for browser-compressed WebP images uploaded via Client Admin |

## Client Runtimes (`public/site/scripts/`)
- `public/site/scripts/site-runtime.js` — Menu hydration, 80% right-side mobile drawer, notice board rendering, and auto event status badges.
- `public/site/scripts/forms-runtime.js` — Dynamic form hydration, honeypot anti-spam, Demo Mode guards, and Web3Forms/FormSubmit/WhatsApp routing.
- `public/site/scripts/widgets-runtime.js` — `WDG-01` popup timing/daily limit, `WDG-02` floating help popover, and `window.MiniAstroWidgets` preview API.

## Shared Sections

| Section ID | Name | File Path | Surface | Purpose |
| --- | --- | --- | --- | --- |
| `SHARED-HEADER` | Site Header | `public/site/sections/shared/header.html` | `light` | Main sticky navbar with dropdown menu and 80% mobile slide drawer. |
| `SHARED-FOOTER` | Site Footer | `public/site/sections/shared/footer.html` | `dark` | Three-column footer with brand summary, quick links, and contact details. |

## Pages & Sections

| Page Slug | Output | Section ID | Name | File Path | Surface | Purpose |
| --- | --- | --- | --- | --- | --- | --- |
| `home` | `index.html` | `HOME-01` | Hero Banner | `public/site/sections/home/01-hero.html` | `dark` | Main welcome banner with two action buttons and quick campus updates. |
| `home` | `index.html` | `HOME-02` | Notice Board | `public/site/sections/home/02-notices.html` | `muted` | Shows pinned and recent school notices loaded from `notices.json`. |
| `home` | `index.html` | `HOME-03` | Events Calendar | `public/site/sections/home/03-events.html` | `light` | Lists campus events with automatic Upcoming, Running Now, and Completed badges. |
| `contact` | `contact.html` | `CONTACT-01` | Contact Info | `public/site/sections/contact/01-contact-info.html` | `light` | Displays email, office hours, and campus address details. |
| `contact` | `contact.html` | `CONTACT-02` | Inquiry Form | `public/site/sections/contact/02-contact-form.html` | `muted` | Responsive 2-column inquiry form with email and WhatsApp routing. |
| `lab` | *(excluded)* | `LAB-01` | Section Lab Canvas | `public/site/sections/lab/01-sandbox.html` | `custom` | Isolated sandbox card for testing new sections safely. |

## Floating Widgets (`public/site/widgets/`)

| Widget ID | Name | File Path | Purpose | Enabled |
| --- | --- | --- | --- | --- |
| `WDG-01` | Announcement Popup | `public/site/widgets/popup-notice.html` | Modal notice card with delay, daily frequency cap, and auto-close date. | `true` |
| `WDG-02` | Floating Help Widget | `public/site/widgets/floating-whatsapp.html` | Corner help button opening quick WhatsApp, phone, and email desk links. | `true` |

## Style Files
- `public/site/styles/tokens.css` — Color variables, spacing, fonts, z-index vars, and 5-surface contrast rules (`light`, `muted`, `dark`, `brand`, `custom`).
- `public/site/styles/base.css` — Minimal CSS3 reset, `.container`, `.btn`, `body.menu-open`, and X-Ray preview outlines.
