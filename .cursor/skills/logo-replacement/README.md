# Logo Replacement

Replaces AI-generated or restyled logos in images with the official brand logo. Uses AI vision to detect the logo region, erases it, and overlays the unmodified logo with transparent background.

## Tags

`image-editing`

## Usage

Use when promotional or marketing images have an approximated logo that should be replaced with the exact brand logo. Requires the [background-removal](../background-removal/) skill as a sibling.

## Setup

1. Add `assets/logo-horizontal.jpg` (or use `--logo` to specify path)
2. `GEMINI_API_KEY` in `.env`
3. Install [background-removal](../background-removal/) skill

## Script

```bash
node .cursor/skills/logo-replacement/scripts/replace-logo.js <image-path> [--logo path] [--output path] [--bbox left,top,width,height]
```

## Source

GitHub code for these skills can be browsed at: <https://github.com/NTBooks/TutorialSkills/tree/generic-skills/.cursor/skills>
