# Brand Guidelines

Applies brand identity when designing menus, websites, marketing materials, and images. References the user's brand assets and optional `assets/brand.json` config.

## Tags

`website` `image-editing`

## Usage

Use when creating or designing any branded content. The agent will apply colors, typography, and logo usage from the user's brand config and assets.

## Setup

1. Add brand assets to `assets/`:
   - `logo-horizontal.jpg` — for menus, headers, web
   - `logo-1080x1080.jpg` — primary/icon logo
   - `logo-single-color.jpg` — optional, for print

2. Optional: Create `assets/brand.json` with colors, fonts, and business name.

## Scripts

- **create-style-guide.js** — Generates a visual brand style guide image
- **sample-logo-colors.js** — Extracts hex/RGB colors from a logo for brand config

## Source

GitHub code for these skills can be browsed at: <https://github.com/NTBooks/TutorialSkills/tree/generic-skills/.cursor/skills>
