-- =============================================================
-- Admin support: is_admin flag + policies that let admins CRUD
-- all content tables and read all attempts for analytics.
-- =============================================================
-- After running this, promote the first admin manually, e.g.:
--   update public.profiles set is_admin = true
--   where id = (select id from auth.users where email = 'you@example.com');
-- =============================================================

-- 1. Flag on profiles
alter table public.profiles
  add column if not exists is_admin boolean not null default false;

-- 2. Helper function (SECURITY DEFINER to safely query profiles
-- without triggering its own RLS when used inside other policies).
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select coalesce(
    (select is_admin from public.profiles where id = auth.uid()),
    false
  );
$$;

grant execute on function public.is_admin() to anon, authenticated;

-- 3. Admin-wide content CRUD policies (content tables are world-
-- readable already, so we only need write policies).
-- Drop then recreate to stay idempotent.
drop policy if exists "admin_manage_subjects" on public.subjects;
create policy "admin_manage_subjects" on public.subjects
  for all using (public.is_admin()) with check (public.is_admin());

drop policy if exists "admin_manage_videos" on public.videos;
create policy "admin_manage_videos" on public.videos
  for all using (public.is_admin()) with check (public.is_admin());

drop policy if exists "admin_manage_articles" on public.articles;
create policy "admin_manage_articles" on public.articles
  for all using (public.is_admin()) with check (public.is_admin());

drop policy if exists "admin_manage_questions" on public.questions;
create policy "admin_manage_questions" on public.questions
  for all using (public.is_admin()) with check (public.is_admin());

-- 4. Let admins read analytics data from users' attempts
drop policy if exists "attempts_select_admin" on public.attempts;
create policy "attempts_select_admin" on public.attempts
  for select using (public.is_admin());

-- 5. Let admins read profile rows (needed for admin analytics)
drop policy if exists "profiles_select_admin" on public.profiles;
create policy "profiles_select_admin" on public.profiles
  for select using (public.is_admin());

drop policy if exists "profiles_update_admin" on public.profiles;
create policy "profiles_update_admin" on public.profiles
  for update using (public.is_admin()) with check (public.is_admin());
