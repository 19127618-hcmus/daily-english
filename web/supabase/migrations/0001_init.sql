-- Daily English – initial schema
-- Run with: npm run migrate  (or paste into Supabase → SQL Editor)

create extension if not exists pgcrypto;

-- ---------- Tables ----------
create table if not exists public.classes (
  id           uuid primary key default gen_random_uuid(),
  name         text not null,
  mode         text not null default 'weekly' check (mode in ('weekly','daily')),
  days         smallint[] not null default '{1,3,5}',          -- 0 = CN, 1 = T2 … 6 = T7
  per_session  smallint not null default 1 check (per_session between 1 and 5),
  theme        text,                                           -- accent colour (null = default)
  bg           text,                                           -- background colour (key or #rrggbb)
  allow_pick   boolean not null default true,                  -- students may pick their own colours
  created_at   timestamptz not null default now()
);

create table if not exists public.profiles (
  id          uuid primary key references auth.users on delete cascade,
  role        text not null check (role in ('teacher','student')),
  full_name   text not null,
  username    text unique,
  class_id    uuid references public.classes on delete set null,
  theme       text,
  bg          text,
  created_at  timestamptz not null default now()
);
create index if not exists profiles_class_idx on public.profiles(class_id);

create table if not exists public.lessons (
  id          uuid primary key default gen_random_uuid(),
  title       text not null,
  type        text not null check (type in ('phonics','cambridge','communication')),
  video_url   text not null default '',
  questions   jsonb not null default '[]'::jsonb,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

create table if not exists public.schedule (
  id         uuid primary key default gen_random_uuid(),
  class_id   uuid not null references public.classes on delete cascade,
  lesson_id  uuid not null references public.lessons on delete cascade,
  open_date  date not null,
  created_at timestamptz not null default now(),
  unique (class_id, lesson_id, open_date)
);
create index if not exists schedule_class_date_idx on public.schedule(class_id, open_date);

create table if not exists public.results (
  student_id  uuid not null references public.profiles on delete cascade,
  lesson_id   uuid not null references public.lessons on delete cascade,
  best_score  int not null,
  last_score  int not null,
  total       int not null,
  attempts    int not null default 1,
  updated_at  timestamptz not null default now(),
  primary key (student_id, lesson_id)
);

-- ---------- Helper functions ----------
create or replace function public.vn_today() returns date
language sql stable as $$ select (now() at time zone 'Asia/Ho_Chi_Minh')::date $$;

create or replace function public.is_teacher() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.profiles where id = auth.uid() and role = 'teacher')
$$;

create or replace function public.my_class() returns uuid
language sql stable security definer set search_path = public as $$
  select class_id from public.profiles where id = auth.uid()
$$;

-- ---------- Permissions ----------
revoke all on public.classes, public.profiles, public.lessons, public.schedule, public.results from anon;
grant select, insert, update, delete on public.classes, public.profiles, public.lessons, public.schedule, public.results to authenticated;

alter table public.classes  enable row level security;
alter table public.profiles enable row level security;
alter table public.lessons  enable row level security;
alter table public.schedule enable row level security;
alter table public.results  enable row level security;

-- Teachers: full access
drop policy if exists teacher_all on public.classes;
create policy teacher_all on public.classes  for all to authenticated using (public.is_teacher()) with check (public.is_teacher());
drop policy if exists teacher_all on public.profiles;
create policy teacher_all on public.profiles for all to authenticated using (public.is_teacher()) with check (public.is_teacher());
drop policy if exists teacher_all on public.lessons;
create policy teacher_all on public.lessons  for all to authenticated using (public.is_teacher()) with check (public.is_teacher());
drop policy if exists teacher_all on public.schedule;
create policy teacher_all on public.schedule for all to authenticated using (public.is_teacher()) with check (public.is_teacher());
drop policy if exists teacher_all on public.results;
create policy teacher_all on public.results  for all to authenticated using (public.is_teacher()) with check (public.is_teacher());

-- Students: read their own data only. They never read the lessons table directly (it has answers);
-- the server reads lessons with the service role after checking the lesson is open for the class.
drop policy if exists own_profile on public.profiles;
create policy own_profile on public.profiles for select to authenticated using (id = auth.uid());
drop policy if exists own_class on public.classes;
create policy own_class on public.classes for select to authenticated using (id = public.my_class());
drop policy if exists opened_schedule on public.schedule;
create policy opened_schedule on public.schedule for select to authenticated
  using (class_id = public.my_class() and open_date <= public.vn_today());
drop policy if exists own_results on public.results;
create policy own_results on public.results for select to authenticated using (student_id = auth.uid());

-- ---------- Exercise images ----------
insert into storage.buckets (id, name, public) values ('lesson-images', 'lesson-images', true)
  on conflict (id) do nothing;
drop policy if exists lesson_images_teacher_write on storage.objects;
create policy lesson_images_teacher_write on storage.objects for insert to authenticated
  with check (bucket_id = 'lesson-images' and public.is_teacher());
drop policy if exists lesson_images_teacher_modify on storage.objects;
create policy lesson_images_teacher_modify on storage.objects for update to authenticated
  using (bucket_id = 'lesson-images' and public.is_teacher());
drop policy if exists lesson_images_teacher_delete on storage.objects;
create policy lesson_images_teacher_delete on storage.objects for delete to authenticated
  using (bucket_id = 'lesson-images' and public.is_teacher());
