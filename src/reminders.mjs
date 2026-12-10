import {gmailConfiguration} from './gmail-config.mjs';
export function pacificClock(now=new Date()){
  const p=Object.fromEntries(new Intl.DateTimeFormat('en-CA',{timeZone:'America/Los_Angeles',year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).formatToParts(now).map(v=>[v.type,v.value]));
  const date=`${p.year}-${p.month}-${p.day}`;
  return {date,time:`${p.hour}:${p.minute}`,weekday:new Date(date+'T12:00:00Z').getUTCDay()};
}
export function reminderDue({semester,settings,student,entries,verified=true},now=new Date()){
  const clock=pacificClock(now);
  if(!verified||!student||!/^[^\s@]+@northwestu\.edu$/i.test(student.email||''))return false;
  if(!settings?.enabled||clock.date<semester.starts||clock.date>semester.ends||clock.time<String(settings.reminder_time).slice(0,5))return false;
  if(!settings.expected_days?.includes(clock.weekday)||settings.holidays?.includes(clock.date))return false;
  const own=entries.filter(e=>e.student_id===student.id&&e.semester_id===semester.id);
  const completed=Math.round(own.reduce((sum,e)=>sum+Number(e.hours),0)*100)/100;
  return completed<semester.goal&&!own.some(e=>e.day===clock.date);
}
const escape=value=>String(value).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export function emailPage({heading,body,button,url,footer='Every hour brings you closer.'}){
  const link=new URL(url);if(!['https:','http:'].includes(link.protocol))throw Error('Invalid application URL');
  return `<!doctype html><html lang="en"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head><body style="margin:0;padding:32px 16px;background:#F7F8FC;color:#273653;font-family:Arial,sans-serif"><div style="max-width:560px;margin:auto;background:#fff;border:1px solid #E3E7F0;border-radius:22px;overflow:hidden"><div style="padding:26px 30px;background:#EEEAF9"><div style="font-size:24px;font-weight:bold">Capstone<span style="color:#9B87C5">.</span></div><p style="font-size:12px;line-height:1.8;margin:9px 0 0;color:#58677F">Northwest University · School of Education</p></div><div style="padding:30px"><h1 style="font-size:25px;line-height:1.4;margin:0 0 18px">${escape(heading)}</h1>${body}<a href="${escape(link.href)}" style="display:inline-block;background:#B8CEF4;color:#273653;text-decoration:none;padding:14px 21px;border-radius:10px;font-size:14px;font-weight:bold;margin-top:14px">${escape(button)}</a><p style="font-size:12px;line-height:1.8;color:#637187;margin-top:27px">${escape(footer)}</p></div></div></body></html>`;
}
export function reminderMessage({from,to,completed,goal=100,url,test=false}){
  const left=Math.max(0,Math.round((goal-completed)*100)/100);
  const lead=test?'This is a test reminder. No student is being contacted.':'Have a moment to log today’s field experience?';
  return {from,to:[to],subject:test?'[Test] A little reminder for your capstone journey':'A little reminder for your capstone journey',
    text:`${lead}\n\nYou’ve completed ${completed} hours, with ${left} hours to go.\n\nLog your experience: ${url}\n\nIf you’ve just submitted, you’re all set. Every hour brings you closer.\nNorthwest University · School of Education`,
    html:emailPage({heading:'A little reminder. A little closer.',body:`<p style="font-size:15px;line-height:1.9;color:#58677F">${lead}</p><div style="padding:20px;background:#F0EDF9;border-radius:12px;margin:20px 0"><strong style="font-size:27px">${escape(completed)} hours</strong><p style="font-size:14px;color:#58677F;margin:8px 0 0">completed · ${escape(left)} hours to go</p></div><p style="font-size:14px;line-height:1.9;color:#58677F">Every classroom moment is shaping the educator you’re becoming. If you’ve just submitted, you’re all set.</p>`,button:'Log your hours',url})};
}
export function reportMessage({from,to,count,total,url,period}){
  return {from,to:[to],subject:'Capstone field experience summary',text:`${period}\n${count} submissions · ${total} hours.\nView detailed records securely: ${url}`,
    html:emailPage({heading:'A little progress. A lasting impact.',body:`<p style="font-size:14px;line-height:1.8;color:#58677F">${escape(period)}</p><p style="font-size:23px">${escape(count)} submissions · ${escape(total)} hours</p><p style="font-size:14px;line-height:1.8;color:#58677F">Sign in to review individual records. Student names, IDs, descriptions and comments are kept out of this summary.</p>`,button:'Review your dashboard',url})};
}
export function mailReadiness(env){
  const provider=env.EMAIL_PROVIDER||'resend';
  const required=['NEXT_PUBLIC_SUPABASE_URL','SUPABASE_SERVICE_ROLE_KEY','EMAIL_FROM','APP_URL',...(provider==='gmail'?['GMAIL_USER','GMAIL_APP_PASSWORD']:['RESEND_API_KEY'])];
  const missing=required.filter(k=>!env[k]);
  const providerValid=['gmail','resend'].includes(provider)&&(provider!=='gmail'||gmailConfiguration(env).valid);
  let urlValid=false;try{const u=new URL(env.APP_URL);urlValid=u.protocol==='https:'||(u.protocol==='http:'&&['localhost','127.0.0.1'].includes(u.hostname))}catch{}
  return {provider,providerValid,mode:['test','live'].includes(env.EMAIL_DELIVERY_MODE)?env.EMAIL_DELIVERY_MODE:'off',missing,urlValid,ready:!missing.length&&urlValid&&providerValid};
}
// Uses a durable database lease plus the provider's idempotency key. A changed template
// cannot change a retried payload: the first payload is returned from the outbox.
export async function deliverEmail({key,payload,kind,store,provider,eligible=async()=>true}){
  const claim=await store.claim(key,payload,kind);
  if(!claim)return {status:'skipped'};
  if(!await eligible()){await store.finish(claim,'cancelled',null,null);return {status:'cancelled'}}
  const noRetry=provider.idempotent===false;
  // The existing SQL claim function refuses needs_review rows, even after a crash
  // or expired lease. Keep the lease token so a successful attempt can finish.
  if(noRetry)await store.reserveWithoutRetry(claim);
  let result;
  try{result=await provider(claim.payload,key)}catch(error){
    if(noRetry)return {status:'review'};
    await store.finish(claim,'pending',null,error.code||'provider_unavailable');return {status:'retry'};
  }
  // Resend retries retain provider idempotency. Gmail remains needs_review if
  // acceptance cannot be recorded, so another worker cannot duplicate the send.
  await store.finish(claim,'sent',result.id,null);
  return {status:'accepted',id:result.id};
}
