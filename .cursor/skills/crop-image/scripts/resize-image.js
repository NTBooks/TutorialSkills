#!/usr/bin/env node
/**
 * Resize an image to specified dimensions.
 *
 * Usage: node .cursor/skills/crop-image/scripts/resize-image.js <input> <width>x<height> [output]
 */

import sharp from "sharp";
import path from "node:path";

async function resize(inputPath, width, height, outputPath) {
  await sharp(inputPath)
    .resize(width, height)
    .toFile(outputPath);
}

async function main() {
  const [input, dims, output] = process.argv.slice(2);
  if (!input || !dims) {
    console.error("Usage: node .cursor/skills/crop-image/scripts/resize-image.js <input> <width>x<height> [output]");
    process.exit(1);
  }
  const [w, h] = dims.split("x").map(Number);
  if (!w || !h) {
    console.error("Invalid dimensions. Use format: 1080x1080");
    process.exit(1);
  }
  const outPath = output ?? path.join(path.dirname(input), path.basename(input, path.extname(input)) + `-${w}x${h}` + path.extname(input));
  await resize(input, w, h, outPath);
  console.log("Resized:", outPath);
}

main().catch((err) => {
  console.error(err.message);
  process.exit(1);
});
