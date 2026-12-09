-- HENPAB STUDIO (เห็นภาพสตูดิโอ) Initial Schema
-- Run in Supabase SQL Editor or via `supabase db push`

create extension if not exists pgcrypto;

-- 1. Studio Settings (singleton row id = 1)
create table if not exists public.studio_settings (
  id integer primary key default 1 check (id = 1),
  studio_name_th text not null default 'เห็นภาพสตูดิโอ',
  studio_name_en text not null default 'HENPAB STUDIO',
  tagline_th text not null default 'บันทึกทุกช่วงเวลาสำคัญด้วยความตั้งใจ',
  tagline_en text not null default 'Timeless editorial photography & curated client galleries',
  logo_url text default '/logo.png',
  hero_image_url text,
  contact_line text,
  contact_ig text,
  contact_fb text,
  contact_email text,
  contact_phone text,
  default_locale text not null default 'th' check (default_locale in ('th', 'en')),
  default_theme text not null default 'light' check (default_theme in ('light', 'dark')),
  updated_at timestamptz not null default now()
);

insert into public.studio_settings (id)
values (1)
on conflict (id) do nothing;

alter table public.studio_settings enable row level security;

drop policy if exists "Public can read studio_settings" on public.studio_settings;
create policy "Public can read studio_settings"
  on public.studio_settings
  for select
  to anon, authenticated
  using (true);

-- 2. OAuth Connections (server-only via service role; zero public RLS policies)
create table if not exists public.oauth_connections (
  id integer primary key default 1 check (id = 1),
  provider text not null default 'google' check (provider in ('google')),
  account_email text not null,
  encrypted_refresh_token text not null,
  encrypted_access_token text,
  token_expires_at timestamptz,
  updated_at timestamptz not null default now()
);

alter table public.oauth_connections enable row level security;

-- 3. Galleries (server-only via service role so password_hash is never exposed)
create table if not exists public.galleries (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  title text not null,
  subtitle text,
  event_date date,
  drive_folder_id text not null,
  drive_folder_name text not null,
  cover_photo_file_id text,
  cover_focal_x smallint not null default 50 check (cover_focal_x between 0 and 100),
  cover_focal_y smallint not null default 50 check (cover_focal_y between 0 and 100),
  theme text not null default 'light' check (theme in ('light', 'dark')),
  is_public boolean not null default false,
  allow_download boolean not null default true,
  password_hash text,
  expires_at timestamptz,
  external_download_url text,
  photo_count integer not null default 0,
  last_synced_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_galleries_public_date
  on public.galleries (event_date desc nulls last, created_at desc)
  where is_public = true;

alter table public.galleries enable row level security;

-- 4. Gallery Sets (subfolder categories inside a Drive gallery folder)
create table if not exists public.gallery_sets (
  id uuid primary key default gen_random_uuid(),
  gallery_id uuid not null references public.galleries(id) on delete cascade,
  drive_folder_id text not null,
  name text not null,
  sort_order integer not null default 0,
  photo_count integer not null default 0,
  created_at timestamptz not null default now(),
  unique (gallery_id, drive_folder_id)
);

create index if not exists idx_gallery_sets_gallery_sort
  on public.gallery_sets (gallery_id, sort_order);

alter table public.gallery_sets enable row level security;

-- 5. Gallery Photos (cached metadata from Google Drive)
create table if not exists public.gallery_photos (
  id uuid primary key default gen_random_uuid(),
  gallery_id uuid not null references public.galleries(id) on delete cascade,
  set_id uuid not null references public.gallery_sets(id) on delete cascade,
  drive_file_id text not null,
  filename text not null,
  mime_type text not null,
  width integer not null default 1600,
  height integer not null default 1067,
  file_size bigint,
  taken_at timestamptz,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  unique (gallery_id, drive_file_id)
);

create index if not exists idx_gallery_photos_gallery_set_sort
  on public.gallery_photos (gallery_id, set_id, sort_order);

alter table public.gallery_photos enable row level security;

-- 6. Updated-at Trigger
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists trg_studio_settings_updated_at on public.studio_settings;
create trigger trg_studio_settings_updated_at
  before update on public.studio_settings
  for each row execute function public.set_updated_at();

drop trigger if exists trg_oauth_connections_updated_at on public.oauth_connections;
create trigger trg_oauth_connections_updated_at
  before update on public.oauth_connections
  for each row execute function public.set_updated_at();

drop trigger if exists trg_galleries_updated_at on public.galleries;
create trigger trg_galleries_updated_at
  before update on public.galleries
  for each row execute function public.set_updated_at();
