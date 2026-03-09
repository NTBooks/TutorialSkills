# Bypass-Fetch

Retrieves public web content reliably. Mimics a real browser to avoid basic bot-blocks, retries on failure, and **never throws** — it always returns a structured result object.

## Features
- Automatic fallback between `node-fetch`, `axios`, and headless **puppeteer** (for Cloudflare and other JavaScript-based checks).
- Retries with exponential backoff.
- URL-keyed disk cache.
- Hard 10-second timeout.
- Never throws, always returns a structured result.

## Cloudflare and JavaScript checks

Sites that use **Cloudflare** or similar protections often block plain HTTP clients. This skill can get around those **JavaScript challenges** by falling back to **puppeteer**: a real headless Chromium browser runs the page’s JS (including challenge scripts), then the skill returns the rendered content. That only happens when `node-fetch` and `axios` fail or are blocked.

**Tradeoff:** Puppeteer is a **heavy, external dependency**. It downloads and installs a full Chromium binary (~150–300 MB), adds significant install time and disk use, and each puppeteer run has noticeable startup cost (several seconds). Use it only when you need to bypass JS/Cloudflare; otherwise the skill works with the lighter `node-fetch` and `axios` only.

## Installation

Core dependencies (`node-fetch`, `axios`) are in the project `package.json` already.

**Optional — Puppeteer (heavy):** Install only if you need to bypass Cloudflare or other JavaScript-based bot checks:

```sh
pnpm add puppeteer
pnpm approve-builds
```

Without puppeteer, the skill still works for normal pages using `node-fetch` and `axios`.

## Quick Start

```js
import fetchPage from './index.js';

const result = await fetchPage('https://example.com');

if (result.ok) {
  console.log(result.html);   // full HTML string (or null if not HTML)
  console.log(result.json);   // parsed JSON (or null if not JSON)
  console.log(result.text);   // raw body text, always present
  console.log(result.cached); // true if the result came from disk cache
} else {
  console.error(result.error); // human-readable failure reason
}
```

## API

### `fetchPage(url, options?)`

| Parameter | Type | Default | Description |
|---|---|---|---|
| `url` | `string` | — | The URL to fetch |
| `options.timeout` | `number` | `8000` | Milliseconds per attempt (automatically below hard limit) |
| `options.retries` | `number` | `3` | Total attempts before giving up |
| `options.retryDelay` | `number` | `500` | Base ms between retries (doubles each round) |
| `options.headers` | `object` | `{}` | Extra headers merged into the request |
| `options.verbose` | `boolean` | `false` | Log attempt info to stderr |
| `options.bodyOnly` | `boolean` | `false` | (Puppeteer) return `document.body.innerText` instead of full HTML |
| `options.noCache` | `boolean` | `false` | Skip cache entirely — no read and no write |

## Source

GitHub code for these skills can be browsed at: <https://github.com/NTBooks/TutorialSkills/tree/generic-skills/.cursor/skills>

## License
MIT (see `license.txt`)
