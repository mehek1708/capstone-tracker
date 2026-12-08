import {test} from 'node:test';
import assert from 'node:assert/strict';
import {formatDate,semesterDateRange,progressPercentage} from '../src/display.mjs';
import {isDemoEnabled} from '../src/runtime.mjs';
test('semester dates are readable and stable across time zones and year boundaries',()=>{
  assert.equal(semesterDateRange('2026-08-01','2026-12-31'),'Aug 1 – Dec 31, 2026');
  assert.equal(semesterDateRange('2026-12-01','2027-03-01'),'Dec 1, 2026 – Mar 1, 2027');
  assert.equal(formatDate('2026-12-04'),'Dec 4, 2026');
  assert.equal(formatDate('2026-12-04',{weekday:'short',month:'short',day:'numeric'}),'Fri, Dec 4');
  for(const value of ['',null,'bad','2026-02-31'])assert.equal(formatDate(value),'Date not set');
  assert.equal(semesterDateRange('','2026-12-31'),'Dates not set');
});
test('progress preserves fractional percentages without exceeding the ring goal',()=>{
  assert.equal(progressPercentage(62.5),62.5);assert.equal(progressPercentage(62.33),62.33);
  assert.equal(progressPercentage(12.5,80),15.63);assert.equal(progressPercentage(104),100);
  assert.equal(progressPercentage(-1),0);assert.equal(progressPercentage(NaN),0);assert.equal(progressPercentage(1,0),0);
});
test('production users cannot enter the fictional dashboard without explicit preview configuration',()=>{
  assert.equal(isDemoEnabled('development'),true);assert.equal(isDemoEnabled('production'),false);
  assert.equal(isDemoEnabled('production','false'),false);assert.equal(isDemoEnabled('production','TRUE'),false);
  assert.equal(isDemoEnabled('production','true'),true);
});
