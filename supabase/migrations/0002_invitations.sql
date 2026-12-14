-- HENPAB STUDIO Online E-Invitations & RSVP Schema
-- Run in Supabase SQL Editor or via `supabase db push`

create table if not exists public.invitations (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  event_type text not null default 'wedding' check (event_type in ('wedding', 'ordination', 'graduation', 'event')),
  template text not null default 'minimal' check (template in ('minimal', 'romantic', 'dark')),
  accent_color text not null default '#8c7a5b',
  title text not null,
  subtitle text,
  hosts_text text,
  greeting_text text,
  event_date timestamptz not null,
  event_end_time timestamptz,
  venue_name text,
  venue_address text,
  google_maps_url text,
  google_maps_embed_url text,
  cover_image jsonb,
  gallery_photos jsonb not null default '[]'::jsonb,
  linked_gallery_slug text,
  schedule_items jsonb not null default '[]'::jsonb,
  dress_code_note text,
  dress_code_colors jsonb not null default '[]'::jsonb,
  rsvp_enabled boolean not null default true,
  guestbook_enabled boolean not null default true,
  gift_enabled boolean not null default false,
  gift_title text,
  gift_bank_name text,
  gift_account_name text,
  gift_account_number text,
  gift_qr_image text,
  music_url text,
  rsvp_access_key text not null,
  is_published boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.invitations enable row level security;

drop trigger if exists trg_invitations_updated_at on public.invitations;
create trigger trg_invitations_updated_at
  before update on public.invitations
  for each row execute function public.set_updated_at();

create table if not exists public.invitation_rsvps (
  id uuid primary key default gen_random_uuid(),
  invitation_id uuid not null references public.invitations(id) on delete cascade,
  guest_name text not null,
  phone text,
  attending text not null default 'yes' check (attending in ('yes', 'no', 'maybe')),
  guest_count smallint not null default 1 check (guest_count between 1 and 20),
  note text,
  blessing text,
  created_at timestamptz not null default now()
);

create index if not exists idx_invitation_rsvps_inv_created
  on public.invitation_rsvps (invitation_id, created_at desc);

alter table public.invitation_rsvps enable row level security;
