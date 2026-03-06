#!/usr/bin/env node
/**
 * Replace AI-generated/restyled logo in an image with the official Shamrock Cakes horizontal logo.
 * 1. Backs up original to backup/
 * 2. Identifies logo region via AI vision
 * 3. Erases the region via AI edit
 * 4. Removes white background from logo (makes transparent)
 * 5. Overlays logo scaled to CONTAIN within the detected rectangle (centered)
 *
 * Usage: node replace-logo.js <image-path> [--logo path] [--output path] [--backup-dir path] [--bbox l,t,w,h] [--threshold N] [--regenerate]
 */

import "dotenv/config";
import { GoogleGenAI } from "@google/genai";
import sharp from "sharp";
import fs from "node:fs";
import path from "node:path";
import os from "node:os";
import { fileURLToPath } from "node:url";
import { spawnSync } from "node:child_process";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = process.env.PROJECT_ROOT || process.env.WORKSPACE_ROOT || process.cwd();
const ASSETS = path.join(ROOT, "assets");
const BACKUP_DIR = path.join(ROOT, "backup");
const TEMP_DIR = path.join(os.tmpdir(), "cursor-skills", "logo-replacement");
const DEFAULT_LOGO = path.join(ASSETS, "shamrock-cakes-logo-horizontal.jpg");

function findSiblingSkillScript(skillName, scriptName) {
  const scriptPath = path.join(__dirname, "..", "..", skillName, "scripts", scriptName);
  return fs.existsSync(scriptPath) ? scriptPath : null;
}

function parseArgs(args) {
  const result = { image: null, logo: DEFAULT_LOGO, output: null, backupDir: BACKUP_DIR, bbox: null, threshold: 240, regenerate: false };
  for (let i = 0; i < args.length; i++) {
    if (args[i] === "--logo" && args[i + 1]) result.logo = args[++i];
    else if (args[i] === "--output" && args[i + 1]) result.output = args[++i];
    else if (args[i] === "--backup-dir" && args[i + 1]) result.backupDir = args[++i];
    else if (args[i] === "--threshold" && args[i + 1]) result.threshold = Number(args[++i]);
    else if (args[i] === "--regenerate") result.regenerate = true;
    else if (args[i] === "--bbox" && args[i + 1]) {
      const [left, top, width, height] = args[++i].split(",").map(Number);
      result.bbox = { left, top, width, height };
    } else if (!args[i].startsWith("--")) result.image = args[i];
  }
  return result;
}

function resolvePath(p, base = ROOT) {
  return path.isAbsolute(p) ? p : path.resolve(base, p);
}

function getMimeType(filePath) {
  const ext = path.extname(filePath).toLowerCase();
  if (ext === ".jpg" || ext === ".jpeg") return "image/jpeg";
  if (ext === ".png") return "image/png";
  return "image/jpeg";
}

async function backupImage(imagePath, backupDir) {
  if (!fs.existsSync(backupDir)) fs.mkdirSync(backupDir, { recursive: true });
  const base = path.basename(imagePath, path.extname(imagePath));
  const ext = path.extname(imagePath);
  const timestamp = new Date().toISOString().replace(/[-:]/g, "").slice(0, 15);
  const backupPath = path.join(backupDir, `${base}-${timestamp}${ext}`);
  fs.copyFileSync(imagePath, backupPath);
  console.log("Backed up to:", backupPath);
  return backupPath;
}

async function detectLogoRegion(imagePath) {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) throw new Error("GEMINI_API_KEY required in .env");

  const resolved = resolvePath(imagePath);
  if (!fs.existsSync(resolved)) throw new Error(`Image not found: ${resolved}`);

  const meta = await sharp(resolved).metadata();
  const width = meta.width ?? 0;
  const height = meta.height ?? 0;

  const buffer = fs.readFileSync(resolved);
  const base64 = buffer.toString("base64");
  const mimeType = getMimeType(resolved);

  const ai = new GoogleGenAI({ apiKey });
  const response = await ai.models.generateContent({
    model: "gemini-2.5-flash",
    contents: [
      {
        role: "user",
        parts: [
          { inlineData: { mimeType, data: base64 } },
          {
            text: `This image has a brand logo or "Shamrock Cakes" text in the top-left area. The image dimensions are ${width}x${height} pixels.

Identify the rectangular bounding box that contains the logo/brand text. Return ONLY valid JSON with no other text:
{"left": N, "top": N, "width": N, "height": N}

Where left, top, width, height are pixel integers. The region should tightly enclose the logo.`,
          },
        ],
      },
    ],
  });

  const text = response.candidates?.[0]?.content?.parts
    ?.filter((p) => p.text)
    .map((p) => p.text)
    .join("")
    ?.trim();

  if (!text) throw new Error("No bounding box returned from AI");

  const jsonMatch = text.match(/\{[\s\S]*\}/);
  const parsed = jsonMatch ? JSON.parse(jsonMatch[0]) : JSON.parse(text);
  const { left = 0, top = 0, width: w = 200, height: h = 80 } = parsed;
  return { left: Math.max(0, left), top: Math.max(0, top), width: Math.min(w, width - left), height: Math.min(h, height - top) };
}

async function eraseLogoRegion(imagePath, bbox) {
  const apiKey = process.env.GEMINI_API_KEY;
  const resolved = resolvePath(imagePath);
  const buffer = fs.readFileSync(resolved);
  const base64 = buffer.toString("base64");
  const mimeType = getMimeType(resolved);

  const ai = new GoogleGenAI({ apiKey });
  const response = await ai.models.generateContent({
    model: "gemini-3-pro-image-preview",
    contents: [
      {
        role: "user",
        parts: [
          { inlineData: { mimeType, data: base64 } },
          {
            text: `Remove the brand logo and "Shamrock Cakes" text from the top-left area of this image. Erase only that logo region and blend it naturally with the surrounding background (watercolor, gradient, or whatever the background is). Do not change any other part of the image. Output the edited image only.`,
          },
        ],
      },
    ],
    config: { responseModalities: ["TEXT", "IMAGE"] },
  });

  const candidates = response.candidates ?? [];
  for (const c of candidates) {
    for (const part of c.content?.parts ?? []) {
      const data = part.inlineData?.data ?? part.inlineData?.imageBytes;
      if (!data) continue;
      const ext = (part.inlineData?.mimeType ?? "").includes("jpeg") ? "jpg" : "png";
      if (!fs.existsSync(TEMP_DIR)) fs.mkdirSync(TEMP_DIR, { recursive: true });
      const outPath = path.join(TEMP_DIR, `logo-erased-${Date.now()}.${ext}`);
      fs.writeFileSync(outPath, Buffer.from(data, typeof data === "string" ? "base64" : undefined));
      return outPath;
    }
  }
  throw new Error("Erase step produced no image");
}

/**
 * Get or create background-removed logo. Uses background-removal skill if present; caches in temp.
 */
async function getLogoNoBg(logoPath, _threshold, regenerate) {
  const resolved = resolvePath(logoPath);
  const base = path.basename(resolved, path.extname(resolved));
  const cachePath = path.join(TEMP_DIR, `${base}-no-bg.png`);

  if (!regenerate && fs.existsSync(cachePath)) {
    return fs.readFileSync(cachePath);
  }

  const removeBgScript = findSiblingSkillScript("background-removal", "remove-background.js");
  if (!removeBgScript) {
    throw new Error("background-removal skill required. Install it as a sibling skill (e.g. .cursor/skills/background-removal/).");
  }

  if (!fs.existsSync(TEMP_DIR)) fs.mkdirSync(TEMP_DIR, { recursive: true });
  const result = spawnSync(
    process.execPath,
    [removeBgScript, resolved, cachePath, "--low", "3", "--high", "30", "--feather", "2.5"],
    { cwd: ROOT, stdio: "inherit" }
  );

  if (result.status !== 0) {
    throw new Error("Background removal failed");
  }

  return fs.readFileSync(cachePath);
}

/**
 * Overlay logo onto erased image. Logo has transparent background and is scaled to CONTAIN
 * within the detected rectangle (fit mode), centered.
 */
async function overlayLogo(erasedImagePath, logoNoBg, bbox, outputPath) {
  const logoMeta = await sharp(logoNoBg).metadata();
  const logoW = logoMeta.width ?? 1;
  const logoH = logoMeta.height ?? 1;
  const targetW = bbox.width;
  const targetH = bbox.height;

  const scale = Math.min(targetW / logoW, targetH / logoH);
  const scaledW = Math.round(logoW * scale);
  const scaledH = Math.round(logoH * scale);
  const offsetX = bbox.left + Math.floor((targetW - scaledW) / 2);
  const offsetY = bbox.top + Math.floor((targetH - scaledH) / 2);

  const resizedLogo = await sharp(logoNoBg).resize(scaledW, scaledH).toBuffer();

  await sharp(resolvePath(erasedImagePath))
    .composite([{ input: resizedLogo, left: offsetX, top: offsetY }])
    .toFile(outputPath);
}

async function main() {
  const { image, logo, output, backupDir, bbox: manualBbox, threshold, regenerate } = parseArgs(process.argv.slice(2));
  if (!image) {
    console.error("Usage: node replace-logo.js <image-path> [--logo path] [--output path] [--backup-dir path] [--bbox left,top,width,height] [--threshold N] [--regenerate]");
    process.exit(1);
  }

  const imagePath = resolvePath(image);
  if (!fs.existsSync(imagePath)) {
    console.error("Image not found:", imagePath);
    process.exit(1);
  }

  const logoPath = resolvePath(logo);
  if (!fs.existsSync(logoPath)) {
    console.error("Logo not found:", logoPath);
    process.exit(1);
  }

  const backupResolved = resolvePath(backupDir);
  await backupImage(imagePath, backupResolved);

  let bbox;
  if (manualBbox) {
    bbox = manualBbox;
    console.log("Using manual region:", bbox);
  } else {
    console.log("Detecting logo region...");
    bbox = await detectLogoRegion(imagePath);
    console.log("Region:", bbox);
  }

  console.log("Erasing AI-generated logo...");
  const erasedPath = await eraseLogoRegion(imagePath, bbox);

  const outputPath = output ? resolvePath(output) : imagePath;
  const logoNoBg = await getLogoNoBg(logoPath, threshold, regenerate);
  console.log("Overlaying logo (contain mode, centered in rectangle)...");
  await overlayLogo(erasedPath, logoNoBg, bbox, outputPath);

  try {
    fs.unlinkSync(erasedPath);
  } catch (_) {}

  console.log("Done:", outputPath);
}

main().catch((err) => {
  console.error("Error:", err.message);
  process.exit(1);
});
