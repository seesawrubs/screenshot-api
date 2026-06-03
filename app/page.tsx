import Link from 'next/link';

export default function ScreenshotAPILanding() {
  return (
    <div className="min-h-screen bg-zinc-950 text-white">
      <div className="max-w-4xl mx-auto px-6 py-16">
        {/* Header */}
        <div className="flex items-center justify-between mb-16">
          <div className="flex items-center gap-3">
            <div className="h-9 w-9 rounded-xl bg-white text-black flex items-center justify-center font-bold text-xl tracking-tighter">
              S
            </div>
            <div>
              <div className="font-semibold text-2xl tracking-tighter">Screenshot API</div>
              <div className="text-[10px] text-zinc-500 -mt-1">URL → PNG</div>
            </div>
          </div>
          <div className="text-sm text-zinc-400">
            Built with Next.js + Vercel + Supabase
          </div>
        </div>

        <div className="max-w-2xl">
          <h1 className="text-6xl font-semibold tracking-tighter leading-none mb-6">
            One API.<br />Any URL.<br />Instant PNG.
          </h1>
          <p className="text-xl text-zinc-400 mb-10">
            A minimal, production-ready screenshot API. Authenticated with API keys,
            usage tracked and limited per key, fully logged.
          </p>

          <div className="flex flex-wrap gap-3">
            <a
              href="#try-it"
              className="inline-flex items-center justify-center rounded-full bg-white text-black px-6 h-11 text-sm font-medium hover:bg-zinc-200 transition"
            >
              Try the endpoint
            </a>
            <Link
              href="/docs/PLAN.md"
              className="inline-flex items-center justify-center rounded-full border border-white/20 hover:bg-white/5 px-6 h-11 text-sm font-medium transition"
            >
              Read the plan
            </Link>
          </div>
        </div>

        {/* Status */}
        <div className="mt-12 inline-flex items-center gap-2 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-4 py-1 text-sm">
          <div className="h-2 w-2 rounded-full bg-emerald-400" />
          <span className="text-emerald-400 font-medium">Core implemented</span>
          <span className="text-white/40">— ready for Supabase + Vercel</span>
        </div>

        {/* Quick Example */}
        <div id="try-it" className="mt-16">
          <h2 className="text-sm font-medium tracking-[0.125em] text-white/60 mb-3">EXAMPLE REQUEST</h2>
          <pre className="bg-black border border-white/10 rounded-2xl p-6 overflow-x-auto text-sm font-mono text-emerald-400">
{`curl -H "x-api-key: sk_live_your_key" \\
  "https://your-domain.vercel.app/api/v1/screenshot?url=https://example.com" \\
  --output screenshot.png`}
          </pre>
          <p className="mt-3 text-sm text-white/50">
            Returns a raw PNG image (Content-Type: image/png). See the full spec in the docs.
          </p>
        </div>

        {/* Documentation Links */}
        <div className="mt-16 grid grid-cols-1 md:grid-cols-2 gap-4">
          {[
            { href: '/docs/PLAN.md', title: 'Implementation Plan', desc: 'Architecture, decisions, and step-by-step plan' },
            { href: '/docs/DATABASE.md', title: 'Database & Supabase', desc: 'Schema, setup instructions, and queries' },
            { href: '/docs/API_REFERENCE.md', title: 'API Reference', desc: 'Endpoint details, authentication, error codes, examples' },
            { href: '/docs/DEPLOYMENT.md', title: 'Deployment', desc: 'Vercel setup, environment variables, gotchas' },
          ].map((doc) => (
            <a
              key={doc.href}
              href={doc.href}
              className="group block rounded-2xl border border-white/10 p-6 hover:border-white/30 transition bg-white/[0.015]"
            >
              <div className="font-medium group-hover:text-white transition">{doc.title}</div>
              <div className="text-sm text-white/50 mt-1.5 leading-snug">{doc.desc}</div>
            </a>
          ))}
        </div>

        <div className="mt-16 text-sm border-t border-white/10 pt-8">
          <div className="font-medium mb-2">Next steps</div>
          <ol className="list-decimal list-inside space-y-1 text-white/70">
            <li>Create a Supabase project and run <code className="font-mono text-xs bg-white/10 px-1 rounded">supabase/schema.sql</code></li>
            <li>Insert a test API key (see <a href="/docs/DATABASE.md" className="underline">DATABASE.md</a>)</li>
            <li>Create <code className="font-mono text-xs">.env.local</code> with your Supabase credentials</li>
            <li><code className="font-mono text-xs">npm run dev</code> and test with curl</li>
            <li>Push to GitHub → connect to Vercel</li>
          </ol>
        </div>

        <footer className="mt-16 text-xs text-white/40 flex flex-col gap-1">
          <div>
            Source: <a href="https://github.com/seesawrubs/screenshot-api" target="_blank" rel="noopener noreferrer" className="underline hover:text-white">github.com/seesawrubs/screenshot-api</a>
          </div>
          <div>
            All decisions from the original plan were accepted. CI/CD is set up via GitHub Actions + Vercel.
          </div>
        </footer>
      </div>
    </div>
  );
}
