---
name: generate-sports-style-logo
description: Guides creation of unique, brand-forward logos in Professional National Sports Team Level style with American aesthetics—avoids generic AI slop; emphasizes creativity, uniqueness, and strong brand identity. Bold, clean, single emblem on pure white or black; uses image generation and background removal. Use when the user wants a logo designed, a business logo, or brand emblem.
license: MIT
metadata:
  author: TutorialGuy
  version: "0.0.1"
  tags: image-editing, logo, branding
---

# Generate Logo

## Overview

Guides the user through creating a single, professional logo in **Professional National Sports Team Level**: bold emblem, clean lines, iconic and suitable for print or digital. Output is one logo in a square-ish frame on pure white or pure black background, with optional transparent PNG via background removal.

## When to Use

- User asks for a logo, business logo, or brand emblem
- User wants a professional emblem design (sports-style, clean, iconic)
- User mentions "logo" together with a business, team, or product name

## Before Generating: Ask the User

Ask these questions (conversationally; not all are required every time):

1. **What is the logo for?** (e.g. business name, product, team, event)
2. **Industry or context?** (e.g. plumbing, café, tech, sports)
3. **Specific symbols or elements to include?** (e.g. wrench, clock, animal, letter)
4. **Color preference?** (e.g. navy and gold, black and white, brand colors)
5. **Background preference?** Pure white or pure black (for contrast and later removal).
6. **Any "vibe" or style words?** (e.g. speedy, reliable, premium, playful)

Use answers to build a concrete, detailed image prompt.

## Avoid Generic AI Slop — Strive for Uniqueness

**Do not produce generic, interchangeable AI-style logos.** Every logo must feel like a real brand with a distinct identity. When building the prompt and guiding the user:

- **American aesthetics**: Draw from classic American visual language—bold emblems, strong silhouettes, regional or industry symbolism, pride and clarity. Think heritage brands, sports crests, and trades that have a clear American visual tradition (e.g. trades, local business, team spirit).
- **Creative and unique**: Push for unexpected combinations, memorable shapes, and a concept that could not be swapped with another business. Avoid stock "AI logo" tropes (generic swooshes, overused icons, bland gradients).
- **Brand identity**: The logo should feel like it belongs to *this* business or product—specific, recognizable, and ownable. Use the user's industry, location, and vibe to make the design feel intentional and one-of-a-kind.

Weave these into the image prompt so the generator is explicitly asked for a **unique, creative design with American aesthetics and strong brand identity**, not a generic template.

## Design Guidelines (Include in Every Prompt)

- **Professional National Sports Team Level**: Bold, iconic, clean vector-like shapes; strong outlines; limited color palette; shield, circular badge, or similar emblem composition.
- **Clean lines**: No clutter; one central idea; readable at small and large sizes.
- **Background**: Request **pure white** or **pure black** only (no gradients or textures) so background removal works well.
- **Single logo**: Request **exactly one logo** in the image, centered and **square-ish frame** (e.g. "one emblem only, centered, in a square composition").
- **No text in the logo** unless the user explicitly asks for a word or letter in the design.

## Workflow

1. **Gather context** — Ask the user the questions above and confirm background (white or black) and "one logo, square-ish frame."
2. **Generate** — Use the **generate-images** skill (e.g. `generate-image.js`) with a prompt that includes the design guidelines and the user's answers.
3. **If the result has multiple logos** — Use the **crop-image** skill to keep only one (e.g. left half or user's choice). Output one logo in a square-ish crop.
4. **Background removal (if available)** — Use the **background-removal** skill on the final single-logo image to produce a transparent PNG for overlays and print.
5. **Deliver** — Tell the user where the files are (e.g. `gen-images/`) and which file is the final logo (with and without background, if both were created).

## Skill Dependencies

- **generate-images** — For creating the logo image. Script: `.cursor/skills/generate-images/scripts/generate-image.js` (or `generate-images-0.0.1` if versioned).
- **crop-image** — For cropping to a single logo when the generator returns multiple. Script: `.cursor/skills/crop-image/scripts/crop-image.js` (or `crop-image-0.0.1`).
- **background-removal** — For transparent PNG. Script: `.cursor/skills/background-removal/scripts/remove-background.js` (or `background-removal-0.0.1`).

If a dependency is missing, skip that step and inform the user (e.g. "Background removal wasn't run because the skill isn't installed").

## Prompt Template (for generate-image.js)

Use this structure when calling the image generator:

```
Unique, creative logo with American aesthetics and strong brand identity—avoid generic or template-like design. Professional National Sports Team Level style: bold, iconic, clean vector-style shapes, strong outlines, limited color palette. [User's symbols and elements]. [User's colors]. Single emblem only, centered, square composition. Pure [white|black] background. No text in the logo. High contrast, memorable and ownable, suitable for print and signage.
```

## Output

- Generated image(s) in `gen-images/` (or project root `gen-images/`).
- Final assets: one logo image (with background) and, if background removal was used, one transparent PNG (e.g. `*-no-bg.png`).
- Prefer a single, square-ish logo file as the main deliverable.
