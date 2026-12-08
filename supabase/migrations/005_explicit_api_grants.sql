-- For projects created with automatic API grants disabled.
-- Grants allow API access; existing row-level security policies still control rows.
-- Anonymous visitors receive no direct table access.
begin;
grant usage on schema public to authenticated, service_role;
grant select, insert, update, delete on table
 public.semesters, public.profiles, public.enrollments, public.reminder_settings
 to authenticated;
grant select, insert, update on table public.entries to authenticated;
grant select on table public.correction_audit, public.reminder_runs to authenticated;
-- email_deliveries.payload contains private outbox data. Live status is read by
-- the protected server route; do not grant authenticated access to this table.
grant all privileges on table
 public.semesters, public.profiles, public.supervisors, public.enrollments,
 public.entries, public.correction_audit, public.reminder_settings,
 public.email_deliveries, public.registration_settings, public.reminder_runs
 to service_role;
grant execute on function public.is_supervisor() to authenticated;
grant execute on function public.is_verified() to authenticated;
commit;
