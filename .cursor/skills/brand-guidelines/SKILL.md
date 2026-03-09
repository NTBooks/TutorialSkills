---
name: brand-guidelines
description: Applies brand identity when designing content. Use when creating menus, marketing materials, social graphics, web pages, or any branded content. Reference the user's brand assets and config.
license: MIT
metadata:
  author: TutorialGuy
  version: "0.0.1"
  tags: website,image-editing
---

# Brand Guidelines

## Overview

When designing branded content, apply the user's brand identity from their assets and configuration. This skill ensures visual consistency across menus, websites, marketing materials, and images.

## Brand Config

If `assets/brand.json` exists, use it for colors, typography, and asset paths:

```json
{
  "businessName": "Your Business",
  "primaryColor": "#145637",
  "accentColor": "#C79C2F",
  "logoHorizontal": "assets/logo-horizontal.jpg",
  "logoPrimary": "assets/logo-1080x1080.jpg",
  "logoSingleColor": "assets/logo-single-color.jpg",
  "headingFont": "Playfair Display",
  "bodyFont": "Lora",
  "tagline": "Your tagline here"
}
```

If no config exists, use sensible defaults and prompt the user to add their brand assets to `assets/`.

## Default Asset Paths

| Asset | Path |
|-------|------|
| Horizontal logo (menus, headers) | `assets/logo-horizontal.jpg` |
| Primary/icon logo | `assets/logo-1080x1080.jpg` |
| Single-color logo | `assets/logo-single-color.jpg` |

## Applying the Guide

1. **Colors**: Use primary and accent from config; avoid introducing other colors
2. **Logo**: Choose the appropriate variant for the layout
3. **Typography**: Use heading font for titles, body font for copy
4. **Clear space**: Maintain space around logos; do not stretch or alter proportions

## Scripts

All scripts live in `scripts/`.

### create-style-guide.js

Generates a brand style guide image (logos, color swatches, typography) using sharp. Reads from `assets/brand.json` if present.

```bash
node .cursor/skills/brand-guidelines/scripts/create-style-guide.js [output]
```

- Default output: `assets/brand-style-guide.png`
- Requires logo files in `assets/` (paths from brand.json or defaults)

### sample-logo-colors.js

Samples primary and accent colors from a logo image; outputs hex and RGB for brand config.

```bash
node .cursor/skills/brand-guidelines/scripts/sample-logo-colors.js [logo-path]
```

- Default: `assets/logo-1080x1080.jpg` or `assets/logo-horizontal.jpg`

## Cross-Reference

- HTML menus: [create-menu](../create-menu/SKILL.md)
- Restaurant website: [restaurant-website](../restaurant-website/SKILL.md)
- Site updates: [update-website](../update-website/SKILL.md)
- Image generation: [generate-images](../generate-images/SKILL.md)
- Logo overlay: [logo-replacement](../logo-replacement/SKILL.md)
