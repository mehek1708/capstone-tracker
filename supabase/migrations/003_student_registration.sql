-- Run after schema.sql. Account provisioning is separate from semester enrollment.
alter table public.profiles add column if not exists course_name text not null default '';
create table if not exists public.registration_settings (
 id boolean primary key default true check(id),
 enabled boolean not null default false,
 email_domain text not null default 'northwestu.edu'
);
alter table public.registration_settings enable row level security;
-- No client policies: only an authorized database owner can open registration.
insert into public.registration_settings(id,enabled,email_domain) values(true,false,'northwestu.edu') on conflict(id) do nothing;
create or replace function public.create_student_profile() returns trigger
language plpgsql security definer set search_path=public as $$
declare details jsonb; config public.registration_settings;
begin
 details:=new.raw_user_meta_data;
 -- Owner-created/invited administrator accounts do not use public student registration.
 -- Untagged Auth users get no profile, enrollment, student records or supervisor privileges.
 if coalesce(details->>'student_registration','false')<>'true' then return new; end if;
 select * into config from public.registration_settings where id=true;
 if not coalesce(config.enabled,false) then raise exception 'Student registration is closed'; end if;
 if lower(split_part(new.email,'@',2))<>lower(config.email_domain) then raise exception 'Student email domain is not allowed'; end if;
 if exists(select 1 from unnest(array['first_name','last_name','student_id','course','course_name']) as fields(field_name) where length(btrim(coalesce(details->>field_name,'')))=0 or length(details->>field_name)>200) then raise exception 'Student details are incomplete'; end if;
 insert into public.profiles(id,first_name,last_name,email,student_id,course,course_name)
 values(new.id,btrim(details->>'first_name'),btrim(details->>'last_name'),lower(new.email),btrim(details->>'student_id'),btrim(details->>'course'),btrim(details->>'course_name'));
 return new;
end $$;
revoke all on function public.create_student_profile() from public;
create trigger provision_student_profile after insert on auth.users for each row execute function public.create_student_profile();
-- School owner opens registration only after email verification, privacy and staged checks:
-- update public.registration_settings set enabled=true where id=true;
-- Administrator membership remains controlled through public.supervisors (never user metadata).
