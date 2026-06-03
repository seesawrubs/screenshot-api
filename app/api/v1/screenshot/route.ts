/**
 * Screenshot API — Route Handler
 * GET /api/v1/screenshot?url=...
 *
 * This file is intentionally thin.
 * All authentication, quota checking, and usage logging happens in middleware.ts.
 *
 * Responsibilities here:
 * - Validate the `url` query parameter (presence + basic format)
 * - Call the capture logic from @/lib/capture
 * - Return the PNG buffer with correct Content-Type headers
 * - Handle capture errors and turn them into appropriate JSON error responses
 *
 * The route must run in the Node.js runtime because of Chromium.
 * We will add:
 *   export const runtime = 'nodejs';
 *   export const maxDuration = 60;
 *
 * See:
 * - docs/API_REFERENCE.md for the public contract and error shapes
 * - docs/PLAN.md for the overall flow
 * - lib/capture.ts for the actual screenshot implementation
 */

import { NextRequest, NextResponse } from 'next/server';
// import { captureScreenshot } from '@/lib/capture';

// Placeholder during scaffold phase.
// Once implemented, this handler will be very small.

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const targetUrl = searchParams.get('url');

  if (!targetUrl) {
    return NextResponse.json(
      {
        error: 'missing_url',
        message: 'The "url" query parameter is required.',
      },
      { status: 400 }
    );
  }

  // Very basic validation for now (real validation will be stricter)
  if (!targetUrl.startsWith('http://') && !targetUrl.startsWith('https://')) {
    return NextResponse.json(
      {
        error: 'invalid_url',
        message: 'URL must start with http:// or https://',
      },
      { status: 400 }
    );
  }

  // During scaffold we return a clear message instead of trying to capture.
  return NextResponse.json(
    {
      error: 'not_implemented',
      message:
        'The /api/v1/screenshot endpoint is scaffolded but capture logic is not yet implemented. ' +
        'See docs/PLAN.md for the implementation plan.',
      receivedUrl: targetUrl,
    },
    { status: 501 }
  );

  // Real implementation sketch (for future reference):
  //
  // try {
  //   const result = await captureScreenshot({ url: targetUrl });
  //
  //   return new NextResponse(result.buffer, {
  //     status: 200,
  //     headers: {
  //       'Content-Type': result.contentType,
  //       'Content-Length': result.buffer.length.toString(),
  //       'Cache-Control': 'no-store', // screenshots are fresh by default
  //     },
  //   });
  // } catch (error) {
  //   // Map known errors to proper status codes (400, 502, etc.)
  //   return NextResponse.json(
  //     { error: 'capture_failed', message: 'Failed to capture screenshot.' },
  //     { status: 502 }
  //   );
  // }
}

// Force Node.js runtime (required for puppeteer/chromium)
// export const runtime = 'nodejs';
// export const maxDuration = 60;
