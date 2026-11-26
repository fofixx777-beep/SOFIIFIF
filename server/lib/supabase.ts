import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import { getServerConfig } from '../config/env.ts';

let cachedClient: SupabaseClient | null = null;
let cachedKeySignature = '';

export function isSupabaseConfigured(): boolean {
  const { supabaseUrl, supabaseServiceRoleKey } = getServerConfig();
  return Boolean(supabaseUrl && supabaseServiceRoleKey);
}

export function getSupabaseAdminClient(): SupabaseClient | null {
  const { supabaseUrl, supabaseServiceRoleKey } = getServerConfig();
  if (!supabaseUrl || !supabaseServiceRoleKey) {
    return null;
  }

  const sig = `${supabaseUrl}::${supabaseServiceRoleKey.slice(0, 8)}`;
  if (!cachedClient || cachedKeySignature !== sig) {
    cachedClient = createClient(supabaseUrl, supabaseServiceRoleKey, {
      auth: {
        persistSession: false,
        autoRefreshToken: false,
      },
    });
    cachedKeySignature = sig;
  }

  return cachedClient;
}
