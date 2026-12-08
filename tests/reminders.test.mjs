import test from 'node:test';
import assert from 'node:assert/strict';
import {pacificClock,reminderDue,reminderMessage,mailReadiness,deliverEmail} from '../src/reminders.mjs';
const now=new Date('2026-12-08T02:05:00Z');
const base=()=>({semester:{id:'fall',starts:'2026-08-24',ends:'2026-12-18',goal:100},settings:{enabled:true,reminder_time:'18:00',expected_days:[1,2,3,4,5],holidays:[]},student:{id:'student',email:'student@northwestu.edu'},entries:[]});
test('Pacific scheduling observes winter and daylight saving offsets',()=>{
 assert.deepEqual(pacificClock(now),{date:'2026-12-07',time:'18:05',weekday:1});
 assert.equal(pacificClock(new Date('2026-07-07T01:05:00Z')).time,'18:05');
 assert.equal(reminderDue(base(),now),true);
 assert.equal(reminderDue(base(),new Date('2026-12-08T01:59:00Z')),false);
});
test('reminders exclude holidays, weekends, disabled schedules and unverified addresses',()=>{
 for(const change of [v=>v.settings.enabled=false,v=>v.settings.holidays.push('2026-12-07'),v=>v.settings.expected_days=[],v=>v.verified=false,v=>v.student.email='student@example.edu',v=>v.student.email='a@b@northwestu.edu',v=>v.semester.ends='2026-12-01']){
  const value=base();change(value);assert.equal(reminderDue(value,now),false);
 }
 assert.equal(reminderDue(base(),new Date('2026-12-07T02:05:00Z')),false);
});
test('current semester submissions and completed goals suppress reminders',()=>{
 const value=base();value.entries=[{student_id:'student',semester_id:'fall',day:'2026-12-07',hours:2}];assert.equal(reminderDue(value,now),false);
 value.entries[0].day='2026-12-04';value.entries[0].hours=100;assert.equal(reminderDue(value,now),false);
 value.entries[0].semester_id='spring';assert.equal(reminderDue(value,now),true);
});
test('email includes accurate remaining hours and a clearly labeled self-test',()=>{
 const message=reminderMessage({from:'sender',to:'admin',completed:62.5,url:'https://example.org/account',test:true});
 assert.deepEqual(message.to,['admin']);assert.match(message.text,/37.5 hours to go/);assert.match(message.text,/No student/);assert.match(message.subject,/Test/);
 assert.throws(()=>reminderMessage({from:'sender',to:'admin',completed:0,url:'javascript:alert(1)'}));
});
test('unconfigured delivery defaults to off',()=>{const result=mailReadiness({});assert.equal(result.mode,'off');assert.equal(result.ready,false);assert.ok(result.missing.includes('RESEND_API_KEY'))});
function outbox(){let item=null;return {async claim(key,payload){if(item?.status==='sent'||item?.status==='sending')return null;item??={id:'1',payload};item.status='sending';return {...item}},async finish(claim,status){item.status=status}}}
test('concurrent claims send only once',async()=>{
 const store=outbox();let calls=0;const args={key:'same',kind:'test',payload:{subject:'original'},store,provider:async()=>{calls++;return {id:'provider'}}};
 const results=await Promise.all([deliverEmail(args),deliverEmail(args)]);assert.equal(calls,1);assert.deepEqual(results.map(v=>v.status).sort(),['accepted','skipped']);
});
test('retries retain the first payload and provider idempotency key',async()=>{
 const store=outbox();const seen=[];let fail=true;const provider=async(payload,key)=>{seen.push({payload,key});if(fail)throw Error('network');return {id:'provider'}};
 const args={key:'stable',kind:'test',payload:{subject:'original'},store,provider};assert.equal((await deliverEmail(args)).status,'retry');fail=false;
 assert.equal((await deliverEmail({...args,payload:{subject:'changed'}})).status,'accepted');assert.deepEqual(seen[0],seen[1]);assert.equal((await deliverEmail(args)).status,'skipped');
});
test('a newly logged submission cancels a claimed reminder before sending',async()=>{
 let calls=0;const result=await deliverEmail({key:'cancel',kind:'reminder',payload:{},store:outbox(),eligible:async()=>false,provider:async()=>{calls++;return {id:'unused'}}});assert.equal(result.status,'cancelled');assert.equal(calls,0);
});
