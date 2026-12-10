// Server configuration only. Never return the password through a status endpoint.
export function gmailConfiguration(env){
 const user=String(env.GMAIL_USER||'').trim().toLowerCase();
 const password=String(env.GMAIL_APP_PASSWORD||'').replace(/\s/g,'');
 const from=String(env.EMAIL_FROM||'').trim();
 const sender=(from.match(/<([^<>]+)>$/)?.[1]||from).toLowerCase();
 return {user,password,from,valid:/^[^\s@<>]+@gmail\.com$/.test(user)&&/^[a-zA-Z0-9]{16}$/.test(password)&&sender===user&&!/[\r\n]/.test(from)};
}
