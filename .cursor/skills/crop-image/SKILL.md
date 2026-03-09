---
name: crop-image
description: Crops and trims images using sharp - no LLM, fast and cheap. Use when the user wants to remove borders, trim whitespace, or extract a region from an image.
license: MIT
metadata:
  author: TutorialGuy
  version: "0.0.1"
  tags: image-editing
---

# Crop Images with Sharp

## Overview

This skill performs simple image cropping and trimming using the sharp library. No AI/LLM is used—operations are fast and free. Use for removing excess whitespace, trimming uniform borders, or extracting specific regions.

## When to Use

- User wants to **trim** excess white space or borders from an image
- User wants to **crop** to a specific region (e.g., extract a portion)
- User needs quick image adjustments without engaging the full image generation/editing pipeline

## When NOT to Use

- Content changes (colors, layout, adding/removing elements) → use `edit-image` or `generate-image`
- Complex edits requiring AI → use `generate-images` skill

## Script

**Location**: `.cursor/skills/crop-image/scripts/crop-image.js`

### Trim (remove uniform borders)

Removes pixels matching the background (default: trims from edges based on top-left pixel similarity).

```bash
node .cursor/skills/crop-image/scripts/crop-image.js <input> trim [output] [--threshold N] [--padding N]
```

| Option | Description |
|--------|-------------|
| `--threshold` | Sensitivity (default 10). Higher = more forgiving of color variation. |
| `--padding` | Add N pixels of white padding after trim. |

**Examples:**
```bash
node .cursor/skills/crop-image/scripts/crop-image.js logo.png trim
node .cursor/skills/crop-image/scripts/crop-image.js logo.png trim output.png --threshold 15
node .cursor/skills/crop-image/scripts/crop-image.js logo.png trim assets/logo-trimmed.jpg --padding 20
```

### Crop (extract region)

Extracts a rectangular region by pixel coordinates.

```bash
node .cursor/skills/crop-image/scripts/crop-image.js <input> crop <left> <top> <width> <height> [output]
```

**Example:**
```bash
node .cursor/skills/crop-image/scripts/crop-image.js logo.png crop 100 50 800 400
```

### Resize

Resizes an image to specified dimensions.

**Location**: `.cursor/skills/crop-image/scripts/resize-image.js`

```bash
node .cursor/skills/crop-image/scripts/resize-image.js <input> <width>x<height> [output]
```

**Example:**
```bash
node .cursor/skills/crop-image/scripts/resize-image.js logo.png 1080x1080
node .cursor/skills/crop-image/scripts/resize-image.js logo.png 400x400 assets/logo-small.jpg
```

## Requirements

- Node.js 20+
- `sharp` package (already in project)

## Output

- **Trim**: Writes to `[input]-trimmed.[ext]` if no output specified
- **Crop**: Writes to `[input]-cropped.[ext]` if no output specified
- **Resize**: Writes to `[input]-WxH.[ext]` if no output specified
- Or use explicit output path as last argument
