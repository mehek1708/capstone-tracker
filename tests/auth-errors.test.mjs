import test from 'node:test';
import assert from 'node:assert/strict';
import {signInError} from '../src/auth-errors.mjs';
test('sign-in errors distinguish credentials, verification, rate limits and connection failures without exposing provider internals',()=>{
 assert.match(signInError({code:'invalid_credentials'}),/do not match/);
 assert.match(signInError({code:'email_not_confirmed'}),/Verify your email/);
 assert.match(signInError({status:429}),/Too many/);
 assert.match(signInError({name:'AuthRetryableFetchError'}),/connection/);
 assert.doesNotMatch(signInError({message:'private internal data'}),/private internal/);
});
