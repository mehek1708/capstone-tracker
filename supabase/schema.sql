-- Run once in a new Supabase project. Never run against existing records without migration review.
create extension if not exists btree_gist;
create table public.semesters(id uuid primary key default gen_random_uuid(),name text not null,starts date not null,ends date not null,goal integer not null default 100 check(goal>0),check(ends>=starts));
create table public.profiles(id uuid primary key references auth.users(id),first_name text not null,last_name text not null,email text not null,student_id text unique not null,course text not null);
create table public.supervisors(user_id uuid primary key references auth.users(id));
create function public.is_supervisor() returns boolean language sql stable security definer set search_path=public as $$select exists(select 1 from supervisors where user_id=auth.uid())$$;
create table public.enrollments(student_id uuid references public.profiles(id),semester_id uuid references public.semesters(id),primary key(student_id,semester_id));
create table public.entries(id uuid primary key default gen_random_uuid(),student_id uuid not null,semester_id uuid not null,day date not null,clock_in time not null,clock_out time not null,description text not null check(description ~ '[^[:space:]]' and length(description)<=2000),comments text check(length(comments)<=2000),hours numeric generated always as (extract(epoch from (clock_out-clock_in))/3600) stored,created_at timestamptz default now(),foreign key(student_id,semester_id) references public.enrollments(student_id,semester_id),check(clock_out>clock_in),exclude using gist(student_id with =,tsrange((day+clock_in),(day+clock_out),'[)') with &&));
create table public.correction_audit(id uuid primary key default gen_random_uuid(),entry_id uuid,actor uuid,old_record jsonb,new_record jsonb,changed_at timestamptz default now());
create function public.audit_correction() returns trigger language plpgsql security definer set search_path=public as $$begin insert into correction_audit(entry_id,actor,old_record,new_record) values(old.id,auth.uid(),to_jsonb(old),to_jsonb(new));return new;end$$;
create trigger audit_entry_update after update on public.entries for each row execute function public.audit_correction();
create function public.validate_entry() returns trigger language plpgsql set search_path=public as $$begin if new.day>(now() at time zone 'America/Los_Angeles')::date then raise exception 'Future dates are not allowed';end if;if not exists(select 1 from semesters where id=new.semester_id and new.day between starts and ends) then raise exception 'Date must be within the semester';end if;return new;end$$;
create trigger validate_entry before insert or update on public.entries for each row execute function public.validate_entry();
create table public.reminder_settings(semester_id uuid primary key references public.semesters(id),enabled boolean default false,reminder_time time default '18:00',expected_days integer[] default '{1,2,3,4,5}',holidays date[] default '{}',report_mode text default 'daily' check(report_mode in ('immediate','daily','weekly','dashboard')),report_weekday integer default 5);
create table public.email_deliveries(id uuid primary key default gen_random_uuid(),dedupe_key text unique not null,status text default 'pending',provider_id text,created_at timestamptz default now());
alter table public.semesters enable row level security;alter table public.profiles enable row level security;alter table public.supervisors enable row level security;alter table public.enrollments enable row level security;alter table public.entries enable row level security;alter table public.correction_audit enable row level security;alter table public.reminder_settings enable row level security;alter table public.email_deliveries enable row level security;
create policy read_semesters on public.semesters for select to authenticated using(true);
create policy manage_semesters on public.semesters for all to authenticated using(public.is_supervisor()) with check(public.is_supervisor());
create policy read_profiles on public.profiles for select to authenticated using(id=auth.uid() or public.is_supervisor());
create policy manage_profiles on public.profiles for all to authenticated using(public.is_supervisor()) with check(public.is_supervisor());
create policy read_enrollments on public.enrollments for select to authenticated using(student_id=auth.uid() or public.is_supervisor());
create policy manage_enrollments on public.enrollments for all to authenticated using(public.is_supervisor()) with check(public.is_supervisor());
create policy read_entries on public.entries for select to authenticated using(student_id=auth.uid() or public.is_supervisor());
create function public.is_verified() returns boolean language sql stable security definer set search_path=public as $$select exists(select 1 from auth.users where id=auth.uid() and email_confirmed_at is not null)$$;
create policy submit_entries on public.entries for insert to authenticated with check(student_id=auth.uid() and public.is_verified());
create policy correct_entries on public.entries for update to authenticated using(public.is_supervisor()) with check(public.is_supervisor());
create policy read_audit on public.correction_audit for select to authenticated using(public.is_supervisor());
create policy manage_settings on public.reminder_settings for all to authenticated using(public.is_supervisor()) with check(public.is_supervisor());
-- supervisors and email_deliveries intentionally have no client write policy.
-- Supervisor membership is provisioned only by the project owner through SQL.
