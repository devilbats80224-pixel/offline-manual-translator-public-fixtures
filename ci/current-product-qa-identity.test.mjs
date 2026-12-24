import {test} from 'node:test';
import assert from 'node:assert/strict';
import {checkFixtureIdentity} from './current-product-qa-identity.mjs';
const A='a'.repeat(40),B='b'.repeat(40),C='c'.repeat(40),D='d'.repeat(40);
const env={GITHUB_REPOSITORY:'devilbats80224-pixel/offline-manual-translator-public-fixtures',FIXTURE_PRIVATE:'false',FIXTURE_REPO_ID:'1509056338',FIXTURE_OWNER_ID:'260052141',GITHUB_EVENT_NAME:'pull_request',PR_HEAD_REPO_ID:'1509056338',GITHUB_SHA:A,FIXTURE_CHECKOUT_SHA:A,PR_HEAD_SHA:B,PR_BASE_SHA:C},observed={head:A,parents:[C,B]};
test('same repository actual current PR merge checkout requires exact reviewed head and base parents',()=>{
 assert.deepEqual(checkFixtureIdentity(env,observed),{fixtureCheckoutSHA:A,prHeadSHA:B,prBaseSHA:C});
 for(const bad of [{FIXTURE_PRIVATE:'true'},{FIXTURE_REPO_ID:'1'},{FIXTURE_OWNER_ID:'1'},{PR_HEAD_REPO_ID:'1'},{PR_HEAD_SHA:D},{PR_BASE_SHA:D},{FIXTURE_CHECKOUT_SHA:D},{GITHUB_EVENT_NAME:'pull_request_target'}])assert.throws(()=>checkFixtureIdentity({...env,...bad},observed));
 for(const bad of [{head:D,parents:[C,B]},{head:A,parents:[B,C]},{head:A,parents:[C,D]}])assert.throws(()=>checkFixtureIdentity(env,bad));
 assert.equal(checkFixtureIdentity({...env,GITHUB_EVENT_NAME:'workflow_dispatch',PR_HEAD_REPO_ID:'',PR_HEAD_SHA:'',PR_BASE_SHA:''},observed).fixtureCheckoutSHA,A);
 assert.throws(()=>checkFixtureIdentity({...env,GITHUB_EVENT_NAME:'workflow_dispatch'},observed));
});
