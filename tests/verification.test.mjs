import test from 'node:test';
import assert from 'node:assert/strict';
import {finishEmailVerification} from '../src/verification.mjs';
const session={user:{id:'verified-student'}};
test('email verification uses the authenticated email link without a password prompt',async()=>{
 const auth={getSession:async()=>({data:{session}})};
 assert.equal(await finishEmailVerification(auth,'https://example.org/auth/callback#access_token=opaque&type=signup'),session);
});
test('verification supports token hashes and code exchange, and rejects invalid links',async()=>{
 const empty=async()=>({data:{session:null}});let received;
 const auth={getSession:empty,verifyOtp:async value=>{received=value;return {data:{session}}},exchangeCodeForSession:async code=>({data:{session:code==='valid'?session:null}})};
 assert.equal(await finishEmailVerification(auth,'https://example.org/auth/callback?token_hash=opaque&type=email'),session);assert.deepEqual(received,{token_hash:'opaque',type:'email'});
 assert.equal(await finishEmailVerification(auth,'https://example.org/auth/callback?code=valid'),session);
 await assert.rejects(finishEmailVerification(auth,'https://example.org/auth/callback?error=expired'));
 await assert.rejects(finishEmailVerification(auth,'https://example.org/auth/callback?token_hash=opaque&type=recovery'));
 await assert.rejects(finishEmailVerification(auth,'https://example.org/auth/callback'));
});
