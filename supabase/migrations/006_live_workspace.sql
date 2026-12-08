-- Run after migrations 002 through 005. No accounts, enrollment or emails are created.
begin;
alter table public.correction_audit add column if not exists reason text;
create or replace function public.audit_correction() returns trigger
language plpgsql security definer set search_path=public as $$
declare explanation text:=nullif(btrim(current_setting('capstone.correction_reason',true)),'');
begin
 if explanation is null then raise exception 'A correction reason is required';end if;
 insert into public.correction_audit(entry_id,actor,old_record,new_record,reason)
 values(old.id,auth.uid(),to_jsonb(old),to_jsonb(new),explanation);return new;
end $$;
-- Direct browser updates must not bypass mandatory reasons or optimistic concurrency.
revoke update on public.entries from authenticated;
create or replace function public.workspace_correct_entry(p_id uuid,p_semester uuid,p_expected jsonb,p_change jsonb,p_reason text) returns void
language plpgsql security definer set search_path=public as $$
declare original public.entries; actual jsonb;
begin
 if not public.is_supervisor() or not public.is_verified() then raise exception 'Administrator access required';end if;
 if p_reason is null or length(btrim(p_reason))=0 or length(p_reason)>2000 then raise exception 'Correction reason required';end if;
 select * into original from public.entries where id=p_id and semester_id=p_semester for update;
 if not found then raise exception 'Record is unavailable';end if;
 actual:=jsonb_build_object('day',original.day,'clock_in',original.clock_in,'clock_out',original.clock_out,'description',original.description,'comments',coalesce(original.comments,''));
 if actual is distinct from p_expected then raise exception 'Record changed; refresh before correcting';end if;
 perform set_config('capstone.correction_reason',btrim(p_reason),true);
 update public.entries set day=(p_change->>'day')::date,clock_in=(p_change->>'clock_in')::time,clock_out=(p_change->>'clock_out')::time,description=p_change->>'description',comments=p_change->>'comments' where id=p_id;
end $$;
create or replace function public.workspace_enroll_student(p_student uuid,p_semester uuid) returns void
language plpgsql security definer set search_path=public as $$
begin
 if not public.is_supervisor() or not public.is_verified() then raise exception 'Administrator access required';end if;
 if not exists(select 1 from public.profiles p join auth.users u on u.id=p.id where p.id=p_student and u.email_confirmed_at is not null and lower(p.email)=lower(u.email) and lower(p.email) ~ '^[^[:space:]@]+@northwestu[.]edu$') then raise exception 'Verified university student required';end if;
 insert into public.enrollments(student_id,semester_id) values(p_student,p_semester) on conflict do nothing;
end $$;
-- Enrollment goes through the verified-student check, including direct API clients.
revoke insert,update,delete on public.enrollments from authenticated;
create or replace function public.workspace_registration_status() returns boolean
language plpgsql security definer set search_path=public as $$
begin
 if not public.is_supervisor() or not public.is_verified() then raise exception 'Administrator access required';end if;
 return coalesce((select enabled from public.registration_settings where id=true),false);
end $$;
create or replace function public.workspace_set_registration(p_enabled boolean) returns void
language plpgsql security definer set search_path=public as $$
begin
 if not public.is_supervisor() or not public.is_verified() then raise exception 'Administrator access required';end if;
 update public.registration_settings set enabled=p_enabled where id=true;
end $$;
create or replace function public.workspace_update_name(p_first text,p_last text) returns void
language plpgsql security definer set search_path=public as $$
begin
 if not public.is_verified() or length(btrim(coalesce(p_first,'')))=0 or length(p_first)>200 or length(btrim(coalesce(p_last,'')))=0 or length(p_last)>200 then raise exception 'Verified account and names required';end if;
 update public.profiles set first_name=btrim(p_first),last_name=btrim(p_last) where id=auth.uid();
 if not found then raise exception 'Profile unavailable';end if;
end $$;
-- Once earned and claimed, a flower cannot be replayed on another device.
create table if not exists public.student_achievements(
 student_id uuid not null,semester_id uuid not null,hours integer not null check(hours in(25,50,75,100)),
 earned_at timestamptz not null default now(),celebrated_at timestamptz,
 primary key(student_id,semester_id,hours),foreign key(student_id,semester_id) references public.enrollments(student_id,semester_id));
alter table public.student_achievements enable row level security;
create policy read_own_achievements on public.student_achievements for select to authenticated using(student_id=auth.uid() or public.is_supervisor());
create policy read_enrolled_reminder_settings on public.reminder_settings for select to authenticated
 using(exists(select 1 from public.enrollments en where en.semester_id=reminder_settings.semester_id and en.student_id=auth.uid()));
grant select on public.student_achievements to authenticated;
grant all on public.student_achievements to service_role;
-- Existing historical progress is a baseline, not a new celebration.
insert into public.student_achievements(student_id,semester_id,hours,celebrated_at)
 select e.student_id,e.semester_id,t.hours,now() from public.entries e cross join (values(25),(50),(75),(100)) t(hours)
 group by e.student_id,e.semester_id,t.hours having sum(e.hours)>=t.hours on conflict do nothing;
create or replace function public.workspace_record_achievements() returns trigger
language plpgsql security definer set search_path=public as $$
begin
 -- Serialize milestone calculations for concurrent submissions to the same enrollment.
 perform pg_advisory_xact_lock(hashtextextended(new.student_id::text||':'||new.semester_id::text,0));
 insert into public.student_achievements(student_id,semester_id,hours)
 select new.student_id,new.semester_id,t.hours from (values(25),(50),(75),(100)) t(hours)
 where (select coalesce(sum(hours),0) from public.entries where student_id=new.student_id and semester_id=new.semester_id)>=t.hours on conflict do nothing;
 return new;
end $$;
create trigger record_workspace_achievements after insert or update on public.entries for each row execute function public.workspace_record_achievements();
create or replace function public.workspace_claim_achievement(p_semester uuid) returns jsonb
language plpgsql security definer set search_path=public as $$
declare milestone integer;
begin
 if not public.is_verified() then raise exception 'Verified student account required';end if;
 select hours into milestone from public.student_achievements where student_id=auth.uid() and semester_id=p_semester and celebrated_at is null order by hours limit 1 for update skip locked;
 if milestone is null then return null;end if;
 update public.student_achievements set celebrated_at=now() where student_id=auth.uid() and semester_id=p_semester and hours=milestone;
 return jsonb_build_object('hours',milestone);
end $$;
-- Changing semester dates must not orphan earlier submissions outside the range.
create or replace function public.workspace_validate_semester() returns trigger
language plpgsql set search_path=public as $$
begin
 if exists(select 1 from public.entries where semester_id=new.id and (day<new.starts or day>new.ends)) then raise exception 'Semester dates would exclude existing records';end if;
 return new;
end $$;
create trigger protect_semester_history before update on public.semesters for each row execute function public.workspace_validate_semester();
revoke all on function public.workspace_correct_entry(uuid,uuid,jsonb,jsonb,text) from public,anon;
revoke all on function public.workspace_enroll_student(uuid,uuid) from public,anon;
revoke all on function public.workspace_registration_status() from public,anon;
revoke all on function public.workspace_set_registration(boolean) from public,anon;
revoke all on function public.workspace_update_name(text,text) from public,anon;
revoke all on function public.workspace_claim_achievement(uuid) from public,anon;
revoke all on function public.workspace_record_achievements() from public,anon,authenticated;
revoke all on function public.workspace_validate_semester() from public,anon,authenticated;
grant execute on function public.workspace_correct_entry(uuid,uuid,jsonb,jsonb,text),public.workspace_enroll_student(uuid,uuid),public.workspace_registration_status(),public.workspace_set_registration(boolean),public.workspace_update_name(text,text),public.workspace_claim_achievement(uuid) to authenticated;
commit;
