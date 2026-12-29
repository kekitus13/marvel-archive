-- Ejecutar solo en un proyecto Supabase propio. No contiene credenciales.
create table if not exists public.marvel_archive_sync (
 user_id uuid primary key references auth.users(id) on delete cascade,
 revision bigint not null check (revision >= 1),
 payload jsonb not null check (jsonb_typeof(payload) = 'object'),
 updated_at timestamptz not null default now()
);
alter table public.marvel_archive_sync enable row level security;
revoke all on public.marvel_archive_sync from anon, authenticated;
grant select, insert, update on public.marvel_archive_sync to authenticated;
drop policy if exists "read own archive" on public.marvel_archive_sync;
drop policy if exists "insert own archive" on public.marvel_archive_sync;
drop policy if exists "update own archive" on public.marvel_archive_sync;
create policy "read own archive" on public.marvel_archive_sync for select to authenticated using ((select auth.uid()) = user_id);
create policy "insert own archive" on public.marvel_archive_sync for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "update own archive" on public.marvel_archive_sync for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
