# Site Memory — Client Website Registry

Source of truth: `public/site/site.config.json`

## Site Settings
- **Title:** Northwind Studio
- **Description:** Fast, clean static websites built with pure HTML and CSS.
- **enableAdmin:** `false`

## Shared Sections

| Section ID | Name | File Path | Surface | Enabled |
| --- | --- | --- | --- | --- |
| `SHARED-HEADER` | Site Header | `public/site/sections/shared/header.html` | `light` | `true` |
| `SHARED-FOOTER` | Site Footer | `public/site/sections/shared/footer.html` | `dark` | `true` |

## Pages & Sections

| Page Slug | Label | Output File | Section ID | Name | File Path | Surface | Enabled |
| --- | --- | --- | --- | --- | --- | --- | --- |
| `home` | Home | `index.html` | `HOME-01` | Hero Banner | `public/site/sections/home/01-hero.html` | `dark` | `true` |
| `home` | Home | `index.html` | `HOME-02` | Feature Cards | `public/site/sections/home/02-highlights.html` | `muted` | `true` |
| `contact` | Contact | `contact.html` | `CONTACT-01` | Contact Info | `public/site/sections/contact/01-contact-info.html` | `light` | `true` |
| `lab` | Section Lab | *(excluded)* | `LAB-01` | Section Lab Canvas | `public/site/sections/lab/01-sandbox.html` | `custom` | `true` |

## Style Files
- `public/site/styles/tokens.css` — Color variables, spacing, fonts, z-index vars, and 5-surface contrast rules (`light`, `muted`, `dark`, `brand`, `custom`).
- `public/site/styles/base.css` — Minimal CSS3 reset, `.container`, `.btn`, `body.menu-open`, and X-Ray preview outlines.
