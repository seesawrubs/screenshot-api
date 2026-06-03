/**
 * Screenshot API — Supabase Client (Server-side only)
 *
 * Creates a Supabase client authenticated with the SERVICE_ROLE_KEY.
 * This client has full database access and bypasses Row Level Security.
 *
 * Usage:
 *   import { getSupabase } from '@/lib/supabase';
 *   const supabase = getSupabase();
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

// Singleton pattern for the service role client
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
  });

  return supabaseClient;
}

// Type helpers (will be expanded when we implement)
export type ApiKeyRow = {
  id: string;
  key: string;
  email: string;
  created_at: string;
  requests_used: number;
  requests_limit: number;
};

export type UsageLogInsert = {
  api_key_id: string;
  endpoint: string;
};
