import test from 'node:test';
import assert from 'node:assert/strict';
import {academicHolidays,holidaysForSemester,holidayOn,holidayStorageKey,reminderDefaults} from '../src/academic-holidays.mjs';
import {reminderDue} from '../src/reminders.mjs';
test('academic holidays are explicit, scoped to published term, without guessing future calendars',()=>{
 assert.equal(holidaysForSemester('2027-01-11','2027-05-06').length,9);
 assert.equal(holidaysForSemester('2029-01-01','2029-05-31').length,0);
 assert.equal(holidayOn('2027-01-18').title,'Martin Luther King Jr. Day');
 assert.equal(holidayOn('2027-03-10').title,'Spring break');
 assert.equal(holidayOn('2027-01-19'),null);
 assert.notEqual(holidayStorageKey('a','2027-01-18'),holidayStorageKey('b','2027-01-18'));
});
test('weekday reminders wait until after 8 p.m. Pacific, including after DST, and skip official academic exclusions',()=>{
 const input={semester:{id:'term',starts:'2027-01-11',ends:'2027-05-06',goal:100},settings:{...reminderDefaults,enabled:true,holidays:academicHolidays.map(h=>h.date)},student:{id:'student',email:'student@northwestu.edu'},entries:[]};
 assert.equal(reminderDue(input,new Date('2027-01-20T04:04:00Z')),false);
 assert.equal(reminderDue(input,new Date('2027-01-20T04:05:00Z')),true);
 assert.equal(reminderDue(input,new Date('2027-03-17T03:04:00Z')),false);
 assert.equal(reminderDue(input,new Date('2027-03-17T03:05:00Z')),true);
 for(const h of academicHolidays)assert.equal(reminderDue(input,new Date(`${h.date}T21:05:00-07:00`)),false,h.date);
 assert.equal(reminderDue(input,new Date('2027-01-24T04:05:00Z')),false);
});
