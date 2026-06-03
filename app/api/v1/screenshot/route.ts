/**
 * Screenshot API — Route Handler
 * GET /api/v1/screenshot?url=...
 *
 * IMPORTANT:
 * All authentication, quota enforcement, and usage logging is handled
 * in middleware.ts before this handler ever runs.
 *
 * This handler only does:
 * - Input validation for the `url` param
 * - Calls the screenshot capture logic
 * - Returns the image buffer or a friendly error JSON
 */

import { NextRequest, NextResponse } from 'next/server';
import { captureScreenshot } from '@/lib/capture';

// Force Node.js runtime — Chromium does not work on the Edge runtime.
export const runtime = 'nodejs';

// Give the function up to 60 seconds (important for cold starts + rendering).
export const maxDuration = 60;

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const targetUrl = searchParams.get('url');

  if (!targetUrl) {
    return NextResponse.json(
      {
        error: 'missing_url',
        message: 'The "url" query parameter is required. Example: ?url=https://example.com',
      },
      { status: 400 }
    );
  }

  // Basic protocol check (more thorough validation lives in lib/capture.ts)
  if (!targetUrl.startsWith('http://') && !targetUrl.startsWith('https://')) {
    return NextResponse.json(
      {
        error: 'invalid_url',
        message: 'URL must start with http:// or https://',
      },
      { status: 400 }
    );
  }

  try {
    const result = await captureScreenshot({ url: targetUrl });

    // Convert Uint8Array → ArrayBuffer for strict BodyInit compatibility in this TS environment
    const arrayBuffer = result.buffer.buffer.slice(
      result.buffer.byteOffset,
      result.buffer.byteOffset + result.buffer.byteLength
    ) as ArrayBuffer;

    return new Response(arrayBuffer, {
      status: 200,
      headers: {
        'Content-Type': result.contentType,
        'Content-Length': result.buffer.length.toString(),
        // Screenshots are dynamic — do not cache
        'Cache-Control': 'no-store, no-cache, must-revalidate',
        'Content-Disposition': 'inline; filename="screenshot.png"',
      },
    });
  } catch (error: any) {
    const message = error?.message || 'Unknown error';

    // Map internal error codes thrown by captureScreenshot
    if (message === 'INVALID_URL') {
      return NextResponse.json(
        {
          error: 'invalid_url',
          message: 'The provided URL is not allowed (private/local addresses are blocked).',
        },
        { status: 400 }
      );
    }

    if (message === 'PAGE_NOT_FOUND') {
      return NextResponse.json(
        {
          error: 'page_not_found',
          message: 'Could not reach the target page (DNS or connection error).',
        },
        { status: 502 }
      );
    }

    if (message === 'CAPTURE_TIMEOUT') {
      return NextResponse.json(
        {
          error: 'capture_timeout',
          message: 'Screenshot generation timed out. The page may be very slow or heavy.',
        },
        { status: 504 }
      );
    }

    // Generic failure
    return NextResponse.json(
      {
        error: 'capture_failed',
        message: 'Failed to generate screenshot. The site may block automated browsers.',
      },
      { status: 502 }
    );
  }
}
