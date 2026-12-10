# Capstone · Field Experience Tracker

**Less paperwork. A clearer path to 100 hours.**

**Live platform:** [Open Capstone](https://capstone-tracker-sigma.vercel.app) · [Administrator sign-in](https://capstone-tracker-sigma.vercel.app/admin/sign-in)

Capstone is a full-stack web application built by **Mahek Patel** for the School of Education at Northwest University. It gives students a simple way to record field experiences and gives administrators one place to organize semesters, review progress and export records.

The interface pairs a lavender, mint and navy palette with a glass-flower achievement garden: a visual reminder that each experience contributes to growth.

## Why I built it

Tracking field experience involves more than adding up hours. Students need to remember dates and times, administrators need consistent records, and each new semester needs a clean start without losing historical data. Capstone brings those workflows into separate student and administrator workspaces.

## What it does

### For students

- Register with a university email and join through a semester-specific link.
- Verify an email address and access a personal workspace.
- Enter a course number and name during registration, reviewing any prefilled details.
- Log an experience date, clock-in/out times, required work description and optional comments.
- See calculated hours, progress toward the 100-hour goal and a personal experience journal.
- Use Calendar to review a day or add a missed past experience within the semester.
- Unlock flower milestones at 25, 50, 75 and 100 hours.
- See dismissible seasonal messages on reviewed Spring 2027 academic holidays and breaks.
- Use password recovery and a live password-requirements checklist.

### For administrators

- Access a separate workspace through an owner-provisioned administrator account.
- Create semesters with a name, course number/name and start/end dates.
- Share the selected semester’s registration link; verified students join without individual approval.
- Open or close new student registration through the registration control.
- Switch between semesters while preserving historical records.
- Search student records and review individual experiences and missing submissions.
- Correct saved entries with a required reason and before/after audit history.
- Export an Excel workbook with grouped records, a student summary and unmerged raw data.

### Thoughtful details

Light, dark and system themes; responsive layouts; keyboard-accessible interactions; reduced-motion support; clear empty states; and restrained animations across both workspaces.

## Built with

| Layer | Technology |
| --- | --- |
| Application | Next.js App Router, React, TypeScript |
| Data and identity | Supabase PostgreSQL and Supabase Auth |
| Authorization | PostgreSQL row-level security and trusted administrator membership |
| Spreadsheet exports | ExcelJS |
| Interface icons | Lucide React |
| Hosting | Vercel |
| Optional email worker | Gmail SMTP or Resend with a protected scheduled endpoint |
| Tests | Node.js test runner and PGlite for isolated database checks |

## Architecture

Live users enter through `/sign-in`, `/register` or `/admin/sign-in`. Verified sessions open the role-specific workspace at `/account`. Administrator permissions come from the database’s `supervisors` table, rather than user-editable account metadata.

Live records are stored in Supabase. Browser-local fictional demo data is kept separate from real accounts. Database constraints validate experience dates, time ordering and overlapping entries. Administrator corrections use a controlled database function with a required reason and concurrency checks.

## Run locally

Requires **Node.js 20.9 or newer** and npm.

```bash
npm ci
cp .env.example .env.local
npm run dev
```

Open **http://127.0.0.1:3000**. Development includes a fictional design demo that can be explored without configuring live accounts. Do not enter real student records into the demo.

For a fresh live database:

1. Create your own Supabase project.
2. Apply `supabase/schema.sql`, then migrations `002` through `008` in numerical order. On an existing database, review and apply only missing migrations; do not rerun the base schema.
3. Set the Supabase connection values in `.env.local` using `.env.example` as the template.
4. Configure email confirmation, trusted callback/reset URLs and password recovery for your own deployment.
5. Enable both `ENABLE_LIVE_AUTH` and `NEXT_PUBLIC_ENABLE_LIVE_AUTH` after configuration and verification.
6. Provision administrator accounts through the trusted project owner and add their Auth user IDs to `public.supervisors`.
7. Create a semester, open registration and share its link.

The university domain is currently tailored to `northwestu.edu`. Adapting this project to another institution requires reviewing both application and database domain checks; changing an environment variable alone is not sufficient.

Production hides the fictional demo by default. `NEXT_PUBLIC_ENABLE_DEMO=true` is for an explicitly labeled preview deployment, not a live student installation.

## Validation

```bash
npm test
npm run build
npm run email:check
```

Tests cover domain validation, password rules, verification handling, semester links, hour calculations, overlapping experiences, authorization, corrections, achievements, exports and reminder logic. Automated tests do not replace testing real email delivery and account workflows in your own environment.

## Email delivery and scope

The code includes administrator email settings and a scheduled reminder/report worker, with Gmail SMTP and Resend sender options. **Automated email delivery is disabled by default** and requires separate sender, server-secret and scheduler setup. Immediate submission-triggered reports are not implemented. Do not describe reminders as active merely because the settings page is available.

The current application serves a single school cohort. It is not a multi-institution SaaS platform. Connecting a GitHub repository or cloning the code does not copy or expose the production database.

## Repository map

```text
app/          Pages, API routes and styles
src/          Workspaces, shared components and application logic
supabase/     Base schema, ordered migrations and scheduling SQL
scripts/      Configuration checks
tests/        Application and isolated database tests
public/       Interface artwork and static assets
docs/         Technical notes and project background
```

Illustrated administrator and student PDF guides are maintained separately and are excluded from this repository along with source screenshots, exports and temporary files. Some technical notes preserve earlier implementation stages; review the source and current configuration when deploying.

## Publishing and configuration

Use `.env.example` as the configuration reference. Never commit `.env.local`, service-role keys, email-provider keys, access tokens, database dumps or student records. The included ignore rules exclude local secrets, deployment metadata, screenshots and generated guides/exports from new Git tracking. Review the staged files before your first push.

No open-source license has been selected. Publishing the repository does not automatically grant reuse rights. Choose and add a license if you intend to permit reuse; institutional branding and third-party assets should be reviewed separately.

---

Created by **Mahek Patel** · Designed around the everyday needs of students and education administrators.
