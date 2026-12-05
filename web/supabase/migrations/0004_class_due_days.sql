-- Due date: number of days after a lesson opens (set per class by the teacher). Lessons are never locked, only shown as "overdue".
alter table public.classes add column if not exists due_days smallint not null default 7 check (due_days between 1 and 60);
