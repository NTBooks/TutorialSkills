#!/usr/bin/env node
/**
 * Create a professional Brand Style Guide image for designers.
 * Uses sharp to composite actual logo assets, color specs, and typography.
 *
 * Usage: node .cursor/skills/brand-style-guide/scripts/create-style-guide.js [output]
 */

import sharp from "sharp";
import path from "node:path";
import fs from "node:fs";

const ROOT = process.env.PROJECT_ROOT || process.env.WORKSPACE_ROOT || process.cwd();
const ASSETS = path.join(ROOT, "assets");

const WIDTH = 1400;
const HEIGHT = 2000;
const PADDING = 60;
const SECTION_GAP = 50;

function createSectionSvg(title, width = 600) {
  const escaped = title.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  return Buffer.from(`
    <svg width="${width}" height="50" xmlns="http://www.w3.org/2000/svg">
      <text x="0" y="28" font-family="Georgia, serif" font-size="18" font-weight="bold" fill="#1A1A1A">${escaped}</text>
    </svg>
  `);
}

function createTextSvg(text, fontSize = 14, color = "#1A1A1A", width = 1200) {
  const escaped = text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  return Buffer.from(`
    <svg width="${width}" height="60" xmlns="http://www.w3.org/2000/svg">
      <text x="0" y="28" font-family="Georgia, serif" font-size="${fontSize}" fill="${color}">${escaped}</text>
    </svg>
  `);
}

async function createColorSwatch(r, g, b, size = 80) {
  return sharp({
    create: { width: size, height: size, channels: 3, background: { r, g, b } },
  })
    .png()
    .toBuffer();
}

async function createColorSwatchWithLabel(name, hex, rgb, size = 80) {
  const [r, g, b] = rgb.split(", ").map(Number);
  const swatch = await sharp({
    create: { width: size, height: size, channels: 3, background: { r, g, b } },
  })
    .png()
    .toBuffer();

  const label = Buffer.from(`
    <svg width="400" height="80" xmlns="http://www.w3.org/2000/svg">
      <text x="0" y="22" font-family="Georgia, serif" font-size="14" font-weight="bold" fill="#1A1A1A">${name}</text>
      <text x="0" y="44" font-family="Georgia, serif" font-size="12" fill="#1A1A1A">${hex}</text>
      <text x="0" y="62" font-family="Georgia, serif" font-size="11" fill="#666">RGB ${rgb}</text>
    </svg>
  `);

  return { swatch, label };
}

async function main() {
  const output = process.argv[2] ?? path.join(ASSETS, "shamrock-cakes-style-guide.png");

  const primaryPath = path.join(ASSETS, "shamrock-cakes-logo-1080x1080.jpg");
  const horizontalPath = path.join(ASSETS, "shamrock-cakes-logo-horizontal.jpg");
  const singleColorPath = path.join(ASSETS, "shamrock-cakes-logo-single-color.jpg");

  if (!fs.existsSync(primaryPath) || !fs.existsSync(horizontalPath) || !fs.existsSync(singleColorPath)) {
    console.error("Error: Logo files not found in assets/");
    process.exit(1);
  }

  const primaryLogo = await sharp(primaryPath).resize(220, 220).toBuffer();
  const horizontalLogo = await sharp(horizontalPath).resize(400, 120).toBuffer();
  const singleColorLogo = await sharp(singleColorPath).resize(220, 220).toBuffer();

  const emeraldData = await createColorSwatchWithLabel("Emerald", "#145637", "20, 86, 55");
  const goldData = await createColorSwatchWithLabel("Gold", "#C79C2F", "199, 156, 47");

  const composites = [];
  let y = PADDING;

  const titleSvg = createTextSvg("Shamrock Cakes — Brand Style Guide", 28, "#145637", 800);
  composites.push({
    input: await sharp(titleSvg).png().toBuffer(),
    left: PADDING,
    top: y,
  });
  y += 70;

  const subtitleSvg = createTextSvg("For designers creating marketing materials", 14, "#666", 600);
  composites.push({
    input: await sharp(subtitleSvg).png().toBuffer(),
    left: PADDING,
    top: y,
  });
  y += 50;

  y += SECTION_GAP;
  const logoSectionSvg = createSectionSvg("Logo Usage");
  composites.push({
    input: await sharp(logoSectionSvg).png().toBuffer(),
    left: PADDING,
    top: y,
  });
  y += 70;

  const primaryLabelSvg = createTextSvg("Primary — Full color", 12, "#666", 300);
  const horizontalLabelSvg = createTextSvg("Horizontal — Headers, banners", 12, "#666", 300);
  const singleLabelSvg = createTextSvg("Single color — Print, embroidery", 12, "#666", 300);

  composites.push({ input: primaryLogo, left: PADDING, top: y });
  composites.push({ input: await sharp(primaryLabelSvg).png().toBuffer(), left: PADDING, top: y + 230 });
  composites.push({ input: horizontalLogo, left: PADDING + 280, top: y + 50 });
  composites.push({ input: await sharp(horizontalLabelSvg).png().toBuffer(), left: PADDING + 280, top: y + 180 });
  composites.push({ input: singleColorLogo, left: PADDING + 720, top: y });
  composites.push({ input: await sharp(singleLabelSvg).png().toBuffer(), left: PADDING + 720, top: y + 230 });
  y += 300;

  y += SECTION_GAP;
  const colorSectionSvg = createSectionSvg("Color Palette");
  composites.push({
    input: await sharp(colorSectionSvg).png().toBuffer(),
    left: PADDING,
    top: y,
  });
  y += 70;

  composites.push({ input: emeraldData.swatch, left: PADDING, top: y });
  composites.push({
    input: await sharp(emeraldData.label).png().toBuffer(),
    left: PADDING + 100,
    top: y + 15,
  });
  composites.push({ input: goldData.swatch, left: PADDING + 350, top: y });
  composites.push({
    input: await sharp(goldData.label).png().toBuffer(),
    left: PADDING + 450,
    top: y + 15,
  });
  y += 120;

  y += SECTION_GAP;
  const typoSectionSvg = createSectionSvg("Typography");
  composites.push({
    input: await sharp(typoSectionSvg).png().toBuffer(),
    left: PADDING,
    top: y,
  });
  y += 70;

  const playfairLabelSvg = createTextSvg("Playfair Display — Headlines, wordmark", 12, "#666", 500);
  const playfairSampleSvg = createTextSvg("Shamrock Cakes", 32, "#145637", 400);
  const loraLabelSvg = createTextSvg("Lora — Body copy, descriptions", 12, "#666", 500);
  const loraSampleSvg = createTextSvg("Fresh-baked cakes for every occasion.", 18, "#1A1A1A", 600);

  composites.push({ input: await sharp(playfairLabelSvg).png().toBuffer(), left: PADDING, top: y });
  y += 35;
  composites.push({ input: await sharp(playfairSampleSvg).png().toBuffer(), left: PADDING, top: y });
  y += 55;
  composites.push({ input: await sharp(loraLabelSvg).png().toBuffer(), left: PADDING, top: y });
  y += 35;
  composites.push({ input: await sharp(loraSampleSvg).png().toBuffer(), left: PADDING, top: y });
  y += 50;

  y += SECTION_GAP;
  const rulesSectionSvg = createSectionSvg("Logo Rules");
  composites.push({
    input: await sharp(rulesSectionSvg).png().toBuffer(),
    left: PADDING,
    top: y,
  });
  y += 70;

  const doSvg = createTextSvg("Do: White/light backgrounds • Maintain aspect ratio • Use provided files only", 12, "#666", 900);
  const dontSvg = createTextSvg("Don't: Stretch or skew • Add effects • Use other colors", 12, "#666", 900);
  composites.push({ input: await sharp(doSvg).png().toBuffer(), left: PADDING, top: y });
  y += 30;
  composites.push({ input: await sharp(dontSvg).png().toBuffer(), left: PADDING, top: y });

  const base = sharp({
    create: {
      width: WIDTH,
      height: HEIGHT,
      channels: 3,
      background: { r: 255, g: 255, b: 255 },
    },
  });

  await base.composite(composites).png().toFile(output);
  console.log("Created:", output);
}

main().catch((err) => {
  console.error("Error:", err.message);
  process.exit(1);
});
