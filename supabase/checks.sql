-- ============================================================================
-- TutorHub · read-only checks
--
-- Run this file in the Supabase SQL Editor BEFORE a migration, to see what the
-- project already contains, and AFTER a migration, to confirm the result.
-- It only reads. It changes nothing and deletes nothing.
-- ============================================================================

-- 1. Tables in the public schema ---------------------------------------------
select table_schema, table_name
from information_schema.tables
where table_schema = 'public'
  and table_type = 'BASE TABLE'
order by table_name;

-- 2. Table privileges for the app roles --------------------------------------
--    "permission denied for table ..." means a row is missing here.
select table_name, grantee,
       string_agg(privilege_type, ', ' order by privilege_type) as privileges
from information_schema.role_table_grants
where table_schema = 'public'
  and table_name in ('profiles', 'sessions', 'bookings')
  and grantee in ('anon', 'authenticated')
group by table_name, grantee
order by table_name, grantee;

-- 3. Columns of the TutorHub tables ------------------------------------------
select table_name, column_name, data_type, is_nullable
from information_schema.columns
where table_schema = 'public'
  and table_name in ('profiles', 'sessions', 'bookings')
order by table_name, ordinal_position;

-- 4. Policies on public tables and on storage.objects ------------------------
select schemaname, tablename, policyname, permissive, cmd, roles::text as roles
from pg_policies
where schemaname in ('public', 'storage')
order by schemaname, tablename, policyname;

-- 5. Is RLS on? ---------------------------------------------------------------
select c.relname as table_name,
       c.relrowsecurity as rls_enabled,
       c.relforcerowsecurity as rls_forced
from pg_class c
join pg_namespace n on n.oid = c.relnamespace
where n.nspname = 'public'
  and c.relname in ('profiles', 'sessions', 'bookings')
order by c.relname;

-- 6. Storage buckets ----------------------------------------------------------
select id, name, public, file_size_limit, allowed_mime_types
from storage.buckets
order by id;

-- 7. Triggers on the TutorHub tables and on auth.users -----------------------
select n.nspname as schema_name,
       c.relname as table_name,
       t.tgname as trigger_name
from pg_trigger t
join pg_class c on c.oid = t.tgrelid
join pg_namespace n on n.oid = c.relnamespace
where not t.tgisinternal
  and n.nspname in ('public', 'auth')
order by n.nspname, c.relname, t.tgname;

-- 8. Demo sessions (works only after the migration has run) ------------------
-- select id, subject, date, start_time, capacity, booked_count, is_full
-- from public.sessions
-- order by date, start_time;
