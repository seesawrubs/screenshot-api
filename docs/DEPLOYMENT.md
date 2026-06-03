# Deployment — Vercel + Supabase

This guide covers getting the Screenshot API live on Vercel.

## Prerequisites

- A Vercel account (free tier is fine to start)
- Supabase project with the schema already applied (see docs/DATABASE.md)
- At least one API key inserted in the `api_keys` table
- Git repository (the project is already initialized with git)

## Step-by-Step Deployment

### 1. Push your code

```bash
git add .
git commit -m "chore: initial scaffold + documentation"
git push origin main
```

### 2. Import the project in Vercel

1. Go to https://vercel.com/new
2. Import your Git repository (the `screenshot-api` folder or the whole monorepo root if you prefer a monorepo setup).
3. Vercel should auto-detect it is a Next.js project.
4. **Do not** set a root directory unless you are importing from a subdirectory in a larger repo — in that case set it to `screenshot-api`.

### 3. Configure Environment Variables

In the Vercel project settings → **Environment Variables**, add:

| Name                        | Value                                      | Environment |
|-----------------------------|--------------------------------------------|-------------|
| `NEXT_PUBLIC_SUPABASE_URL`  | Your Supabase project URL                  | All         |
| `SUPABASE_SERVICE_ROLE_KEY` | Your Supabase service_role key (long JWT)  | All         |

**Important**:
- The service role key must be added as an environment variable on Vercel. Never put it in client-side code.
- After adding variables, you usually need to redeploy.

### 4. Deploy

Click **Deploy**. The first deployment will:
- Install dependencies (including the screenshot ones we will add)
- Run the build
- Create preview + production URLs

### 5. (After first successful deploy) Add the missing production dependencies

Because we are still in scaffold phase, the heavy dependencies are not installed yet.

After the initial deploy (or locally), we will run:

```bash
npm install @supabase/supabase-js puppeteer-core @sparticuz/chromium
```

Then commit + push again so Vercel picks them up.

### 6. Test the live API

Use the production URL + a valid key:

```bash
curl -H "x-api-key: sk_live_your_key" \
     "https://your-project.vercel.app/api/v1/screenshot?url=https://example.com" \
     -o live-test.png
```

### 7. (Recommended) Set Function Timeout

Screenshots can take time (browser launch + navigation + render).

In `next.config.ts` (or via Vercel dashboard) we will set a higher max duration for the API route.

Example in code (per-route):

```ts
export const maxDuration = 60; // seconds
```

On the Hobby plan Vercel allows up to 60s for serverless functions in many regions. Pro plans give more.

### 8. Custom Domain (optional)

In Vercel:
- Go to your project → Settings → Domains
- Add your domain and follow the DNS instructions.

Update any example URLs in your README and docs after you have a nice domain.

## Environment Variables Reference

| Variable                    | Required | Used in                  | Notes |
|-----------------------------|----------|--------------------------|-------|
| `NEXT_PUBLIC_SUPABASE_URL`  | Yes      | lib/supabase.ts          | Public safe |
| `SUPABASE_SERVICE_ROLE_KEY` | Yes      | middleware + lib + route | Secret — full DB access |
| `NODE_ENV`                  | No       | Next.js                  | Set automatically by Vercel |

## Monitoring & Observability (v1)

- Use Vercel Logs (Functions tab) to see request logs.
- Use Supabase Dashboard → Logs or the `usage_logs` table to audit usage.
- For production, consider adding a simple `/api/health` or status page later.

## Common Deployment Issues

**"Chromium failed to launch" or similar**
- Make sure `@sparticuz/chromium` is installed and the capture code uses the correct `executablePath`.
- Cold starts on Vercel can be slow the first time the function runs.

**Middleware not seeing the key / 401s in production**
- Double-check that the env var name is exactly `SUPABASE_SERVICE_ROLE_KEY`.
- Redeploy after adding env vars.

**Function timeout**
- Increase `maxDuration` in the route.
- Consider making the capture more efficient (earlier `waitUntil`, smaller viewport, etc.).

**CORS**
- Not needed for a pure API that returns images or JSON errors. If you ever add a web UI that calls the API cross-origin, you may need to handle CORS headers.

## Updating After Initial Deploy

Normal flow:
1. Make changes locally
2. Test with `npm run dev` (using local Supabase keys)
3. `git push`
4. Vercel auto-deploys the preview branch (if using GitHub) or main.

## Going to Production Checklist

- [ ] At least one real API key created with a sensible `requests_limit`
- [ ] All environment variables set in Vercel (not just preview)
- [ ] `maxDuration` configured on the screenshot route
- [ ] Landing page at `/` looks good and has correct production examples
- [ ] README.md updated with your real production base URL
- [ ] (Optional) Add a simple health check or "status" section
- [ ] Monitor first 50–100 requests for errors / slow captures

## Cost Considerations

- **Vercel**: Hobby plan has generous free tier. Serverless functions + image responses are metered.
- **Supabase**: Free tier is usually plenty for an indie API product (rows + queries).
- **Chromium launches**: Each request launches a browser. This is the most expensive part in terms of time and compute. Consider future optimizations (reuse browser instance if possible, or move to a dedicated screenshot service).

---

See:
- [PLAN.md](./PLAN.md) for architecture
- [API_REFERENCE.md](./API_REFERENCE.md) for the public contract
