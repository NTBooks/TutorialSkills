#!/usr/bin/env node
/**
 * Crop images using sharp - no LLM, fast and cheap.
 * Supports trim (remove uniform borders) and region crop.
 *
 * Usage:
 *   node .cursor/skills/crop-image/scripts/crop-image.js <input> trim [output] [--threshold N] [--padding N]
 *   node .cursor/skills/crop-image/scripts/crop-image.js <input> crop <left> <top> <width> <height> [output]
 */

import sharp from "sharp";
import path from "node:path";
import fs from "node:fs";

function parseOpts(args) {
  const opts = { threshold: 10, padding: 0 };
  const filtered = [];
  for (let i = 0; i < args.length; i++) {
    if (args[i] === "--threshold" && args[i + 1] != null) {
      opts.threshold = Number(args[++i]);
    } else if (args[i] === "--padding" && args[i + 1] != null) {
      opts.padding = Number(args[++i]);
    } else {
      filtered.push(args[i]);
    }
  }
  return { opts, args: filtered };
}

async function trimImage(inputPath, outputPath, options = {}) {
  const { threshold = 10, padding = 0 } = options;
  let pipeline = sharp(inputPath).trim({ threshold });

  if (padding > 0) {
    const trimmed = await pipeline.toBuffer();
    pipeline = sharp(trimmed).extend({
      top: padding,
      bottom: padding,
      left: padding,
      right: padding,
      background: { r: 255, g: 255, b: 255, alpha: 1 },
    });
  }

  await pipeline.toFile(outputPath);
}

async function cropImage(inputPath, outputPath, left, top, width, height) {
  await sharp(inputPath)
    .extract({ left: Number(left), top: Number(top), width: Number(width), height: Number(height) })
    .toFile(outputPath);
}

async function main() {
  const { opts, args } = parseOpts(process.argv.slice(2));
  const [input, mode, ...rest] = args;
  if (!input || !mode) {
    console.error(`Usage:
  Trim (remove uniform borders):
    node .cursor/skills/crop-image/scripts/crop-image.js <input> trim [output] [--threshold N] [--padding N]

  Crop (extract region):
    node .cursor/skills/crop-image/scripts/crop-image.js <input> crop <left> <top> <width> <height> [output]

Examples:
  node .cursor/skills/crop-image/scripts/crop-image.js logo.png trim --threshold 15
  node .cursor/skills/crop-image/scripts/crop-image.js logo.png trim output.png --padding 20
  node .cursor/skills/crop-image/scripts/crop-image.js logo.png crop 100 50 800 400`);
    process.exit(1);
  }

  const resolvedInput = path.isAbsolute(input) ? input : path.resolve(process.cwd(), input);
  if (!fs.existsSync(resolvedInput)) {
    console.error("Error: Input file not found:", resolvedInput);
    process.exit(1);
  }

  const dir = path.dirname(resolvedInput);
  const base = path.basename(resolvedInput, path.extname(resolvedInput));
  const ext = path.extname(resolvedInput);

  if (mode === "trim") {
    const output = rest[0] ?? path.join(dir, `${base}-trimmed${ext}`);
    const outputPath = path.isAbsolute(output) ? output : path.resolve(process.cwd(), output);
    await trimImage(resolvedInput, outputPath, {
      threshold: opts.threshold,
      padding: opts.padding,
    });
    console.log("Trimmed:", outputPath);
  } else if (mode === "crop") {
    const [left, top, width, height] = rest;
    if (!left || !top || !width || !height) {
      console.error("Error: crop requires left, top, width, height");
      process.exit(1);
    }
    const output = rest[4] ?? path.join(dir, `${base}-cropped${ext}`);
    await cropImage(resolvedInput, path.isAbsolute(output) ? output : path.resolve(process.cwd(), output), left, top, width, height);
    console.log("Cropped:", output);
  } else {
    console.error("Error: mode must be 'trim' or 'crop'");
    process.exit(1);
  }
}

main().catch((err) => {
  console.error("Error:", err.message);
  process.exit(1);
});
