/**
 * Shared Supabase project with Unique Services (Unique Reborned website).
 * Unique stores Discord customers in `public.users`; Fedora uses Supabase Auth + `public.profiles`.
 */
export const SHARED_SUPABASE_URL = 'https://ffxftuwgypjecrxsjtjs.supabase.co';

/** Publishable key (same as Unique's SUPABASE_PUBLISHABLE_KEY in discord-callback.html). */
export const SHARED_SUPABASE_ANON_KEY =
  'sb_publishable_bdgqJEc3VP8BqNNAjeHnjA_L_qFpART';

export function getSupabaseUrl(): string {
  return import.meta.env.VITE_SUPABASE_URL?.trim() || SHARED_SUPABASE_URL;
}

export function getSupabaseAnonKey(): string {
  return import.meta.env.VITE_SUPABASE_ANON_KEY?.trim() || SHARED_SUPABASE_ANON_KEY;
}
