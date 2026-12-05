-- A lesson's study material can be a YouTube video, a reading text or a PDF (one of them; the others stay empty).
alter table public.lessons add column if not exists material_text text not null default '';
alter table public.lessons add column if not exists pdf_url text not null default '';

-- ---------- Lesson PDFs ----------
-- Public like lesson-images: students load PDFs straight from storage; file names are random UUIDs.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
  values ('lesson-files', 'lesson-files', true, 20971520, array['application/pdf'])
  on conflict (id) do update set file_size_limit = excluded.file_size_limit, allowed_mime_types = excluded.allowed_mime_types;
drop policy if exists lesson_files_teacher_write on storage.objects;
create policy lesson_files_teacher_write on storage.objects for insert to authenticated
  with check (bucket_id = 'lesson-files' and public.is_teacher());
drop policy if exists lesson_files_teacher_modify on storage.objects;
create policy lesson_files_teacher_modify on storage.objects for update to authenticated
  using (bucket_id = 'lesson-files' and public.is_teacher());
drop policy if exists lesson_files_teacher_delete on storage.objects;
create policy lesson_files_teacher_delete on storage.objects for delete to authenticated
  using (bucket_id = 'lesson-files' and public.is_teacher());
drop policy if exists lesson_files_teacher_select on storage.objects;
create policy lesson_files_teacher_select on storage.objects for select to authenticated
  using (bucket_id = 'lesson-files' and public.is_teacher());
