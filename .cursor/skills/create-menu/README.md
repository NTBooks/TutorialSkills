# Create Menu

Creates branded HTML menu documents for restaurants, cafes, or any business. A4-sized, print-ready, with logo, color palette, and decorative border.

## Tags

`website`

## Usage

Use when the user wants a daily menu, price list, or printable menu. The agent applies branding from `assets/brand.json` and logo from `assets/logo-horizontal.jpg`.

## Setup

1. Add `assets/logo-horizontal.jpg`
2. Optional: Create `assets/brand.json` with `businessName`, `primaryColor`, `accentColor`, `tagline`

## Script

```bash
node .cursor/skills/create-menu/scripts/create-menu.js [output-path]
node .cursor/skills/create-menu/scripts/create-menu.js --menu menu.json output.html
```

## Source

GitHub code for these skills can be browsed at: <https://github.com/NTBooks/TutorialSkills/tree/generic-skills/.cursor/skills>
