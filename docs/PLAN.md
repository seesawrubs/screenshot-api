# Screenshot API - Implementation Plan & Architecture

> Status: **Scaffolded** — Project directory created with Next.js (App Router + TS + Tailwind).  
> No production implementation code has been written yet. All logic lives in documentation for review/iteration.

## Project Overview

**Product**: A simple, production-ready API that accepts any public URL and returns a screenshot (PNG) of that page.

**Core value**: One endpoint. API key auth. Usage tracking & limits. Hosted on Vercel. Data in Supabase.

**Tech Stack (approved)**:
- Next.js 16 (App Router)
- TypeScript
- Vercel (deployment + hosting)
- Supabase (PostgreSQL for api_keys + usage_logs)
- Tailwind CSS (for the marketing landing page)

## Approved Decisions (from review)

All defaults and decisions from the initial outline were accepted:

- Directory name: `screenshot-api`
- Endpoint: `GET /api/v1/screenshot?url=...`
- Success response: binary PNG image (`Content-Type: image/png`)
- Authentication: `x-api-key` header only
- Tables exactly as specified (no extra columns for v1)
- Middleware performs the full auth check + increment + limit enforcement
- No self-serve key creation UI in v1 (keys created manually in Supabase)
- Flat folder structure (no `src/` — app/ and lib/ live at project root)
- Screenshot engine: `puppeteer-core` + `@sparticuz/chromium` (serverless-friendly)

## High-Level Architecture

```
Client (curl / fetch / browser)
        │
        ▼  x-api-key: sk_...
   [ middleware.ts ]
        │  1. Validate header
        │  2. Lookup key in Supabase
        │  3. Check requests_used < requests_limit
        │  4. If OK → increment requests_used + INSERT usage_logs
        │  5. If not OK → return 401 or 429 early
        │
        ▼  (only on success)
   [ /api/v1/screenshot/route.ts ]
        │  1. Read ?url= query param
        │  2. Basic validation (http/https, present)
        │  3. Call capture logic
        │  4. Return image buffer as response
        │
   (on error in handler → still return proper error; usage already counted)
```

### Why increment in middleware?

Per explicit requirement. Trade-off accepted:
- **Pro**: Simple, single place for auth + quota.
- **Con**: Failed screenshot attempts (bad URL, timeout, site blocks headless, etc.) still consume quota.
- Future improvement (optional): move increment to *after* successful capture inside the route handler, while still doing the *check* in middleware and passing the `apiKeyId` via request headers.

## File Structure (Actual after scaffold)

```
screenshot-api/
├── docs/
│   ├── PLAN.md
│   ├── DATABASE.md
│   ├── API_REFERENCE.md
│   └── DEPLOYMENT.md
├── supabase/
│   └── schema.sql
├── lib/
│   ├── supabase.ts             # @supabase/supabase-js client (service role)
│   └── capture.ts
├── app/
│   ├── api/
│   │   └── v1/
│   │       └── screenshot/
│   │           └── route.ts
│   ├── layout.tsx
│   ├── page.tsx                # Informative dark landing pointing to docs
│   └── globals.css
├── middleware.ts               # Protects /api/* (Next 16 deprecation warning toward future "proxy" file)
├── .env.example
├── package.json                # @supabase/supabase-js already installed for the stubs
├── README.md
└── ...
```

(The structure closely matches the original proposed plan. Minor differences: flat layout instead of `src/`, middleware still used for now.)


**Runtime notes**:
- `middleware.ts` runs on the Edge runtime.
- The screenshot route **must** run on the Node.js runtime (Chromium requirement). We will explicitly set `export const runtime = 'nodejs'`.
- Vercel function duration: we will configure `maxDuration = 60` on the route (recommended for screenshot work).
- **Next.js 16 note**: A deprecation warning is shown for the `middleware.ts` file convention. We are keeping `middleware.ts` for now (it still works). We may migrate to the new "proxy" convention in a future iteration if it becomes required.

## Dependencies (already listed in package.json)

- `@supabase/supabase-js`
- `puppeteer-core`
- `@sparticuz/chromium`

(The heavy browser deps are installed but the actual capture implementation is still stubbed.)


## Environment Variables

```
NEXT_PUBLIC_SUPABASE_URL=...
SUPABASE_SERVICE_ROLE_KEY=...

# Optional future
# SCREENSHOT_API_BASE_URL=https://your-domain.com
```

**Critical**: Never expose the service role key to the browser. It is only used in server code + middleware.

## Implementation Order (Recommended)

1. Supabase project + run `supabase/schema.sql`
2. Insert 1–2 test API keys
3. Add the three dependencies + create `.env.local`
4. Implement `lib/supabase.ts`
5. Implement `lib/capture.ts` (the browser logic, with good error handling)
6. Implement `middleware.ts` (the auth + quota engine)
7. Implement `app/api/v1/screenshot/route.ts` (thin wrapper)
8. Build the landing page at `/` with:
   - Hero
   - How it works
   - Authentication section
   - Full request/response examples (curl + fetch)
   - Error reference
9. Update layout metadata, add nice favicon if wanted
10. Write/update README.md with real examples
11. Test locally (happy path + error cases)
12. Deploy to Vercel + set env vars
13. (Optional) Add a simple "generate test key" note or admin script

## Key Technical Considerations

### Middleware (Edge) + Supabase
- `@supabase/supabase-js` v2 works in Edge runtimes.
- We will use the service role client (bypasses RLS).
- Be careful with cold starts and Supabase connection pooling (usually fine).

### Screenshot Challenges
- Many sites block headless browsers or have anti-bot measures.
- Navigation + `waitUntil: 'networkidle0'` or `domcontentloaded` + extra delay is often needed.
- Viewport size: start with 1280x720 or 1440x900. Support `?width=` / `?height=` in later iteration.
- Timeouts: important to set reasonable page.goto timeout.
- Memory / bundle size: `@sparticuz/chromium` is the smallest practical option for Vercel.

### Error Handling Strategy
- Middleware errors → 401 / 429 JSON responses
- Handler validation errors → 400 JSON
- Capture failures → 502 or 500 JSON (we already counted usage)
- Never leak internal details (stack traces) in production responses.

### Security
- Only service role key on server.
- Validate that `url` is http/https and not a private IP / localhost (basic SSRF protection).
- Consider adding a simple allow-list or additional headers later.

## Out of Scope for v1 (explicitly deferred)

- Self-service key signup / dashboard
- Monthly usage reset (manual or cron for now)
- Webhook on usage
- Rate limiting beyond the per-key counter (e.g. per-minute)
- Multiple screenshot formats (jpeg, pdf) or advanced options
- Caching / signed image URLs
- Authentication via JWT / Bearer instead of x-api-key
- Admin UI

## Next Steps After Approval of This Plan

The user has already approved the high-level decisions.  
When ready, the next prompt should be something like:

> "Now implement the full project following docs/PLAN.md, docs/DATABASE.md and docs/API_REFERENCE.md"

At that point we will:
- Install dependencies
- Write the real code files
- Possibly use a verifier sub-agent for review
- Test the flow end-to-end

---

**Document version**: 1.0 (post-scaffold)  
**Last updated**: scaffold time
