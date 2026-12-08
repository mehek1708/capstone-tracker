import {requireAccount,allRows,publicDatabaseError} from '../../../src/workspace-server';
import {hours} from '../../../src/domain.mjs';
const headers={'Cache-Control':'no-store'};
const json=(body:any,status=200)=>Response.json(body,{status,headers});
const uuid=(value:any)=>typeof value==='string'&&/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(value);
function student(p:any){return {id:p.id,name:`${p.first_name} ${p.last_name}`.trim(),email:p.email,number:p.student_id,course:p.course,courseName:p.course_name,initials:(p.first_name[0]+(p.last_name[0]||'')).toUpperCase()}}
export async function GET(request:Request){
 const access=await requireAccount(request);if('error' in access)return json({error:access.error},access.status);
 const {db,user,role}=access;const admin=role==='supervisor';
 try{
  let registrationOpen=false;
  if(admin){const marker=await db.rpc('workspace_registration_status');if(marker.error)throw marker.error;registrationOpen=marker.data===true}
  else{const marker=await db.from('student_achievements').select('hours').limit(0);if(marker.error)throw marker.error}
  const requested=new URL(request.url).searchParams.get('semester');
  if(!admin){
   if(requested&&!uuid(requested))return json({error:'This semester link is invalid.'},400);
   const joined=await db.rpc('workspace_join_semester',{p_semester:requested||null});if(joined.error)throw joined.error;
  }
  const semesters=await allRows(db.from('semesters').select('*').order('starts',{ascending:false}).order('id'));
  const enrollments=await allRows(db.from('enrollments').select('student_id,semester_id').order('semester_id').order('student_id'));
  const allowed=admin?semesters:semesters.filter(s=>enrollments.some(e=>e.semester_id===s.id&&e.student_id===user.id));
  if(requested&&!allowed.some(s=>s.id===requested))return json({error:'This semester is not available to your account.'},403);
  const today=new Intl.DateTimeFormat('en-CA',{timeZone:'America/Los_Angeles'}).format(new Date());
  const semester=allowed.find(s=>s.id===requested)||allowed.find(s=>s.starts<=today&&s.ends>=today)||allowed[0]||null;
  const profiles=await allRows(db.from('profiles').select('id,first_name,last_name,email,student_id,course,course_name').order('id'));
  const profile=profiles.find(p=>p.id===user.id)||null;
  if(!admin&&!profile)return json({error:'Your student profile is missing. Please contact the administrator.'},403);
  const enrolled=semester?new Set(enrollments.filter(e=>e.semester_id===semester.id).map(e=>e.student_id)):new Set();
  const records=semester?await allRows(db.from('entries').select('id,student_id,day,clock_in,clock_out,description,comments').eq('semester_id',semester.id).order('day',{ascending:false}).order('id')):[];
  let settings:any=null;if(semester){const r=await db.from('reminder_settings').select('*').eq('semester_id',semester.id).maybeSingle();if(r.error)throw r.error;settings=r.data}
  let audit:any[]=[];if(admin&&semester){const result=await db.from('correction_audit').select('id,entry_id,changed_at,reason,old_record,new_record').eq('new_record->>semester_id',semester.id).order('changed_at',{ascending:false}).limit(200);if(result.error)throw result.error;audit=result.data||[]}
  return json({userId:user.id,role,email:user.email,profile,semesters:allowed,semester,students:profiles.filter(p=>enrolled.has(p.id)).map(student),availableStudents:admin?profiles.map(student):[],
   entries:records.map(e=>({id:e.id,student:e.student_id,date:e.day,start:e.clock_in.slice(0,5),end:e.clock_out.slice(0,5),description:e.description,comments:e.comments||''})),
   settings:{semester:semester?.name||'No semester assigned',start:semester?.starts||'',end:semester?.ends||'',time:(settings?.reminder_time||'20:05').slice(0,5),days:settings?.expected_days||[1,2,3,4,5],holidays:(settings?.holidays||[]).join(', '),enabled:settings?.enabled||false,report:settings?.report_mode||'dashboard'},registrationOpen,audit});
 }catch(error){return json({error:publicDatabaseError(error)},503)}
}
export async function POST(request:Request){
 const access=await requireAccount(request);if('error' in access)return json({error:access.error},access.status);
 const {db,user,role}=access;let body:any;
 try{const raw=await request.text();if(raw.length>15000)return json({error:'Request is too large.'},413);body=JSON.parse(raw)}catch{return json({error:'Invalid request.'},400)}
 const supervisorActions=['correct','semester','enroll','registration'];
 if(supervisorActions.includes(body.action)&&role!=='supervisor')return json({error:'Administrator access is required.'},403);
 try{
  if(body.action==='entry'||body.action==='correct'){
   if(body.action==='entry'&&role!=='student')return json({error:'Only students can log personal hours.'},403);
   if(!uuid(body.semester_id)||!/^\d{4}-\d{2}-\d{2}$/.test(body.date)||typeof body.description!=='string'||!body.description.trim()||body.description.length>2000||typeof body.comments!=='string'||body.comments.length>2000)return json({error:'Check the date and required work description.'},400);
   try{if(new Date(body.date+'T12:00:00Z').toISOString().slice(0,10)!==body.date)throw Error();hours(body.start,body.end)}catch{return json({error:'Enter a valid date and clock-in/out time.'},400)}
   const row={day:body.date,clock_in:body.start,clock_out:body.end,description:body.description.trim(),comments:body.comments.trim()};
   if(body.action==='correct'){
    if(!uuid(body.id)||typeof body.reason!=='string'||!body.reason.trim()||body.reason.length>2000||typeof body.expected!=='object'||!body.expected)return json({error:'A correction reason and original record are required.'},400);
    const result=await db.rpc('workspace_correct_entry',{p_id:body.id,p_semester:body.semester_id,p_expected:body.expected,p_change:row,p_reason:body.reason.trim()});if(result.error)throw result.error;
   }else{const result=await db.from('entries').insert({...row,id:uuid(body.id)?body.id:undefined,student_id:user.id,semester_id:body.semester_id});if(result.error)throw result.error}
   return json({saved:true});
  }
  if(body.action==='semester'){
   if(typeof body.name!=='string'||!body.name.trim()||body.name.length>120||!/^\d{4}-\d{2}-\d{2}$/.test(body.starts)||!/^\d{4}-\d{2}-\d{2}$/.test(body.ends)||body.ends<body.starts)return json({error:'Enter a semester name and valid date range.'},400);
   try{for(const day of [body.starts,body.ends])if(new Date(day+'T12:00:00Z').toISOString().slice(0,10)!==day)throw Error()}catch{return json({error:'Choose valid semester dates.'},400)}
   if(['course_code','course_name'].some(field=>typeof body[field]!=='string'||!body[field].trim()||body[field].trim().length>200))return json({error:'Enter a course number and course name, each within 200 characters.'},400);
   const values={name:body.name.trim(),starts:body.starts,ends:body.ends,goal:100,course_code:body.course_code.trim(),course_name:body.course_name.trim()};
   if(body.id&&!uuid(body.id))return json({error:'Invalid semester.'},400);
   const result=body.id?await db.from('semesters').update(values).eq('id',body.id).select('id').single():await db.from('semesters').insert(values).select('id').single();if(result.error)throw result.error;
   return json({saved:true,semesterId:result.data.id});
  }
  if(body.action==='enroll'){
   if(!uuid(body.student_id)||!uuid(body.semester_id))return json({error:'Choose a student and semester.'},400);
   const result=await db.rpc('workspace_enroll_student',{p_student:body.student_id,p_semester:body.semester_id});if(result.error)throw result.error;return json({saved:true});
  }
  if(body.action==='registration'){
   if(typeof body.enabled!=='boolean')return json({error:'Choose whether registration is open.'},400);
   const result=await db.rpc('workspace_set_registration',{p_enabled:body.enabled});if(result.error)throw result.error;return json({saved:true});
  }
  if(body.action==='profile'){
   if(typeof body.first_name!=='string'||!body.first_name.trim()||body.first_name.length>200||typeof body.last_name!=='string'||!body.last_name.trim()||body.last_name.length>200)return json({error:'First and last name are required.'},400);
   const result=await db.rpc('workspace_update_name',{p_first:body.first_name.trim(),p_last:body.last_name.trim()});if(result.error)throw result.error;return json({saved:true});
  }
  if(body.action==='claim-achievement'){
   if(role!=='student'||!uuid(body.semester_id))return json({achievement:null});
   const result=await db.rpc('workspace_claim_achievement',{p_semester:body.semester_id});if(result.error)throw result.error;return json({achievement:result.data});
  }
  return json({error:'Unknown action.'},400);
 }catch(error){return json({error:publicDatabaseError(error)},400)}
}
