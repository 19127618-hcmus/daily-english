-- Hạn làm bài: số ngày sau ngày mở bài (giáo viên chỉnh theo lớp). Bài không bị khoá, chỉ hiện "trễ hạn".
alter table public.classes add column if not exists due_days smallint not null default 7 check (due_days between 1 and 60);
