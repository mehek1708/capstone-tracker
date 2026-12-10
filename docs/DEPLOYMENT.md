## Gmail reminder activation — December 10, 2026

The owner created `trackercapstone@gmail.com`, enabled two-step verification, and entered its app password directly in Vercel Production as a secret. The administrator self-test was accepted by Gmail and the owner confirmed inbox receipt. The protected connection check verifies both SMTP authentication and server database access, without sending mail.

Production now has `EMAIL_PROVIDER=gmail`, matching sender settings, server-only database credentials, a scheduler-only bearer secret, `EMAIL_DELIVERY_MODE=live` and `LIVE_HOURS_WORKSPACE_READY=true`. The deployed connection check confirms live mode. Spring 2027 reminders are enabled for 20:05 America/Los_Angeles, Monday–Friday, preserving the nine reviewed holidays/break days. The owner installed the Supabase Vault/pg_cron/pg_net scheduler and supplied its active-job result. The first automatic worker run was verified at 2026-12-10 08:30:00 UTC (00:30 Pacific): complete, accepted=0, retry=0, review=0. No manual worker invocation was used for this verification. Zero emails were expected because Spring 2027 starts January 11.

Gmail SMTP uses a durable no-retry reservation: ambiguous delivery or failed acceptance recording stays needs_review rather than risking an automatic duplicate. Recent attempt status is visible to administrators. No Gmail app password is saved in source control or supplied to students. The scheduler setup file contains a separate private scheduling secret and must remain outside Git.

## Authentication redirect repair — December 9, 2026

Heather reported that her invitation opened localhost. The owner dashboard confirmed Site URL was `http://localhost:3000/auth/reset` with no redirect allowlist. It is now saved as `https://capstone-tracker-sigma.vercel.app/auth/reset` so dashboard-issued invitations reach the existing password-setup screen. The allowlist now contains the production `/auth/reset` and `/auth/callback` URLs, plus query-string variants (`?**`) for administrator and semester parameters. No localhost URL remains in this production configuration.

Heather’s Auth account exists, is not yet email-confirmed, and has supervisor membership. The deployed password-setup page returns HTTP 200. A new setup email requires the owner’s explicit send authorization; do not assume an old invitation has been replaced or inbox delivery confirmed. Never open a recipient’s private verification link on their behalf.

## Self-enrollment release — December 7, 2026

Owner reported migration 008 applied. A read-only public RPC probe confirmed the new function exists and denies anonymous execution. The connected database registration gate is open. Student verification and self-enrollment are enabled in the application update; no student was enrolled or emailed by these deployment checks. Full signup/email delivery and cross-device acceptance still require a consenting university tester. Heather's administrator invitation and SMTP configuration remain separate outstanding setup items.

## Hosted review deployment — December 7, 2026

Production URL: https://capstone-tracker-sigma.vercel.app
Vercel project: mehek1708s-projects/capstone-tracker. Deployed from the local source with the official CLI; Git is not connected, so local changes require another deployment.

Production has the public Supabase connection, both live-auth flags enabled, demo disabled, email delivery off and live-email readiness false. Private Supabase service and Resend keys were not uploaded. APP_URL is the production origin. Environment files are excluded by .vercelignore. The webpack build is configured in vercel.json.

Initial HTTP checks: root redirects to student sign-in; student/staff sign-in return 200; unauthenticated workspace and cron return 401. This confirms hosting and authentication boundaries, not full student acceptance. Supabase migrations through 007 were reported applied by the owner. Authentication redirect changes and Heather's administrator invitation/membership remain pending; no invitation has been sent. Registration remains closed.

## Current integration status — December 7, 2026

The live dashboards at `/account` are now connected; see [LIVE_WORKSPACE.md](LIVE_WORKSPACE.md) for the current implementation, completed local checks and remaining real-account acceptance. The connected project has applied migrations through 006. Administrator sign-in and a self-test email have been observed. Registration remains closed; scheduled student email remains disabled. The live student registration/enrollment/submission flow must be accepted with real verified testers before release. The older setup notes below describe initial foundations and are superseded by that live-workspace guide where they mention an unconnected dashboard.

# Configuration and deployment

## Local preview
`npm install` then `npm run dev`. The demo requires no credentials. Use only fictional data; browser storage is not a secure student record system.

## Service setup (owner required)
1. Create an institution-owned Supabase project, Vercel project and Resend account. Use shared institutional ownership for continuity.
2. Review and run `supabase/schema.sql` in a new Supabase database. The schema is a starting migration; validate it against a disposable database before production.
3. Copy `.env.example` to `.env.local` and fill the values. Only `NEXT_PUBLIC_` values are public. Never expose service-role or email keys. Store production secrets in Vercel, not Git.
4. Enable email verification in Supabase, configure SMTP, allowed redirects, password rules and rate limits. Confirm the actual university email domain with the institution; do not assume one. Student registration now validates the exact northwestu.edu domain in the form, server endpoint and profile-provisioning trigger. Complete staging checks before opening registration.
5. Create supervisor Auth users, then insert their UUID into `public.supervisors` using owner SQL. Students cannot grant themselves this role. Add semesters, enrollments and reminder_settings through owner SQL until the management UI is connected.
6. Verify your email sending domain with Resend. Configure `EMAIL_FROM`, `SUPERVISOR_EMAIL`, and the HTTPS `APP_URL`.
7. Deploy to Vercel with `npm run build`. The frontend remains a clearly marked demo until the live adapter and missing authentication workflows are completed.

## Scheduling
The authenticated GET `/api/cron` handler implements daily missing-entry reminders and daily/weekly aggregate reports, with Pacific Time checks, working days, holidays, goal/semester boundaries, durable delivery keys and provider idempotency keys. Invoke every 15 minutes using a scheduler with `Authorization: Bearer <CRON_SECRET>`. A frequently scheduled job handles Pacific daylight-saving changes without changing UTC rules. Choose a hosting/scheduler plan that supports this frequency; check current provider limits and prices. No cron has been provisioned automatically. Configure jobs only after reviewing seeded settings and test recipients. Disable scheduling before changing semesters or email providers.

Pending deliveries may retry after failures. Resend idempotency keys have a retention window: investigate old ambiguous deliveries before replaying after that window. Daily consolidated reports are the proposed default. Immediate reports still require a transactional submission/outbox integration. Dashboard-only is supported by the schema but does not send reports.

## Required production acceptance checks
- Integration-test the implemented registration, verification, reset/logout, callback and profile-provisioning flows against staging; live hours dashboard integration remains unfinished.
- Connect frontend queries/mutations to Supabase; never allow local role switches in the live app.
- Verify two student accounts cannot read or change one another's records; test anonymous and unverified sessions and student attempts to assign supervisor roles.
- Test supervisor correction audit records and add mandatory correction reasons; test overlapping inserts concurrently.
- Test cron in a staging database at Pacific DST transitions, holidays, completion, disabled reminders and semester end; simulate retries and provider failures.
- Validate generated Excel files in Excel and confirm merged identities and unmerged daily details.
- Confirm institutional privacy/security requirements, retention, backups and accessibility before real records.

## Maintenance
Keep historical semester rows and enrollments. Create a new semester rather than overwriting old records. Document account owners, rotate secrets during handover, review delivery failures, and periodically test backups/restores and exports. Pin dependencies with the committed lockfile and review updates before deployment.

References: [Supabase row-level security](https://supabase.com/docs/guides/database/postgres/row-level-security), [Supabase Auth](https://supabase.com/docs/guides/auth), [Vercel cron documentation](https://vercel.com/docs/cron-jobs).


## Account integration added with the sign-in screens
Keep `ENABLE_LIVE_AUTH=false` and `NEXT_PUBLIC_ENABLE_LIVE_AUTH=false` until the following staging setup is complete:
1. Run `schema.sql` for a fresh database, then migrations 002 and 003 in order. On an existing database, review/apply only the migrations. Migration 002 preserves legacy blank descriptions but rejects blank new records and corrections. Migration 003 adds course_name, a registration gate and student profile provisioning.
2. Turn on Supabase Confirm Email, configure SMTP and allowlist the exact HTTPS `/auth/callback` and `/auth/reset` redirect URLs. Configure `APP_URL` to your trusted deployment origin. The current browser client uses Supabase's default URL-session handling for these callbacks.
3. In owner SQL, set `registration_settings.enabled=true` only when opening registration is authorized. The trusted domain is northwestu.edu. Untagged Auth accounts get no student profile or enrollment. Tagged public registrations must satisfy the gate, domain and required student fields. Profile fields do not assign permissions.
4. Create or invite administrator accounts using the Supabase owner interface and add their UUIDs to `public.supervisors` using owner SQL. This code does not send invitations automatically. Administrator membership cannot be selected during student registration. The staff portal verifies membership through the server and denies student accounts.
5. Set both live-auth flags true in staging and configure the public Supabase URL/key. Exercise verification, returning login, password reset, real logout and unverified/expired sessions. Registration API failures return generic messages. The account endpoint responds with no-store and verifies user tokens server-side.
6. Verify the student profile trigger using a disposable student account and check that metadata containing role=supervisor does not grant access. Assign semester enrollments through owner SQL until the live management interface is connected. Test student A cannot access student B, including direct database requests.

After successful sign-in, `/account` shows only the server-verified account profile (or authorized administrator identity). It deliberately explains that the live hours workspace is still being integrated. The fictional-data dashboard at `/` remains independent. Do not route live sessions into that demo or advertise the application as production ready yet.

Reference: [Supabase password authentication](https://supabase.com/docs/guides/auth/passwords), [user metadata and authorization](https://supabase.com/docs/guides/auth/managing-user-data).

## Production demo visibility
`NEXT_PUBLIC_ENABLE_DEMO` defaults to false in production. The production root redirects to `/sign-in`, and the sign-in/account screens omit demo-entry navigation. Development (`npm run dev`) retains the entire student/supervisor demo automatically. If publishing an intentionally fictional preview, set `NEXT_PUBLIC_ENABLE_DEMO=true` at **build time**; do not enable this on the eventual live student deployment. This flag only controls the fictional preview and does not assign a user role or authorize access to real records.
