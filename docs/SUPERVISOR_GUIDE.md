# Supervisor demo guide

Select **Supervisor demo** at the bottom of the sidebar. The fictional-data label identifies this as a design demo. Switching workspaces is a preview convenience, not secure sign-in.

The supervisor navigation includes Overview, Student records, Missing submissions, Reminders and Semesters. Students have a separate personal dashboard, journal, calendar, achievement garden and profile. Supervisor views do not offer personal hour logging.

Overview shows enrolled students, collective hours, goal completions and students missing expected submissions in the past seven days. Expand a student block to see their daily experiences. Search by name, ID or email and filter by course. **Correct** requires a reason and saves before/after records to this browser's `capstone-sample-audit` storage. The fictional students include different progress levels and one student with no entries, so both populated and empty states can be reviewed.

**Missing submissions** lists students with overdue dates in the past seven days, excluding students who completed 100 hours. Missing dates appear within each expanded block. Expectations use Pacific Time, semester dates, working days, holidays and the configured reminder cutoff. A blank day before the cutoff is not overdue.

**Reminders** configures expected days, time, exclusions and report frequency. These preferences are local only; no emails are sent. Live scheduling requires the setup in DEPLOYMENT.md.

**Semesters** edits the demo semester name and date range. The range filters statistics, records and Excel export. Historical entries remain saved when you change dates. Multiple stored semester configurations and live enrollment management remain production work.

Use **Export to Excel** at the bottom of the records view (or **Export records** in the header). The file retains professional light styling in either website theme. It includes grouped records with merged identity columns, individual daily rows, totals, student summary and unmerged raw data. Students without submissions appear with zero totals.

Switch back with **Student demo**. The student starts around 62.5 hours unless existing local entries were carried forward. Log 12.5 additional non-overlapping hours within the semester to cross 75 hours and preview the In Full Bloom celebration. Each entry updates totals, weekly activity, calendar and milestones immediately. The theme control offers Light, Dark and System, and animation respects reduced-motion settings.
