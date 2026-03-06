#!/usr/bin/env node
/**
 * Generate images from text prompts using Gemini Nano Banana Pro (gemini-3-pro-image-preview).
 * Output saved to gen-images/ folder at project root.
 *
 * Usage: node .cursor/skills/generate-images/scripts/generate-image.js "Your image prompt here"
 */

import "dotenv/config";
import { GoogleGenAI } from "@google/genai";
import fs from "node:fs";
import path from "node:path";

const ROOT = process.env.PROJECT_ROOT || process.env.WORKSPACE_ROOT || process.cwd();
const OUTPUT_DIR = path.join(ROOT, "gen-images");

async function generateImage(prompt) {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error("GEMINI_API_KEY is required. Add it to .env");
  }

  const ai = new GoogleGenAI({ apiKey });

  const response = await ai.models.generateContent({
    model: "gemini-3-pro-image-preview",
    contents: prompt,
    config: {
      responseModalities: ["TEXT", "IMAGE"],
    },
  });

  const candidates = response.candidates ?? [];
  const savedPaths = [];

  for (const candidate of candidates) {
    const parts = candidate.content?.parts ?? [];
    for (const part of parts) {
      const inlineData = part.inlineData ?? part;
      const data = inlineData.data ?? inlineData.imageBytes;
      const mimeType = inlineData.mimeType ?? "image/png";

      if (!data) continue;

      const ext = mimeType === "image/jpeg" || mimeType === "image/jpg" ? "jpg" : "png";
      const timestamp = new Date().toISOString().replace(/[-:]/g, "").slice(0, 15);
      const filename = `gen-${timestamp}.${ext}`;

      if (!fs.existsSync(OUTPUT_DIR)) {
        fs.mkdirSync(OUTPUT_DIR, { recursive: true });
      }

      const outPath = path.join(OUTPUT_DIR, filename);
      const buffer = Buffer.from(data, typeof data === "string" ? "base64" : undefined);
      fs.writeFileSync(outPath, buffer);
      savedPaths.push(outPath);
    }
  }

  return savedPaths;
}

async function main() {
  const prompt = process.argv.slice(2).join(" ").trim();
  if (!prompt) {
    console.error("Usage: node .cursor/skills/generate-images/scripts/generate-image.js \"Your image prompt\"");
    process.exit(1);
  }

  try {
    const paths = await generateImage(prompt);
    if (paths.length === 0) {
      console.error("No images were generated. The model may have returned text only or blocked the request.");
      process.exit(1);
    }
    console.log("Saved:", paths.join(", "));
  } catch (err) {
    console.error("Error:", err.message);
    process.exit(1);
  }
}

main();
