-- Run after schema.sql and migrations 002/003. Does NOT activate email sending.
alter table public.email_deliveries add column if not exists payload jsonb;
alter table public.email_deliveries add column if not exists kind text;
alter table public.email_deliveries add column if not exists attempts integer not null default 0;
alter table public.email_deliveries add column if not exists first_attempt_at timestamptz;
alter table public.email_deliveries add column if not exists lease_token uuid;
alter table public.email_deliveries add column if not exists lease_until timestamptz;
alter table public.email_deliveries add column if not exists last_error text;
create index if not exists email_deliveries_recent on public.email_deliveries(created_at desc);
create table if not exists public.reminder_runs(id uuid primary key default gen_random_uuid(),started_at timestamptz not null default now(),finished_at timestamptz,status text not null,counts jsonb not null default '{}');
alter table public.reminder_runs enable row level security;
create policy supervisor_read_reminder_runs on public.reminder_runs for select to authenticated using(public.is_supervisor());
create policy supervisor_read_delivery_status on public.email_deliveries for select to authenticated using(public.is_supervisor());

create or replace function public.claim_email_delivery(p_key text,p_payload jsonb,p_kind text) returns jsonb
language plpgsql security definer set search_path=public as $$
declare item public.email_deliveries;
begin
 if p_kind not in ('reminder','report','test') then raise exception 'Invalid email kind';end if;
 insert into public.email_deliveries(dedupe_key,payload,kind) values(p_key,p_payload,p_kind) on conflict(dedupe_key) do nothing;
 select * into item from public.email_deliveries where dedupe_key=p_key for update;
 if item.status in ('sent','cancelled','needs_review') then return null;end if;
 if item.payload is null then update public.email_deliveries set status='needs_review',last_error='legacy_payload_missing' where id=item.id;return null;end if;
 -- Provider idempotency expires at 24h. Never blindly replay an ambiguous older request.
 if item.first_attempt_at is not null and item.first_attempt_at<now()-interval '23 hours' then
   update public.email_deliveries set status='needs_review',last_error='retry_window_expired' where id=item.id;return null;
 end if;
 if item.lease_until is not null and item.lease_until>now() then return null;end if;
 update public.email_deliveries set status='sending',lease_token=gen_random_uuid(),lease_until=now()+interval '2 minutes',attempts=attempts+1,first_attempt_at=coalesce(first_attempt_at,now()) where id=item.id returning * into item;
 return to_jsonb(item);
end $$;
create or replace function public.finish_email_delivery(p_id uuid,p_token uuid,p_status text,p_provider_id text,p_error text) returns boolean
language plpgsql security definer set search_path=public as $$
begin
 if p_status not in ('sent','pending','cancelled') then raise exception 'Invalid email status';end if;
 update public.email_deliveries set status=p_status,provider_id=p_provider_id,last_error=left(p_error,100),lease_token=null,lease_until=null where id=p_id and lease_token=p_token;
 return found;
end $$;
create or replace function public.capstone_reminder_candidate(p_student uuid,p_semester uuid,p_day date) returns jsonb
language plpgsql security definer set search_path=public as $$
declare result jsonb; pacific timestamp:=now() at time zone 'America/Los_Angeles';
begin
 if p_day<>pacific::date then return null;end if;
 select jsonb_build_object('email',p.email,'completed',coalesce((select sum(e.hours) from public.entries e where e.student_id=p.id and e.semester_id=s.id),0)) into result
 from public.enrollments en join public.profiles p on p.id=en.student_id join auth.users u on u.id=p.id join public.semesters s on s.id=en.semester_id join public.reminder_settings cfg on cfg.semester_id=s.id
 where en.student_id=p_student and en.semester_id=p_semester and u.email_confirmed_at is not null
 and lower(p.email)=lower(u.email) and lower(p.email) ~ '^[^[:space:]@]+@northwestu[.]edu$'
 and cfg.enabled and p_day between s.starts and s.ends and pacific::time>=cfg.reminder_time
 and extract(dow from p_day)::integer=any(cfg.expected_days) and not(p_day=any(cfg.holidays))
 and coalesce((select sum(e.hours) from public.entries e where e.student_id=p.id and e.semester_id=s.id),0)<s.goal
 and not exists(select 1 from public.entries e where e.student_id=p.id and e.semester_id=s.id and e.day=p_day);
 return result;
end $$;
create or replace function public.capstone_report_summary(p_semester uuid,p_start date,p_end date) returns jsonb
language sql security definer set search_path=public as $$
 select jsonb_build_object('count',count(*),'hours',coalesce(sum(hours),0)) from public.entries where semester_id=p_semester and day between p_start and p_end
$$;
revoke all on function public.claim_email_delivery(text,jsonb,text) from public,anon,authenticated;
revoke all on function public.finish_email_delivery(uuid,uuid,text,text,text) from public,anon,authenticated;
revoke all on function public.capstone_reminder_candidate(uuid,uuid,date) from public,anon,authenticated;
revoke all on function public.capstone_report_summary(uuid,date,date) from public,anon,authenticated;
grant execute on function public.claim_email_delivery(text,jsonb,text) to service_role;
grant execute on function public.finish_email_delivery(uuid,uuid,text,text,text) to service_role;
grant execute on function public.capstone_reminder_candidate(uuid,uuid,date) to service_role;
grant execute on function public.capstone_report_summary(uuid,date,date) to service_role;
