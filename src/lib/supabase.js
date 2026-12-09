import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL?.trim() || '';
const supabasePublishableKey = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY?.trim() || '';

const isPlaceholderUrl =
  !supabaseUrl ||
  supabaseUrl.includes('your-project-ref') ||
  !supabaseUrl.startsWith('http');

const isPlaceholderKey =
  !supabasePublishableKey ||
  supabasePublishableKey.includes('your_key_here');

export const isSupabaseConfigured = !isPlaceholderUrl && !isPlaceholderKey;

export const supabase = isSupabaseConfigured
  ? createClient(supabaseUrl, supabasePublishableKey, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: false,
      },
    })
  : null;

const customerAuthOptions = {
  persistSession: true,
  autoRefreshToken: true,
  detectSessionInUrl: true,
  storageKey: 'travel-customer-auth',
};

export const customerSupabase = isSupabaseConfigured
  ? createClient(supabaseUrl, supabasePublishableKey, {
      auth: customerAuthOptions,
    })
  : null;

export const customerSessionSupabase = isSupabaseConfigured
  ? createClient(supabaseUrl, supabasePublishableKey, {
      auth: {
        ...customerAuthOptions,
        detectSessionInUrl: false,
        storageKey: 'travel-customer-session',
        storage: typeof window === 'undefined' ? undefined : window.sessionStorage,
      },
    })
  : null;
