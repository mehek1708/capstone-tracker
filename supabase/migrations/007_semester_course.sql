-- Course belongs to the semester so future profile edits cannot relabel history.
-- Existing semesters retain their current records and have no inferred course.
begin;
alter table public.semesters add column if not exists course_code text;
alter table public.semesters add column if not exists course_name text;
alter table public.semesters add constraint semester_course_pair check (
 (course_code is null and course_name is null) or
 (course_code is not null and course_name is not null and length(trim(course_code)) between 1 and 200 and length(trim(course_name)) between 1 and 200)
);
create or replace function public.protect_semester_course() returns trigger
language plpgsql set search_path=public as $$
begin
 if (new.course_code,new.course_name) is distinct from (old.course_code,old.course_name)
 and exists(select 1 from public.entries where semester_id=old.id) then
  raise exception 'A semester with saved experiences cannot change its course';
 end if;
 return new;
end$$;
create trigger protect_semester_course before update on public.semesters
for each row execute function public.protect_semester_course();
commit;
