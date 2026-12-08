import test from 'node:test';
import assert from 'node:assert/strict';
import {passwordRequirements,validateNewPassword,validateStudentRegistration} from '../src/registration.mjs';
test('password checklist checks each rule independently and excludes whitespace as a special character',()=>{
 assert.deepEqual(passwordRequirements('').map(r=>r.met),[false,false,false,false,false]);
 for(const [password,missing] of [['abcdefghijk1!','uppercase'],['ABCDEFGHIJK1!','lowercase'],['Abcdefghijkl!','number'],['Abcdefghijk12 ','special'],['Aa1!','length']]){
 assert.equal(passwordRequirements(password).find(r=>r.id===missing).met,false);
 assert.throws(()=>validateNewPassword(password,password));
 }
 const strong='Example-Password42!';assert.ok(passwordRequirements(strong).every(r=>r.met));
 assert.doesNotThrow(()=>validateNewPassword(strong,strong));
 assert.throws(()=>validateNewPassword(strong,strong+'x'),/do not match/);
 assert.throws(()=>validateNewPassword('Aa1!'.repeat(33),'Aa1!'.repeat(33)));
});
test('registration server validation enforces the same password policy',()=>{
 const profile={firstName:'Test',lastName:'Student',studentId:'1',email:'test@northwestu.edu',courseNumber:'EDUC 4291',courseName:'Education Studies Capstone'};
 for(const password of ['alllowercase123!','ALLUPPERCASE123!','NoNumbersHere!','NoSpecialChars123'])assert.throws(()=>validateStudentRegistration({...profile,password,confirmPassword:password}));
});
