import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
import {resolve,dirname} from 'node:path';
import {fileURLToPath} from 'node:url';
import {createRequire} from 'node:module';
import React from 'react';
import {renderToStaticMarkup} from 'react-dom/server';
import ts from 'typescript';
const require=createRequire(import.meta.url),cache=new Map();
function load(path){
 const file=resolve(path);if(cache.has(file))return cache.get(file);
 if(file.endsWith('.mjs'))return require(file);
 const exports={};cache.set(file,exports);
 const code=ts.transpileModule(readFileSync(file,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,jsx:ts.JsxEmit.ReactJSX,esModuleInterop:true}}).outputText;
 new Function('exports','require',code)(exports,id=>{
  if(id==='next/image')return {__esModule:true,default:({src,alt,className})=>React.createElement('img',{src,alt,className})};
  if(!id.startsWith('.'))return require(id);
  const base=resolve(dirname(file),id);const candidate=[base,base+'.ts',base+'.tsx',base+'.mjs'].find(existsSync);return load(candidate);
 });return exports;
}
const Dashboard=load(resolve(dirname(fileURLToPath(import.meta.url)),'../src/DemoDashboard.tsx')).default;
function snapshot(role){return {userId:'real-student-id',role,email:'test@example.org',profile:role==='student'?{first_name:'Actual',last_name:'Tester',email:'test@example.org',student_id:'TEST-1',course:'TEST 100',course_name:'Test course'}:null,semester:{id:'semester',name:'Acceptance semester',starts:'2020-01-01',ends:'2099-12-31',goal:100},semesters:[],students:[{id:'real-student-id',name:'Actual Tester',email:'test@example.org',number:'TEST-1',course:'TEST 100',initials:'AT'}],availableStudents:[],entries:[{id:'mine',student:'real-student-id',date:'2020-01-02',start:'08:00',end:'12:30',description:'Only my experience',comments:''},{id:'other',student:'s1',date:'2020-01-02',start:'08:00',end:'20:00',description:'Other student experience',comments:''}],settings:{semester:'Acceptance semester',start:'2020-01-01',end:'2099-12-31',time:'18:00',days:[1,2,3,4,5],holidays:'',enabled:false,report:'dashboard'},registrationOpen:false,audit:[]}}
function render(role){const live={snapshot:snapshot(role),saveEntry:async()=>[],refresh:async()=>{},selectSemester:async()=>{},claimAchievement:async()=>null};return renderToStaticMarkup(React.createElement(Dashboard,{live}));}
test('live student rendering follows the verified student UUID rather than demo s1',()=>{
 const html=render('student');assert.match(html,/Actual/);assert.match(html,/4\.5/);assert.match(html,/Only my experience/);assert.doesNotMatch(html,/Other student experience|Alex Morgan|Fictional data|Switch to supervisor demo|Leave demo/);assert.match(html,/Log your hours/);
});
test('live administrator rendering has cohort controls without student logging or demo switching',()=>{
 const html=render('supervisor');assert.match(html,/Student records/);assert.match(html,/Export records/);assert.match(html,/Semesters/);assert.doesNotMatch(html,/Log your hours|Your semester journey|Your achievement garden|Switch to student demo|Fictional data|Leave demo/);
});
