-- Storage cần quyền SELECT thì giáo viên mới xoá được ảnh (remove() tìm file trước khi xoá).
drop policy if exists lesson_images_teacher_select on storage.objects;
create policy lesson_images_teacher_select on storage.objects for select to authenticated
  using (bucket_id = 'lesson-images' and public.is_teacher());
