-- Verified university students join from a semester link without staff approval.
-- The registration gate still controls new joins; existing enrollment is retained.
begin;
create or replace function public.workspace_join_semester(p_semester uuid default null)
returns uuid language plpgsql security definer set search_path=public as $$
declare v_student uuid:=auth.uid(); v_target uuid:=p_semester; v_hint text; v_domain text; v_open boolean;
begin
 if not public.is_verified() or public.is_supervisor() then raise exception 'Verified student account required';end if;
 select email_domain,enabled into v_domain,v_open from public.registration_settings where id=true;
 if not exists(select 1 from auth.users u join public.profiles p on p.id=u.id
   where u.id=v_student and u.email_confirmed_at is not null and lower(split_part(u.email,'@',2))=lower(v_domain)) then
  raise exception 'Verified university student required';
 end if;
 if v_target is null then
  -- Once assigned, a plain sign-in never silently enrolls the student elsewhere.
  if exists(select 1 from public.enrollments where student_id=v_student) then return null;end if;
  select raw_user_meta_data->>'requested_semester' into v_hint from auth.users where id=v_student;
  if v_hint ~* '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$' then v_target:=v_hint::uuid;
  else
   select id into v_target from public.semesters
   where ends >= (now() at time zone 'America/Los_Angeles')::date
   order by case when starts <= (now() at time zone 'America/Los_Angeles')::date then 0 else 1 end,
     case when starts <= (now() at time zone 'America/Los_Angeles')::date then -extract(epoch from starts::timestamp) else extract(epoch from starts::timestamp) end,id limit 1;
  end if;
 end if;
 if v_target is null then return null;end if;
 if exists(select 1 from public.enrollments where student_id=v_student and semester_id=v_target) then return v_target;end if;
 if not coalesce(v_open,false) then raise exception 'Student registration is closed';end if;
 if not exists(select 1 from public.semesters where id=v_target and ends >= (now() at time zone 'America/Los_Angeles')::date) then raise exception 'This semester is not open for joining';end if;
 insert into public.enrollments(student_id,semester_id) values(v_student,v_target) on conflict do nothing;
 return v_target;
end$$;
revoke all on function public.workspace_join_semester(uuid) from public,anon;
grant execute on function public.workspace_join_semester(uuid) to authenticated;
commit;
