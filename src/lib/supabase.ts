/**
 * Supabase client singleton.
 * Falls back gracefully if env vars are missing (for local-only development).
 */

import { createClient, SupabaseClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL as string | undefined;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined;

/** Whether Supabase is configured and available */
export const isSupabaseConfigured = Boolean(supabaseUrl && supabaseAnonKey);

let _client: SupabaseClient | null = null;

/**
 * Get the Supabase client instance.
 * Throws if Supabase is not configured — check `isSupabaseConfigured` first.
 */
export function getSupabaseClient(): SupabaseClient {
    if (!_client) {
        if (!supabaseUrl || !supabaseAnonKey) {
            throw new Error(
                'Supabase is not configured. Set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY in your .env file.'
            );
        }
        _client = createClient(supabaseUrl, supabaseAnonKey);
    }
    return _client;
}

export const supabase = isSupabaseConfigured ? getSupabaseClient() : null;
