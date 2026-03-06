#!/usr/bin/env node
/**
 * Edit existing images using Gemini Nano Banana Pro (gemini-3-pro-image-preview).
 * Takes an image file and a text prompt describing the desired modifications.
 * Output saved to gen-images/ folder at project root.
 *
 * Usage: node .cursor/skills/generate-images/scripts/edit-image.js <image-path> "Your edit prompt here"
 */

import "dotenv/config";
import { GoogleGenAI } from "@google/genai";
import fs from "node:fs";
import path from "node:path";

const ROOT = process.env.PROJECT_ROOT || process.env.WORKSPACE_ROOT || process.cwd();
const OUTPUT_DIR = path.join(ROOT, "gen-images");

function getMimeType(filePath) {
  const ext = path.extname(filePath).toLowerCase();
  if (ext === ".jpg" || ext === ".jpeg") return "image/jpeg";
  if (ext === ".png") return "image/png";
  if (ext === ".webp") return "image/webp";
  return "image/png";
}

async function editImage(imagePath, prompt) {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error("GEMINI_API_KEY is required. Add it to .env");
  }

  const resolvedPath = path.isAbsolute(imagePath) ? imagePath : path.resolve(ROOT, imagePath);
  if (!fs.existsSync(resolvedPath)) {
    throw new Error(`Image not found: ${resolvedPath}`);
  }

  const imageBuffer = fs.readFileSync(resolvedPath);
  const base64Data = imageBuffer.toString("base64");
  const mimeType = getMimeType(resolvedPath);

  const ai = new GoogleGenAI({ apiKey });

  const response = await ai.models.generateContent({
    model: "gemini-3-pro-image-preview",
    contents: [
      {
        role: "user",
        parts: [
          {
            inlineData: {
              mimeType,
              data: base64Data,
            },
          },
          {
            text: `Edit this image according to these instructions. Keep the overall design and composition. Output the edited image only.\n\n${prompt}`,
          },
        ],
      },
    ],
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
      const partMimeType = inlineData.mimeType ?? "image/png";

      if (!data) continue;

      const ext = partMimeType === "image/jpeg" || partMimeType === "image/jpg" ? "jpg" : "png";
      const timestamp = new Date().toISOString().replace(/[-:]/g, "").slice(0, 15);
      const filename = `edit-${timestamp}.${ext}`;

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
  const args = process.argv.slice(2);
  if (args.length < 2) {
    console.error('Usage: node .cursor/skills/generate-images/scripts/edit-image.js <image-path> "Your edit prompt"');
    process.exit(1);
  }

  const [imagePath, ...promptParts] = args;
  const prompt = promptParts.join(" ").trim();

  try {
    const paths = await editImage(imagePath, prompt);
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
