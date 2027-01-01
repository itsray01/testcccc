-- ============================================================================
-- STEP 2 of 2 — Close public access to the guest list
--
-- Run this only AFTER the new site is live and you have checked that:
--   - you can log in on /admin and see your guests
--   - a test RSVP goes through
--   - Find My Seat works
--
-- Your guest list stays exposed until this has been run.
-- ============================================================================

begin;

do $$
declare
  p record;
  v_ready boolean := false;
begin
  if to_regclass('public.admin_users') is not null then
    select exists (select 1 from public.admin_users) into v_ready;
  end if;
  if not v_ready then
    raise exception 'No admin login is set up yet. Nothing was changed. Run 01-add-admin-login.sql first.';
  end if;

  -- Remove every old rule on these tables, whatever it was called.
  for p in
    select schemaname, tablename, policyname from pg_policies
     where schemaname = 'public'
       and tablename in ('rsvp_groups', 'rsvp_guests', 'table_labels', 'wishes')
       and policyname not like 'Admins manage %'
  loop
    execute format('drop policy %I on %I.%I', p.policyname, p.schemaname, p.tablename);
  end loop;
end $$;

alter table public.rsvp_groups enable row level security;
alter table public.rsvp_guests enable row level security;
alter table public.table_labels enable row level security;
alter table public.wishes enable row level security;

-- Visitors get no direct access to guests at all (they use the step 1 functions).
revoke all on public.rsvp_groups, public.rsvp_guests, public.table_labels, public.wishes
  from public, anon;

-- Visitors can read three harmless settings, and nothing else, from table_labels.
grant select on public.table_labels to anon;
create policy "Public read site settings" on public.table_labels
  for select to anon
  using (table_id in ('__poll_votes_v1', '__hidden_wishes_v1', '__setting_seat_finder_live'));

-- Visitors can read the wishes wall and post to it, but not edit or delete.
grant select on public.wishes to anon;
grant insert (author, is_anonymous, message) on public.wishes to anon;
create policy "Public read wishes" on public.wishes for select to anon using (true);
create policy "Public post wishes" on public.wishes for insert to anon
  with check (length(author) <= 200 and length(message) between 1 and 3000000);

notify pgrst, 'reload schema';
commit;

-- Check: the two rsvp_ rows must say false in every column.
select t.tablename as table_name,
       has_any_column_privilege('anon', format('public.%I', t.tablename), 'select') as visitors_can_read,
       has_any_column_privilege('anon', format('public.%I', t.tablename), 'insert') as visitors_can_add,
       has_any_column_privilege('anon', format('public.%I', t.tablename), 'update') as visitors_can_edit,
       has_table_privilege('anon', format('public.%I', t.tablename), 'delete') as visitors_can_delete
  from pg_tables t where t.schemaname = 'public' order by 1;
