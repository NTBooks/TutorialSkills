# Crop Image

Crops and trims images using sharp. No AI/LLM—fast and free. Use for removing borders, trimming whitespace, or extracting regions.

## Tags

`image-editing`

## Usage

Use when the user wants to trim excess whitespace, crop to a region, or resize. For content changes (colors, layout), use [generate-images](../generate-images/) instead.

## Scripts

- **crop-image.js** — Trim: `node .../crop-image.js <input> trim [output]`
- **crop-image.js** — Crop: `node .../crop-image.js <input> crop <left> <top> <width> <height> [output]`
- **resize-image.js** — Resize: `node .../resize-image.js <input> <width>x<height> [output]`
