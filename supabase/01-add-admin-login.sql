-- ============================================================================
-- STEP 1 of 2 — Add the admin login and guest-safe functions
--
-- Safe to run while the old site is live: this only ADDS things.
-- Run it BEFORE the new site goes live.
--
-- Before you run it:
--   1. Supabase -> Authentication -> Users -> Add user (tick "Auto Confirm User")
--   2. Turn OFF "Allow new users to sign up" in the Authentication sign-in settings
--   3. Put the same email in the line marked EDIT THIS below
-- ============================================================================

begin;

-- 1. Who counts as an admin --------------------------------------------------
create table if not exists public.admin_users (
  user_id uuid primary key references auth.users(id) on delete cascade,
  created_at timestamptz not null default now()
);
alter table public.admin_users enable row level security;
revoke all on public.admin_users from public, anon, authenticated;

do $$
declare
  -- EDIT THIS. For two logins: array['first@example.com', 'second@example.com']
  admin_emails text[] := array['PUT-YOUR-EMAIL-HERE'];
  e text;
begin
  foreach e in array admin_emails loop
    insert into public.admin_users (user_id)
    select u.id from auth.users u where lower(u.email) = lower(btrim(e))
    on conflict do nothing;

    if not exists (
      select 1 from auth.users u join public.admin_users a on a.user_id = u.id
      where lower(u.email) = lower(btrim(e))
    ) then
      raise exception 'No Supabase login found for "%". Nothing was changed. Create it in Authentication -> Users, then check the EDIT THIS line.', e;
    end if;
  end loop;
end $$;

create or replace function public.is_admin()
returns boolean
language sql stable security definer set search_path = ''
as $$
  select exists (select 1 from public.admin_users a where a.user_id = (select auth.uid()));
$$;
revoke all on function public.is_admin() from public, anon;
grant execute on function public.is_admin() to authenticated;

-- 2. Private settings (holds the Google Sheet sync key) ----------------------
create table if not exists public.admin_secrets (
  key text primary key,
  value text not null
);
alter table public.admin_secrets enable row level security;
revoke all on public.admin_secrets from public, anon, authenticated;
grant select on public.admin_secrets to authenticated;
drop policy if exists "Admins read admin_secrets" on public.admin_secrets;
create policy "Admins read admin_secrets" on public.admin_secrets
  for select to authenticated using ((select public.is_admin()));

insert into public.admin_secrets (key, value)
values ('sheets_sync_key', replace(gen_random_uuid()::text || gen_random_uuid()::text, '-', ''))
on conflict (key) do nothing;

-- 3. Admins can manage everything --------------------------------------------
grant select, insert, update, delete
  on public.rsvp_groups, public.rsvp_guests, public.table_labels, public.wishes
  to authenticated;

drop policy if exists "Admins manage rsvp_groups" on public.rsvp_groups;
create policy "Admins manage rsvp_groups" on public.rsvp_groups
  for all to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));

drop policy if exists "Admins manage rsvp_guests" on public.rsvp_guests;
create policy "Admins manage rsvp_guests" on public.rsvp_guests
  for all to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));

drop policy if exists "Admins manage table_labels" on public.table_labels;
create policy "Admins manage table_labels" on public.table_labels
  for all to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));

drop policy if exists "Admins manage wishes" on public.wishes;
create policy "Admins manage wishes" on public.wishes
  for all to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));

-- 4. Guests submit (or edit) their own RSVP ----------------------------------
-- The returned id is random and only ever given to the browser that sent the
-- RSVP, so it works as that guest's private "edit" key.
create or replace function public.submit_rsvp(
  p_group_id uuid,
  p_group_name text,
  p_contact text,
  p_attending boolean,
  p_notes text,
  p_guests jsonb
)
returns uuid
language plpgsql security definer set search_path = ''
as $$
declare
  v_group uuid;
  v_attending boolean := coalesce(p_attending, true);
  v_kept uuid[] := '{}';
  v_match uuid;
  v_name text;
  v_diet text;
  v_guest jsonb;
  v_index int := 0;
begin
  if p_guests is null or jsonb_typeof(p_guests) <> 'array'
     or jsonb_array_length(p_guests) not between 1 and 40 then
    raise exception 'An RSVP needs between 1 and 40 guests';
  end if;
  if btrim(coalesce(p_group_name, '')) = '' then
    raise exception 'An RSVP needs a name';
  end if;

  if p_group_id is not null then
    update public.rsvp_groups g
       set group_name = left(btrim(p_group_name), 200),
           primary_contact = left(coalesce(p_contact, ''), 200),
           attending = v_attending,
           notes = left(coalesce(p_notes, ''), 2000)
     where g.id = p_group_id
    returning g.id into v_group;
  end if;

  if v_group is null then
    insert into public.rsvp_groups (group_name, primary_contact, attending, notes)
    values (left(btrim(p_group_name), 200), left(coalesce(p_contact, ''), 200),
            v_attending, left(coalesce(p_notes, ''), 2000))
    returning id into v_group;
  end if;

  for v_guest in select value from jsonb_array_elements(p_guests) loop
    v_index := v_index + 1;
    v_name := left(btrim(coalesce(v_guest ->> 'full_name', '')), 200);
    v_diet := left(coalesce(nullif(btrim(v_guest ->> 'dietary'), ''), 'none'), 200);
    if v_name = '' then
      raise exception 'Every guest needs a name';
    end if;

    -- Same person as before? Keep their row, so an edit doesn't lose their table.
    v_match := null;
    select g.id into v_match from public.rsvp_guests g
     where g.group_id = v_group and lower(g.full_name) = lower(v_name) and g.id <> all (v_kept)
     order by g.created_at, g.id limit 1;

    if v_match is not null then
      update public.rsvp_guests g
         set full_name = v_name, is_primary = (v_index = 1), dietary = v_diet,
             table_id = case when v_attending then g.table_id end
       where g.id = v_match;
    else
      insert into public.rsvp_guests (group_id, full_name, is_primary, dietary, table_id)
      values (v_group, v_name, v_index = 1, v_diet, null)
      returning id into v_match;
    end if;
    v_kept := v_kept || v_match;
  end loop;

  delete from public.rsvp_guests g where g.group_id = v_group and g.id <> all (v_kept);
  return v_group;
end $$;
revoke all on function public.submit_rsvp(uuid, text, text, boolean, text, jsonb) from public;
grant execute on function public.submit_rsvp(uuid, text, text, boolean, text, jsonb) to anon, authenticated;

-- 5. Find My Seat: returns one matching party (names + tables only) ----------
create or replace function public.find_my_seat(p_query text)
returns jsonb
language plpgsql stable security definer set search_path = ''
as $$
declare
  v_raw text := left(btrim(coalesce(p_query, '')), 200);
  v_name text := lower(regexp_replace(v_raw, '\s+', ' ', 'g'));
  v_digits text := regexp_replace(v_raw, '\D', '', 'g');
  v_group uuid;
begin
  if exists (select 1 from public.table_labels
              where table_id = '__setting_seat_finder_live' and lower(label) = 'false') then
    return jsonb_build_object('live', false, 'party', null);
  end if;

  if length(v_raw) < 2 then
    null;
  elsif position('@' in v_raw) > 0 then
    select g.id into v_group from public.rsvp_groups g
     where g.attending and exists (
       select 1 from regexp_matches(lower(g.primary_contact), '[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}', 'g') m
        where m[1] = lower(v_raw))
     order by g.created_at limit 1;
  elsif length(v_digits) >= 8 and v_raw ~ '^[0-9+() .-]+$' then
    select g.id into v_group from public.rsvp_groups g
     where g.attending and exists (
       select 1 from regexp_split_to_table(g.primary_contact, '[/,;]+') s
        where length(regexp_replace(s, '\D', '', 'g')) >= 8
          and right(regexp_replace(s, '\D', '', 'g'), 8) = right(v_digits, 8))
     order by g.created_at limit 1;
  else
    -- Full names, with or without a bracketed note such as "(Bride's Mother)"
    select g.id into v_group from public.rsvp_groups g
     where g.attending and exists (
       select 1 from (
         select g.group_name as n
         union all
         select x.full_name from public.rsvp_guests x where x.group_id = g.id
       ) names
       where v_name in (
         lower(btrim(regexp_replace(n, '\s+', ' ', 'g'))),
         lower(btrim(regexp_replace(regexp_replace(n, '\([^)]*\)|（[^）]*）', '', 'g'), '\s+', ' ', 'g')))
       ))
     order by g.created_at limit 1;
  end if;

  if v_group is null then
    return jsonb_build_object('live', true, 'party', null);
  end if;

  return jsonb_build_object('live', true, 'party', (
    select jsonb_build_object(
      'group_name', g.group_name,
      'guests', coalesce((
        select jsonb_agg(jsonb_build_object('full_name', x.full_name, 'table_id', x.table_id)
                         order by x.is_primary desc, x.created_at, x.id)
          from public.rsvp_guests x where x.group_id = g.id), '[]'::jsonb))
      from public.rsvp_groups g where g.id = v_group));
end $$;
revoke all on function public.find_my_seat(text) from public;
grant execute on function public.find_my_seat(text) to anon, authenticated;

-- 6. Guest poll: adds one vote without giving visitors write access -----------
create or replace function public.cast_poll_vote(p_question text, p_choice text, p_previous text default null)
returns jsonb
language plpgsql security definer set search_path = ''
as $$
declare
  v_key constant text := '__poll_votes_v1';
  v_all jsonb;
  v_sy int;
  v_ch int;
begin
  if p_question is null or p_question !~ '^q[0-9]{1,2}$'
     or p_choice is null or p_choice not in ('sy', 'ch') then
    raise exception 'Invalid vote';
  end if;

  insert into public.table_labels (table_id, label) values (v_key, '{}') on conflict do nothing;
  begin
    select label::jsonb into v_all from public.table_labels where table_id = v_key for update;
  exception when others then
    v_all := '{}'::jsonb; -- unreadable tally: start again
  end;
  if v_all is null or jsonb_typeof(v_all) <> 'object' then v_all := '{}'::jsonb; end if;

  v_sy := coalesce((v_all -> p_question ->> 'sy')::int, 0);
  v_ch := coalesce((v_all -> p_question ->> 'ch')::int, 0);
  if p_previous = 'sy' then v_sy := greatest(0, v_sy - 1); end if;
  if p_previous = 'ch' then v_ch := greatest(0, v_ch - 1); end if;
  if p_choice = 'sy' then v_sy := v_sy + 1; else v_ch := v_ch + 1; end if;

  v_all := v_all || jsonb_build_object(p_question, jsonb_build_object('sy', v_sy, 'ch', v_ch));
  update public.table_labels set label = v_all::text, updated_at = now() where table_id = v_key;
  return v_all;
end $$;
revoke all on function public.cast_poll_vote(text, text, text) from public;
grant execute on function public.cast_poll_vote(text, text, text) to anon, authenticated;

notify pgrst, 'reload schema';
commit;

-- The result below is your Google Sheet sync key. Keep it private.
-- It goes into Apps Script -> Project Settings -> Script Properties as SYNC_KEY.
select value as google_sheet_sync_key from public.admin_secrets where key = 'sheets_sync_key';
