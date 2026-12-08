import test from 'node:test';
import assert from 'node:assert/strict';
import {scrollSceneFrame} from '../src/scroll-scenes.mjs';
test('incoming section rises from below and becomes completely clear in the reading area',()=>{
 const hidden=scrollSceneFrame({top:1000,bottom:1300,height:300},1000);
 assert.equal(hidden.opacity,0);assert.equal(hidden.y,64);
 const entering=scrollSceneFrame({top:780,bottom:1080,height:300},1000);
 assert.ok(entering.opacity>0&&entering.opacity<1);assert.ok(entering.y>0&&entering.y<64);
 assert.deepEqual(scrollSceneFrame({top:400,bottom:700,height:300},1000),{opacity:1,blur:0,y:0});
});
test('outgoing section fades fully and lifts while long content stays readable',()=>{
 assert.deepEqual(scrollSceneFrame({top:-400,bottom:800,height:1200},1000),{opacity:1,blur:0,y:0});
 const leaving=scrollSceneFrame({top:-200,bottom:100,height:300},1000);
 assert.ok(leaving.opacity>0&&leaving.opacity<1);assert.ok(leaving.y<0);assert.ok(leaving.blur>0);
 assert.deepEqual(scrollSceneFrame({top:-300,bottom:0,height:300},1000),{opacity:0,blur:5,y:-22});
});
test('scroll effect reverses exactly at the same position and handles empty dimensions',()=>{
 const rect={top:780,bottom:1080,height:300};const first=scrollSceneFrame(rect,1000);
 scrollSceneFrame({top:400,bottom:700,height:300},1000);
 assert.deepEqual(scrollSceneFrame(rect,1000),first);
 assert.deepEqual(scrollSceneFrame(rect,0),{opacity:1,blur:0,y:0});
});
