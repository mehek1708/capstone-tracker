-- For existing installations; old rows are retained until their descriptions can be reviewed.
-- New rows and edits must contain a meaningful description.
alter table public.entries add constraint work_description_required
check(description is not null and description ~ '[^[:space:]]' and length(description)<=2000) not valid;
-- After reviewing legacy rows: alter table public.entries validate constraint work_description_required;
