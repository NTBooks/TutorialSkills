#!/usr/bin/env node
/**
 * Sample colors from the Shamrock Cakes logo to extract actual brand colors.
 * Outputs hex and RGB for use in brand guidelines.
 *
 * Usage: node .cursor/skills/brand-style-guide/scripts/sample-logo-colors.js [logo-path]
 */

import sharp from "sharp";
import path from "node:path";

const ROOT = process.env.PROJECT_ROOT || process.env.WORKSPACE_ROOT || process.cwd();
const DEFAULT_LOGO = path.join(ROOT, "assets", "shamrock-cakes-logo-1080x1080.jpg");

function rgbToHex(r, g, b) {
  return "#" + [r, g, b].map((x) => x.toString(16).padStart(2, "0")).join("").toUpperCase();
}

function isGoldLike(r, g, b) {
  const sum = r + g + b;
  if (sum < 200 || sum > 750) return false; // exclude very dark and near-white
  if (r > 245 && g > 245 && b > 245) return false; // exclude white
  if (g > r + 30) return false; // exclude green (emerald)
  if (b > r || b > g) return false; // gold has low blue
  return r > 120 && g > 80 && r >= g * 0.7; // yellowish/golden
}

function isEmeraldLike(r, g, b) {
  if (r + g + b < 80 || r + g + b > 400) return false;
  if (g < r + 20 || g < b + 20) return false; // green dominant
  return g > 60 && r < 80 && b < 60; // forest/emerald green
}

async function sampleColors(imagePath) {
  const { data, info } = await sharp(imagePath)
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });

  const { width, height, channels } = info;
  const goldPixels = [];
  const emeraldPixels = [];

  for (let y = Math.floor(height * 0.2); y < Math.floor(height * 0.8); y += 2) {
    for (let x = Math.floor(width * 0.2); x < Math.floor(width * 0.8); x += 2) {
      const i = (y * width + x) * channels;
      const r = data[i];
      const g = data[i + 1];
      const b = data[i + 2];

      if (isGoldLike(r, g, b)) goldPixels.push([r, g, b]);
      if (isEmeraldLike(r, g, b)) emeraldPixels.push([r, g, b]);
    }
  }

  const avg = (pixels) => {
    if (pixels.length === 0) return null;
    const sum = pixels.reduce(
      (acc, p) => [acc[0] + p[0], acc[1] + p[1], acc[2] + p[2]],
      [0, 0, 0]
    );
    return sum.map((s) => Math.round(s / pixels.length));
  };

  const gold = avg(goldPixels);
  const emerald = avg(emeraldPixels);

  return {
    gold: gold ? { rgb: gold, hex: rgbToHex(...gold), sampleCount: goldPixels.length } : null,
    emerald: emerald ? { rgb: emerald, hex: rgbToHex(...emerald), sampleCount: emeraldPixels.length } : null,
  };
}

async function main() {
  const imagePath = process.argv[2] ?? DEFAULT_LOGO;
  const resolved = path.isAbsolute(imagePath) ? imagePath : path.resolve(ROOT, imagePath);

  const colors = await sampleColors(resolved);
  console.log(JSON.stringify(colors, null, 2));

  if (colors.gold) {
    console.log("\nGold (from logo):", colors.gold.hex, "RGB", colors.gold.rgb.join(", "));
  }
  if (colors.emerald) {
    console.log("Emerald (from logo):", colors.emerald.hex, "RGB", colors.emerald.rgb.join(", "));
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
