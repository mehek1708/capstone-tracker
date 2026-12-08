import test from 'node:test';
import assert from 'node:assert/strict';
import {validSemesterId,semesterQuery,semesterLink,semesterExportName,semesterRegistrationLink} from '../src/semester-links.mjs';
const a='00000000-0000-4000-8000-000000000001',b='00000000-0000-4000-8000-000000000002';
test('each semester gets a stable unique link based on its immutable ID',()=>{assert.equal(semesterLink(a),'/semester/'+a);assert.notEqual(semesterLink(a),semesterLink(b));assert.equal(semesterQuery(a),'?semester='+a)});
test('semester routing accepts IDs only and cannot contain arbitrary redirects',()=>{for(const value of ['https://outside.invalid','//outside.invalid','../../admin',a+'&next=https://outside.invalid',null,[]]){assert.equal(validSemesterId(value),'');assert.equal(semesterQuery(value),'');assert.equal(semesterLink(value),'/account')}});
test('semester export names are readable and safe for downloads',()=>{assert.equal(semesterExportName('Fall 2026'),'capstone-fall-2026.xlsx');assert.equal(semesterExportName('../../Fall / 2026'),'capstone-fall-2026.xlsx');assert.equal(semesterExportName(''),'capstone-records.xlsx')});

test('student registration links open the form with the selected semester and course',()=>{
 const link=semesterRegistrationLink({id:a,course_code:'EDUC 5000',course_name:'Teaching & Learning'});const url=new URL(link,'https://example.org');
 assert.equal(url.pathname,'/register');assert.equal(url.searchParams.get('semester'),a);assert.equal(url.searchParams.get('course_name'),'Teaching & Learning');
 assert.notEqual(link,semesterRegistrationLink({id:b}));assert.equal(semesterRegistrationLink({id:'//external.invalid'}),'/register');
});
