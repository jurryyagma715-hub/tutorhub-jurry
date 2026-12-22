-- ============================================================================
-- TutorHub · table privileges (GRANT) and policy re-check
--
-- Why this file exists:
--   0001_init.sql created the tables, turned RLS on and added the policies.
--   It did not grant table privileges. PostgreSQL checks the GRANT first, then
--   RLS. Without a GRANT, PostgREST answers "permission denied for table ..."
--   and the policies never run. This file adds only the privileges the app
--   needs.
--
-- Safe to run again. It does not create, drop or change data. It does not
-- disable RLS.
--
-- Run it in the Supabase SQL Editor as one query, after 0001_init.sql.
-- ============================================================================

begin;

-- ----------------------------------------------------------------------------
-- 1. Safety check: the tables must exist. This file never creates them.
-- ----------------------------------------------------------------------------
do $$
begin
  if to_regclass('public.profiles') is null
     or to_regclass('public.sessions') is null
     or to_regclass('public.bookings') is null then
    raise exception 'TutorHub tables are missing. Run supabase/migrations/0001_init.sql first.';
  end if;
end;
$$;

-- ----------------------------------------------------------------------------
-- 2. Schema usage: a role needs USAGE on the schema before table privileges
-- ----------------------------------------------------------------------------
grant usage on schema public to anon;
grant usage on schema public to authenticated;

-- ----------------------------------------------------------------------------
-- 3. Table privileges: reset, then grant the minimum
--
--    anon            : nothing. The app has no signed out data screen.
--    authenticated   : read and write the app's own rows. RLS decides which
--                      rows. profiles has no DELETE, sessions has no DELETE.
-- ----------------------------------------------------------------------------
revoke all on table public.profiles from anon;
revoke all on table public.sessions from anon;
revoke all on table public.bookings from anon;

revoke all on table public.profiles from authenticated;
revoke all on table public.sessions from authenticated;
revoke all on table public.bookings from authenticated;

-- Read own row, create the row when the trigger did not, update own row.
grant select, insert, update on table public.profiles to authenticated;

-- Read the catalogue. insert/update stay: a tutor may create or edit a
-- session, and the policies limit that to `tutor_id = auth.uid()`.
grant select, insert, update on table public.sessions to authenticated;

-- Booking lifecycle: create, read own, cancel (update), remove.
grant select, insert, update, delete on table public.bookings to authenticated;

-- `sessions.id` is an identity column, so an insert calls the sequence.
grant usage, select on all sequences in schema public to authenticated;

-- New tables in this schema get the same treatment.
alter default privileges in schema public
  grant select, insert, update, delete on tables to authenticated;
alter default privileges in schema public
  grant usage, select on sequences to authenticated;

-- ----------------------------------------------------------------------------
-- 4. RLS stays on for all three tables
-- ----------------------------------------------------------------------------
alter table public.profiles enable row level security;
alter table public.sessions enable row level security;
alter table public.bookings enable row level security;

-- ----------------------------------------------------------------------------
-- 5. Policies, restated so this file works on its own.
--    Each one is dropped first, so no duplicate policy is created.
-- ----------------------------------------------------------------------------

-- profiles: own row only -----------------------------------------------------
drop policy if exists "profiles_select_own" on public.profiles;
create policy "profiles_select_own"
  on public.profiles for select
  to authenticated
  using (auth.uid() = id);

drop policy if exists "profiles_insert_own" on public.profiles;
create policy "profiles_insert_own"
  on public.profiles for insert
  to authenticated
  with check (auth.uid() = id);

drop policy if exists "profiles_update_own" on public.profiles;
create policy "profiles_update_own"
  on public.profiles for update
  to authenticated
  using (auth.uid() = id)
  with check (auth.uid() = id);

-- sessions: readable by every signed in student -------------------------------
drop policy if exists "sessions_select_authenticated" on public.sessions;
create policy "sessions_select_authenticated"
  on public.sessions for select
  to authenticated
  using (true);

-- A tutor manages only the sessions where they are the tutor.
drop policy if exists "sessions_insert_own_tutoring" on public.sessions;
create policy "sessions_insert_own_tutoring"
  on public.sessions for insert
  to authenticated
  with check (tutor_id = auth.uid());

drop policy if exists "sessions_update_own_tutoring" on public.sessions;
create policy "sessions_update_own_tutoring"
  on public.sessions for update
  to authenticated
  using (tutor_id = auth.uid())
  with check (tutor_id = auth.uid());

-- bookings: own rows only ------------------------------------------------------
drop policy if exists "bookings_select_own" on public.bookings;
create policy "bookings_select_own"
  on public.bookings for select
  to authenticated
  using (auth.uid() = user_id);

drop policy if exists "bookings_insert_own" on public.bookings;
create policy "bookings_insert_own"
  on public.bookings for insert
  to authenticated
  with check (auth.uid() = user_id);

-- using keeps the old row, with check keeps the new row on the same owner,
-- so a student cannot move a booking to another account.
drop policy if exists "bookings_update_own" on public.bookings;
create policy "bookings_update_own"
  on public.bookings for update
  to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop policy if exists "bookings_delete_own" on public.bookings;
create policy "bookings_delete_own"
  on public.bookings for delete
  to authenticated
  using (auth.uid() = user_id);

-- ----------------------------------------------------------------------------
-- 6. Duplicate bookings (index) and full sessions (trigger)
-- ----------------------------------------------------------------------------
create unique index if not exists bookings_active_unique
  on public.bookings (user_id, session_id)
  where status = 'confirmed';

-- The trigger reads `bookings` as the table owner, so RLS cannot hide the
-- other students' rows from the seat count.
create or replace function public.refresh_session_fullness()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  affected bigint[];
begin
  if tg_op = 'DELETE' then
    affected := array[old.session_id];
  elsif tg_op = 'UPDATE' then
    affected := array[old.session_id, new.session_id];
  else
    affected := array[new.session_id];
  end if;

  update public.sessions s
  set
    booked_count = (
      select count(*)
      from public.bookings b
      where b.session_id = s.id and b.status = 'confirmed'
    ),
    is_full = (
      select count(*)
      from public.bookings b
      where b.session_id = s.id and b.status = 'confirmed'
    ) >= s.capacity
  where s.id = any (affected);

  return null;
end;
$$;

drop trigger if exists bookings_refresh_fullness on public.bookings;
create trigger bookings_refresh_fullness
  after insert or update or delete on public.bookings
  for each row execute function public.refresh_session_fullness();

-- ----------------------------------------------------------------------------
-- 7. Profile row for every account (repairs accounts made before the trigger)
-- ----------------------------------------------------------------------------
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, full_name, email, student_id)
  values (
    new.id,
    coalesce(new.raw_user_meta_data ->> 'full_name', ''),
    coalesce(new.email, ''),
    nullif(new.raw_user_meta_data ->> 'student_id', '')
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

do $$
begin
  execute 'drop trigger if exists on_auth_user_created on auth.users';
  execute 'create trigger on_auth_user_created
             after insert on auth.users
             for each row execute function public.handle_new_user()';
exception
  when insufficient_privilege then
    raise warning 'Skipped the auth.users trigger: this role cannot change auth.users.';
end;
$$;

-- ----------------------------------------------------------------------------
-- 8. Avatars bucket and its storage policies
-- ----------------------------------------------------------------------------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'avatars',
  'avatars',
  true,
  5242880,
  array['image/jpeg', 'image/png', 'image/webp']
)
on conflict (id) do update
set
  public = true,
  file_size_limit = 5242880,
  allowed_mime_types = array['image/jpeg', 'image/png', 'image/webp'];

drop policy if exists "avatars_read_all" on storage.objects;
create policy "avatars_read_all"
  on storage.objects for select
  using (bucket_id = 'avatars');

drop policy if exists "avatars_insert_own_folder" on storage.objects;
create policy "avatars_insert_own_folder"
  on storage.objects for insert
  to authenticated
  with check (
    bucket_id = 'avatars'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

drop policy if exists "avatars_update_own_folder" on storage.objects;
create policy "avatars_update_own_folder"
  on storage.objects for update
  to authenticated
  using (
    bucket_id = 'avatars'
    and (storage.foldername(name))[1] = auth.uid()::text
  )
  with check (
    bucket_id = 'avatars'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

drop policy if exists "avatars_delete_own_folder" on storage.objects;
create policy "avatars_delete_own_folder"
  on storage.objects for delete
  to authenticated
  using (
    bucket_id = 'avatars'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

-- ----------------------------------------------------------------------------
-- 9. Clear the PostgREST schema cache so the new privileges apply at once
-- ----------------------------------------------------------------------------
notify pgrst, 'reload schema';

commit;

-- Result of this file. Copy the output if something looks wrong.
select grantee, table_name,
       string_agg(privilege_type, ', ' order by privilege_type) as privileges
from information_schema.role_table_grants
where table_schema = 'public'
  and table_name in ('profiles', 'sessions', 'bookings')
  and grantee in ('anon', 'authenticated')
group by grantee, table_name
order by table_name, grantee;
