import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import ts from 'typescript';
import * as domain from '../src/domain.mjs';
function load(file,mocks){const exports={};const code=ts.transpileModule(readFileSync(new URL(file,import.meta.url),'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS}}).outputText;new Function('exports','require',code)(exports,id=>{if(mocks[id])return mocks[id];throw Error('Unexpected import '+id)});return exports;}
const server=load('../src/workspace-server.ts',{'@supabase/supabase-js':{createClient(){throw Error('No external connection in tests')}}});
const uid='00000000-0000-4000-8000-000000000002',semester='00000000-0000-4000-8000-000000000010';
const input={action:'entry',semester_id:semester,date:'2020-01-02',start:'08:00',end:'12:00',description:'Classroom observations',comments:''};
const request=body=>new Request('http://localhost/api/workspace',{method:'POST',body:JSON.stringify(body)});
function route(access){return load('../app/api/workspace/route.ts',{'../../../src/workspace-server':{...server,requireAccount:async()=>access},'../../../src/domain.mjs':domain});}
test('live workspace denies unauthenticated requests and student administrator actions',async()=>{
 let api=route({error:'Sign in',status:401});assert.equal((await api.GET(new Request('http://localhost/api/workspace'))).status,401);
 api=route({db:{},user:{id:uid},role:'student'});
 for(const action of ['correct','semester','enroll','registration'])assert.equal((await api.POST(request({...input,action}))).status,403);
 assert.equal((await route({db:{},user:{id:uid},role:'supervisor'}).POST(request(input))).status,403);
});
test('student entry identity is derived from verified session, ignoring a forged owner',async()=>{
 let inserted;const db={from:table=>({insert:async values=>{assert.equal(table,'entries');inserted=values;return {error:null}}})};
 const response=await route({db,user:{id:uid},role:'student'}).POST(request({...input,student_id:'forged',student:'forged'}));
 assert.equal(response.status,200);assert.equal(inserted.student_id,uid);assert.equal(inserted.semester_id,semester);assert.equal(inserted.description,input.description);
});
test('entry API rejects invalid calendar dates, blank descriptions and missing correction reasons',async()=>{
 const api=route({db:{},user:{id:uid},role:'student'});
 for(const patch of [{date:'2020-02-30'},{description:' '},{start:'18:00',end:'08:00'},{comments:'x'.repeat(2001)}])assert.equal((await api.POST(request({...input,...patch}))).status,400);
 const admin=route({db:{},user:{id:uid},role:'supervisor'});assert.equal((await admin.POST(request({...input,action:'correct',id:uid}))).status,400);
});
test('database overlap errors become safe, actionable responses',async()=>{
 const db={from:()=>({insert:async()=>({error:{code:'23P01',message:'private database details'}})})};
 const response=await route({db,user:{id:uid},role:'student'}).POST(request(input));assert.equal(response.status,400);const text=await response.text();assert.match(text,/overlaps/);assert.doesNotMatch(text,/private database/);
});
test('workspace paging includes rows past the first database page',async()=>{
 const rows=Array.from({length:1102},(_,id)=>({id}));const offsets=[];const query={async range(start,end){offsets.push(start);return {data:rows.slice(start,end+1),error:null}}};
 assert.equal((await server.allRows(query)).length,1102);assert.deepEqual(offsets,[0,500,1000]);
});
test('administrator gets an honest empty semester rather than demo records',async()=>{
 const query={order(){return this},async range(){return {data:[],error:null}}};
 const db={from:()=>({select:()=>query}),rpc:async()=>({data:false,error:null})};
 const response=await route({db,user:{id:uid,email:'admin@example.org'},role:'supervisor'}).GET(new Request('http://localhost/api/workspace'));
 assert.equal(response.status,200);const data=await response.json();assert.equal(data.semester,null);assert.deepEqual(data.students,[]);assert.deepEqual(data.entries,[]);assert.deepEqual(data.semesters,[]);
});

test('a semester link cannot fall back to a different enrolled semester',async()=>{
 const other='00000000-0000-4000-8000-000000000011';
 const db={rpc:async()=>({data:null,error:null}),from:table=>({select(){return this},limit:async()=>({error:null}),order(){return this},range:async()=>({error:null,data:table==='semesters'?[{id:semester},{id:other}]:table==='enrollments'?[{student_id:uid,semester_id:semester}]:[]})})};
 const response=await route({db,user:{id:uid},role:'student'}).GET(new Request('http://localhost/api/workspace?semester='+other));
 assert.equal(response.status,403);assert.match((await response.json()).error,/not available/);
});

test('administrators can save a future semester with its own course, while invalid course details are rejected',async()=>{
 let saved;
 const db={from:()=>({insert(values){saved=values;return {select:()=>({single:async()=>({data:{id:semester},error:null})})}}})};
 const api=route({db,user:{id:uid},role:'supervisor'});
 const body={action:'semester',name:'Fall 2027',starts:'2027-08-20',ends:'2027-12-15',course_code:' EDUC 5000 ',course_name:' Future Course '};
 assert.equal((await api.POST(request(body))).status,200);
 assert.equal(saved.course_code,'EDUC 5000');assert.equal(saved.course_name,'Future Course');
 for(const patch of [{course_code:''},{course_name:' '},{course_name:'x'.repeat(201)}])assert.equal((await api.POST(request({...body,...patch}))).status,400);
 const student=route({db,user:{id:uid},role:'student'});assert.equal((await student.POST(request(body))).status,403);
});
