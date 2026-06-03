/**
 * Screenshot API — Middleware
 *
 * Responsibilities (per approved plan):
 * - Match all routes under /api/*
 * - Extract the `x-api-key` header
 * - Look up the key in Supabase (using service role)
 * - Reject with 401 if key is missing or invalid
 * - Reject with 429 if requests_used >= requests_limit
 * - On success: increment requests_used on the api_keys row
 * - Insert a row into usage_logs (with the endpoint path)
 * - Allow the request to continue to the route handler
 *
 * Runtime: Edge (default for middleware)
 *
 * Important notes:
 * - Usage is counted as soon as the key is validated (even if the handler later fails).
 * - We pass context to the handler if needed via request headers (e.g. the apiKeyId).
 *
 * See:
 * - docs/PLAN.md (architecture + trade-offs)
 * - docs/API_REFERENCE.md (error formats)
 */

import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

// TODO: Implement real logic after dependencies are installed.
// For now this is a scaffold that returns a clear 501 so the project
// can be deployed and the structure reviewed.

export async function middleware(request: NextRequest) {
  // Only protect API routes (defense in depth — matcher also limits this)
  if (!request.nextUrl.pathname.startsWith('/api/')) {
    return NextResponse.next();
  }

  // Placeholder response during scaffold phase
  return new NextResponse(
    JSON.stringify({
      error: 'not_implemented',
      message: 'Middleware is scaffolded but not yet implemented. See docs/PLAN.md',
    }),
    {
      status: 501,
      headers: { 'content-type': 'application/json' },
    }
  );
}

export const config = {
  // Run middleware for all API routes.
  // Note: Next.js 16 shows a deprecation warning recommending "proxy" in the future.
  // We keep middleware.ts for maximum compatibility during v1 development.
  matcher: ['/api/:path*'],
};
