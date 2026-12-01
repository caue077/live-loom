-- Live Loom: dados de cada usuário isolados por RLS.
-- Execute no SQL Editor do projeto Supabase dedicado ao Live Loom.
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text,
  preferences jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.media_items (
  id uuid primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  kind text not null check (kind in ('video', 'clip')),
  title text not null,
  storage_path text not null unique,
  mime_type text,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  check (split_part(storage_path, '/', 1) = user_id::text)
);
create index if not exists media_items_user_created_idx on public.media_items(user_id, created_at desc);

create table if not exists public.activity_events (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  description text not null,
  created_at timestamptz not null default now()
);
create index if not exists activity_events_user_created_idx on public.activity_events(user_id, created_at desc);

alter table public.profiles enable row level security;
alter table public.media_items enable row level security;
alter table public.activity_events enable row level security;

drop policy if exists profiles_owner on public.profiles;
create policy profiles_owner on public.profiles for all to authenticated
  using ((select auth.uid()) = id) with check ((select auth.uid()) = id);
drop policy if exists media_items_owner on public.media_items;
create policy media_items_owner on public.media_items for all to authenticated
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
drop policy if exists activity_events_owner on public.activity_events;
create policy activity_events_owner on public.activity_events for all to authenticated
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);

insert into storage.buckets (id, name, public)
values ('live-loom-media', 'live-loom-media', false)
on conflict (id) do nothing;

drop policy if exists live_loom_media_owner on storage.objects;
create policy live_loom_media_owner on storage.objects for all to authenticated
  using (bucket_id = 'live-loom-media' and (storage.foldername(name))[1] = (select auth.uid())::text)
  with check (bucket_id = 'live-loom-media' and (storage.foldername(name))[1] = (select auth.uid())::text);
