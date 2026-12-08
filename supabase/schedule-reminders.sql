-- Run only AFTER staging tests, deployment and authorized activation.
-- Enable pg_cron and pg_net through Supabase Dashboard -> Database -> Extensions.
-- Add these two values in Supabase Vault's UI (do not commit real values to SQL):
--   capstone_app_url: your deployed HTTPS origin (e.g. https://your-site.vercel.app)
--   capstone_cron_secret: the same strong random CRON_SECRET stored in hosting secrets
-- Use a scheduler-only secret, never a service-role key, in the HTTP header.
select cron.schedule('capstone-reminders','*/5 * * * *',$job$
  select net.http_post(
    url:=(select decrypted_secret from vault.decrypted_secrets where name='capstone_app_url')||'/api/cron',
    headers:=jsonb_build_object('Content-Type','application/json','Authorization','Bearer '||(select decrypted_secret from vault.decrypted_secrets where name='capstone_cron_secret')),
    body:='{}'::jsonb,
    timeout_milliseconds:=55000
  );
$job$);
-- Disable without deleting records:
-- select cron.unschedule('capstone-reminders');
-- Monitor HTTP delivery in net._http_response, not only cron.job_run_details.
-- pg_net's SQL job succeeding means the HTTP request was queued, not that mail sent.
-- Only trusted database owners should have access to cron, Vault and net schemas.
