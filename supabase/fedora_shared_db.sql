-- Fedora.vip dashboard schema for the shared Supabase project.
-- Adds public.profiles and avatars storage; does not modify public.users.
-- Safe to run on: https://ffxftuwgypjecrxsjtjs.supabase.co

create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  username text unique,
  display_name text,
  avatar_url text,
  bio text,
  updated_at timestamptz default now(),
  constraint profiles_username_format check (
    username is null
    or username ~ '^[a-zA-Z0-9_]{3,24}$'
  ),
  constraint profiles_display_name_len check (
    display_name is null
    or char_length(display_name) between 1 and 40
  ),
  constraint profiles_bio_len check (
    bio is null
    or char_length(bio) <= 160
  ),
  constraint profiles_avatar_https check (
    avatar_url is null
    or (
      avatar_url ~ '^https://'
      and char_length(avatar_url) <= 512
    )
  )
);

alter table public.profiles enable row level security;

drop policy if exists "Profiles are viewable by everyone" on public.profiles;
drop policy if exists "Users can insert own profile" on public.profiles;
drop policy if exists "Users can update own profile" on public.profiles;

create policy "Profiles are viewable by everyone"
  on public.profiles for select
  using (true);

create policy "Users can insert own profile"
  on public.profiles for insert
  with check (auth.uid() = id);

create policy "Users can update own profile"
  on public.profiles for update
  using (auth.uid() = id)
  with check (auth.uid() = id);

create or replace function public.fedora_handle_new_user ()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, display_name)
  values (
    new.id,
    coalesce(new.raw_user_meta_data ->> 'display_name', split_part(new.email, '@', 1))
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists fedora_on_auth_user_created on auth.users;

create trigger fedora_on_auth_user_created
  after insert on auth.users
  for each row
  execute function public.fedora_handle_new_user();

insert into storage.buckets (id, name, public)
values ('avatars', 'avatars', true)
on conflict (id) do nothing;

drop policy if exists "Avatar images are publicly accessible" on storage.objects;
drop policy if exists "Users can upload own avatar" on storage.objects;
drop policy if exists "Users can update own avatar" on storage.objects;
drop policy if exists "Users can delete own avatar" on storage.objects;

create policy "Avatar images are publicly accessible"
  on storage.objects for select
  using (bucket_id = 'avatars');

create policy "Users can upload own avatar"
  on storage.objects for insert
  with check (
    bucket_id = 'avatars'
    and (storage.foldername (name))[1] = auth.uid()::text
    and lower(storage.extension (name)) in ('png', 'jpg', 'jpeg', 'webp', 'gif')
  );

create policy "Users can update own avatar"
  on storage.objects for update
  using (
    bucket_id = 'avatars'
    and (storage.foldername (name))[1] = auth.uid()::text
  )
  with check (
    bucket_id = 'avatars'
    and (storage.foldername (name))[1] = auth.uid()::text
    and lower(storage.extension (name)) in ('png', 'jpg', 'jpeg', 'webp', 'gif')
  );

create policy "Users can delete own avatar"
  on storage.objects for delete
  using (
    bucket_id = 'avatars'
    and (storage.foldername (name))[1] = auth.uid()::text
  );
