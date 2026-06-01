-- General customer chat (shared #general channel).
-- Run in Supabase SQL editor. Worker uses service role only.

create table if not exists public.chat_members (
  account_id text primary key,
  email text not null,
  display_name text,
  role text not null default 'guest' check (role in ('guest', 'client', 'staff')),
  client_since timestamptz,
  updated_at timestamptz not null default now(),
  constraint chat_members_email_len check (char_length(email) between 3 and 254)
);

create index if not exists chat_members_email_idx on public.chat_members (email);

create table if not exists public.license_redemptions (
  license_key text primary key,
  account_id text not null,
  email text not null,
  redeemed_at timestamptz not null default now(),
  constraint license_redemptions_key_len check (char_length(license_key) between 4 and 512)
);

create index if not exists license_redemptions_account_idx
  on public.license_redemptions (account_id);

create table if not exists public.community_messages (
  id uuid primary key default gen_random_uuid(),
  channel text not null default 'general',
  account_id text not null,
  sender text not null check (sender in ('client', 'staff', 'system')),
  body text not null,
  author_name text,
  created_at timestamptz not null default now(),
  constraint community_messages_body_len check (char_length(body) between 1 and 2000),
  constraint community_messages_channel_len check (char_length(channel) between 1 and 32)
);

create index if not exists community_messages_channel_created_idx
  on public.community_messages (channel, created_at asc);

alter table public.chat_members enable row level security;
alter table public.license_redemptions enable row level security;
alter table public.community_messages enable row level security;

-- No client policies: access only via Cloudflare Worker (service role).
