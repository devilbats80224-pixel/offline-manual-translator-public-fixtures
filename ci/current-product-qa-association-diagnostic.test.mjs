import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {diagnosticProducer,diagnosticIdentity,diagnosticSourceIdentity} from './current-product-qa-association-diagnostic-package.mjs';
import {officialProducer,verifiedProducerManifest} from './current-product-qa-producer.mjs';
const base={GITHUB_EVENT_NAME:'push',GITHUB_REF:'refs/heads/review/fixed51-association-0373154',GITHUB_REPOSITORY:'devilbats80224-pixel/offline-manual-translator-public-fixtures',GITHUB_REPOSITORY_ID:'1509056338',GITHUB_REPOSITORY_OWNER_ID:'260052141',FIXTURE_PRIVATE:'false',PUBLIC_COMMIT:diagnosticIdentity.publicCommit,PUBLIC_TREE:diagnosticIdentity.publicTree,GITHUB_RUN_ID:'12',GITHUB_RUN_ATTEMPT:'1',FIXTURE_CHECKOUT_SHA:'a'.repeat(40),GITHUB_SHA:'a'.repeat(40),PR_HEAD_SHA:'',PR_BASE_SHA:''};
test('strict separate diagnostic identity, never formal or foreign or mismatched product',()=>{
 assert.equal(diagnosticSourceIdentity(base).diagnosticOnly,true);
 for(const k of Object.keys(base)){assert.throws(()=>diagnosticSourceIdentity({...base,[k]:'wrong'}));}
 assert.notEqual(diagnosticProducer.htmlSHA,officialProducer.htmlSHA);
});
test('diagnostic package immutable independent producer manifest, separate formal manifest denied',()=>{
 const m='9abd7c431a9bebe926f362c98d750325d098d8aca93dd7a6cf559d848ccb164d  ci-no-model-test-fixture.html\n'+'6eecd67b3385628c02f4034a91d3c3c448bde2b0bbfb336b21880d356b6359d0  維修手冊_離線翻譯.html\n'+'760e3c8906afa5d06e09d592a0074cb39301b6501550148212060039113064c5  sop-contextual-session-v1.mjs\n';
 assert.equal(verifiedProducerManifest(m,diagnosticProducer).htmlSHA,diagnosticProducer.htmlSHA);
 assert.throws(()=>verifiedProducerManifest(m,officialProducer));
 assert.throws(()=>verifiedProducerManifest(m.replace('9abd7c','0abd7c'),diagnosticProducer));
});
test('same existing exact all12 Save/independent reopen path and no formal PR trigger',()=>{
 const y=readFileSync(new URL('../.github/workflows/current-product-qa-association-diagnostic-0373154.yml',import.meta.url),'utf8');
 for(const pin of ['branches: [review/fixed51-association-0373154]','contents: read','shard: [0,1,2,3,4,5,6,7,8,9,10,11]','node test/current-product-qa-run.mjs','node ci/current-product-qa-aggregate-run.mjs','artifact-ids:','digest-mismatch: error','--full-only','retention-days: 1'])assert.ok(y.includes(pin));
 for(const forbidden of ['pull_request:','workflow_dispatch:','secrets.','private-drive','deploy'])assert.ok(!y.includes(forbidden));
});
