# Reminder email setup

## Gmail sender — December 10, 2026

The sender is `Capstone Tracker <trackercapstone@gmail.com>`. Gmail SMTP support uses Nodemailer over authenticated TLS to smtp.gmail.com:465. Choose `EMAIL_PROVIDER=gmail`, `GMAIL_USER=trackercapstone@gmail.com`, and a secret `GMAIL_APP_PASSWORD` with the Google-generated app password (display spaces are normalized). `EMAIL_FROM` must match the authenticated Gmail mailbox. Never use the normal Google password or expose the app password in client code, Git, chat or screenshots.

The owner entered the app password directly in Vercel Production and confirmed actual receipt of the administrator self-test. Production is now deployed with `EMAIL_DELIVERY_MODE=live` and `LIVE_HOURS_WORKSPACE_READY=true`. The Spring 2027 schedule is enabled. Supabase shows the `capstone-reminders` job active at `*/5 * * * *`; automatic execution completed successfully at 00:30 Pacific on December 10, with zero messages due before the semester starts. New installations must first use test mode and confirm inbox receipt. An authenticated administrator can use Send a test to my inbox; it cannot accept a recipient supplied by the request. Sender credentials alone do not create a scheduler. The owner-only `/api/cron?check=connection` check requires the scheduler bearer secret; it authenticates to Gmail and checks database access without sending email or creating delivery records.

Unlike Resend, Gmail SMTP does not provide idempotency keys. Before contacting Gmail, the outbox atomically marks a claimed delivery `needs_review` and retains its lease token. Successful provider acceptance is then recorded as `sent`. A crash, timeout or failed acceptance write leaves it in `needs_review`; another worker cannot resend it automatically. Review the Gmail Sent folder and protected delivery history before taking manual action. This favors avoiding duplicate reminders over automatically retrying uncertain SMTP attempts.

No new SQL migration is required for Gmail: migration 004 already makes the claim function skip `needs_review`, and migration 005 grants the service role the required access. The reminder eligibility rules, per-student/date deduplication and holiday exclusions remain unchanged. The Gmail account does not automatically change the separate Supabase authentication-email sender.

The older Resend-specific setup below remains an alternative. Gmail does not require a purchased domain or RESEND_API_KEY.


## Requested schedule — December 8, 2026

Heather’s requested cutoff is 8:05 p.m. America/Los_Angeles, Monday–Friday. Spring 2027 preferences have been saved with January 18, February 15, March 8–12, March 25 and March 26 excluded, preserving other exclusions and the semester activation flag. These are the traditional undergraduate holidays/no-class days in the [official catalog, page 15](https://eagle.northwestu.edu/departments/registrar/files/2026/12/2026-2027-Undergraduate-Academic-Catalog.pdf#page=15). Future terms require their published calendars; dates are not inferred.

Students see a small holiday message on these dates, once dismissed per account/date in this browser. Messages use original wording, support Escape/close, and wait for other dialogs. Logging remains available on holidays.

The original Resend test sender has been replaced by Gmail. The app password and verified inbox test are complete, and the approved Spring 2027 delivery settings are enabled. Verify a sending domain, configure production credentials, confirm an authorized inbox self-test and end-to-end acceptance, then activate the worker and check its recorded runs.


The reminder workflow is implemented; the configured deployment now uses Gmail with the approved Spring 2027 schedule enabled. Other installations default to delivery off. An administrator self-test has reached the configured inbox. Local demo students and browser-only hours never supply recipients to the mail worker.

## 1. Create the accounts

Start at https://supabase.com/dashboard/sign-up. Create an organization and project for Capstone Tracker. Use an institution-owned account where possible and save the database password in your password manager. Never put passwords or API keys in chat or source control. Connect Supabase in ChatGPT after signup so project setup can continue with the available authorized tools.

Next create Resend and Vercel accounts. Connect Vercel when ready. Resend requires a verified sending domain for normal sending. Only use a northwestu.edu sender if the university authorizes it and can configure its DNS; student recipient addresses do not grant sending-domain ownership. An owned project domain can be used instead.

## 2. Prepare Supabase

Apply `supabase/schema.sql`, then migrations 002 through 006 in order (check existing migration history first). Migration 004 adds the durable email outbox, scheduling eligibility checks and protected run history. The connected project has applied migrations through 006; follow migration history when setting up another environment.

Configure authentication URLs for the deployed website and email verification. Create and verify your administrator account, then grant its UUID in `public.supervisors` through a trusted database owner. Users cannot select administrator privileges during registration. Configure server secrets in hosting settings, using `.env.example` as the checklist. Keep service-role and Resend keys server-only.

## 3. Preview and self-test

The local supervisor demo's Reminders screen links to `/email-preview`. Previewing sends nothing. Live administrator settings are at `/admin/reminders`.

Set `EMAIL_DELIVERY_MODE=test`, configure Supabase authentication, Resend API key, verified `EMAIL_FROM`, and deployed HTTPS `APP_URL`. Set both live-auth flags as documented in `.env.example`. Apply migration 004 before testing. Use **Send test to my inbox** in the protected administrator page. Its recipient is always the signed-in verified administrator; the request cannot supply another address. Sample hours in that test are explicitly labeled fictional. Check the actual inbox and provider dashboard. Provider acceptance alone does not prove delivery.

## 4. Connect live hours before student delivery

The `/account` dashboards now read and write live Supabase records after migration 006. The design demo remains browser-local at `/`. Keep `LIVE_HOURS_WORKSPACE_READY=false` until the real-account acceptance flow has confirmed creating, correcting and reading hours, semester enrollment, and administrator review on the connected project. A successful self-test does not clear this requirement.

After this integration is tested with authorized accounts, configure real semester dates, enrollments, expected weekdays, holidays and Pacific reminder time in `/admin/reminders`. Verify the expected missing-submission list with the administrator before enabling the schedule. Set `LIVE_HOURS_WORKSPACE_READY=true` and `EMAIL_DELIVERY_MODE=live` only then.

## 5. Schedule the worker

Generate a separate random `CRON_SECRET` and store it in Vercel server environment settings. Use the same value in Supabase Vault, alongside the deployed application URL. Follow `supabase/schedule-reminders.sql` to enable pg_cron/pg_net and schedule the protected worker every five minutes. Do not substitute the Supabase service-role key for the cron secret. Do not also enable a second hosting cron schedule. Keep Vault/pg_net access limited to trusted database administrators.

The worker sends after the configured Pacific cutoff only on expected days, excluding holidays, semester boundaries, completed students and students who have logged that day. It checks current database eligibility again immediately before contacting the provider. Attempts are bounded per run and paced; larger cohorts may take multiple runs.

## Delivery records and stopping

Administrator status shows recent runs and attempts. `sent` means accepted by Resend, not confirmed inbox delivery. Provider retries use the same immutable payload and idempotency key. Database leases prevent overlapping workers claiming the same message. Ambiguous attempts older than 23 hours move to `needs_review` instead of blindly retrying beyond the provider's 24-hour deduplication window. Resolve these by checking the provider's records. There is a small unavoidable interval between eligibility checking and provider acceptance if a student submits at that instant.

To stop student delivery immediately, change `EMAIL_DELIVERY_MODE=off` and redeploy, or disable the semester's reminders. Unschedule the database cron job when retiring the service. Supervisor summaries use `SUPERVISOR_EMAIL` configured by the trusted deployment owner; daily/weekly summaries are cutoff snapshots, contain aggregate counts/hours and exclude student identities. Immediate reports are not implemented by this scheduled worker. Check both protected application run history and pg_net HTTP responses; a cron job firing does not itself prove email delivery.

## References

- Supabase scheduled HTTP functions: https://supabase.com/docs/guides/functions/schedule-functions
- Resend sending domains: https://resend.com/docs/dashboard/domains/introduction
- Resend idempotency window: https://resend.com/docs/dashboard/emails/idempotency-keys
