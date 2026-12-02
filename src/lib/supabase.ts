import { createClient, type SupabaseClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL?.trim() ?? '';
const supabasePublishableKey =
  import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY?.trim() ?? '';

function isPlaceholder(value: string, marker: string): boolean {
  return value.length === 0 || value.includes(marker);
}

export const isSupabaseConfigured =
  !isPlaceholder(supabaseUrl, 'your-project-ref') &&
  !isPlaceholder(supabasePublishableKey, 'your-supabase-publishable-key');

/**
 * Shared Supabase client for ResumeCraft.
 * Remains null when .env.local has not yet been configured with project values.
 */
export const supabase: SupabaseClient | null = isSupabaseConfigured
  ? createClient(supabaseUrl, supabasePublishableKey, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true,
      },
    })
  : null;
