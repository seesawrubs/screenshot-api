# Screenshot API — Build & Commit Log

## Purpose
This file tracks every significant build, commit, decision, and infrastructure change for the Screenshot API project — a simple, production-grade URL-to-PNG screenshot API.

It serves as a living history so future work (including CI/CD, feature additions, and maintenance) has full context.

---

## GitHub Repository

**Repo:** https://github.com/seesawrubs/screenshot-api

**Branch:** `main`

**Clone command:**
```bash
git clone https://github.com/seesawrubs/screenshot-api.git
cd screenshot-api
```

**Local setup (already performed):**
- `git remote add origin https://github.com/seesawrubs/screenshot-api.git`
- `git branch -M main`

**Next for user (after this commit):**
```bash
git add .
git commit -m "chore: add build&commit.md with repo link + initial CI/CD setup"
git push -u origin main
```

Then connect the repo to Vercel via https://vercel.com/new (import from GitHub).

---

## GitHub CI/CD Pipeline

**Date:** 2026-04-XX (setup performed locally after link was pasted)

### What was set up
- Created `.github/workflows/ci.yml` — runs on every push to `main` and every PR targeting `main`.
- Created `.github/dependabot.yml` — weekly dependency updates with grouped PRs for Next.js, Supabase, and Chromium-related packages.
- Updated this `build&commit.md` with full details.
- Set git remote and standardized branch to `main` locally.
- CI focuses on validation (lint + typecheck + full build). Actual deployment is handled automatically by Vercel GitHub integration (no separate deploy workflow needed for standard use).

### CI Workflow (`ci.yml`) — Full content
```yaml
name: CI

on:
  push:
    branches: [main]
  pull_request:
    branches: [main]

jobs:
  lint-and-build:
    runs-on: ubuntu-latest

    steps:
      - name: Checkout repository
        uses: actions/checkout@v4

      - name: Setup Node.js
        uses: actions/setup-node@v4
        with:
          node-version: '20'
          cache: 'npm'

      - name: Install dependencies
        run: npm ci

      - name: Run linter
        run: npm run lint

      - name: Type check
        run: npx tsc --noEmit

      - name: Build project
        run: npm run build
        env:
          # Provide dummy Supabase vars so build doesn't fail on missing envs
          # (real values are only needed at runtime on Vercel)
          NEXT_PUBLIC_SUPABASE_URL: https://example.supabase.co
          SUPABASE_SERVICE_ROLE_KEY: dummy-service-role-key-for-build-only

      - name: Upload build artifacts (optional)
        uses: actions/upload-artifact@v4
        if: always()
        with:
          name: next-build
          path: .next/
          retention-days: 1
```

### Dependabot config (`.github/dependabot.yml`)
```yaml
version: 2
updates:
  - package-ecosystem: "npm"
    directory: "/"
    schedule:
      interval: "weekly"
    open-pull-requests-limit: 5
    commit-message:
      prefix: "deps"
    groups:
      nextjs:
        patterns:
          - "next"
          - "react"
          - "react-dom"
          - "@types/react"
          - "@types/react-dom"
      supabase:
        patterns:
          - "@supabase/supabase-js"
      chromium:
        patterns:
          - "puppeteer-core"
          - "@sparticuz/chromium"
```

### How to use / expected behavior
- Every PR will run the full CI and must pass before merge.
- Build step uses dummy Supabase envs (prevents build failures from missing vars in CI).
- Real secrets (`NEXT_PUBLIC_SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`) are configured **only in the Vercel project dashboard** under Environment Variables (Production + Preview + Development).
- Vercel will automatically:
  - Deploy `main` → Production
  - Deploy every PR → unique Preview URL with comment on the PR (if Vercel GitHub App is installed)

### Vercel Project Settings (recommended)
- **Framework Preset**: Next.js
- **Root Directory**: `.` (or `screenshot-api` if this is inside a larger monorepo)
- **Build Command**: `npm run build`
- **Output Directory**: `.next`
- **Install Command**: `npm install`
- **Node.js Version**: 20.x (recommended)

### Future CI/CD enhancements (documented for later)
- Add status badge to README.md once first successful run on GitHub.
- Consider a separate "release" or "deploy" workflow if we ever need manual control or matrix testing.
- Add Playwright or custom e2e tests for the screenshot endpoint (after implementation).
- Use Vercel CLI in a workflow for advanced preview comments or custom domains.

### Commits for this phase
- `96db543` — Main initial commit (scaffold + docs + CI/CD files + first version of this log).
- `dcb31bc` — Follow-up polish to `build&commit.md` recording the real hashes and final CI phase details.

---

## Log

### 2026-04-XX — GitHub Repository + CI/CD Pipeline Setup

- **What:** User pasted the repo link (`https://github.com/seesawrubs/screenshot-api`). Set up full GitHub Actions CI + Dependabot locally. Updated this log with complete pipeline documentation.
- **Repo connected locally:** `git remote add origin https://github.com/seesawrubs/screenshot-api.git` + branch standardized to `main`.
- **Files added:**
  - `.github/workflows/ci.yml` — Lint + TypeScript check + full production build on push/PR.
  - `.github/dependabot.yml` — Automated weekly dependency updates with sensible grouping.
- **Key design choices for CI:**
  - Dummy Supabase env vars injected only for the build step (real secrets live exclusively in Vercel).
  - Node 20 to match Vercel runtime.
  - Artifact upload of `.next/` for debugging if needed.
- **Vercel integration:** Relies on native Vercel GitHub App for deploys and PR previews (no custom deploy workflow required).
- **Status:** Committed as `96db543` + follow-up `dcb31bc`. Ready for user to `git push`.

#### Next immediate steps (user action)
- `git push -u origin main` (or `git push` if already tracked).
- Go to https://vercel.com/new and import the GitHub repo to create the Vercel project.
- In the Vercel project settings → Environment Variables, add:
  - `NEXT_PUBLIC_SUPABASE_URL`
  - `SUPABASE_SERVICE_ROLE_KEY`
  (Apply to Production, Preview, and Development.)
- (Optional but recommended) Ensure the Vercel GitHub App is installed for automatic PR preview deployments and comments.

---

### 2026-04-XX — Project Inception + Full Scaffold + Documentation Phase

- **What:** Created the complete initial project structure for the Screenshot API following the approved plan.
- **GitHub status:** Link was added in the previous phase (GitHub Repository + CI/CD Setup). `build&commit.md` was intentionally created first (before any implementation code) so the repo link and full CI/CD pipeline could be documented from day one.
- **Key milestone:** All documentation written *before* any production implementation code.

#### What was built (scaffold phase)
- Ran `npx create-next-app@latest screenshot-api --yes` (Next.js 16.2.7, React 19, Tailwind 4 via PostCSS, TypeScript, ESLint).
- Created planned directory structure:
  - `lib/` (supabase client + capture logic)
  - `supabase/schema.sql` (exact tables + indexes + comments + example inserts)
  - `docs/` with comprehensive reference documents
  - `app/api/v1/screenshot/route.ts` (stub)
  - `middleware.ts` (stub)
- Installed full planned production dependencies early:
  - `@supabase/supabase-js`
  - `puppeteer-core`
  - `@sparticuz/chromium`
- Created rich documentation (the "plan and details"):
  - `docs/PLAN.md` — Architecture, middleware responsibilities, trade-offs, implementation order, runtime notes (including Next.js 16 middleware deprecation warning).
  - `docs/DATABASE.md` — Full schema explanation, Supabase setup steps, useful queries, RLS guidance.
  - `docs/API_REFERENCE.md` — Complete public contract, auth via `x-api-key`, error formats, multiple client examples (curl, fetch, Node).
  - `docs/DEPLOYMENT.md` — Vercel deployment guide, env vars, function timeout recommendations, production checklist.
- Overhauled root `README.md` as the product-facing entry point with quickstart and links to all docs.
- Updated `app/page.tsx` into a clean dark-mode landing / documentation portal (hero, example request, card links to all four docs).
- Updated `app/layout.tsx` (proper title, description, dark class).
- Created `.env.example`.
- Stub files contain only high-quality header comments describing exact future responsibilities — **no real implementation logic yet**.
- Verified with `npm run build` (succeeds cleanly, only non-fatal Next 16 middleware deprecation warning).

#### Files created / modified (major)
- `build&commit.md` (this file — created first per user request)
- `docs/PLAN.md`, `docs/DATABASE.md`, `docs/API_REFERENCE.md`, `docs/DEPLOYMENT.md`
- `supabase/schema.sql`
- `lib/supabase.ts`, `lib/capture.ts`
- `middleware.ts`
- `app/api/v1/screenshot/route.ts`
- `app/page.tsx`, `app/layout.tsx`, `app/globals.css`
- `README.md`, `.env.example`
- `package.json` (dependencies added)

#### Build result (final scaffold verification)
- **Build:** Successful
- **Static pages:** `/` (landing)
- **Dynamic routes:** `/api/v1/screenshot`
- **Middleware:** Detected (as Proxy)
- **TypeScript:** Clean
- **Note:** Current API and middleware return 501 "not implemented" responses intentionally.

#### Tech stack locked in (as approved)
- Next.js 16 App Router + TypeScript
- Vercel (deployment)
- Supabase (PostgreSQL for `api_keys` + `usage_logs`)
- `puppeteer-core` + `@sparticuz/chromium` for serverless screenshots
- Tailwind for the public landing page

#### Decisions recorded
- All original decisions from the outline review were confirmed as "all decisions okay and defaults are best".
- Middleware performs auth + increment + limit check (usage counted even on later failure — trade-off accepted).
- Keys provisioned manually in Supabase for v1 (no self-serve UI).
- Endpoint: `GET /api/v1/screenshot?url=...` returning raw `image/png`.
- Documentation-first approach: full specs written before code.

#### Commits
- `7b231fe` — Initial commit from `create-next-app`
- `96db543` — Full project scaffold (structure, stubs, all /docs, README, landing), `build&commit.md` (with repo link), GitHub CI/CD (ci.yml + dependabot), git remote + branch rename to main.
- `dcb31bc` — Polish of `build&commit.md` with actual commit hashes and CI phase finalization.
- `e3cf8ec` — Core implementation: supabase helpers, capture logic, middleware, route handler + landing polish + .env.local.

---

### What's Next (after GitHub link + CI/CD setup)

1. ✅ GitHub link pasted + remote set locally.
2. ✅ Full CI/CD created and documented (see section above).
3. Commit all changes and `git push -u origin main`.
4. Import the repo into Vercel and add the Supabase env vars in the Vercel dashboard.
5. Begin implementation of the real code following `docs/PLAN.md` (recommended order: `lib/supabase.ts` → `lib/capture.ts` → `middleware.ts` → `app/api/v1/screenshot/route.ts` → landing + polish).
6. After each implementation phase, append a new dated entry to this log (include commit hashes, build stats, challenges, etc.).

---

### 2026-04-XX — Core API Implementation Complete

- **What:** Replaced all stubs with working production code for the full request flow.
- **Commit:** `e3cf8ec`

#### Implemented components
- `lib/supabase.ts` — Singleton service-role client + `getApiKeyBySecret`, `incrementRequestCount`, `createUsageLog`, `hasQuotaRemaining`.
- `lib/capture.ts` — Full `puppeteer-core` + `@sparticuz/chromium` implementation:
  - Safe URL guard (blocks private/local addresses)
  - Reusable browser instance
  - Sensible viewport, user-agent, networkidle0 + small delay
  - Proper cleanup + error mapping (`INVALID_URL`, `CAPTURE_TIMEOUT`, `CAPTURE_FAILED`, etc.)
- `middleware.ts` — Real auth + quota logic:
  - Reads `x-api-key`
  - 401 on missing/invalid key
  - 429 when quota exceeded
  - Increments usage + writes to `usage_logs` on success
  - Passes request through on success
- `app/api/v1/screenshot/route.ts` — Thin handler:
  - Query param validation
  - Calls `captureScreenshot`
  - Returns raw PNG with proper headers (`Content-Type`, `Content-Length`, no-cache, filename hint)
  - Maps capture errors to correct HTTP status + error codes from the API spec
  - `export const runtime = 'nodejs'` + `maxDuration = 60`

#### Other changes
- Updated landing page (`app/page.tsx`) with "Core implemented" status, "Next steps" list, and direct GitHub link.
- Created `.env.local` (gitignored) with clear instructions for the user.
- Verified with successful `npm run build` (TypeScript clean, only the known Next 16 middleware filename warning).

#### Known current limitations / notes
- Requires a real Supabase project + schema + at least one API key row to actually work.
- Screenshot success rate depends on the target site (anti-bot pages will still fail gracefully).
- Usage counting happens in middleware (per original requirement).
- Browser reuse logic is present but on serverless each invocation is usually cold.

#### How to test locally (after filling .env.local)
```bash
npm run dev
# In another terminal:
curl -H "x-api-key: sk_test_yourkey123" \
  "http://localhost:3000/api/v1/screenshot?url=https://example.com" \
  --output test.png
```

---

*New entries will be appended above this line as the project evolves.*
