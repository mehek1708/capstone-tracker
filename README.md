# Capstone — Field Experience Tracker

**Less paperwork. A clearer path to 100 hours.**

A full-stack field experience management platform developed for the School of Education at Northwest University, designed to simplify student experience tracking, administrative oversight, and institutional reporting.

[Live Application](https://capstone-tracker-sigma.vercel.app/sign-in)

![Student Dashboard](images/student/Screenshot%202026-12-07%20at%209.53.39%E2%80%AFPM.png)

## Project at a Glance

| Category | Details |
|---|---|
| Organization | Northwest University |
| Department | School of Education |
| Project Type | Full-Stack Institutional Application |
| Target Users | Students and Administrators |
| Completion Goal | 100 Field Experience Hours |
| Initial Semester | Spring 2027 |
| Deployment | Vercel |
| Project Focus | Product Development, Technical Delivery, Solution Design and Workflow Automation |

## Problem Statement

Tracking student field experience involves managing individual submissions, calculating hours, monitoring completion requirements, and preparing administrative reports.

Without a centralized system, these workflows can introduce challenges such as:

- Inconsistent experience records
- Manual hour calculations
- Missed daily submissions
- Limited visibility into student progress
- Repetitive administrative follow-ups
- Time-consuming report preparation
- Difficulty maintaining historical semester records

Capstone was developed to bring these workflows into a single digital platform.

## My Role and Responsibilities

My contributions covered the product and technical development lifecycle, including:

- Product requirements and functional planning
- Solution architecture and database design
- Student and administrator workflow design
- User interface and experience development
- Frontend and backend implementation
- Authentication and authorization
- Automated reminder logic
- Reporting and spreadsheet generation
- Testing, deployment and technical documentation

## Product Objectives

- Simplify daily experience logging for students.
- Provide visibility into progress toward the 100-hour requirement.
- Reduce repetitive administrative follow-ups.
- Maintain consistent and reviewable student records.
- Preserve historical information across semesters.
- Streamline institutional reporting.

## Student Workspace

### 1. Registration and Account Management

Students register using their university email address, verify their identity through email confirmation, and join their assigned semester.

The registration process includes password validation and course information.

<img src="images/student/User%20attachment.png" width="550" alt="Student Registration">

### 2. Personalized Dashboard

Students can monitor:

- Completed experience hours
- Remaining required hours
- Weekly activity
- Semester progress
- Upcoming achievement milestones

![Student Dashboard](images/student/Screenshot%202026-12-07%20at%209.53.39%E2%80%AFPM.png)

### 3. Experience Logging

Students record their field experiences through a structured submission form containing:

- Experience date
- Clock-in and clock-out times
- Required activity description
- Optional additional comments

The application calculates experience hours and validates submitted records.

<img src="images/student/Screenshot%202026-12-07%20at%209.54.39%E2%80%AFPM.png" width="500" alt="Experience Logging">

### 4. Experience Journal

Students can review their submitted experiences, recorded hours, and submission statuses within their personal workspace.

![Experience Journal](images/student/Screenshot%202026-12-07%20at%209.55.14%E2%80%AFPM.png)

### 5. Calendar and Daily Records

An integrated calendar provides date-specific access to submitted experiences and helps students identify missing entries.

![Student Calendar](images/student/Screenshot%202026-12-07%20at%209.56.04%E2%80%AFPM.png)

![Daily Experience Journal](images/student/Screenshot%202026-12-07%20at%209.56.43%E2%80%AFPM.png)

### 6. Achievement System

A flower-based achievement system encourages consistent participation through progressive milestones.

| Milestone | Achievement |
|---|---|
| 25 Hours | The Beginning |
| 50 Hours | Growing |
| 75 Hours | Blossoming |
| 100 Hours | In Full Bloom |

The visual progression was designed to make an academic requirement feel more encouraging and personally meaningful.

![Achievement Garden](images/student/Screenshot%202026-12-07%20at%209.57.06%E2%80%AFPM.png)

### 7. Profile Management

Students can update permitted personal information while institution-controlled enrollment details remain restricted.

## Administrator Workspace

### 1. Student Records Management

Administrators can review individual student progress, search records, filter by course, and access submitted experiences.

Student information is organized by semester to support historical record management.

### 2. Semester Management

Administrators can configure:

- Semester names
- Course numbers and names
- Academic start and end dates
- Semester-specific registration links

Course details are protected from changes that could compromise existing historical records.

![Semester Management](images/admin/User%20attachment2.png)

### 3. Registration Control

Administrators can enable or disable new student registrations.

Verified university students can join the semester associated with their registration link.

![Registration Control](images/admin/User%20attachment3.png)

### 4. Missing Submissions and Corrections

The administrator workspace supports identification of missing experiences and review of submitted records.

Corrections require a documented reason and preserve a history of changes.

### 5. Excel Reporting

Administrators can export structured Excel workbooks containing:

- Grouped student experience records
- Individual student summaries
- Completed and remaining hours
- Raw submission data

This functionality is designed to reduce manual spreadsheet preparation and support institutional review.

## Automated Reminder System

A scheduled email workflow was developed to encourage consistent experience logging without requiring administrators to manually contact every student.

### Reminder Eligibility

Reminders are configured to run after 8:05 PM Pacific Time on weekdays.

Before sending a reminder, the system evaluates whether:

- The date falls within the student's semester.
- The day is an expected academic participation day.
- The date is not a university holiday or scheduled break.
- The student has not submitted an experience that day.
- The student has not completed the 100-hour requirement.

Only eligible students receive reminders.

### Automation Workflow

```mermaid
flowchart TD
    A[Scheduled Cloud Worker] --> B[Check Academic Calendar]
    B --> C{Expected Participation Day?}
    C -->|No| D[Skip Reminders]
    C -->|Yes| E[Check Student Progress]
    E --> F{100 Hours Completed?}
    F -->|Yes| D
    F -->|No| G{Experience Logged Today?}
    G -->|Yes| D
    G -->|No| H[Send Email Reminder]
```

Email delivery was configured using a dedicated Gmail account.

Inbox delivery and an online scheduler run were successfully tested, allowing the workflow to operate independently of my local computer.

Spring 2027 scheduled reminders are planned to begin on January 11, 2027.

## Solution Architecture

```mermaid
flowchart TD
    A[Students] --> C[Next.js Application]
    B[Administrators] --> C
    C --> D[Supabase Authentication]
    C --> E[Application Logic and API Routes]
    E --> F[Role-Based Authorization]
    F --> G[(PostgreSQL Database)]
    E --> H[Excel Reporting]
    I[Cloud Scheduler] --> J[Protected Reminder Worker]
    J --> G
    J --> K[Gmail Email Service]
    K --> A
```

The application uses separate student and administrator experiences supported by a shared database and authentication layer.

Database-level access policies and validation rules help maintain record integrity and restrict unauthorized access.

## Technology Stack

| Layer | Technology |
|---|---|
| Frontend | React, Next.js |
| Application Framework | Next.js App Router |
| Programming Language | TypeScript |
| Database | Supabase PostgreSQL |
| Authentication | Supabase Auth |
| Authorization | PostgreSQL Row-Level Security |
| Email Delivery | Gmail SMTP, Nodemailer |
| Reporting | ExcelJS |
| Interface Icons | Lucide React |
| Hosting | Vercel |
| Testing | Node.js Test Runner, PGlite |
| Version Control | Git and GitHub |

## Architectural Decisions and Trade-offs

| Design Decision | Benefit | Consideration |
|---|---|---|
| Next.js and TypeScript | Integrated full-stack development and type safety | Requires framework-specific maintenance |
| Supabase | Managed authentication and relational data storage | Reliance on external infrastructure |
| Database-level authorization | Stronger separation of student and administrator permissions | Requires careful policy testing |
| Semester-based data organization | Preserves historical academic records | Adds complexity to enrollment and validation |
| Conditional email reminders | Reduces unnecessary notifications | Requires accurate academic calendar configuration |
| Excel reporting | Supports existing institutional reporting workflows | Export formatting must remain consistent |
| Milestone-based achievements | Encourages student engagement | Effectiveness should be evaluated after adoption |
| Cloud deployment | Supports access beyond a local computer | Requires monitoring and configuration management |

## Security and Data Integrity

The platform incorporates:

- University email-domain validation
- Email verification
- Password requirements
- Database-level access policies
- Administrator-specific permissions
- Experience date validation
- Clock-in and clock-out validation
- Overlapping experience prevention
- Documented administrator corrections
- Separation between fictional demo data and live records
- Protected automation endpoints

Sensitive configuration values are maintained separately from the public source code.

## Testing and Validation

Validation covers:

- Registration and authentication workflows
- Semester enrollment
- Experience hour calculations
- Overlapping submissions
- Student and administrator permissions
- Record corrections
- Achievement milestones
- Spreadsheet exports
- Reminder eligibility
- Email configuration

Available validation commands:

```bash
npm test
npm run build
npm run email:check
```

## Business Value

The platform was designed to deliver value through:

| Area | Intended Benefit |
|---|---|
| Student Experience | Simplified logging and progress tracking |
| Administrative Efficiency | Reduced repetitive follow-ups |
| Reporting | Automated spreadsheet generation |
| Data Quality | Consistent and validated experience records |
| Academic Continuity | Historical semester preservation |
| Engagement | Visual achievement milestones |
| Operational Automation | Scheduled, conditional reminders |

Post-launch adoption, time savings, and student engagement remain areas for future measurement.

## Local Development

Requirements:

- Node.js 20.9 or newer
- npm

```bash
git clone https://github.com/mehek1708/capstone-tracker.git
cd capstone-tracker
npm ci
cp .env.example .env.local
npm run dev
```

Open:

http://127.0.0.1:3000

Live authentication, database access, and email automation require additional configuration.

Refer to the [Technical Guide](TECHNICAL_GUIDE.md) for detailed instructions.

## Future Considerations

- Monitor student adoption and submission consistency.
- Measure administrative time savings.
- Evaluate reminder effectiveness.
- Collect student and administrator feedback.
- Improve reporting and analytical capabilities.
- Assess infrastructure performance as usage grows.

## Project Scope

Capstone was designed for the School of Education at Northwest University.

The platform supports institutional field experience tracking and is not currently positioned as a multi-institution commercial SaaS product.

## Author

**Mahek Patel**

M.S. Information Technology Management — Northwest University

Focus Areas: Technical Program Management, Solutions Architecture, Product Management and Technical Delivery.

[Portfolio](https://mehekp.com/) |
[LinkedIn](https://www.linkedin.com/in/mehek-p/) |
[GitHub](https://github.com/mehek1708)
