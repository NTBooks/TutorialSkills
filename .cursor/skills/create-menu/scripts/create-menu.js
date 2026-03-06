#!/usr/bin/env node
/**
 * Create a branded Shamrock Cakes menu HTML document.
 * A4 sized, with logo, border, and menu items.
 *
 * Usage: node create-menu.js [output-path]
 *        node create-menu.js --menu menu.json [output-path]
 */

import fs from "node:fs";
import path from "node:path";

const ROOT = process.env.PROJECT_ROOT || process.env.WORKSPACE_ROOT || process.cwd();
const ASSETS = path.join(ROOT, "assets");
const MENUS_DIR = path.join(ROOT, "menus");

const DEFAULT_MENU = {
  items: [
    { name: "Bailey's Cake", price: 15 },
    { name: "Vanilla Cupcake", price: 5 },
    { name: "Chocolate Cupcake", price: 5 },
    { name: "Mint Chocolate Cupcake", price: 5 },
    { name: "Coffee", price: 4 },
  ],
};

function parseArgs(args) {
  const result = { output: null, menu: null };
  for (let i = 0; i < args.length; i++) {
    if (args[i] === "--menu" && args[i + 1]) {
      result.menu = args[++i];
    } else if (!args[i].startsWith("--")) {
      result.output = args[i];
    }
  }
  return result;
}

function loadMenu(menuPath) {
  const resolved = path.isAbsolute(menuPath) ? menuPath : path.resolve(process.cwd(), menuPath);
  const raw = fs.readFileSync(resolved, "utf-8");
  return JSON.parse(raw);
}

function formatPrice(n) {
  return `$${n}`;
}

function buildHtml(menu, logoRelativePath) {
  const title = menu.title ?? "Today's Menu";
  const subtitle = menu.subtitle ?? "Fresh-baked cakes for every occasion";
  const itemsHtml = menu.items
    .map((item) => {
      let priceHtml = "";
      if (item.price != null) {
        priceHtml =
          typeof item.price === "number"
            ? `<span class="item-price">${formatPrice(item.price)}</span>`
            : `<span class="item-price">${escapeHtml(String(item.price))}</span>`;
      }
      return `
    <li class="menu-item">
      <span class="item-name">${escapeHtml(item.name)}</span>${priceHtml}
    </li>`;
    })
    .join("");

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Shamrock Cakes — ${escapeHtml(title)}</title>
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Lora:ital,wght@0,400;0,700;1,400&family=Playfair+Display:wght@400;500;600;700&display=swap" rel="stylesheet">
  <style>
    @page { size: A4; margin: 0; }
    * { box-sizing: border-box; }
    html, body {
      margin: 0;
      padding: 0;
      width: 210mm;
      min-height: 297mm;
      font-family: 'Lora', Georgia, serif;
      font-size: 14px;
      color: #1A1A1A;
      background: #FFFFFF;
    }
    .page {
      width: 210mm;
      min-height: 297mm;
      padding: 25mm;
      position: relative;
      border: 3px solid #145637;
      margin: 0 auto;
      background: linear-gradient(to bottom, #FFFFFF 0%, #fafaf8 100%);
    }
    .page::before {
      content: '';
      position: absolute;
      top: 8px; left: 8px; right: 8px; bottom: 8px;
      border: 1px solid #C79C2F;
      pointer-events: none;
    }
    .header {
      text-align: center;
      margin-bottom: 24px;
    }
    .logo {
      max-width: 280px;
      height: auto;
      display: block;
      margin: 0 auto 8px;
    }
    .title {
      font-family: 'Playfair Display', Georgia, serif;
      font-size: 22px;
      font-weight: 600;
      color: #145637;
      margin: 0;
      letter-spacing: 0.05em;
    }
    .subtitle {
      font-size: 12px;
      color: #666;
      margin-top: 4px;
    }
    .menu-list {
      list-style: none;
      padding: 0;
      margin: 32px 0 0;
      max-width: 320px;
      margin-left: auto;
      margin-right: auto;
    }
    .menu-item {
      display: flex;
      justify-content: space-between;
      align-items: baseline;
      padding: 12px 0;
      border-bottom: 1px dashed rgba(20, 86, 55, 0.3);
      font-size: 16px;
    }
    .menu-item:last-child { border-bottom: none; }
    .item-name { font-family: 'Lora', Georgia, serif; }
    .item-price {
      font-family: 'Playfair Display', Georgia, serif;
      font-weight: 600;
      color: #C79C2F;
      margin-left: 16px;
    }
    .price-fixed {
      text-align: center;
      font-family: 'Playfair Display', Georgia, serif;
      font-weight: 600;
      color: #145637;
      font-size: 20px;
      margin: 24px 0 16px;
    }
    .reservation-note {
      text-align: center;
      font-size: 14px;
      color: #145637;
      margin-top: 20px;
      font-weight: 600;
    }
    .footer {
      position: absolute;
      bottom: 25mm;
      left: 25mm;
      right: 25mm;
      text-align: center;
      font-size: 11px;
      color: #888;
    }
    @media print {
      html, body { margin: 0; padding: 0; }
      .page { box-shadow: none; }
    }
  </style>
</head>
<body>
  <div class="page">
    <header class="header">
      <img class="logo" src="${escapeHtml(logoRelativePath)}" alt="Shamrock Cakes">
      <h1 class="title">${escapeHtml(title)}</h1>
      <p class="subtitle">${escapeHtml(subtitle)}</p>
    </header>
    <ul class="menu-list">${itemsHtml}
    </ul>${typeof menu.fixedPrice === "number" ? `
    <p class="price-fixed">$${menu.fixedPrice} per person — Price fixed</p>` : ""}${menu.reservationNote ? `
    <p class="reservation-note">${escapeHtml(menu.reservationNote)}</p>` : ""}
    <footer class="footer">
      Shamrock Cakes — Thank you for your order
    </footer>
  </div>
</body>
</html>`;
}

function escapeHtml(str) {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

async function main() {
  const args = parseArgs(process.argv.slice(2));
  let menu = DEFAULT_MENU;
  if (args.menu) {
    menu = loadMenu(args.menu);
  }

  let outputPath = args.output;
  if (!outputPath) {
    const date = new Date().toISOString().slice(0, 10).replace(/-/g, "");
    const filename = `todays-menu-${date}.html`;
    if (!fs.existsSync(MENUS_DIR)) {
      fs.mkdirSync(MENUS_DIR, { recursive: true });
    }
    outputPath = path.join(MENUS_DIR, filename);
  }
  outputPath = path.isAbsolute(outputPath) ? outputPath : path.resolve(process.cwd(), outputPath);

  const outputDir = path.dirname(outputPath);
  const logoPath = path.join(ASSETS, "shamrock-cakes-logo-horizontal.jpg");
  if (!fs.existsSync(logoPath)) {
    console.error("Error: Logo not found at", logoPath);
    process.exit(1);
  }

  const logoRelative = path.relative(outputDir, logoPath).replace(/\\/g, "/");
  const html = buildHtml(menu, logoRelative);
  fs.writeFileSync(outputPath, html, "utf-8");
  console.log("Created:", outputPath);
}

main().catch((err) => {
  console.error("Error:", err.message);
  process.exit(1);
});
