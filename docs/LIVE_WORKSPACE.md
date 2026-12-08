# Live workspace — December 7, 2026

The existing dashboard renders two data sources explicitly: the design demo at `/` (browser-local fictional records), and the authenticated workspace at `/account` (Supabase records). Sign-in and the verification callback open the live workspace. The server derives roles from `supervisors`; request metadata and demo switches cannot assign a live role. Regular reads and writes use the signed-in user's public client plus row-level security, never the server service-role key.

## What is implemented

- Per-account student totals, chart, history, calendar, garden, required descriptions, name updates and semester selection.
- Administrator cohort statistics, grouped records, missing submissions, course/name/ID searches and live Excel exports using only the selected semester's enrolled students.
- Each semester has a permanent `/semester/<UUID>` link with a copy button under Semesters. Names such as Fall 2026 are supported; renaming does not change the link. Sign-in, registration verification and password reset preserve the selected semester. Links grant no enrollment or privileges, and unavailable semester requests return an error instead of opening another semester.
- Create/update semesters and enroll verified university students. Existing submissions cannot be excluded by shortening semester dates. Goal remains 100 hours.
- Explicit administrator-controlled registration gate. Students must verify their @northwestu.edu address; registration does not silently enroll them in a semester.
- Corrections through a database function with a mandatory reason, row lock and comparison against the original record. The audit transaction stores original/new values, actor, reason and timestamp. Recent corrections are visible in the staff record table (latest 200 audit events per semester).
- Database-backed milestone earning and one-time celebration claims across devices. Historical rows are marked as a baseline by migration 006.
- Pagination for complete profile/entry lists rather than silently accepting the database's default row limit.

## Acceptance workflow on the connected project

1. Administrator signs in at `/admin/sign-in` and confirms live navigation has no demo role switch or fictional-data badge. Migration 006 is required. This empty administrator workspace has been observed in Safari.
2. Under **Semesters**, create the real semester using the school's actual dates. Do not invent a production semester for testing.
3. Explicitly open registration when ready. A consenting tester with a university inbox registers through `/register` and verifies the email. Authentication SMTP and exact callback URLs must be configured for that inbox: Supabase's limited default sender may not deliver to addresses outside the account's allowed recipients.
4. Administrator enrolls that verified student. Before enrollment the student cannot log hours and sees a waiting state.
5. Student logs an actual authorized experience, confirms it survives refresh/sign-out/another device, and checks totals/calendar/history. Administrator refreshes records to confirm the same entry and exports it to Excel.
6. Test with a second student account to confirm isolation on the connected Supabase project, including direct API requests. Local PostgreSQL tests already cover the underlying policies and spoofed identities; these do not replace real-account acceptance.
7. Staff corrects an entry with a reason, checks audit history, verifies stale concurrent edits and overlaps are rejected, and confirms student totals reflect the correction after refresh.
8. Test flower thresholds with disposable records in a separate staging project. Do not manufacture student field hours in production.

## Current release limits

- Email remains `test`; `LIVE_HOURS_WORKSPACE_READY` remains false until the connected-project acceptance flow is complete. No scheduled student email was enabled by this work.
- Deployment URL/authentication redirects still need production configuration. Localhost invitation/reset settings must be changed before launch.
- The current administrator represents the whole configured school cohort. Multiple independent school tenants or per-supervisor rosters are not implemented.
- Dashboard refresh is explicit or follows the user's own save; other-device changes are not pushed in real time.
- Correction audit metadata is stored in PostgreSQL, but staff actor display names are not resolved from Auth accounts.
- Immediate-after-submission supervisor reports remain unimplemented. Scheduled daily/weekly aggregate reports are separate.
- Dependency audit found seven moderate findings in ExcelJS's transitive Node archive/UUID dependencies; no high/critical findings. Export currently creates workbooks in the browser and does not extract uploaded archives. Do not run a forced downgrade to clear the report; resolve or document the dependency assessment before launch.

## Verification

Local tests execute the base schema and migrations through 006 in PGlite with actual PostgreSQL roles, grants, constraints and row-level policies. They cover student isolation, spoofed inserts, verification/enrollment checks, overlap/description constraints, correction reasons/audits and stale edits, semester boundaries, profile immutability, private outbox access and one-time claims. API tests check role gates, server-owned student identity, safe errors, pagination and empty data. Excel tests ensure live exports do not contain demo students. A production webpack build is checked in an isolated temporary copy so the live development server is not disturbed.

## Semester course setup

Apply `supabase/migrations/007_semester_course.sql` after 006 before saving semesters with the course selector. Administrators enter a course number and name for each semester. EDUC 4291 · Education Studies Capstone is suggested for the first semester; later semesters start with empty course fields. The first-semester form suggests Spring 2027, January 11–May 6; the administrator reviews and saves it. New semesters created after that start with empty name/date fields. Course details are stored on the semester, and changing the course is blocked once experiences exist. Existing semesters are not assigned an inferred course by the migration.

Supervisor-provided administrator contact: heather.lucas@northwestu.edu. This records the intended contact only; it does not invite the account or grant privileges. Administrator provisioning remains a separate verified step.

The administrator's semester selector includes a Student registration link box with its address and copy button. It opens `/register` carrying the semester UUID and course display details. Course query values are nonprivileged form hints; they grant no access or enrollment. The existing registration gate, email verification and administrator enrollment still apply. The registration form retains the semester through sign-in and verification callbacks.

## Verified student self-enrollment (migration 008)

Apply `008_student_self_enrollment.sql` before publishing the updated API. Manual student approval is replaced by `workspace_join_semester`: a verified university student with a provisioned profile joins the linked semester during open registration. The function derives the student identity from auth.uid(), never a supplied student ID. Existing enrollment remains usable when registration closes, ended semesters reject new joins, and repeated joins are idempotent. A student with no enrollment and no semester query uses their saved signup semester, or the current/next available semester. Direct inserts into enrollments remain blocked.

The email verification callback processes the session/token then opens `/account`; it never asks the student to create another password. Signup verification arriving at the old reset fallback is forwarded to the callback; recovery and invited-administrator password setup stay separate. Supabase Site URL should ultimately be the hosted `/auth/callback`, with hosted `/auth/callback**` and `/auth/reset**` redirect allowlist entries for semester query strings. Account creation remains controlled by the registration gate; email verification remains required. No production database or URL settings were changed by the code edits.

Students can edit the suggested course number and course name during registration. The registration API validates and stores their submitted details; editing these fields does not change the semester ID or administrator permissions.
