-- =============================================================
-- Learning Platform Schema
-- =============================================================

-- Profiles (one row per auth user)
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text,
  created_at timestamptz not null default now()
);

alter table public.profiles enable row level security;

drop policy if exists "profiles_select_own" on public.profiles;
drop policy if exists "profiles_insert_own" on public.profiles;
drop policy if exists "profiles_update_own" on public.profiles;
drop policy if exists "profiles_delete_own" on public.profiles;

create policy "profiles_select_own" on public.profiles for select using (auth.uid() = id);
create policy "profiles_insert_own" on public.profiles for insert with check (auth.uid() = id);
create policy "profiles_update_own" on public.profiles for update using (auth.uid() = id);
create policy "profiles_delete_own" on public.profiles for delete using (auth.uid() = id);

-- Subjects (math, coding)
create table if not exists public.subjects (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  name text not null,
  description text,
  icon text,
  accent text,
  order_index int not null default 0
);

alter table public.subjects enable row level security;

drop policy if exists "subjects_select_all" on public.subjects;
create policy "subjects_select_all" on public.subjects for select using (true);

-- Videos
create table if not exists public.videos (
  id uuid primary key default gen_random_uuid(),
  subject_id uuid not null references public.subjects(id) on delete cascade,
  title text not null,
  description text,
  video_url text not null,
  duration text,
  order_index int not null default 0,
  created_at timestamptz not null default now()
);

alter table public.videos enable row level security;

drop policy if exists "videos_select_all" on public.videos;
create policy "videos_select_all" on public.videos for select using (true);

-- Articles (slide based)
create table if not exists public.articles (
  id uuid primary key default gen_random_uuid(),
  subject_id uuid not null references public.subjects(id) on delete cascade,
  title text not null,
  description text,
  slides jsonb not null default '[]'::jsonb,
  order_index int not null default 0,
  created_at timestamptz not null default now()
);

alter table public.articles enable row level security;

drop policy if exists "articles_select_all" on public.articles;
create policy "articles_select_all" on public.articles for select using (true);

-- Questions
-- kind: 'quiz' (after lesson / exercise) or 'test' (harder exam)
-- difficulty: 1=easy 2=medium 3=hard
create table if not exists public.questions (
  id uuid primary key default gen_random_uuid(),
  subject_id uuid not null references public.subjects(id) on delete cascade,
  video_id uuid references public.videos(id) on delete set null,
  article_id uuid references public.articles(id) on delete set null,
  kind text not null check (kind in ('quiz','test')),
  difficulty int not null default 1,
  question text not null,
  options jsonb not null,
  correct_index int not null,
  explanation text not null,
  created_at timestamptz not null default now()
);

alter table public.questions enable row level security;

drop policy if exists "questions_select_all" on public.questions;
create policy "questions_select_all" on public.questions for select using (true);

-- User attempts (to track what the user has been exposed to)
create table if not exists public.attempts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  question_id uuid not null references public.questions(id) on delete cascade,
  selected_index int not null,
  is_correct boolean not null,
  created_at timestamptz not null default now()
);

alter table public.attempts enable row level security;

drop policy if exists "attempts_select_own" on public.attempts;
drop policy if exists "attempts_insert_own" on public.attempts;

create policy "attempts_select_own" on public.attempts for select using (auth.uid() = user_id);
create policy "attempts_insert_own" on public.attempts for insert with check (auth.uid() = user_id);

-- Auto create profile trigger
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, display_name)
  values (
    new.id,
    coalesce(new.raw_user_meta_data ->> 'display_name', split_part(new.email, '@', 1))
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();
