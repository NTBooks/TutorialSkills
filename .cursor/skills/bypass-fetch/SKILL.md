---
name: bypass-fetch
description: Fetch the content of any public URL with browser-like headers, automatic fallback between node-fetch, axios, and headless puppeteer (Cloudflare / JS-rendered page support). Retries with exponential backoff, URL-keyed disk cache, hard 10-second timeout, never throws, always returns a structured result.
license: MIT
metadata:
  author: TutorialGuy
  version: "0.1.0"
  tags: utility, fetch
---

# bypass-fetch Skill

Retrieves public web content reliably across all LLMs. Mimics a real browser to avoid basic bot-blocks, retries on failure, and **never throws** — it always returns a structured result object.

## Installation

Core dependencies (`node-fetch`, `axios`) are in `package.json` already.
The **puppeteer fallback** requires Chromium, which must be installed once with npx:

```sh
npx puppeteer install
```

Skip this if you don't need JavaScript-rendered page support; the skill still works with node-fetch and axios.

## When to Use

- Reading web pages, articles, APIs, or RSS feeds
- Downloading HTML to extract data
- Checking if a URL is reachable
- Any task requiring HTTP GET of a public resource

## Quick Start

```js
import fetchPage from './skills/bypass-fetch/index.js';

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

### Return Value

```ts
{
  ok: boolean,          // true if a 2xx response was received
  status: number|null,  // HTTP status code, or null if no response
  url: string,          // final URL after redirects
  html: string|null,    // body if content-type is HTML, else null
  text: string,         // raw body text
  json: any,            // parsed JSON if available, else null
  headers: object,      // response headers
  error: string|null,   // failure reason on ok=false, else null
  attempts: number,     // how many attempts were made
  strategy: string|null,// 'node-fetch' | 'axios' | 'puppeteer' | null
  cached: boolean,      // true when the result was served from disk cache
  // Only present on a cache-pending sentinel:
  cacheHit?: boolean,   // true when a cache exists but no decision was made
  cachedAt?: string,    // ISO timestamp of when the cache was written
  message?: string,     // human-readable instruction to re-run with -y or -n
}
```

## How It Works

1. **Cache check** — Before fetching, the skill looks in `skills/bypass-fetch/.cache/` for a previously saved result for that URL. If a hit is found:
   - **`-y` / `--cache=y` flag** in `process.argv`: cache is used immediately.
   - **`-n` / `--cache=n` flag** in `process.argv`: cache is deleted and a fresh fetch is performed.
   - **No flag**: the skill returns immediately with `{ ok: false, cacheHit: true, message: '...' }` so the agent knows to re-invoke with `-y` or `-n`.
   - Use `options.noCache = true` to bypass the cache entirely (no read, no write).
2. **Attempt 1 — `node-fetch`** with a randomised browser `User-Agent`, realistic `sec-fetch-*` / `sec-ch-ua` headers, gzip/brotli decompression, and an 8-second abort signal.
3. **Attempt 2 — `axios`** if the first try times out, throws, or returns a bot-block status (403 / 429 / 503) or body containing "captcha", "cloudflare", or "access denied". Uses a different TLS stack and tolerates self-signed certs.
4. **Attempt 3+ — `puppeteer`** (headless Chromium) as a last resort. Executes JavaScript fully — defeats Cloudflare JS challenges, bot checks, and other JS-rendered gating. Fires navigation and grabs content after 4 s, then SIGKILLs immediately to prevent hanging.
5. **Hard 10-second global timeout** — The entire skill (all strategies combined) is race'd against a 10-second wall-clock timer. If nothing returns in time, the skill resolves with `{ ok: false, error: 'Hard timeout: ...' }`.
6. **Exponential backoff + jitter** between retries; honours `Retry-After` response headers.
7. On a **successful** fetch the result is saved to `.cache/` for future recall.

## Cache Details

- Cache files live in `skills/bypass-fetch/.cache/` (gitignore this folder).
- Each file is named by the SHA-256 hash of the URL.
- The JSON payload mirrors the full return value plus a `cachedAt` ISO timestamp.
- To clear all cache: `rm -rf skills/bypass-fetch/.cache`

## Examples

### Fetch an API endpoint (JSON)

```js
const { ok, json, error } = await fetchPage('https://api.github.com/repos/nicholasgasior/example');
if (ok && json) console.log(json.description);
```

### Fetch with custom headers and verbose logging

```js
const result = await fetchPage('https://example.com/private-ish', {
  headers: { Cookie: 'session=abc123' },
  verbose: true,
  retries: 5,
});
```

### Skip cache (always fetch fresh)

```js
const result = await fetchPage(url, { noCache: true });
```

### Safe fallback pattern for agents

```js
const result = await fetchPage(url);
if (!result.ok) {
  return `Could not retrieve ${url}: ${result.error}`;
}
// Use result.html / result.text / result.json as needed
```

## Limitations

- **Hard bot challenges**: The puppeteer fallback defeats most JS-based challenges (Cloudflare Turnstile, etc.) but not CAPTCHAs that require human interaction.
- **puppeteer not installed**: If Chromium was not downloaded, attempt 3 fails with a clear error message and the skill returns `ok: false`. Install it with `npx puppeteer install` for full bot-bypass support.
- **Authentication walls**: Pages behind login forms or OAuth will return the login page HTML, not the protected content (unless you pass session cookies via `options.headers`).
- **Rate limits**: Exponential backoff helps, but persistent rate-limiting by a site will eventually exhaust retries.
- **Self-signed TLS**: The axios fallback disables certificate verification to tolerate self-signed certs on internal tooling. node-fetch enforces cert validity on first try.
- **Performance**: puppeteer launches a full browser — expect 3–5 s overhead on attempt 3. The global 10 s cap ensures it never hangs your agent indefinitely.

## Resources

| File | Purpose |
|---|---|
| `index.js` | Runnable implementation — import and call `fetchPage` |
| `SKILL.md` | This file — instructions for AI agents |
| `.cache/` | Auto-created on first successful fetch; stores per-URL JSON cache |
