# Database — Supabase Setup & Schema

This document describes the exact database design and how to set it up.

## Tables (Exact Specification)

### `api_keys`

| Column          | Type           | Notes                                      |
|-----------------|----------------|--------------------------------------------|
| id              | uuid           | Primary key, `gen_random_uuid()`           |
| key             | text           | **Unique**. The value used in `x-api-key`  |
| email           | text           | Owner / billing contact                    |
| created_at      | timestamptz    | `now()`                                    |
| requests_used   | integer        | Starts at 0, incremented on every use      |
| requests_limit  | integer        | Default 1000. Per-key hard cap             |

### `usage_logs`

| Column      | Type    | Notes                                      |
|-------------|---------|--------------------------------------------|
| id          | uuid    | Primary key                                |
| api_key_id  | uuid    | FK → `api_keys.id` (CASCADE delete)        |
| endpoint    | text    | e.g. `/api/v1/screenshot`                  |
| created_at  | timestamptz | `now()`                                  |

## Full Schema File

The canonical DDL lives at:

```
supabase/schema.sql
```

Always run / review that file when setting up a new Supabase project. It includes comments and an example insert.

## How to Set Up (Step by Step)

1. Go to [supabase.com](https://supabase.com) → create a new project (or use an existing one).
2. Wait for the project to be ready.
3. Go to **SQL Editor** (left sidebar).
4. Copy the entire contents of `supabase/schema.sql`.
5. Paste and run it.
6. (Optional but recommended) Create a new "API Keys" table in the Table Editor UI and verify the two tables appear.

## Creating Your First API Key

After the schema is applied, run an insert in the SQL Editor:

```sql
insert into public.api_keys (key, email, requests_limit)
values (
  'sk_live_' || encode(gen_random_bytes(24), 'hex'),   -- or use a memorable string
  'yourname@example.com',
  10000
)
returning *;
```

Or simply provide a human-friendly key:

```sql
insert into public.api_keys (key, email, requests_limit)
values ('sk_test_abc123xyz', 'test@example.com', 500);
```

**Important**: The value in the `key` column is what clients will send. Keep it secret.

## Recommended Environment Variables (Supabase)

In `.env.local` (and later in Vercel):

```env
NEXT_PUBLIC_SUPABASE_URL=https://your-project-ref.supabase.co
SUPABASE_SERVICE_ROLE_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

- `NEXT_PUBLIC_SUPABASE_URL` — safe to expose (used by some client libs, though we mostly use service role).
- `SUPABASE_SERVICE_ROLE_KEY` — **never expose to browser**. This key has full admin rights and bypasses RLS.

## Row Level Security (RLS)

- For v1 we intentionally **do not enable RLS** on these tables.
- Reason: We only ever access the tables from server-side code using the service role key (which bypasses RLS anyway).
- If you later build a customer-facing dashboard that queries these tables from the browser, you must enable RLS + write proper policies.

## Useful Queries

```sql
-- See all keys and current usage
select * from public.api_keys order by created_at desc;

-- Recent usage for a specific key
select ul.*
from public.usage_logs ul
join public.api_keys ak on ak.id = ul.api_key_id
where ak.key = 'sk_live_xxx'
order by ul.created_at desc
limit 50;

-- Usage summary
select
  ak.email,
  ak.key,
  ak.requests_used,
  ak.requests_limit,
  round(100.0 * ak.requests_used / nullif(ak.requests_limit,0), 1) as percent_used
from public.api_keys ak;
```

## Backup / Migration Notes

- The `supabase/schema.sql` file acts as the single source of truth for v1.
- For real projects, consider using Supabase CLI + migrations (`supabase db push`).
- For this simple product, running the SQL file manually is acceptable and explicit.

## Future Table Evolutions (not in v1)

Possible additions later (add via new migration):
- `api_keys.name` (human label for the key)
- `api_keys.last_used_at`
- `usage_logs.target_url` (the URL that was screenshotted)
- `usage_logs.status` (success / error)
- `usage_logs.duration_ms`
- Monthly usage reset logic (or a `period_start` column + materialized view)

Keep v1 schema exactly as specified unless the user explicitly asks to evolve it.
