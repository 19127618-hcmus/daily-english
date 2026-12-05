-- Rename the lesson type 'giaotiep' to 'communication' (English-only identifiers).
alter table public.lessons drop constraint if exists lessons_type_check;
update public.lessons set type = 'communication' where type = 'giaotiep';
alter table public.lessons add constraint lessons_type_check check (type in ('phonics','cambridge','communication'));
