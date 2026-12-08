import {test} from 'node:test';import assert from 'node:assert/strict';import {hours,validateEntry,totalFor} from '../src/domain.mjs';
test('calculates partial hours and totals',()=>{assert.equal(hours('08:00','12:30'),4.5);assert.equal(totalFor([{student:'a',start:'08:00',end:'12:30'},{student:'b',start:'09:00',end:'10:00'}],'a'),4.5)});
test('rejects reversed and invalid times',()=>{for(const pair of [['16:00','08:00'],['08:00','08:00'],['25:00','26:00'],['09:70','10:00']])assert.throws(()=>hours(...pair))});
test('blocks overlapping entries but permits adjacent entries and other students',()=>{const old={description:'Classroom observation',id:'1',student:'a',date:'2026-01-01',start:'08:00',end:'12:00'};assert.throws(()=>validateEntry({...old,id:'2',start:'11:00'},[old]));assert.equal(validateEntry({...old,id:'2',start:'12:00',end:'13:00'},[old]),1);assert.equal(validateEntry({...old,student:'b'},[old]),4)});
test('correction may retain its time; future entries fail',()=>{const e={description:'Lesson planning',id:'1',student:'a',date:'2026-01-01',start:'08:00',end:'12:00'};assert.equal(validateEntry(e,[e]),4);assert.throws(()=>validateEntry({...e,date:'2099-01-01'},[]))});

import {dayStatus,nextMilestone,unlockedMilestones} from '../src/domain.mjs';
import {canPerform,workspaceViews} from '../src/workspace.mjs';
const settings={start:'2026-11-01',end:'2026-12-18',days:[1,2,3,4,5],holidays:'2026-11-26',time:'18:00'};
test('calendar expectations respect Pacific reminder time, holidays, weekends, and semester bounds',()=>{
  const before=new Date('2026-12-05T01:59:00Z');const after=new Date('2026-12-05T02:00:00Z');
  assert.equal(dayStatus('2026-12-04',[],'s1',settings,before),'expected');
  assert.equal(dayStatus('2026-12-04',[],'s1',settings,after),'missing');
  for(const day of ['2026-11-26','2026-11-28','2026-10-30','2026-12-07'])assert.equal(dayStatus(day,[],'s1',settings,after),'none');
  const rows=[{student:'s1',date:'2026-12-03',start:'08:00',end:'12:00'}];assert.equal(dayStatus('2026-12-03',rows,'s1',settings,after),'logged');
});
test('completion stops missing alerts from the completion date onward',()=>{const rows=Array.from({length:13},(_,i)=>({student:'s1',date:`2026-11-${String(i+1).padStart(2,'0')}`,start:'08:00',end:'16:00'}));assert.equal(dayStatus('2026-12-03',rows,'s1',settings,new Date('2026-12-05T02:00:00Z')),'none')});
test('milestones unlock once at crossed thresholds, including multiple thresholds',()=>{assert.equal(nextMilestone(62.5).hours,75);assert.deepEqual(unlockedMilestones(24,51).map(m=>m.hours),[25,50]);assert.deepEqual(unlockedMilestones(50,52),[]);assert.equal(nextMilestone(100),null);assert.equal(unlockedMilestones(99,104)[0].title,'In full bloom')});
test('student and supervisor workspaces have separate actions and views',()=>{assert.ok(canPerform('student','log'));assert.equal(canPerform('student','correct'),false);assert.equal(canPerform('student','export'),false);assert.ok(canPerform('supervisor','correct'));assert.equal(canPerform('supervisor','log'),false);assert.equal(workspaceViews('supervisor').includes('My hours'),false);assert.equal(workspaceViews('supervisor').includes('Achievements'),false);assert.equal(workspaceViews('student').includes('Semesters'),false)});

test('work description is required and whitespace alone is rejected',()=>{const e={id:'1',student:'s1',date:'2026-01-01',start:'08:00',end:'09:00'};for(const description of [undefined,'','   ','x'.repeat(2001)])assert.throws(()=>validateEntry({...e,description},[]));assert.equal(validateEntry({...e,description:'Supported literacy centers'},[]),1)});
