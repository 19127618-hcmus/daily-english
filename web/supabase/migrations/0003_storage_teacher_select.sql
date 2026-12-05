-- Storage needs SELECT for teachers to delete images (remove() looks the file up before deleting).
drop policy if exists lesson_images_teacher_select on storage.objects;
create policy lesson_images_teacher_select on storage.objects for select to authenticated
  using (bucket_id = 'lesson-images' and public.is_teacher());
