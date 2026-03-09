---
name: restaurant-website
description: Composes a simple single-page restaurant website with Google Map, menu links, and branding. Use when the user wants a landing page, restaurant site, or one-page website.
license: MIT
metadata:
  author: TutorialGuy
  version: "0.0.1"
  tags: website
---

# Restaurant Website

## Overview

Creates a single-page HTML website with: header/logo, hero section, menu links, embedded Google Map, and footer. Apply branding from [brand-guidelines](../brand-guidelines/SKILL.md).

## When to Use

- User asks for a restaurant website, landing page, or one-page site
- User wants a simple website with map and menu links
- User needs a web presence for a restaurant or business

## Branding (from brand-guidelines)

**Always apply** [brand-guidelines](../brand-guidelines/SKILL.md) when composing:

- **Colors**: Primary and accent from `assets/brand.json` (default: #145637, #C79C2F)
- **Typography**: Playfair Display (headings), Lora (body) — from Google Fonts
- **Logo**: `assets/logo-horizontal.jpg` for header

## Page Structure

Single HTML file with these sections in order:

1. **Header** — Logo, nav (optional: Home, Menu, Contact)
2. **Hero** — Business name, tagline, brief intro
3. **Menu Links** — Links to menu HTML files
4. **Map** — Embedded Google Map
5. **Footer** — Address, hours (if known), copyright

## Menu Links

Menus live in `menus/`. Link to them with relative paths:

- Today's menu: `menus/todays-menu-YYYYMMDD.html` (use current date)
- Or list available menus: scan `menus/` for `.html` files and link each

Example:
```html
<a href="menus/todays-menu-20260302.html">Today's Menu</a>
```

## Google Map Embed

1. Open [Google Maps](https://maps.google.com), search for the business address
2. Click **Share** → **Embed a map** → copy the iframe code
3. Or use a placeholder: replace `YOUR_EMBED_URL` with the actual embed src

```html
<div class="map-container">
  <iframe
    src="https://www.google.com/maps/embed?pb=YOUR_EMBED_URL"
    width="100%"
    height="400"
    style="border:0;"
    allowfullscreen=""
    loading="lazy"
    referrerpolicy="no-referrer-when-downgrade">
  </iframe>
</div>
```

**Placeholder**: If address is unknown, use `<!-- TODO: Add Google Maps embed URL -->` so the user can fill it in.

## Layout Guidelines

- **Responsive**: Use `max-width`, `width: 100%`, and `@media` for mobile
- **Single page**: All content in one scroll; no separate pages
- **Map**: Full-width or contained in a max-width wrapper; height ~300–450px
- **Menu links**: Buttons or cards styled with primary/accent colors; clear call-to-action

## Output

- Save to project root or `website/` folder: `index.html`
- Use relative paths for assets: `assets/`, `menus/`
- Ensure `viewport` meta tag for mobile

## Dependencies

- No build step; plain HTML/CSS
- Google Fonts (Playfair Display, Lora) via `<link>`
- Logo and other assets from `assets/`

## Cross-Reference

- Brand config: [brand-guidelines](../brand-guidelines/SKILL.md)
- To update the site when adding menus or content: [update-website](../update-website/SKILL.md)
