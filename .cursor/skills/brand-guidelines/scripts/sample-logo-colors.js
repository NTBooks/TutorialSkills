#!/usr/bin/env node
/**
 * Sample primary and accent colors from a logo image.
 * Outputs hex and RGB for use in brand.json.
 *
 * Usage: node sample-logo-colors.js [logo-path]
 */

import sharp from "sharp";
import path from "node:path";

const ROOT = process.env.PROJECT_ROOT || process.env.WORKSPACE_ROOT || process.cwd();
const DEFAULT_LOGO = path.join(ROOT, "assets", "logo-1080x1080.jpg");

function rgbToHex(r, g, b) {
  return "#" + [r, g, b].map((x) => x.toString(16).padStart(2, "0")).join("").toUpperCase();
}

function isAccentLike(r, g, b) {
  const sum = r + g + b;
  if (sum < 200 || sum > 750) return false;
  if (r > 245 && g > 245 && b > 245) return false;
  if (g > r + 30) return false;
  if (b > r || b > g) return false;
  return r > 120 && g > 80 && r >= g * 0.7;
}

function isPrimaryLike(r, g, b) {
  if (r + g + b < 80 || r + g + b > 400) return false;
  if (g < r + 20 || g < b + 20) return false;
  return g > 60 && r < 80 && b < 60;
}

async function sampleColors(imagePath) {
  const { data, info } = await sharp(imagePath)
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });

  const { width, height, channels } = info;
  const accentPixels = [];
  const primaryPixels = [];

  for (let y = Math.floor(height * 0.2); y < Math.floor(height * 0.8); y += 2) {
    for (let x = Math.floor(width * 0.2); x < Math.floor(width * 0.8); x += 2) {
      const i = (y * width + x) * channels;
      const r = data[i];
      const g = data[i + 1];
      const b = data[i + 2];

      if (isAccentLike(r, g, b)) accentPixels.push([r, g, b]);
      if (isPrimaryLike(r, g, b)) primaryPixels.push([r, g, b]);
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

  const accent = avg(accentPixels);
  const primary = avg(primaryPixels);

  return {
    accent: accent ? { rgb: accent, hex: rgbToHex(...accent), sampleCount: accentPixels.length } : null,
    primary: primary ? { rgb: primary, hex: rgbToHex(...primary), sampleCount: primaryPixels.length } : null,
  };
}

async function main() {
  const imagePath = process.argv[2] ?? DEFAULT_LOGO;
  const resolved = path.isAbsolute(imagePath) ? imagePath : path.resolve(ROOT, imagePath);

  const colors = await sampleColors(resolved);
  console.log(JSON.stringify(colors, null, 2));

  if (colors.primary) {
    console.log("\nPrimary (from logo):", colors.primary.hex, "RGB", colors.primary.rgb.join(", "));
  }
  if (colors.accent) {
    console.log("Accent (from logo):", colors.accent.hex, "RGB", colors.accent.rgb.join(", "));
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
