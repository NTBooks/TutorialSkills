---
name: create-menu
description: Creates branded HTML menu documents. Use when the user wants a daily menu, price list, or printable menu with branding, logo, and styled border. Apply branding from brand-guidelines.
license: MIT
metadata:
  author: TutorialGuy
  version: "0.0.1"
  tags: website
---

# Create Branded Menu

## Overview

Generates an A4-sized HTML document with branding: logo, color palette, decorative border, and menu items. Output is print-ready. Uses [brand-guidelines](../brand-guidelines/SKILL.md) for colors and assets.

## When to Use

- User asks for today's menu, a menu document, or price list
- User wants a printable menu with branding
- User needs to add or update menu items for display

## Script

**Location**: `.cursor/skills/create-menu/scripts/create-menu.js`

**Usage**:
```bash
node .cursor/skills/create-menu/scripts/create-menu.js [output-path]
```

**Default menu** (today's menu):
- Sample items; customize via `--menu` or add `assets/brand.json` with default items

**Custom menu** (pass JSON file):
```bash
node .cursor/skills/create-menu/scripts/create-menu.js --menu menu.json output.html
```

Menu JSON format:
```json
{
  "title": "Today's Menu",
  "subtitle": "Optional tagline",
  "items": [
    { "name": "Item Name", "price": 15 },
    { "name": "Another Item", "price": 5 }
  ]
}
```

## Branding

Reads from `assets/brand.json` if present. Otherwise uses defaults:
- **Colors**: Primary (#145637), Accent (#C79C2F), White
- **Typography**: Playfair Display (headings), Lora (body)
- **Logo**: `assets/logo-horizontal.jpg`

## Output

- Writes to `menus/` folder by default: `menus/todays-menu-YYYYMMDD.html`
- Or specify path: `node ... create-menu.js output/menu.html`

## Requirements

- Node.js 20+
- Logo in `assets/logo-horizontal.jpg` (or path in brand.json)

## Cross-Reference

- Brand config: [brand-guidelines](../brand-guidelines/SKILL.md)
- After creating a menu, use [update-website](../update-website/SKILL.md) to copy it to `dist/` and update the site
