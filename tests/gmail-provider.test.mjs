import test from 'node:test';
import assert from 'node:assert/strict';
import {createGmailProvider} from '../src/gmail-provider.mjs';
import {mailReadiness,deliverEmail} from '../src/reminders.mjs';
const env={EMAIL_PROVIDER:'gmail',GMAIL_USER:'tracker@example.invalid',GMAIL_APP_PASSWORD:'abcd efgh ijkl mnop',EMAIL_FROM:'Capstone Tracker <tracker@example.invalid>',NEXT_PUBLIC_SUPABASE_URL:'https://database.example',SUPABASE_SERVICE_ROLE_KEY:'test-only',APP_URL:'https://app.example',EMAIL_DELIVERY_MODE:'test'};
const configured=()=>({...env,GMAIL_USER:'trackertest@gmail.com',EMAIL_FROM:'Capstone Tracker <trackertest@gmail.com>'});
test('Gmail readiness requires matching sender, Gmail credentials and no Resend key',()=>{
 assert.equal(mailReadiness(configured()).ready,true);
 assert.equal(mailReadiness({...configured(),GMAIL_APP_PASSWORD:''}).ready,false);
 assert.equal(mailReadiness({...configured(),EMAIL_FROM:'another@gmail.com'}).ready,false);
 assert.equal(mailReadiness({...configured(),EMAIL_PROVIDER:'unknown'}).ready,false);
 assert.equal(mailReadiness(env).ready,false);
});
test('Gmail transport uses authenticated TLS and sends one isolated recipient without exposing credentials',async()=>{
 let options,message,closed=false;
 const provider=createGmailProvider(configured(),opts=>{options=opts;return {sendMail:async payload=>{message=payload;return {accepted:payload.to,rejected:[],messageId:payload.messageId}},close:()=>{closed=true}}});
 const payload={from:'spoofed@example.org',to:['student@northwestu.edu'],subject:'Test',text:'Hello',html:'<p>Hello</p>'};
 const result=await provider(payload,'stable-key');
 assert.equal(provider.idempotent,false);assert.equal(options.host,'smtp.gmail.com');assert.equal(options.port,465);assert.equal(options.secure,true);assert.equal(options.tls.rejectUnauthorized,true);
 assert.equal(options.auth.pass,'abcdefghijklmnop');assert.equal(message.from,configured().EMAIL_FROM);assert.deepEqual(message.to,payload.to);assert.ok(closed);assert.match(result.id,/^<capstone-[a-f0-9]{64}@gmail.com>$/);
 await assert.rejects(provider({...payload,to:['one@example.org','two@example.org']},'key'),/One recipient/);
});
test('Gmail network errors are sanitized',async()=>{
 const provider=createGmailProvider(configured(),()=>({sendMail:async()=>{throw Error('private password value')},close:()=>{}}));
 await assert.rejects(provider({to:['student@northwestu.edu']},'key'),error=>error.code==='gmail_send_uncertain'&&!error.message.includes('private'));
});
function smtpOutbox({failReserve=false,failFinish=false}={}){
 let item=null;
 return {get status(){return item?.status},async claim(key,payload){if(item&&['sending','sent','needs_review','cancelled'].includes(item.status))return null;item={id:'1',payload,status:'sending'};return {...item}},async reserveWithoutRetry(){if(failReserve)throw Error('database unavailable');item.status='needs_review'},async finish(claim,status){if(failFinish)throw Error('database unavailable');item.status=status}};
}
test('uncertain SMTP attempts never resend on another worker or retry',async()=>{
 const store=smtpOutbox();let sent=0;
 const provider=Object.assign(async()=>{sent++;throw Error('network')},{idempotent:false});
 const args={key:'one',payload:{},kind:'reminder',store,provider};
 assert.equal((await deliverEmail(args)).status,'review');assert.equal(store.status,'needs_review');
 assert.equal((await deliverEmail(args)).status,'skipped');assert.equal(sent,1);
});
test('SMTP cannot start without durable reservation and cannot replay after acceptance logging fails',async()=>{
 let sent=0;const provider=Object.assign(async()=>{sent++;return {id:'accepted'}},{idempotent:false});
 await assert.rejects(deliverEmail({key:'one',payload:{},kind:'test',store:smtpOutbox({failReserve:true}),provider}));assert.equal(sent,0);
 const store=smtpOutbox({failFinish:true}),args={key:'two',payload:{},kind:'test',store,provider};
 await assert.rejects(deliverEmail(args));assert.equal(store.status,'needs_review');assert.equal((await deliverEmail(args)).status,'skipped');assert.equal(sent,1);
});
test('SMTP checks current eligibility before reserving or contacting Gmail',async()=>{
 const store=smtpOutbox();let sent=0;const provider=Object.assign(async()=>{sent++;return {id:'unused'}},{idempotent:false});
 assert.equal((await deliverEmail({key:'one',payload:{},kind:'reminder',store,provider,eligible:async()=>false})).status,'cancelled');assert.equal(sent,0);assert.equal(store.status,'cancelled');
});

test('connection verification authenticates without sending and closes the connection',async()=>{
 let verified=0,sent=0,closed=false;
 const provider=createGmailProvider(configured(),()=>({verify:async()=>{verified++},sendMail:async()=>{sent++},close:()=>{closed=true}}));
 assert.equal(await provider.verify(),true);assert.equal(verified,1);assert.equal(sent,0);assert.equal(closed,true);
});
