import {requireSupervisor,publicMailStatus,mailDatabase} from '../../../../src/mail-server';
const headers={'Cache-Control':'no-store'};
export async function GET(request:Request){
 const access=await requireSupervisor(request);if('error' in access)return Response.json({error:access.error},{status:access.status,headers});
 const db=access.db;
 const [semesters,runs]=await Promise.all([db.from('semesters').select('*,reminder_settings(*)').order('starts',{ascending:false}),db.from('reminder_runs').select('id,started_at,finished_at,status,counts').order('started_at',{ascending:false}).limit(10)]);
 if(semesters.error||runs.error)return Response.json({error:'The reminder database needs its setup migrations.'},{status:503,headers});
 let deliveries:any[]=[];try{const recent=await mailDatabase().from('email_deliveries').select('id,kind,status,created_at,last_error').order('created_at',{ascending:false}).limit(20);if(recent.error)throw recent.error;deliveries=recent.data||[]}catch{return Response.json({error:'Delivery status is not configured.'},{status:503,headers})}
 return Response.json({setup:publicMailStatus(),semesters:semesters.data,runs:runs.data,deliveries,email:access.user.email},{headers});
}
export async function PATCH(request:Request){
 const access=await requireSupervisor(request);if('error' in access)return Response.json({error:access.error},{status:access.status,headers});
 let body:any;try{body=await request.json()}catch{return Response.json({error:'Invalid request'},{status:400,headers})}
 const days=body.expected_days,holidays=body.holidays;
 if(typeof body.semester_id!=='string'||typeof body.enabled!=='boolean'||!/^([01]\d|2[0-3]):[0-5]\d$/.test(body.reminder_time)||!Array.isArray(days)||days.some(d=>!Number.isInteger(d)||d<0||d>6)||!Array.isArray(holidays)||holidays.length>100||holidays.some(d=>typeof d!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(d)||!Number.isFinite(Date.parse(d))||new Date(d).toISOString().slice(0,10)!==d))return Response.json({error:'Check the time, working days and holiday dates.'},{status:400,headers});
 const {error}=await access.db.from('reminder_settings').upsert({semester_id:body.semester_id,enabled:body.enabled,reminder_time:body.reminder_time,expected_days:[...new Set(days)],holidays:[...new Set(holidays)]},{onConflict:'semester_id'});
 return error?Response.json({error:'Could not save reminder settings.'},{status:400,headers}):Response.json({saved:true},{headers});
}
