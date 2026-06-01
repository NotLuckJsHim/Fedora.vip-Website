-- Run after schema.sql on existing projects (safe to re-run).
-- Hardens profiles against invalid data and tightens storage uploads.

alter table public.profiles
  drop constraint if exists profiles_username_format,
  drop constraint if exists profiles_display_name_len,
  drop constraint if exists profiles_bio_len,
  drop constraint if exists profiles_avatar_https;

alter table public.profiles
  add constraint profiles_username_format check (
    username is null
    or username ~ '^[a-zA-Z0-9_]{3,24}$'
  ),
  add constraint profiles_display_name_len check (
    display_name is null
    or char_length(display_name) between 1 and 40
  ),
  add constraint profiles_bio_len check (
    bio is null
    or char_length(bio) <= 160
  ),
  add constraint profiles_avatar_https check (
    avatar_url is null
    or (
      avatar_url ~ '^https://'
      and char_length(avatar_url) <= 512
    )
  );

-- Only the account owner can read/write their row for updates (public read stays on select policy).
drop policy if exists "Users can update own profile" on public.profiles;

create policy "Users can update own profile"
  on public.profiles for update
  using (auth.uid() = id)
  with check (auth.uid() = id);

drop policy if exists "Users can upload own avatar" on storage.objects;
drop policy if exists "Users can update own avatar" on storage.objects;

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
