import {redirect} from 'next/navigation';
import {isDemoEnabled} from '../../src/runtime.mjs';
import {reminderMessage} from '../../src/reminders.mjs';
export const metadata={title:'Reminder email preview · Capstone'};
export default function Page(){if(!isDemoEnabled(process.env.NODE_ENV,process.env.NEXT_PUBLIC_ENABLE_DEMO))redirect('/sign-in');const email=reminderMessage({from:'preview@localhost',to:'preview@localhost',completed:62.5,url:'http://127.0.0.1:3000/sign-in'});return <main className="email-preview-page"><h1>Your friendly capstone reminder</h1><p>Preview only · No email is sent from this page.</p><iframe title="Capstone reminder email preview" sandbox="" srcDoc={email.html}/><a href="/">Back to dashboard</a></main>}
