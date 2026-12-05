-- Grants for the service role (the server uses the secret key) on the app's tables
grant usage on schema public to service_role;
grant select, insert, update, delete on public.classes, public.profiles, public.lessons, public.schedule, public.results to service_role;
grant execute on function public.vn_today(), public.is_teacher(), public.my_class() to authenticated, service_role;
