#!/usr/bin/env node
/**
 * Applies Fedora.vip auth settings to the Supabase project via Management API.
 * Usage (once): set SUPABASE_ACCESS_TOKEN from https://supabase.com/dashboard/account/tokens
 *   node scripts/configure-supabase-auth.mjs
 */
const PROJECT_REF = 'ffxftuwgypjecrxsjtjs';
const token = process.env.SUPABASE_ACCESS_TOKEN?.trim();

if (!token) {
  console.error('Set SUPABASE_ACCESS_TOKEN (Supabase dashboard → Account → Access tokens).');
  process.exit(1);
}

const body = {
  site_url: 'https://fedora.vip',
  uri_allow_list: [
    'https://fedora.vip/**',
    'https://fedora.vip/auth/callback',
    'https://fedora.vip/discord-callback',
    'http://localhost:5173/**',
    'http://localhost:5173/auth/callback',
    'http://localhost:5173/discord-callback',
    'http://localhost:5174/**',
    'http://localhost:5174/auth/callback',
  ].join('\n'),
  external_email_enabled: true,
  disable_signup: false,
  mailer_autoconfirm: false,
};

const res = await fetch(`https://api.supabase.com/v1/projects/${PROJECT_REF}/config/auth`, {
  method: 'PATCH',
  headers: {
    Authorization: `Bearer ${token}`,
    'Content-Type': 'application/json',
  },
  body: JSON.stringify(body),
});

const text = await res.text();
if (!res.ok) {
  console.error(`Failed (${res.status}):`, text);
  process.exit(1);
}

console.log('Auth config updated for', PROJECT_REF);
console.log(JSON.stringify(JSON.parse(text), null, 2));
