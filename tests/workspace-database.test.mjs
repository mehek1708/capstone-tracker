import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {PGlite} from '@electric-sql/pglite';
import {btree_gist} from '@electric-sql/pglite/contrib/btree_gist';
const id=n=>`00000000-0000-4000-8000-${String(n).padStart(12,'0')}`;
test('live workspace migration and PostgreSQL authorization',async t=>{
 const db=new PGlite({extensions:{btree_gist}});
 try{
 await db.exec(`create role anon nologin;create role authenticated nologin;create role service_role nologin bypassrls;create schema auth;grant usage on schema auth to authenticated,anon,service_role;create table auth.users(id uuid primary key,email text,email_confirmed_at timestamptz,raw_user_meta_data jsonb default '{}');create function auth.uid() returns uuid language sql stable as $$select nullif(current_setting('request.jwt.claim.sub',true),'')::uuid$$;`);
 await db.exec(readFileSync(new URL('../supabase/schema.sql',import.meta.url),'utf8'));
 for(const name of ['002_required_work_description.sql','003_student_registration.sql','004_email_delivery.sql','005_explicit_api_grants.sql','006_live_workspace.sql','007_semester_course.sql','008_student_self_enrollment.sql'])await db.exec(readFileSync(new URL('../supabase/migrations/'+name,import.meta.url),'utf8'));
 await db.query(`insert into auth.users(id,email,email_confirmed_at) values($1,'admin@example.org',now()),($2,'one@northwestu.edu',now()),($3,'two@northwestu.edu',now()),($4,'pending@northwestu.edu',null)`,[id(1),id(2),id(3),id(4)]);
 await db.query(`insert into public.supervisors values($1)`,[id(1)]);
 for(const [n,email] of [[2,'one@northwestu.edu'],[3,'two@northwestu.edu'],[4,'pending@northwestu.edu']])await db.query(`insert into public.profiles(id,first_name,last_name,email,student_id,course,course_name) values($1,'Test','Student',$2,$3,'TEST 100','Temporary test course')`,[id(n),email,'TEST-'+n]);
 await db.query(`insert into public.semesters(id,name,starts,ends) values($1,'Temporary test semester','2020-01-01','2099-12-31')`,[id(10)]);
 await db.query(`insert into public.reminder_settings(semester_id,holidays) values($1,'{2020-01-01}')`,[id(10)]);
 async function as(n,role='authenticated'){await db.exec('reset role');await db.query(`select set_config('request.jwt.claim.sub',$1,false)`,[n?id(n):'']);await db.exec(`set role ${role}`)}
 await t.test('only verified supervisors can enroll verified university students',async()=>{
  await as(2);await assert.rejects(db.query('select public.workspace_enroll_student($1,$2)',[id(2),id(10)]),/Administrator access required/);
  await as(1);await db.query('select public.workspace_enroll_student($1,$2)',[id(2),id(10)]);await db.query('select public.workspace_enroll_student($1,$2)',[id(3),id(10)]);
  await assert.rejects(db.query('select public.workspace_enroll_student($1,$2)',[id(4),id(10)]),/Verified university student required/);
 });
 await t.test('semester course stays attached to historical records',async()=>{
  await as(1);await db.query("update public.semesters set course_code='EDUC 4291',course_name='Education Studies Capstone' where id=$1",[id(10)]);
  assert.equal((await db.query('select course_code from public.semesters where id=$1',[id(10)])).rows[0].course_code,'EDUC 4291');
 });
 await t.test('self enrollment requires verification, open registration and joins only the current student',async()=>{
  await db.exec('reset role');await db.query("insert into public.semesters(id,name,starts,ends) values($1,'Future self signup','2090-01-01','2099-12-31')",[id(11)]);
  await as(2);await assert.rejects(db.query('select public.workspace_join_semester($1)',[id(11)]),/registration is closed/);
  await as(1);await db.query('select public.workspace_set_registration(true)');
  await as(4);await assert.rejects(db.query('select public.workspace_join_semester($1)',[id(11)]),/Verified student/);
  await db.exec('reset role');
  await db.query("insert into auth.users(id,email,email_confirmed_at,raw_user_meta_data) values($1,'auto@northwestu.edu',now(),$2)",[id(7),{student_registration:true,requested_semester:id(11),first_name:'Auto',last_name:'Student',student_id:'AUTO-7',course:'TEST',course_name:'Test course'}]);
  await as(7);assert.equal((await db.query('select public.workspace_join_semester(null) as joined')).rows[0].joined,id(11));
  await db.exec('reset role');await db.query('delete from public.enrollments where student_id=$1',[id(7)]);
  await db.query("update auth.users set raw_user_meta_data='{}' where id=$1",[id(7)]);
  await as(7);assert.equal((await db.query('select public.workspace_join_semester(null) as joined')).rows[0].joined,id(10));
  await db.exec('reset role');await db.query('delete from public.enrollments where student_id=$1',[id(7)]);

  await as(2);await db.query('select public.workspace_join_semester($1)',[id(11)]);await db.query('select public.workspace_join_semester($1)',[id(11)]);
  assert.equal((await db.query('select * from public.enrollments where semester_id=$1',[id(11)])).rows.length,1);
  await as(3);assert.equal((await db.query('select * from public.enrollments where semester_id=$1',[id(11)])).rows.length,0);
  await as(null,'anon');await assert.rejects(db.query('select public.workspace_join_semester($1)',[id(11)]),/permission denied/);
  await as(1);await db.query('select public.workspace_set_registration(false)');
  await as(2);await db.query('select public.workspace_join_semester($1)',[id(11)]);
  await db.exec('reset role');await db.query('delete from public.enrollments where semester_id=$1',[id(11)]);
 });
 await t.test('student row policies isolate profiles, enrollment and reminder expectations',async()=>{
  await as(2);assert.equal((await db.query('select id from public.profiles')).rows.length,1);assert.equal((await db.query('select student_id from public.enrollments')).rows.length,1);
  assert.deepEqual((await db.query('select holidays::text[] as holidays from public.reminder_settings')).rows[0].holidays,['2020-01-01']);
  await assert.rejects(db.query('select public.workspace_set_registration(true)'),/Administrator access required/);
 });
 await t.test('student submissions persist with generated hours and reject spoofed identity, overlap and blanks',async()=>{
  await as(2);
  await db.query(`insert into public.entries(id,student_id,semester_id,day,clock_in,clock_out,description) values($1,$2,$3,'2020-01-02','08:00','12:00','Classroom observations')`,[id(20),id(2),id(10)]);
  assert.equal(Number((await db.query('select hours from public.entries')).rows[0].hours),4);
  await assert.rejects(db.query(`insert into public.entries(student_id,semester_id,day,clock_in,clock_out,description) values($1,$2,'2020-01-03','08:00','12:00','Spoof')`,[id(3),id(10)]),/row-level security/);
  await assert.rejects(db.query(`insert into public.entries(student_id,semester_id,day,clock_in,clock_out,description) values($1,$2,'2020-01-02','09:00','10:00','Overlaps')`,[id(2),id(10)]),/exclusion constraint/);
  await assert.rejects(db.query(`insert into public.entries(student_id,semester_id,day,clock_in,clock_out,description) values($1,$2,'2020-01-03','08:00','12:00','   ')`,[id(2),id(10)]),/check constraint/);
  await as(3);assert.equal((await db.query('select id from public.entries')).rows.length,0);
 });
 await t.test('saved experiences prevent relabeling their semester course',async()=>{
  await as(1);await assert.rejects(db.query("update public.semesters set course_code='OTHER' where id=$1",[id(10)]),/cannot change its course/);
 });
 const original={day:'2020-01-02',clock_in:'08:00:00',clock_out:'12:00:00',description:'Classroom observations',comments:''};
 const changed={...original,clock_out:'13:00:00'};
 await t.test('corrections require supervisor role, an exact original record and a recorded reason',async()=>{
  await as(2);await assert.rejects(db.query('select public.workspace_correct_entry($1,$2,$3,$4,$5)',[id(20),id(10),original,changed,'Correction']),/Administrator access required/);
  await as(1);await assert.rejects(db.query(`update public.entries set comments='bypass' where id=$1`,[id(20)]),/permission denied/);
  await assert.rejects(db.query('select public.workspace_correct_entry($1,$2,$3,$4,$5)',[id(20),id(10),original,changed,' ']),/reason required/);
  await db.query('select public.workspace_correct_entry($1,$2,$3,$4,$5)',[id(20),id(10),original,changed,'Clock-out confirmed with mentor']);
  const audit=(await db.query('select actor,reason,old_record,new_record from public.correction_audit')).rows[0];assert.equal(audit.actor,id(1));assert.equal(audit.reason,'Clock-out confirmed with mentor');assert.equal(audit.new_record.clock_out,'13:00:00');
  await assert.rejects(db.query('select public.workspace_correct_entry($1,$2,$3,$4,$5)',[id(20),id(10),original,changed,'Stale edit']),/Record changed/);
 });
 await t.test('milestones are claimed once from the database and cannot be claimed by another student',async()=>{
  await as(2);for(const date of ['2020-01-03','2020-01-04','2020-01-05'])await db.query(`insert into public.entries(student_id,semester_id,day,clock_in,clock_out,description) values($1,$2,$3,'08:00','16:00','Learning experience')`,[id(2),id(10),date]);
  assert.deepEqual((await db.query('select public.workspace_claim_achievement($1) as result',[id(10)])).rows[0].result,{hours:25});
  assert.equal((await db.query('select public.workspace_claim_achievement($1) as result',[id(10)])).rows[0].result,null);
  await as(3);assert.equal((await db.query('select public.workspace_claim_achievement($1) as result',[id(10)])).rows[0].result,null);
 });
 await t.test('semester edits cannot exclude saved experiences and registration stays owner-controlled',async()=>{
  await as(1);await assert.rejects(db.query(`update public.semesters set starts='2021-01-01' where id=$1`,[id(10)]),/exclude existing records/);
  assert.equal((await db.query('select public.workspace_registration_status() as open')).rows[0].open,false);
  await db.query('select public.workspace_set_registration(true)');assert.equal((await db.query('select public.workspace_registration_status() as open')).rows[0].open,true);
 });
 await t.test('students can change their own name but cannot modify student ID or read private email payloads',async()=>{
  await as(2);await db.query(`select public.workspace_update_name('Updated','Name')`);assert.equal((await db.query('select first_name from public.profiles')).rows[0].first_name,'Updated');
  const changed=await db.query(`update public.profiles set student_id='spoof' where id=$1 returning id`,[id(2)]);assert.equal(changed.rows.length,0);
  await assert.rejects(db.query('select payload from public.email_deliveries'),/permission denied/);
  await as(null,'anon');await assert.rejects(db.query('select * from public.entries'),/permission denied/);await assert.rejects(db.query('select public.workspace_registration_status()'),/permission denied/);
 });
 await t.test('registration provisions only student details and never trusts an administrator metadata role',async()=>{
  await db.exec('reset role');
  const details={student_registration:true,first_name:'Registered',last_name:'Tester',student_id:'TEST-NEW',course:'TEST 100',course_name:'Test course',role:'supervisor'};
  await db.query(`insert into auth.users(id,email,raw_user_meta_data) values($1,'registered@northwestu.edu',$2)`,[id(5),details]);
  const profile=(await db.query('select student_id,course_name from public.profiles where id=$1',[id(5)])).rows[0];assert.equal(profile.student_id,'TEST-NEW');assert.equal(profile.course_name,'Test course');
  assert.equal((await db.query('select * from public.enrollments where student_id=$1',[id(5)])).rows.length,0);
  await as(5);assert.equal((await db.query('select public.is_supervisor() as supervisor')).rows[0].supervisor,false);
  await db.exec('reset role');await assert.rejects(db.query(`insert into auth.users(id,email,raw_user_meta_data) values($1,'wrong@example.org',$2)`,[id(6),{...details,student_id:'TEST-WRONG'}]),/email domain is not allowed/);
 });
 await t.test('SMTP review reservation blocks expired-lease reclaims and can record successful acceptance',async()=>{
  await as(null,'service_role');
  const first=(await db.query("select public.claim_email_delivery('smtp-test','{\"to\":[\"admin@example.org\"]}'::jsonb,'test') as claim")).rows[0].claim;
  const reserved=await db.query("update public.email_deliveries set status='needs_review',last_error='smtp_attempt_reserved' where id=$1 and lease_token=$2 and status='sending' returning id",[first.id,first.lease_token]);assert.equal(reserved.rows.length,1);
  await db.query("update public.email_deliveries set lease_until=now()-interval '1 minute' where id=$1",[first.id]);
  assert.equal((await db.query("select public.claim_email_delivery('smtp-test','{}'::jsonb,'test') as claim")).rows[0].claim,null);
  assert.equal((await db.query("select public.finish_email_delivery($1,$2,'sent','smtp-message',null) as saved",[first.id,first.lease_token])).rows[0].saved,true);
  assert.equal((await db.query('select status from public.email_deliveries where id=$1',[first.id])).rows[0].status,'sent');
  await as(2);await assert.rejects(db.query("update public.email_deliveries set status='pending'"),/permission denied/);
 });
 await t.test('unverified accounts cannot insert hours even if an enrollment exists',async()=>{
  await db.exec('reset role');await db.query('insert into public.enrollments(student_id,semester_id) values($1,$2)',[id(4),id(10)]);
  await as(4);await assert.rejects(db.query(`insert into public.entries(student_id,semester_id,day,clock_in,clock_out,description) values($1,$2,'2020-01-10','08:00','12:00','Not verified')`,[id(4),id(10)]),/row-level security/);
 });
 }finally{await db.close()}
});
