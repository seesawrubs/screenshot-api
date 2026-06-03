/**
 * Screenshot API — Middleware
 *
 * Responsibilities (per approved plan):
 * - Match all routes under /api/*
 * - Extract the `x-api-key` header
 * - Look up the key in Supabase (using service role)
 * - Reject with 401 if key is missing or invalid
 * - Reject with 429 if requests_used >= requests_limit
 * - On success: increment requests_used + insert usage_logs row
 * - Allow the request to continue to the route handler
 *
 * Runtime: Edge (works with @supabase/supabase-js v2)
 *
 * Trade-off note:
 * Usage is counted as soon as auth succeeds (even if screenshot generation later fails).
 * This matches the original requirement.
 *
 * See:
 * - docs/PLAN.md
 * - docs/API_REFERENCE.md (for exact error shapes)
 */

import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import {
  getApiKeyBySecret,
  incrementRequestCount,
  createUsageLog,
  hasQuotaRemaining,
} from '@/lib/supabase';

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Only run auth logic for our API routes
  if (!pathname.startsWith('/api/')) {
    return NextResponse.next();
  }

  // Get the API key from header (case-insensitive in practice, but we check the common one)
  const apiKey =
    request.headers.get('x-api-key') ||
    request.headers.get('X-Api-Key') ||
    request.headers.get('X-API-KEY');

  if (!apiKey) {
    return NextResponse.json(
      {
        error: 'missing_api_key',
        message: 'Missing x-api-key header',
      },
      { status: 401 }
    );
  }

  try {
    const keyRecord = await getApiKeyBySecret(apiKey);

    if (!keyRecord) {
      return NextResponse.json(
        {
          error: 'invalid_api_key',
          message: 'Invalid API key',
        },
        { status: 401 }
      );
    }

    if (!hasQuotaRemaining(keyRecord)) {
      return NextResponse.json(
        {
          error: 'rate_limit_exceeded',
          message: 'This API key has reached its request limit.',
        },
        { status: 429 }
      );
    }

    // Success path: count usage and log (before passing to handler)
    await incrementRequestCount(keyRecord.id);
    await createUsageLog(keyRecord.id, pathname);

    // Allow the request to proceed to the route handler
    return NextResponse.next();
  } catch (err) {
    console.error('Middleware auth error:', err);

    return NextResponse.json(
      {
        error: 'internal_error',
        message: 'Authentication service temporarily unavailable',
      },
      { status: 500 }
    );
  }
}

export const config = {
  // Run middleware for all /api routes
  // Note: Next.js 16 shows a deprecation warning for the "middleware" filename.
  // We keep it for now as it is still fully supported.
  matcher: ['/api/:path*'],
};
