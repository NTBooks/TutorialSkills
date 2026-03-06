---
name: create-menu
description: Creates branded HTML menu documents for Shamrock Cakes. Use when the user wants a daily menu, price list, or printable menu with Shamrock Cakes branding, logo, and styled border.
---

# Create Shamrock Cakes Menu

## Overview

Generates an A4-sized HTML document with Shamrock Cakes branding: logo, emerald and gold color palette, decorative border, and menu items. Output is print-ready.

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
- Bailey's Cake — $15
- Vanilla, Chocolate or Mint Chocolate cupcakes — $5 each
- Coffee — $4

**Custom menu** (pass JSON file):
```bash
node .cursor/skills/create-menu/scripts/create-menu.js --menu menu.json output.html
```

Menu JSON format:
```json
{
  "items": [
    { "name": "Bailey's Cake", "price": 15 },
    { "name": "Vanilla Cupcake", "price": 5 },
    { "name": "Chocolate Cupcake", "price": 5 },
    { "name": "Mint Chocolate Cupcake", "price": 5 },
    { "name": "Coffee", "price": 4 }
  ]
}
```

## Branding Applied

- **Colors**: Emerald (#145637), Gold (#C79C2F), White
- **Typography**: Playfair Display (headings), Lora (body)
- **Logo**: Horizontal lockup from `assets/shamrock-cakes-logo-horizontal.jpg`
- **Layout**: A4 (210mm × 297mm), decorative border

## Output

- Writes to `menus/` folder by default: `menus/todays-menu-YYYYMMDD.html`
- Or specify path: `node ... create-menu.js output/menu.html`

## Requirements

- Node.js 20+
- Logo assets in `assets/` (shamrock-cakes-logo-horizontal.jpg)

## Cross-Reference

- After creating a menu, use [update-website](../update-website/SKILL.md) to copy it to `dist/` and update the site
