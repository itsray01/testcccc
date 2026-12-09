-- ============================================================================
-- Seah Yi & Charlene Wedding — Supabase Free Tier Schema
-- Run this once in Supabase Dashboard -> SQL Editor -> New Query -> Run
-- ============================================================================

-- 1. Consolidated RSVP Party Groups (one row per household / group submission)
create table if not exists public.rsvp_groups (
  id uuid primary key default gen_random_uuid(),
  group_name text not null,
  primary_contact text default '',
  attending boolean not null default true,
  notes text default '',
  created_at timestamptz not null default now()
);

-- 2. Individual Guests linked to their Party Group + Glasshouse Table Assignment
create table if not exists public.rsvp_guests (
  id uuid primary key default gen_random_uuid(),
  group_id uuid not null references public.rsvp_groups(id) on delete cascade,
  full_name text not null,
  is_primary boolean not null default false,
  dietary text not null default 'none',
  table_id text default null,
  created_at timestamptz not null default now()
);

-- 3. Custom Table Labels (e.g. "Bride's Family", "NUS Friends")
create table if not exists public.table_labels (
  table_id text primary key,
  label text not null default '',
  updated_at timestamptz not null default now()
);

-- 4. Public Wishes Wall (anonymous by default)
create table if not exists public.wishes (
  id uuid primary key default gen_random_uuid(),
  author text not null default 'Anonymous',
  is_anonymous boolean not null default true,
  message text not null,
  created_at timestamptz not null default now()
);

-- Helpful indexes
create index if not exists idx_rsvp_guests_group_id on public.rsvp_guests(group_id);
create index if not exists idx_rsvp_guests_table_id on public.rsvp_guests(table_id);

-- Row Level Security (RLS)
alter table public.rsvp_groups enable row level security;
alter table public.rsvp_guests enable row level security;
alter table public.table_labels enable row level security;
alter table public.wishes enable row level security;

-- Public wedding site & admin panel policies (anon key access)
-- Note: For a private wedding invite URL + couple admin passcode, anon CRUD lets
-- guests submit RSVPs/wishes and the couple assign seats directly from GitHub Pages.
drop policy if exists "Allow anon read rsvp_groups" on public.rsvp_groups;
create policy "Allow anon read rsvp_groups" on public.rsvp_groups for select using (true);
drop policy if exists "Allow anon insert rsvp_groups" on public.rsvp_groups;
create policy "Allow anon insert rsvp_groups" on public.rsvp_groups for insert with check (true);
drop policy if exists "Allow anon update rsvp_groups" on public.rsvp_groups;
create policy "Allow anon update rsvp_groups" on public.rsvp_groups for update using (true);
drop policy if exists "Allow anon delete rsvp_groups" on public.rsvp_groups;
create policy "Allow anon delete rsvp_groups" on public.rsvp_groups for delete using (true);

drop policy if exists "Allow anon read rsvp_guests" on public.rsvp_guests;
create policy "Allow anon read rsvp_guests" on public.rsvp_guests for select using (true);
drop policy if exists "Allow anon insert rsvp_guests" on public.rsvp_guests;
create policy "Allow anon insert rsvp_guests" on public.rsvp_guests for insert with check (true);
drop policy if exists "Allow anon update rsvp_guests" on public.rsvp_guests;
create policy "Allow anon update rsvp_guests" on public.rsvp_guests for update using (true);
drop policy if exists "Allow anon delete rsvp_guests" on public.rsvp_guests;
create policy "Allow anon delete rsvp_guests" on public.rsvp_guests for delete using (true);

drop policy if exists "Allow anon all table_labels" on public.table_labels;
create policy "Allow anon all table_labels" on public.table_labels for all using (true) with check (true);

drop policy if exists "Allow anon read wishes" on public.wishes;
create policy "Allow anon read wishes" on public.wishes for select using (true);
drop policy if exists "Allow anon insert wishes" on public.wishes;
create policy "Allow anon insert wishes" on public.wishes for insert with check (true);
