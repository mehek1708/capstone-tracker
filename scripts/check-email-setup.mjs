import {mailReadiness} from '../src/reminders.mjs';
const status=mailReadiness(process.env);
console.log(`Email mode: ${status.mode}`);
for(const name of status.missing)console.log(`Missing: ${name}`);
console.log(`Application URL valid: ${status.urlValid?'yes':'no'}`);
console.log(`Scheduler secret configured: ${process.env.CRON_SECRET?'yes':'no'}`);
console.log(`Live hours workspace verified: ${process.env.LIVE_HOURS_WORKSPACE_READY==='true'?'yes':'no'}`);
console.log('This check never sends email and does not verify external accounts, migrations or inbox delivery.');
if(!status.ready)process.exitCode=1;
