import {timingSafeEqual} from 'node:crypto';
import {deliverEmail,pacificClock,mailReadiness,reminderMessage,reportMessage} from '../../../src/reminders.mjs';
import {mailDatabase,deliveryStore,mailProvider,verifyMailConnection} from '../../../src/mail-server';
export const runtime='nodejs';
export const maxDuration=60;
export const dynamic='force-dynamic';
export async function GET(request:Request){
  const secret=process.env.CRON_SECRET;const header=request.headers.get('authorization')||'';
  if(!secret||Buffer.byteLength(header)!==Buffer.byteLength(`Bearer ${secret}`)||!timingSafeEqual(Buffer.from(header),Buffer.from(`Bearer ${secret}`)))return Response.json({error:'Unauthorized'},{status:401});
  const ready=mailReadiness(process.env);
  if(!ready.ready)return Response.json({error:'Email services are not configured.'},{status:503});
  // Protected setup check: authenticates to SMTP and reads database connectivity,
  // but never claims an outbox record or sends a message.
  if(new URL(request.url).searchParams.get('check')==='connection'){
    try{await verifyMailConnection();const probe=await mailDatabase().from('semesters').select('id').limit(1);if(probe.error)throw Error();return Response.json({connected:true,provider:'gmail',mode:ready.mode,studentDeliveryActive:ready.mode==='live'&&process.env.LIVE_HOURS_WORKSPACE_READY==='true'},{headers:{'Cache-Control':'no-store'}})}catch{return Response.json({connected:false,error:'Check Gmail credentials and server database configuration.'},{status:503,headers:{'Cache-Control':'no-store'}})}
  }
  if(ready.mode!=='live')return Response.json({sent:0,status:'paused',reason:'Student reminder delivery is not in live mode.'});
  if(process.env.LIVE_HOURS_WORKSPACE_READY!=='true')return Response.json({error:'Connect and verify the live hours workspace before enabling reminders.'},{status:503});
  const start=Date.now();const clock=pacificClock();const db=mailDatabase(),store=deliveryStore(db);const counts={accepted:0,skipped:0,cancelled:0,retry:0,review:0};let runId:string|undefined;
  try{
    const run=await db.from('reminder_runs').insert({status:'running'}).select('id').single();if(run.error)throw Error('Run log is not ready');runId=run.data.id;
    const {data:semesters,error}=await db.from('semesters').select('*,reminder_settings(*)').lte('starts',clock.date).gte('ends',clock.date);if(error)throw Error('Could not load schedules');
    const cap=Math.max(1,Math.min(100,Number(process.env.MAX_EMAILS_PER_RUN)||40));let attempted=0;
    outer:for(const semester of semesters||[]){
      const relation=semester.reminder_settings;const cfg=Array.isArray(relation)?relation[0]:relation;
      if(!cfg||!cfg.reminder_time||clock.time<cfg.reminder_time.slice(0,5))continue;
      if(cfg.enabled&&(cfg.expected_days||[]).includes(clock.weekday)&&!(cfg.holidays||[]).includes(clock.date)){
        for(let offset=0;;offset+=200){
          const {data:enrollments,error}=await db.from('enrollments').select('student_id').eq('semester_id',semester.id).order('student_id').range(offset,offset+199);if(error)throw Error('Could not load enrollments');
          for(const enrollment of enrollments||[]){
            if(Date.now()-start>42000||attempted>=cap)break outer;
            const check=await db.rpc('capstone_reminder_candidate',{p_student:enrollment.student_id,p_semester:semester.id,p_day:clock.date});if(check.error)throw Error('Could not check current progress');if(!check.data){counts.skipped++;continue}
            const candidate=check.data;const key=`reminder-${semester.id}-${enrollment.student_id}-${clock.date}`;
            const result=await deliverEmail({key,payload:reminderMessage({from:process.env.EMAIL_FROM,to:candidate.email,completed:Number(candidate.completed),goal:semester.goal,url:new URL('/account',process.env.APP_URL).href}),kind:'reminder',store,provider:mailProvider(),
              eligible:async()=>{const current=await db.rpc('capstone_reminder_candidate',{p_student:enrollment.student_id,p_semester:semester.id,p_day:clock.date});if(current.error)throw Error('Could not recheck eligibility');return !!current.data}});
            counts[result.status as keyof typeof counts]++;if(result.status==='accepted'||result.status==='retry'||result.status==='review'){attempted++;await new Promise(r=>setTimeout(r,650))}
          }
          if(!enrollments||enrollments.length<200)break;
        }
      }
      if(process.env.SUPERVISOR_EMAIL&&(cfg.report_mode==='daily'||(cfg.report_mode==='weekly'&&cfg.report_weekday===clock.weekday))){
        if(Date.now()-start>42000||attempted>=cap)break;
        const from=new Date(clock.date+'T12:00:00Z');if(cfg.report_mode==='weekly')from.setUTCDate(from.getUTCDate()-6);
        const {data:summary,error}=await db.rpc('capstone_report_summary',{p_semester:semester.id,p_start:from.toISOString().slice(0,10),p_end:clock.date});if(error)throw Error('Could not prepare report');
        const result=await deliverEmail({key:`report-${semester.id}-${cfg.report_mode}-${clock.date}`,kind:'report',store,provider:mailProvider(),payload:reportMessage({from:process.env.EMAIL_FROM,to:process.env.SUPERVISOR_EMAIL,count:summary.count,total:summary.hours,url:new URL('/admin/reminders',process.env.APP_URL).href,period:`${from.toISOString().slice(0,10)} – ${clock.date}. Snapshot after ${cfg.reminder_time.slice(0,5)} Pacific Time.`})});counts[result.status as keyof typeof counts]++;if(result.status==='accepted'||result.status==='retry'||result.status==='review'){attempted++;await new Promise(r=>setTimeout(r,650))}
      }
    }
    const {error:finishError}=await db.from('reminder_runs').update({status:counts.retry||counts.review?'partial':'complete',finished_at:new Date().toISOString(),counts}).eq('id',runId);if(finishError)throw Error('Could not finish run log');
    return Response.json({date:clock.date,timeZone:'America/Los_Angeles',...counts},{status:counts.retry||counts.review?502:200});
  }catch{if(runId)await db.from('reminder_runs').update({status:'failed',finished_at:new Date().toISOString(),counts}).eq('id',runId);return Response.json({error:'Reminder run incomplete. Check the protected reminder status and retry.',...counts},{status:502})}
}
export const POST=GET;
