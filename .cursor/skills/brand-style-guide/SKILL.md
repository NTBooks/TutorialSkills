---
name: brand-style-guide
description: Provides Shamrock Cakes brand identity, colors, typography, and logo usage. Use when designing menus, marketing materials, social graphics, web pages, or any branded content for Shamrock Cakes.
---

# Shamrock Cakes Brand Style Guide

## Overview

Reference this skill when creating or designing any Shamrock Cakes branded content. Apply these guidelines to ensure visual consistency across menus, marketing materials, social media, and other assets.

## Reference Asset

**Visual guide**: `assets/shamrock-cakes-brand-style-guide.jpg` — Read this image when you need to verify logo details, color accuracy, or typography samples.

## Scripts

All scripts live in `.cursor/skills/brand-style-guide/scripts/`.

### create-style-guide.js

Generates a brand style guide image (logos, color swatches, typography) using sharp.

```bash
node .cursor/skills/brand-style-guide/scripts/create-style-guide.js [output]
```

- Default output: `assets/shamrock-cakes-style-guide.png`
- Requires: `shamrock-cakes-logo-1080x1080.jpg`, `shamrock-cakes-logo-horizontal.jpg`, `shamrock-cakes-logo-single-color.jpg` in `assets/`

### sample-logo-colors.js

Samples Emerald and Gold from a logo image; outputs hex and RGB for brand guidelines.

```bash
node .cursor/skills/brand-style-guide/scripts/sample-logo-colors.js [logo-path]
```

- Default: `assets/shamrock-cakes-logo-1080x1080.jpg`

## Identity

### Logo Variations

1. **Primary Logo** (circular)
   - Dark green ring with centered icon
   - Icon: dark green shamrock with integrated golden-yellow whisk and cake slice
   - "Shamrock Cakes" in script font below icon, two lines
   - Asset: `assets/shamrock-cakes-logo-1080x1080.jpg`

2. **Isolated Icon / Glyph**
   - Shamrock graphic only (no text, no ring)
   - Dark green ornate shamrock with swirling leaf patterns
   - Golden-yellow whisk and cake slice integrated into design

3. **Horizontal Lockup**
   - Icon to the left, text to the right
   - "Shamrock" above "Cakes" in script font
   - Asset: `assets/shamrock-cakes-logo-horizontal.jpg`

### Logo Usage

- Use primary logo for formal contexts (menus, signage)
- Use horizontal lockup for headers, web, and narrow layouts
- Use isolated icon for favicons, social avatars, or when space is limited
- Always maintain clear space around logos
- Do not stretch, rotate, or alter logo proportions

## Core Elements

### Color Palette

| Name    | Hex       | Use                          |
|---------|-----------|------------------------------|
| Emerald | `#145637` | Primary brand, text, accents |
| Gold    | `#C79C2F` | Accents, whisk/cake in icon  |
| White   | `#FFFFFF` | Backgrounds, contrast        |

- **Emerald** is the dominant brand color; use for headings, borders, and primary elements
- **Gold** is for accents, highlights, and decorative elements (use sparingly)
- **White** for clean backgrounds and readability

### Typography

- **Brand name / headings**: Script font — flowing, elegant, decorative. Use for "Shamrock Cakes" and primary headings.
- **Body / general text**: Serif font — classic, readable. Use for menu items, descriptions, and body copy.

**Web fallbacks** (from create-menu): Playfair Display (headings), Lora (body) — approximate the brand typography for HTML/CSS.

## Applying the Guide

When designing Shamrock Cakes content:

1. **Colors**: Use Emerald, Gold, and White only. Avoid introducing other colors.
2. **Logo**: Choose the appropriate logo variant for the layout; reference assets in `assets/`.
3. **Typography**: Script for brand/headings, serif for body text.
4. **Tone**: Elegant, classic, bakery/cake aesthetic. The shamrock + whisk + cake icon conveys Irish heritage and baking.

## Cross-Reference

- For HTML menus: use [create-menu](../create-menu/SKILL.md) skill
- For restaurant website (1-page, map, menu links): use [restaurant-website](../restaurant-website/SKILL.md) skill
- For updating the site when adding content: use [update-website](../update-website/SKILL.md) skill
- For image generation: include these brand specs in prompts when using [generate-images](../generate-images/SKILL.md)
