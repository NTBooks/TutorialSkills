# Installation

Since this skill uses `pnpm` for package management, you will need to install its dependencies using `pnpm`. `node-fetch` and `axios` are included, as well as `puppeteer` for headless browser fallbacks.

To install the skill and download the necessary Chromium binary for `puppeteer`:

```sh
# Navigate to the skill directory
cd path/to/bypass-fetch

# Install dependencies using pnpm
pnpm install

# Approve build scripts for puppeteer to download the Chromium binary
pnpm approve-builds
```

> **Note:** When you run `pnpm approve-builds`, you will see an interactive prompt. Use your arrow keys to select `puppeteer` and press Enter to allow it to download the browser.

### Minimal Installation
If you do not need JavaScript-rendered page support (e.g., you do not need to bypass Cloudflare bot protections), the skill will still function with just `node-fetch` and `axios`. You can skip installing `puppeteer` and running `pnpm approve-builds` if you prefer to rely solely on the core fetching capabilities.
