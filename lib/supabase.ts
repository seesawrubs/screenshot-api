/**
 * Screenshot API — Supabase Client (Server-side only)
 *
 * Creates a Supabase client authenticated with the SERVICE_ROLE_KEY.
 * This client has full database access and bypasses Row Level Security.
 *
 * Never import this module from client components or expose the service key.
 *
 * Environment variables required:
 *   - NEXT_PUBLIC_SUPABASE_URL
 *   - SUPABASE_SERVICE_ROLE_KEY
 *
 * See docs/DATABASE.md for setup instructions.
 */

import { createClient, SupabaseClient } from '@supabase/supabase-js';

let supabaseClient: SupabaseClient | null = null;

export function getSupabase(): SupabaseClient {
  if (supabaseClient) {
    return supabaseClient;
  }

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!supabaseUrl || !serviceRoleKey) {
    throw new Error(
      'Missing Supabase environment variables. ' +
        'Required: NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY'
    );
  }

  supabaseClient = createClient(supabaseUrl, serviceRoleKey, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
    // Good practice for server usage
    global: {
      headers: {
        'X-Client-Info': 'screenshot-api-server',
      },
    },
  });

  return supabaseClient;
}

// ============================================
// Types (matching our schema exactly)
// ============================================

export type ApiKeyRow = {
  id: string;
  key: string;
  email: string;
  created_at: string;
  requests_used: number;
  requests_limit: number;
};

export type UsageLogRow = {
  id: string;
  api_key_id: string;
  endpoint: string;
  created_at: string;
};

// ============================================
// Data access helpers (used by middleware + route)
// ============================================

/**
 * Fetch an API key by its secret value.
 * Returns null if not found.
 */
export async function getApiKeyBySecret(key: string): Promise<ApiKeyRow | null> {
  const supabase = getSupabase();

  const { data, error } = await supabase
    .from('api_keys')
    .select('id, key, email, created_at, requests_used, requests_limit')
    .eq('key', key)
    .single();

  if (error) {
    // PGRST116 = no rows found (PostgREST)
    if (error.code === 'PGRST116') {
      return null;
    }
    console.error('Error fetching API key:', error);
    throw new Error('Database error while validating API key');
  }

  return data as ApiKeyRow;
}

/**
 * Increment the requests_used counter for a key.
 *
 * For v1 we use a simple read + update.
 * This has a small race window under extreme concurrency on the same key,
 * but is perfectly fine for a typical API product (one key = one user/integration).
 *
 * For high-traffic keys later you can create a Postgres function:
 *   create or replace function increment_usage(key_id uuid)
 *   returns void language sql as $$
 *     update api_keys set requests_used = requests_used + 1 where id = key_id;
 *   $$;
 * Then call via supabase.rpc('increment_usage', { key_id: apiKeyId })
 */
export async function incrementRequestCount(apiKeyId: string): Promise<void> {
  const supabase = getSupabase();

  // Read current value
  const { data: current, error: selectError } = await supabase
    .from('api_keys')
    .select('requests_used')
    .eq('id', apiKeyId)
    .single();

  if (selectError || !current) {
    console.error('Could not read current usage for increment:', selectError);
    return;
  }

  const newCount = (current as any).requests_used + 1;

  const { error: updateError } = await supabase
    .from('api_keys')
    .update({ requests_used: newCount })
    .eq('id', apiKeyId);

  if (updateError) {
    console.error('Failed to increment usage count:', updateError);
    // Do not throw — we already authenticated the key. Failing the request
    // after the fact is worse UX than slightly inaccurate counters.
  }
}

/**
 * Record a usage log entry.
 * This is called after we decide to allow the request.
 */
export async function createUsageLog(
  apiKeyId: string,
  endpoint: string
): Promise<void> {
  const supabase = getSupabase();

  const { error } = await supabase.from('usage_logs').insert({
    api_key_id: apiKeyId,
    endpoint,
  });

  if (error) {
    // Log but don't fail the request
    console.error('Failed to create usage log:', error);
  }
}

/**
 * Convenience: check if the key has quota remaining.
 */
export function hasQuotaRemaining(key: ApiKeyRow): boolean {
  return key.requests_used < key.requests_limit;
}
