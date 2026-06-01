-- Legacy per-user support threads (deprecated).
-- Use community_chat.sql for the shared customer lounge instead.

create table if not exists public.support_messages (
  id uuid primary key default gen_random_uuid(),
  thread_email text not null,
  sender text not null check (sender in ('user', 'staff', 'system')),
  body text not null,
  author_name text,
  created_at timestamptz not null default now(),
  constraint support_messages_body_len check (char_length(body) between 1 and 2000),
  constraint support_messages_thread_email_len check (char_length(thread_email) between 3 and 254)
);

create index if not exists support_messages_thread_created_idx
  on public.support_messages (thread_email, created_at asc);

alter table public.support_messages enable row level security;

-- No client policies: access only via Cloudflare Worker (service role).
