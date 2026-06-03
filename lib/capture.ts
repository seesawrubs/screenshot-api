/**
 * Screenshot API — Capture Logic
 *
 * Pure(ish) function that takes a URL and returns a PNG buffer.
 *
 * This module is responsible for:
 * - Launching a headless Chromium instance (via puppeteer-core + @sparticuz/chromium)
 * - Navigating to the target URL with sensible timeouts and wait conditions
 * - Taking a screenshot (default: viewport PNG)
 * - Cleaning up browser resources
 * - Throwing clear, typed errors that the route handler can turn into HTTP responses
 *
 * This file must run in a Node.js runtime (not Edge).
 *
 * Future enhancements (out of v1 scope):
 * - Accept viewport width/height
 * - fullPage option
 * - Wait strategies / delay
 * - Different output formats
 *
 * See docs/PLAN.md for architecture notes and known challenges (anti-bot, cold starts, etc).
 */

// TODO: After `npm install puppeteer-core @sparticuz/chromium`, implement this.

export type CaptureOptions = {
  url: string;
  // width?: number;
  // height?: number;
  // fullPage?: boolean;
};

export type CaptureResult = {
  buffer: Buffer;
  contentType: 'image/png';
  // metadata?: { width: number; height: number; ... }
};

/**
 * Captures a screenshot of the given URL and returns the PNG buffer.
 *
 * Throws on failure (invalid page, timeout, browser error, etc.).
 */
export async function captureScreenshot(
  options: CaptureOptions
): Promise<CaptureResult> {
  const { url } = options;

  // Placeholder implementation during scaffold phase.
  // Real version will:
  // 1. Import chromium and puppeteer-core dynamically (to keep edge bundles small)
  // 2. Get executablePath from @sparticuz/chromium
  // 3. Launch browser with args suitable for serverless
  // 4. Create page, set viewport, goto(url) with timeout
  // 5. await page.screenshot({ type: 'png', ... })
  // 6. Close browser/context
  // 7. Return buffer

  throw new Error(
    'captureScreenshot is not yet implemented. ' +
    'See docs/PLAN.md and docs/API_REFERENCE.md. ' +
    `Requested URL was: ${url}`
  );
}
