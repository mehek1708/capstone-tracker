import test from 'node:test';
import assert from 'node:assert/strict';
import {readApiResponse} from '../src/api-response.mjs';
test('missing account route and HTML errors produce actionable messages without parsing HTML',async()=>{
 for(const status of [404,500])await assert.rejects(readApiResponse(new Response('<html>not JSON</html>',{status,headers:{'Content-Type':'text/html'}})),/account service is unavailable/);
});
test('account response preserves verified role and actionable authentication errors',async()=>{
 assert.deepEqual(await readApiResponse(Response.json({role:'supervisor'})),{role:'supervisor'});
 await assert.rejects(readApiResponse(Response.json({error:'Please sign in with a verified account.'},{status:401})),/verified account/);
});
test('invalid and empty JSON do not surface raw browser parse errors',async()=>{
 await assert.rejects(readApiResponse(new Response('',{headers:{'Content-Type':'application/json'}})),/incomplete response/);
 await assert.rejects(readApiResponse(Response.json(null)),/unexpected response/);
});
