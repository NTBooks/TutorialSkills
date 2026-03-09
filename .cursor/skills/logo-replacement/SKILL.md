---
name: logo-replacement
description: Replaces AI-generated or restyled logos in images with the official brand logo. Identifies the logo region, erases it, and overlays the unmodified brand logo.
license: MIT
metadata:
  author: TutorialGuy
  version: "0.0.1"
  tags: image-editing
---

# Logo Replacement

## Overview

When AI-generated images (e.g., promos, marketing graphics) include a restyled or approximated logo instead of the official brand logo, this skill replaces it with the exact logo from `assets/logo-horizontal.jpg` (or path in brand config).

## When to Use

- User has an image with an AI-generated or restyled logo that should use the official logo instead
- Promotional graphics, social images, or marketing materials need the exact brand logo overlaid
- After generating images with [generate-images](../generate-images/SKILL.md), when the logo was approximated rather than used directly

## Workflow

1. **Backup** — Copies the original image to `backup/` before any modifications
2. **Identify** — Uses AI vision to detect the bounding box of the logo/brand region in the image
3. **Erase** — Removes the AI-generated logo from that region (via AI inpainting)
4. **Background removal** — Removes white/near-white pixels from the logo to make them transparent
5. **Overlay** — Composites the logo scaled to **contain** within the detected rectangle (fit mode), centered

## Script

**Location**: `.cursor/skills/logo-replacement/scripts/replace-logo.js`

**Usage**:
```bash
node .cursor/skills/logo-replacement/scripts/replace-logo.js <image-path> [options]
```

| Option | Description |
|--------|-------------|
| `--logo <path>` | Path to logo file (default: `assets/logo-horizontal.jpg`) |
| `--output <path>` | Output path (default: overwrites input, with original in backup/) |
| `--backup-dir <path>` | Backup directory (default: `backup/`) |
| `--bbox <left>,<top>,<width>,<height>` | Manual bounding box (pixels) to skip AI detection |
| `--threshold <N>` | White removal threshold 0–255 (default: 240). Pixels with r,g,b all ≥ N become transparent. |
| `--regenerate` | Force regenerate background-removed logo cache (ignore existing `*-no-bg.png`) |

**Examples**:
```bash
node .cursor/skills/logo-replacement/scripts/replace-logo.js gen-images/promo.jpg
node .cursor/skills/logo-replacement/scripts/replace-logo.js dist/images/menu-2026.jpg --output dist/images/menu-2026.jpg
# Manual bounding box (left, top, width, height in pixels):
node .cursor/skills/logo-replacement/scripts/replace-logo.js promo.jpg --bbox 0,0,280,80
```

## Requirements

- Node.js 20+
- `sharp`, `@google/genai`, `dotenv` packages
- `GEMINI_API_KEY` in `.env` (for logo region detection and erasure)

## Output

- Original image saved to `backup/<basename>-<timestamp>.<ext>`
- Modified image written to output path (or overwrites input)
- Intermediate assets (erased region, logo-no-bg cache) use system temp folder
- Logo has white background removed (transparent) and is scaled to **contain** within the detected rectangle (fit mode)

## Cross-Reference

- Background removal: [background-removal](../background-removal/SKILL.md) — used for transparent logos (skill checks for sibling)
- Brand assets: [brand-guidelines](../brand-guidelines/SKILL.md)
- Image generation: [generate-images](../generate-images/SKILL.md)
