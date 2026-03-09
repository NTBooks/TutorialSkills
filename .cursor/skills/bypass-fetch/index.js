/**
 * skills/bypass-fetch/index.js
 *
 * Robust bypass-fetch skill for LLM agents.
 * Strategy: node-fetch (browser-spoofed) → axios fallback → puppeteer
 * (headless Chromium, last resort for JS-rendered / Cloudflare-protected pages)
 * with exponential backoff + jitter.  Never throws; always returns a safe envelope.
 *
 * Features:
 *   • URL-keyed disk cache (.cache/ folder, JSON files).  On a cache hit the
 *     user is asked y/n — "y" returns the cached result, "n" deletes the
 *     file and fetches fresh.
 *   • Hard 10-second global timeout — the skill will NEVER hang past 10 s.
 *     Puppeteer is killed immediately after content is grabbed; the fire-and-
 *     forget extract delay is capped to leave room for the hard limit.
 *
 * Return shape:
 *   { ok, status, url, html, text, json, headers, error, attempts, strategy, cached }
 *
 * puppeteer install note:
 *   npx puppeteer install   # download Chromium
 */

import fetch, { AbortError } from 'node-fetch';
import axios from 'axios';
import https from 'https';
import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import { fileURLToPath } from 'url';

// ---------------------------------------------------------------------------
// Cache helpers
// ---------------------------------------------------------------------------

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const CACHE_DIR = path.join(__dirname, '.cache');

/** Deterministic filename from a URL — safe for all filesystems */
function urlToFilename(url) {
  return crypto.createHash('sha256').update(url).digest('hex') + '.json';
}

function ensureCacheDir() {
  if (!fs.existsSync(CACHE_DIR)) {
    fs.mkdirSync(CACHE_DIR, { recursive: true });
  }
}

function readCache(url) {
  ensureCacheDir();
  const file = path.join(CACHE_DIR, urlToFilename(url));
  if (!fs.existsSync(file)) return null;
  try {
    return JSON.parse(fs.readFileSync(file, 'utf8'));
  } catch {
    return null;
  }
}

function writeCache(url, result) {
  ensureCacheDir();
  const file = path.join(CACHE_DIR, urlToFilename(url));
  try {
    fs.writeFileSync(file, JSON.stringify({ ...result, cachedAt: new Date().toISOString() }, null, 2));
  } catch { /* non-fatal */ }
}

function deleteCache(url) {
  const file = path.join(CACHE_DIR, urlToFilename(url));
  try { fs.unlinkSync(file); } catch { /* non-fatal */ }
}

/**
 * Resolve the cache decision without blocking:
 *   -y / --cache=y  → use cache   (return true)
 *   -n / --cache=n  → bust cache  (return false)
 *   no flag         → return null (caller emits cacheHit sentinel)
 */
function getCacheDecision() {
  const argv = process.argv;
  if (argv.includes('-y') || argv.includes('--cache=y')) {
    process.stderr.write('[bypass-fetch] Using cached result (-y).\n');
    return Promise.resolve(true);
  }
  if (argv.includes('-n') || argv.includes('--cache=n')) {
    process.stderr.write('[bypass-fetch] Busting cache (-n).\n');
    return Promise.resolve(false);
  }
  // No flag — signal the caller instead of blocking.
  return Promise.resolve(null);
}

// ---------------------------------------------------------------------------
// User-agent pool — rotates randomly to avoid trivial fingerprinting
// ---------------------------------------------------------------------------
const USER_AGENTS = [
  // Chrome on Windows
  'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0.0.0 Safari/537.36',
  // Chrome on macOS
  'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0.0.0 Safari/537.36',
  // Chrome on Linux
  'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0.0.0 Safari/537.36',
  // Firefox on Windows
  'Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:123.0) Gecko/20100101 Firefox/123.0',
  // Firefox on macOS
  'Mozilla/5.0 (Macintosh; Intel Mac OS X 14.3; rv:123.0) Gecko/20100101 Firefox/123.0',
  // Edge on Windows
  'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0.0.0 Safari/537.36 Edg/122.0.0.0',
  // Safari on macOS
  'Mozilla/5.0 (Macintosh; Intel Mac OS X 14_3_1) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.3.1 Safari/605.1.15',
];

function randomUA() {
  return USER_AGENTS[Math.floor(Math.random() * USER_AGENTS.length)];
}

// ---------------------------------------------------------------------------
// Browser-realistic headers
// ---------------------------------------------------------------------------
function buildHeaders(url, extraHeaders = {}) {
  const origin = new URL(url).origin;
  return {
    'User-Agent': randomUA(),
    Accept:
      'text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,image/webp,image/apng,*/*;q=0.8',
    'Accept-Language': 'en-US,en;q=0.9',
    'Accept-Encoding': 'gzip, deflate, br',
    'Cache-Control': 'no-cache',
    Pragma: 'no-cache',
    DNT: '1',
    'Upgrade-Insecure-Requests': '1',
    'Sec-Fetch-Dest': 'document',
    'Sec-Fetch-Mode': 'navigate',
    'Sec-Fetch-Site': 'none',
    'Sec-Fetch-User': '?1',
    'sec-ch-ua':
      '"Chromium";v="122", "Not(A:Brand";v="24", "Google Chrome";v="122"',
    'sec-ch-ua-mobile': '?0',
    'sec-ch-ua-platform': '"Windows"',
    Referer: origin + '/',
    ...extraHeaders,
  };
}

// ---------------------------------------------------------------------------
// Bot-block detection — treat these as a signal to try the next strategy
// ---------------------------------------------------------------------------
const BOT_BLOCK_STATUSES = new Set([403, 429, 503]);

function looksLikeBotBlock(status, body) {
  if (BOT_BLOCK_STATUSES.has(status)) return true;
  if (typeof body === 'string') {
    const lower = body.toLowerCase();
    return (
      lower.includes('captcha') ||
      lower.includes('cloudflare') ||
      lower.includes('access denied') ||
      lower.includes('robot') ||
      lower.includes('bot detected')
    );
  }
  return false;
}

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------
function sleep(ms) {
  return new Promise((r) => setTimeout(r, ms));
}

function jitter(base) {
  return base + Math.random() * base * 0.4; // ±40% jitter
}

function parseBody(raw, contentType = '') {
  const text = typeof raw === 'string' ? raw : '';
  let json = null;
  if (contentType.includes('json')) {
    try { json = JSON.parse(text); } catch (_) { }
  } else {
    try { json = JSON.parse(text); } catch (_) { }
  }
  const isHtml = contentType.includes('html') || text.trimStart().startsWith('<');
  return { html: isHtml ? text : null, text, json };
}

// ---------------------------------------------------------------------------
// Strategy 1 — node-fetch with browser headers
// ---------------------------------------------------------------------------
async function tryNodeFetch(url, opts) {
  const { timeout, headers: extraHeaders } = opts;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeout);

  try {
    const res = await fetch(url, {
      method: 'GET',
      headers: buildHeaders(url, extraHeaders),
      redirect: 'follow',
      signal: controller.signal,
      compress: true,
    });

    const contentType = res.headers.get('content-type') || '';
    const rawText = await res.text();
    const retryAfter = res.headers.get('retry-after');
    const body = parseBody(rawText, contentType);

    return {
      ok: res.ok,
      status: res.status,
      url: res.url,
      headers: Object.fromEntries(res.headers.entries()),
      retryAfter: retryAfter ? parseInt(retryAfter, 10) * 1000 : null,
      botBlock: looksLikeBotBlock(res.status, rawText),
      ...body,
    };
  } catch (err) {
    if (err instanceof AbortError) {
      throw new Error(`node-fetch timed out after ${timeout}ms`);
    }
    throw err;
  } finally {
    clearTimeout(timer);
  }
}

// ---------------------------------------------------------------------------
// Strategy 2 — axios (different TLS stack, sometimes gets past blocks)
// ---------------------------------------------------------------------------
async function tryAxios(url, opts) {
  const { timeout, headers: extraHeaders } = opts;

  const res = await axios.get(url, {
    timeout,
    headers: buildHeaders(url, extraHeaders),
    maxRedirects: 10,
    decompress: true,
    responseType: 'text',
    validateStatus: () => true, // don't throw on 4xx/5xx
    httpsAgent: new https.Agent({ rejectUnauthorized: false }), // tolerate self-signed
  });

  const contentType = res.headers['content-type'] || '';
  const body = parseBody(res.data, contentType);
  const retryAfter = res.headers['retry-after'];

  return {
    ok: res.status >= 200 && res.status < 300,
    status: res.status,
    url: res.request?.res?.responseUrl || url,
    headers: res.headers,
    retryAfter: retryAfter ? parseInt(retryAfter, 10) * 1000 : null,
    botBlock: looksLikeBotBlock(res.status, res.data),
    ...body,
  };
}

// ---------------------------------------------------------------------------
// Strategy 3 — puppeteer (headless Chromium, last resort for JS challenges)
// ---------------------------------------------------------------------------

// Resource types that are safe to block — they don't affect page text content
// but they keep connections open and cause Puppeteer to hang.
const BLOCKED_RESOURCE_TYPES = new Set([
  'image', 'imageset', 'media', 'font',
  'stylesheet', 'other',
  'websocket', 'eventsource', 'manifest',
]);

// How long to wait after firing navigation before we grab content and kill.
// Kept well under the global HARD_TIMEOUT_MS so puppeteer never eats the budget.
const PUPPETEER_EXTRACT_DELAY_MS = 4_000;

async function tryPuppeteer(url, opts) {
  const { bodyOnly = false } = opts;

  let puppeteer;
  try {
    puppeteer = (await import('puppeteer')).default;
  } catch {
    throw new Error('puppeteer is not installed — run: npx puppeteer install');
  }

  let browser;
  try {
    browser = await puppeteer.launch({
      headless: true,
      args: [
        '--no-sandbox',
        '--disable-setuid-sandbox',
        '--disable-blink-features=AutomationControlled',
      ],
    });
  } catch (err) {
    throw new Error(`puppeteer could not launch browser. Try running: npx puppeteer install\nOriginal error: ${err.message}`);
  }

  // Always SIGKILL — never bother with graceful close, it can hang too.
  function killBrowser() {
    try { browser.process()?.kill('SIGKILL'); } catch (_) { }
  }

  try {
    const page = await browser.newPage();

    // Spoof navigator.webdriver so sites cannot trivially detect automation
    await page.evaluateOnNewDocument(() => {
      Object.defineProperty(navigator, 'webdriver', { get: () => undefined });
    });

    await page.setUserAgent(
      'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0.0.0 Safari/537.36'
    );
    await page.setExtraHTTPHeaders({ 'Accept-Language': 'en-US,en;q=0.9' });

    // Block non-essential resource types to kill lingering connections fast
    await page.setRequestInterception(true);
    page.on('request', (req) => {
      if (BLOCKED_RESOURCE_TYPES.has(req.resourceType())) {
        req.abort();
      } else {
        req.continue();
      }
    });

    // ── FIRE AND FORGET ──────────────────────────────────────────────────────
    // Never await page.goto. Puppeteer's internal navigation machinery can
    // block indefinitely waiting for network-idle / load events even with a
    // timeout set.  We fire the navigation, wait a fixed wall-clock delay,
    // then grab whatever is in the DOM and SIGKILL immediately.
    page.goto(url, { waitUntil: 'domcontentloaded', timeout: PUPPETEER_EXTRACT_DELAY_MS })
      .catch(() => { }); // swallow — we don't care if it "finishes"

    // Wait for initial JS to render (Cloudflare challenge, SPA hydration, etc.)
    await new Promise((r) => setTimeout(r, PUPPETEER_EXTRACT_DELAY_MS));
    // ─────────────────────────────────────────────────────────────────────────

    // Grab current page URL (may have redirected during the delay)
    const currentUrl = page.url();

    let rawText;
    if (bodyOnly) {
      // innerText gives us only visible human-readable text — ideal for T&C
      rawText = await page.evaluate(() => document.body?.innerText ?? '').catch(() => '');
    } else {
      rawText = await page.content().catch(() => '');
    }

    const body = bodyOnly
      ? { html: null, text: rawText, json: null }
      : parseBody(rawText, 'text/html');

    // We don't have a reliable HTTP status from fire-and-forget goto,
    // so synthesise: non-empty body = 200, empty = treat as failure
    const ok = rawText.length > 100;

    return {
      ok,
      status: ok ? 200 : null,
      url: currentUrl,
      headers: {},
      retryAfter: null,
      botBlock: looksLikeBotBlock(null, rawText),
      ...body,
    };
  } finally {
    // Immediate hard kill — no waiting, no graceful shutdown
    killBrowser();
  }
}

// ---------------------------------------------------------------------------
// Hard timeout — wraps any promise; resolves with a timeout envelope on expiry
// ---------------------------------------------------------------------------

/** ms — the skill will NEVER run past this wall-clock limit */
const HARD_TIMEOUT_MS = 10_000;

function withHardTimeout(promise, url) {
  let timer;
  const timeout = new Promise((resolve) => {
    timer = setTimeout(() => {
      resolve({
        ok: false,
        status: null,
        url,
        html: null,
        text: '',
        json: null,
        headers: {},
        error: `Hard timeout: no response within ${HARD_TIMEOUT_MS}ms`,
        attempts: 0,
        strategy: null,
        cached: false,
      });
    }, HARD_TIMEOUT_MS);
  });

  return Promise.race([
    promise.finally(() => clearTimeout(timer)),
    timeout,
  ]);
}

// ---------------------------------------------------------------------------
// Main export
// ---------------------------------------------------------------------------

/**
 * fetchPage(url, options?)
 *
 * @param {string} url   - The URL to fetch
 * @param {object} [options]
 * @param {number} [options.timeout=8000]         - ms per attempt (kept under hard limit)
 * @param {number} [options.retries=3]            - total attempts before giving up
 * @param {number} [options.retryDelay=500]       - base delay between retries (ms, doubles each time)
 * @param {object} [options.headers={}]           - extra headers to merge in
 * @param {boolean} [options.verbose=false]       - log attempt info to stderr
 * @param {boolean} [options.bodyOnly=false]      - (Puppeteer only) return document.body.innerText instead of full HTML
 * @param {boolean} [options.noCache=false]       - skip cache entirely (no read, no write)
 *
 * @returns {Promise<{
 *   ok: boolean,
 *   status: number|null,
 *   url: string,
 *   html: string|null,
 *   text: string,
 *   json: any,
 *   headers: object,
 *   error: string|null,
 *   attempts: number,
 *   strategy: string|null,
 *   cached: boolean,
 * }>}
 */
export async function fetchPage(url, options = {}) {
  const {
    timeout = 8_000,
    retries = 3,
    retryDelay = 500,
    headers = {},
    verbose = false,
    bodyOnly = false,
    noCache = false,
  } = options;

  const log = verbose ? (...a) => process.stderr.write('[bypass-fetch] ' + a.join(' ') + '\n') : () => { };

  // ── Cache check ────────────────────────────────────────────────────────────
  if (!noCache) {
    const cached = readCache(url);
    if (cached) {
      process.stderr.write(`[bypass-fetch] Cache hit for ${url} (cached at ${cached.cachedAt})\n`);
      const decision = await getCacheDecision();
      if (decision === null) {
        // No flag — tell the caller to re-invoke with a flag.
        return {
          ok: false,
          status: null,
          url,
          html: null,
          text: '',
          json: null,
          headers: {},
          error: null,
          attempts: 0,
          strategy: null,
          cached: false,
          cacheHit: true,
          cachedAt: cached.cachedAt,
          message: `Cache hit (cached at ${cached.cachedAt}). Re-run with -y to use cached result or -n to fetch fresh.`,
        };
      } else if (decision) {
        log('Returning cached result.');
        return { ...cached, cached: true };
      } else {
        log('Cache rejected — deleting and fetching fresh.');
        deleteCache(url);
      }
    }
  }
  // ──────────────────────────────────────────────────────────────────────────

  const fetchWork = _doFetch(url, { timeout, retries, retryDelay, headers, verbose, bodyOnly });

  // Apply hard 10-second wall-clock cap
  const result = await withHardTimeout(fetchWork, url);

  // Save successful results to cache
  if (!noCache && result.ok) {
    writeCache(url, result);
    log(`Result cached to .cache/`);
  }

  return { ...result, cached: false };
}

/** Internal: runs the strategy ladder. Never call directly. */
async function _doFetch(url, { timeout, retries, retryDelay, headers, verbose, bodyOnly }) {
  const log = verbose ? (...a) => process.stderr.write('[bypass-fetch] ' + a.join(' ') + '\n') : () => { };

  const strategies = [
    { name: 'node-fetch', fn: () => tryNodeFetch(url, { timeout, headers }) },
    { name: 'axios', fn: () => tryAxios(url, { timeout, headers }) },
    { name: 'puppeteer', fn: () => tryPuppeteer(url, { timeout, headers, bodyOnly }) },
  ];

  let lastError = null;
  let attempts = 0;
  let delay = retryDelay;

  for (let attempt = 1; attempt <= retries; attempt++) {
    attempts = attempt;

    // Strategy ladder:
    //   attempt 1 → node-fetch
    //   attempt 2 → axios
    //   attempt 3+ → puppeteer (headless Chromium, handles JS challenges)
    const strategyIndex = attempt === 1 ? 0 : attempt === 2 ? 1 : 2;
    const { name, fn } = strategies[Math.min(strategyIndex, strategies.length - 1)];

    log(`Attempt ${attempt}/${retries} via ${name}: ${url}`);

    try {
      const result = await fn();

      // Honour Retry-After if the server told us to wait
      if (result.retryAfter && attempt < retries) {
        const wait = Math.min(result.retryAfter, 10_000);
        log(`Retry-After received, waiting ${wait}ms…`);
        await sleep(wait);
        continue;
      }

      if (result.ok) {
        log(`Success (${result.status}) on attempt ${attempt} via ${name}`);
        return { ...result, error: null, attempts, strategy: name };
      }

      if (result.botBlock && attempt < retries) {
        log(`Bot block detected (${result.status}), switching strategy…`);
        lastError = `Bot block on attempt ${attempt} — status ${result.status}`;
        await sleep(jitter(delay));
        delay *= 2;
        continue;
      }

      // Non-bot non-ok response (e.g. 404) — return it immediately, no retrying
      log(`Non-retryable status ${result.status}`);
      return {
        ...result,
        error: `HTTP ${result.status}`,
        attempts,
        strategy: name,
      };

    } catch (err) {
      lastError = err.message;
      log(`Error on attempt ${attempt}: ${err.message}`);
      if (attempt < retries) {
        await sleep(jitter(delay));
        delay *= 2;
      }
    }
  }

  // All attempts exhausted
  return {
    ok: false,
    status: null,
    url,
    html: null,
    text: '',
    json: null,
    headers: {},
    error: lastError || 'All fetch attempts failed',
    attempts,
    strategy: null,
  };
}

export default fetchPage;
