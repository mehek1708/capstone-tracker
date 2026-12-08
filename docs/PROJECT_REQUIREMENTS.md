# PROJECT: Capstone Field Experience Tracker

Act as my full-stack developer, UI/UX designer and technical partner. I am the project manager, not the developer. Please create and modify the actual project files directly rather than asking me to manually copy and paste code.

## Project background

We are building an independent website for Northwest University's School of Education to replace its existing Microsoft Forms-based capstone hours tracking system.

Undergraduate students must complete 100 capstone hours per semester. The website should simplify daily submissions, automatically track progress, send reminders and help the supervisor manage records for board reporting.

The website must be independent of university Microsoft infrastructure and must not require Microsoft SSO or SharePoint integration.

## 1. Visual design

I want a beautiful, modern, motivating habit-tracker aesthetic, not a traditional institutional dashboard.

Use the following color palette:

- Midnight navy: #273653
- Powder blue: #B8CEF4
- Lavender: #DCD5F7
- Mint green: #D6EDDF
- Cloud background: #F7F8FC
- White: #FFFFFF

Design requirements:

- Modern typography
- Rounded cards and buttons
- Soft shadows
- Circular progress indicators
- Smooth, subtle animations
- Generous white space
- Weekly activity charts
- Friendly motivational messages
- Responsive mobile, tablet and desktop layouts
- Accessible colors and controls
- Professional but welcoming appearance

Display the Northwest University School of Education name.

Suggested tagline: "Every hour brings you closer."

## 2. Student registration and authentication

Students register only once using:

- First name
- Last name
- University email address
- Student ID
- Course
- Password

Implement university email verification, secure authentication, persistent login, password reset and logout.

Students must not repeatedly enter their personal details.

Students should only have access to their own records.

## 3. Student dashboard

Include:

- Personalized greeting
- 100-hour semester goal
- Total completed hours
- Remaining hours
- Circular percentage progress tracker
- Weekly activity chart
- Milestones at 25, 50, 75 and 100 hours
- Recent submissions
- Complete submission history
- Profile settings

Daily submission fields:

- Day/date, defaulting to today but editable
- Clock-in time
- Clock-out time
- Description, optional
- Additional comments, optional

Calculate working hours automatically. Validate time ranges and prevent accidental duplicate submissions.

When students submit hours, immediately update their cumulative total and show a celebratory popup.

Example: "Yay! You've successfully logged 8 hours. Only 92 hours left! Keep up the great work!"

Include milestone celebrations and a special completion message when students reach 100 hours.

Hours count immediately without requiring supervisor approval. Supervisors may review and correct them.

## 4. Supervisor and administrator dashboard

Create a separate, securely protected supervisor portal.

Include:

- Total enrolled students
- Total logged hours
- Number of students who completed 100 hours
- Students with missing expected submissions
- Individual student progress
- Search and filtering by name, course, student ID and semester
- Expandable and collapsible student records
- Ability to review and correct hours
- Student management
- Semester management
- Email reminder settings
- Excel export

Group all records belonging to the same student into a single visual block.

Show the student's name, email, ID and course once, followed by individual rows containing date, clock-in, clock-out, calculated hours, description and additional comments.

Display total completed and remaining hours for each student.

## 5. Automatic student email reminders

Implement actual server-side scheduled email reminders that work even when nobody has the website open.

Check daily whether students have submitted hours on an expected working day.

Send friendly reminder emails to students who haven't logged their expected hours.

Include completed hours, remaining hours and a link to the website.

The supervisor must be able to customize:

- Reminder time
- Expected working days
- Holidays and exclusions
- Semester dates
- Enable or disable reminders

Stop sending reminders after a student reaches 100 hours or the semester ends.

Avoid duplicate reminder emails.

Use Pacific Time for scheduling.

## 6. Automatic supervisor reports

Provide configurable options to send submission reports directly to the supervisor:

- Immediately after every submission
- Daily consolidated report
- Weekly consolidated report
- Dashboard only

Use daily consolidated reports as the proposed default.

Emails should include useful summaries and secure links to detailed records. Avoid unnecessarily exposing identifiable student data in emails.

## 7. Excel export — VERY IMPORTANT

Provide an actual downloadable .xlsx file through an Export to Excel button at the bottom of the supervisor dashboard.

The main formatted worksheet must group all records of each student into a single bordered block.

Columns should include:

- Student name
- Student email
- Student ID
- Course
- Day/date
- Clock-in
- Clock-out
- Hours worked
- Description
- Additional comments

Vertically merge the student's name, email, ID and course cells across all their daily submission rows.

DO NOT merge the daily submission cells.

Every daily entry must occupy a separate horizontal row, with its corresponding description and comments aligned in that same row.

For example, if Student A has 10 submissions, merge their identity cells vertically across those 10 rows. If Student B has 15 submissions, merge their identity cells vertically across their 15 rows.

Include:

- Distinct borders around each student block
- Space between student blocks
- Total hours per student
- Remaining hours per student
- Professional headers
- Appropriate column widths
- Wrapped text for descriptions and comments
- Semester information
- Export date

Also include a student summary worksheet and an unmerged raw-data worksheet for filtering and analysis.

Reports should be suitable for supervisor review and board submissions.

## 8. Database and technical architecture

The proposed stack is:

- A custom responsive frontend
- Supabase for database and authentication
- Vercel for hosting
- Resend or another suitable transactional email provider
- An Excel-generation library that supports actual merged cells
- Server-side scheduling for reminders and reports

You may recommend an alternative stack if it is more secure, affordable or maintainable. Explain any major changes.

Implement secure role-based access controls, database-level authorization, validation, audit history for supervisor corrections and protected server-side credentials.

Never expose privileged database keys in frontend code.

## 9. Long-term maintenance

The supervisor should be able to manage the website independently after I graduate.

Make the system reusable across semesters without losing historical records.

Provide clear documentation, configuration instructions, database setup, deployment instructions and a supervisor user guide.

Keep operating costs as low as reasonably possible.

## 10. Development instructions

My project folder is called Capstone-Tracker and is already open in VS Code.

Please:

1. Inspect the existing project folder.
2. Create a persistent project requirements document so these requirements are not lost between sessions.
3. Plan the application architecture.
4. Build a polished, working frontend prototype using fictional student records.
5. Implement and test the student and administrator workflows.
6. Implement the database and secure authentication.
7. Implement email reminders and supervisor reports.
8. Implement the actual Excel export with vertically merged cells.
9. Test the complete system.
10. Prepare it for deployment.

Do the actual coding yourself. Create files, run commands and fix errors where permitted.

Only ask me to intervene when my personal authorization, credentials or an essential design decision is required.

Explain things in simple terms, one step at a time. Do not overwhelm me with unnecessary technical details.

Use fictional student data during development. Do not store real student records until applicable institutional privacy and security requirements have been confirmed.

Clearly distinguish working functionality from prototypes and features that still require external service configuration.

Start by inspecting the project folder and building the beautiful pastel-themed website interface.

## Latest user direction
Use an anonymous empty sample. Do not preload fictional student names, emails, IDs, courses, hours or submission information. This supersedes the original fictional-record development instruction.

## Appearance preferences
Preserve the pastel light theme and offer a soft midnight dark theme. Top-right sun/moon appearance control provides Light, Dark and System options, persists preference locally, follows OS changes in System mode, and respects reduced motion. Theme all existing student/supervisor views, tables, charts, settings, popups and exit screens; use the same shared styles for future authentication screens. Keep Excel reports light regardless of web appearance.


## Latest refinement request (supersedes anonymous empty-demo direction)
Retain the existing application and branding. Populate a clearly labeled fictional-data demo to evaluate realistic progress. Add a premium botanical gradient welcome, tinted statistics, gradient progress ring, prominent personal totals, next milestone, chart hover/focus tooltips, calendar status indicators, growth illustrations, attractive empty states and restrained motion. Four garden achievements: 25 First Steps/seedling; 50 Finding Your Roots/plant; 75 In Full Bloom/flower; 100 Ready to Inspire/graduation cap. Celebrate newly crossed milestones. Preserve palettes, theme preference, reduced motion, exports, corrections and local persistence. Separate student and supervisor navigation, views and permitted demo actions; production access remains a database/authentication integration requirement.


## Latest account and interaction requirements
Add soft box-matched hover glows across cards and panels. Make “What were you working on?” required, rejecting blank/whitespace descriptions. Replace rounded flowers with a glossy lavender lily inspired by the supplied reference. Create registration with first name, last name, student ID, student email, course number and course name, plus secure password setup; use manual course fields until an official catalog is provided. The user confirmed the student email domain is exactly `northwestu.edu`. Returning students should sign in with email/password. Separate administrator sign-in; trusted owner-assigned staff membership, no public admin registration. Keep authentication previews honest until services are configured and do not mix live personal data with fictional demo storage.

## Glass-flower milestone reference update
The latest supplied four flower images and labeled montage replace the previous seedling/plant/lily/graduation-cap achievement visuals and labels. Use 25 hours: The beginning (iridescent lavender glass tulip); 50 hours: Growing (blue/violet glass lotus); 75 hours: Blossoming (silver-blue chrome lily); 100 hours: In full bloom (faceted pink/lavender crystal blossom). Preserve threshold calculations and unlock celebrations. Prepare actual transparent artwork from the references; do not display checkerboard backgrounds. Use matching flower artwork in the student garden, progress ring and milestone celebration. Other authentication and banner decorations remain unchanged.

## Latest flower lifecycle correction
The four milestones must depict the lifecycle of ONE individual flower, not four different species or materials. Use a consistent pale lavender-pink glass flower with a golden stem and the same two iridescent leaves, camera, lighting, framing and portrait dimensions. Stages: 25 h closed bud; 50 h opening; 75 h three-quarters open; 100 h full bloom. Keep the latest milestone labels and existing threshold/celebration logic. Unify card tints/glows around lavender. This supersedes the previous tulip/lotus/silver-lily/crystal-flower mapping.

## Latest artwork crop preference
Remove all stems and leaves from all four lifecycle achievements. Keep only the upper lavender glass bud/bloom and stamens, preserving the same-flower opening sequence. Use centered transparent flower heads in the garden, progress ring and celebration.

## Achievement-garden polish
Preserve the current lavender-gold transparent flower-head assets and existing card layout exactly. Add a static gentle pearlescent halo for unlocked flowers, slight desaturation for locked flowers, hover-only restrained floating for unlocked flowers, and a next-milestone progress bar below the four cards. Replace the timed corner celebration with a native accessible modal featuring the newly earned existing flower, a gentle single bloom animation and delicate non-looping sparkles. Persist first-time celebration state per student and semester date range in the current local demo; do not replay after reloads or corrections/re-crossings, and do not celebrate seeded/imported history. Queue newly crossed milestones and leave the modal open until dismissed. Continue using the corresponding attained growth-stage asset inside the main semester ring. Support both themes and reduced motion. Cloud persistence remains part of the separate live-data integration.

## Final visual refinement (preserve current design)
Keep overall layout, branding, typography, workflows and current achievement flower PNGs. Quiet the welcome banner's outer shadow; replace its old SVG flower/potted plant with the existing iridescent achievement artwork, add a restrained ambient glow, put the action beneath the text in a separate layout column from the illustration, and reduce desktop banner height. Enlarge the actual milestone flower inside the semester ring with a radial halo and move progress text into a separate caption below; show decimal percentages accurately. Keep the mint/blue/lavender ring. Prevent sidebar motivational-card flex compression using non-shrinking content and scrolling for short windows. Improve secondary contrast, calendar state shapes/labels and hover/focus/touch chart tooltips with Escape dismissal. Format semester dates for people. Use #DFC297 sparingly as decorative achievement gold. Hide demo routes/links by default in production; preserve all local/explicit-preview functionality. Respect reduced motion in both themes. Browser screenshot/viewport verification remains blocked by the unavailable browser host.

## Welcome-banner flower selection
Use the newly attached layered pink/lavender/blue iridescent glass flower with rosebud-like center specifically in the main welcome banner beside the student's name. Remove its dark background using transparency. Keep the existing lavender-gold achievement garden, ring growth-stage artwork, card layout, and workflow unchanged. Banner asset: public/artwork/welcome-glass-flower.png.

## Latest lifecycle material and softness direction
Restyle all non-banner flower artwork as a single soft rounded tulip/lotus lifecycle, following the latest natural pink bud-to-bloom strip for shape and the chosen welcome flower for translucent/glowing glass material. Use pastel blush-pink/lavender opalescent petals with soft cyan-blue highlights, no hard gold outlines, harsh facets, stems or leaves. Derive the earlier stages from one canonical full bloom to preserve identity. Keep milestone labels, hour thresholds, layout, glows, reduced-motion behavior, celebrations and banner asset unchanged.
