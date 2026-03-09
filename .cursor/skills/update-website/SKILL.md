---
name: update-website
description: Updates the website in dist/ when adding menus, content, or assets. Use when adding a new menu, updating the site, or keeping the website in sync with new content.
license: MIT
metadata:
  author: TutorialGuy
  version: "0.0.1"
  tags: website
---

# Update Website

## Overview

The deployable site lives in `dist/`. When you add menus, change content, or update assets, follow this checklist so the site stays current. Use with [create-menu](../create-menu/SKILL.md) for new menus and [brand-guidelines](../brand-guidelines/SKILL.md) for branding.

## When to Use

- User adds a new menu or updates menu items
- User wants to refresh the website with new content
- User changes address, phone number, hours, or other site info
- User adds or replaces images

## dist/ Structure

```
dist/
├── index.html          # Home page
├── 404.html            # Not found page
├── sitemap.xml         # Search engine sitemap
├── robots.txt          # Crawler rules
├── images/
│   ├── logo-horizontal.jpg
│   └── favicon.jpg
└── menus/
    ├── todays-menu.html
    └── special-menu.html
```

---

## Update Checklist

Copy this checklist and work through it each time you update the site:

### Adding a New Menu

- [ ] **Create the menu** — Use [create-menu](../create-menu/SKILL.md) or write HTML in `menus/`
- [ ] **Copy to dist** — Copy the menu file to `dist/menus/` with a clear name (e.g., `todays-menu.html`, `special-menu.html`, `holiday-menu.html`)
- [ ] **Fix menu paths** — In the copied file, set logo to `../images/logo-horizontal.jpg`, favicon to `../images/favicon.jpg`, and add a "Back to home" link: `<a href="../index.html">← Back to home</a>`
- [ ] **Add menu link on home** — In `dist/index.html`, add a new `<a class="menu-card" href="menus/your-menu.html">Menu Name</a>` in the menu cards section
- [ ] **Update sitemap** — Add a `<url>` entry in `dist/sitemap.xml` for the new menu page
- [ ] **Verify** — Open the new menu page in a browser and check links and images

### Updating an Existing Menu

- [ ] **Edit source** — Update the menu in `menus/` (or regenerate with create-menu)
- [ ] **Copy to dist** — Overwrite the corresponding file in `dist/menus/`
- [ ] **Verify** — Confirm items, prices, and layout look correct

### Adding or Replacing Images

- [ ] **Copy to dist** — Put images in `dist/images/` with clear names (e.g., `logo-horizontal.jpg`, `favicon.jpg`)
- [ ] **Update references** — Change any HTML that points to the old path
- [ ] **Favicon** — If replacing favicon, ensure `index.html`, `404.html`, and all menu pages use the correct `href` in `<link rel="icon">`

### Changing Site Content (address, phone, hours, tagline)

- [ ] **index.html** — Update hero text, address in map section, footer address, phone number, and "Get directions" link
- [ ] **404.html** — Add phone number for contact; update if branding changes
- [ ] **Menu pages** — Update footer and any reservation/contact text (phone, address, hours)

### Changing the Domain

- [ ] **sitemap.xml** — Replace the domain in every `<loc>` URL
- [ ] **robots.txt** — Update the `Sitemap:` URL with the new domain

### Pre-Deploy Verification

- [ ] All menu links on the home page work
- [ ] All menu pages have working "Back to home" and logo links
- [ ] Images load (logo, favicon)
- [ ] Map, "Get directions" link, and phone number use correct address and contact info
- [ ] sitemap.xml and robots.txt use the correct domain
- [ ] Meta description in index.html is accurate

---

## Quick Reference

| Task | Files to touch |
|------|----------------|
| New menu | `dist/menus/`, `dist/index.html`, `dist/sitemap.xml` |
| Edit menu | `dist/menus/<name>.html` |
| New image | `dist/images/`, HTML that references it |
| Address/phone change | `dist/index.html` (map, footer, directions link), all `dist/menus/*.html`, `dist/404.html` |
| Domain change | `dist/sitemap.xml`, `dist/robots.txt` |

## Cross-Reference

- Create new menus: [create-menu](../create-menu/SKILL.md)
- Branding rules: [brand-guidelines](../brand-guidelines/SKILL.md)
- Initial site setup: [restaurant-website](../restaurant-website/SKILL.md)
