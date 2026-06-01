/**
 * Fedora.vip Supabase project (auth, profiles, Discord user sync).
 * Discord sign-in writes to public.users; email accounts use Supabase Auth + public.profiles.
 */
export const SHARED_SUPABASE_URL = 'https://ffxftuwgypjecrxsjtjs.supabase.co';

export const SHARED_SUPABASE_ANON_KEY =
  'sb_publishable_bdgqJEc3VP8BqNNAjeHnjA_L_qFpART';

export function getSupabaseUrl(): string {
  return import.meta.env.VITE_SUPABASE_URL?.trim() || SHARED_SUPABASE_URL;
}

export function getSupabaseAnonKey(): string {
  return import.meta.env.VITE_SUPABASE_ANON_KEY?.trim() || SHARED_SUPABASE_ANON_KEY;
}
