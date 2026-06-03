-- ============================================
-- Screenshot API - Supabase Schema
-- ============================================
-- Run this in the Supabase SQL Editor (or as a migration).
-- Tables match the exact specification provided.
--
-- After running:
--   1. Go to Table Editor and insert a test API key row.
--   2. Copy the generated key value (or provide your own in the 'key' column).
--   3. Use the key in the x-api-key header for testing.
-- ============================================

-- Enable required extensions (uuid is usually available by default)
-- create extension if not exists "uuid-ossp";

-- 1) api_keys table
create table if not exists public.api_keys (
  id uuid primary key default gen_random_uuid(),
  key text unique not null,
  email text not null,
  created_at timestamptz not null default now(),
  requests_used integer not null default 0,
  requests_limit integer not null default 1000
);

-- 2) usage_logs table
create table if not exists public.usage_logs (
  id uuid primary key default gen_random_uuid(),
  api_key_id uuid not null
    references public.api_keys(id)
    on delete cascade,
  endpoint text not null,
  created_at timestamptz not null default now()
);

-- Indexes for performance
create index if not exists idx_api_keys_key
  on public.api_keys(key);

create index if not exists idx_usage_logs_api_key_id
  on public.usage_logs(api_key_id);

create index if not exists idx_usage_logs_created_at
  on public.usage_logs(created_at);

-- Optional: helpful view for admins (current usage per key)
create or replace view public.api_key_usage as
select
  ak.id,
  ak.key,
  ak.email,
  ak.requests_used,
  ak.requests_limit,
  ak.created_at,
  (ak.requests_used::float / nullif(ak.requests_limit, 0)) as usage_ratio
from public.api_keys ak;

-- Comments for documentation
comment on table public.api_keys is 'API keys for authenticating requests to the Screenshot API. Usage is tracked with a simple counter.';
comment on table public.usage_logs is 'Audit log of every authenticated request made with an API key.';
comment on column public.api_keys.key is 'The secret value sent by clients in the x-api-key header.';
comment on column public.api_keys.requests_limit is 'Maximum number of requests allowed for this key (cumulative).';
comment on column public.usage_logs.endpoint is 'The API path that was called, e.g. /api/v1/screenshot';

-- ============================================
-- How to insert a test key (example)
-- ============================================
-- Run this after the tables exist. Replace the values.
--
-- insert into public.api_keys (key, email, requests_limit)
-- values ('sk_live_your_random_key_here_1234567890', 'you@example.com', 5000);
--
-- Then copy the key and use it:
--   curl -H "x-api-key: sk_live_your_random_key_here_1234567890" \
--        "http://localhost:3000/api/v1/screenshot?url=https://example.com"
-- ============================================

-- RLS (Row Level Security):
-- We use the Supabase SERVICE_ROLE_KEY on the server only.
-- Therefore we do NOT enable RLS for now (service role bypasses RLS).
-- If you ever expose these tables to a client (e.g. a dashboard), enable RLS + policies.
