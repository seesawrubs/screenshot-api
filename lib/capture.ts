/**
 * Screenshot API — Capture Logic
 *
 * Takes a URL and returns a PNG screenshot buffer.
 *
 * Must run in Node.js runtime (not Edge) because of Chromium.
 *
 * See docs/PLAN.md for known challenges (anti-bot pages, cold starts, timeouts).
 */

import puppeteer, { Browser } from 'puppeteer-core';
import chromium from '@sparticuz/chromium';

export type CaptureOptions = {
  url: string;
  // Future: width, height, fullPage, waitUntil, etc.
};

export type CaptureResult = {
  buffer: Uint8Array;
  contentType: 'image/png';
};

/**
 * Basic SSRF / safety guard.
 * Blocks obvious private / local addresses in v1.
 */
function isSafeUrl(rawUrl: string): boolean {
  try {
    const u = new URL(rawUrl);
    if (!['http:', 'https:'].includes(u.protocol)) return false;

    const hostname = u.hostname.toLowerCase();

    // Block obvious private / local / internal hosts
    if (
      hostname === 'localhost' ||
      hostname === '127.0.0.1' ||
      hostname.startsWith('192.168.') ||
      hostname.startsWith('10.') ||
      hostname.startsWith('172.16.') ||
      hostname.startsWith('172.17.') ||
      hostname.startsWith('172.18.') ||
      hostname.startsWith('172.19.') ||
      hostname.startsWith('172.20.') ||
      hostname === '0.0.0.0' ||
      hostname.endsWith('.local')
    ) {
      return false;
    }
    return true;
  } catch {
    return false;
  }
}

let browserInstance: Browser | null = null;

/**
 * Get (or create) a reusable browser instance.
 * Reusing helps a little with cold starts on Vercel, but each invocation
 * is still usually a fresh container.
 */
async function getBrowser(): Promise<Browser> {
  if (browserInstance && browserInstance.connected) {
    return browserInstance;
  }

  // @sparticuz/chromium can be used as default export in ESM/CJS interop
  const chromiumModule = chromium as any;
  const args = chromiumModule.args || chromiumModule.default?.args || [];
  const executablePath = await chromiumModule.executablePath?.() ||
                         await chromiumModule.default?.executablePath?.();

  browserInstance = await puppeteer.launch({
    args: [
      ...args,
      '--no-sandbox',
      '--disable-setuid-sandbox',
      '--disable-dev-shm-usage',
      '--disable-gpu',
    ],
    defaultViewport: { width: 1280, height: 720, deviceScaleFactor: 1 },
    executablePath: executablePath || undefined,
    headless: true,
  });

  return browserInstance;
}

/**
 * Captures a screenshot of the given public URL.
 */
export async function captureScreenshot(
  options: CaptureOptions
): Promise<CaptureResult> {
  const { url } = options;

  if (!isSafeUrl(url)) {
    throw new Error('INVALID_URL');
  }

  let browser: Browser | null = null;
  let page: Awaited<ReturnType<Browser['newPage']>> | null = null;

  try {
    browser = await getBrowser();
    page = await browser.newPage();

    // Good defaults for screenshot APIs
    await page.setUserAgent(
      'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36'
    );
    await page.setViewport({ width: 1280, height: 720, deviceScaleFactor: 1 });

    // Navigate
    await page.goto(url, {
      waitUntil: 'networkidle0',
      timeout: 25000,
    });

    // Give SPAs / lazy content a tiny bit more time (can be tuned)
    await new Promise((r) => setTimeout(r, 800));

    const screenshot = await page.screenshot({
      type: 'png',
      fullPage: false,
      encoding: 'binary',
    });

    // Convert to Uint8Array for web-standard Response/NextResponse compatibility
    const buffer = new Uint8Array(screenshot as Buffer);

    return {
      buffer,
      contentType: 'image/png',
    };
  } catch (err: any) {
    console.error('Screenshot capture failed for', url, err);

    // Map common puppeteer errors to our error codes used by the route
    if (err.message?.includes('net::ERR_NAME_NOT_RESOLVED')) {
      throw new Error('PAGE_NOT_FOUND');
    }
    if (err.message?.includes('timeout') || err.name === 'TimeoutError') {
      throw new Error('CAPTURE_TIMEOUT');
    }

    throw new Error('CAPTURE_FAILED');
  } finally {
    // Always try to close the page (browser is reused)
    if (page) {
      try {
        await page.close();
      } catch (e) {
        // ignore
      }
    }
    // We intentionally do NOT close the browser here to allow reuse
    // within the same function invocation (rare on serverless).
  }
}

/**
 * Cleanup function — call on process shutdown if you want (mostly for local dev).
 */
export async function closeBrowser(): Promise<void> {
  if (browserInstance) {
    await browserInstance.close();
    browserInstance = null;
  }
}
