import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {requireFocusedHostedIdentity} from './focused-current-qa-hosted-prepare.mjs';
import {verifyFocusedProducerEvidence} from './focused-current-qa-run.mjs';
const read=p=>readFileSync(new URL(p,import.meta.url)),H=x=>createHash('sha256').update(x).digest('hex');
const workflow=read('../.github/workflows/focused-current-qa-ccb74e.yml').toString();
const base='0ba6b4ec6d49ea3bcdce2225ccb190b61cb2615d',head='a'.repeat(40),repo='devilbats80224-pixel/offline-manual-translator-public-fixtures',ref='refs/heads/review/focused-qa-ccb74e';
const env={GITHUB_ACTIONS:'true',GITHUB_EVENT_NAME:'push',GITHUB_REPOSITORY:repo,FIXTURE_PRIVATE:'false',FIXTURE_REPO_ID:'1509056338',FIXTURE_OWNER_ID:'260052141',GITHUB_REF:ref,GITHUB_WORKFLOW_REF:repo+'/.github/workflows/focused-current-qa-ccb74e.yml@'+ref,GITHUB_SHA:head,GITHUB_WORKFLOW_SHA:head};
test('dedicated exact owner push only, no alternate event or ancestry',()=>{
 assert.doesNotThrow(()=>requireFocusedHostedIdentity(env,head,[base]));
 for(const change of [{GITHUB_ACTIONS:'false'},{GITHUB_EVENT_NAME:'pull_request'},{GITHUB_REF:'refs/heads/main'},{GITHUB_WORKFLOW_SHA:base},{FIXTURE_REPO_ID:'foreign'},{FIXTURE_PRIVATE:'true'}])assert.throws(()=>requireFocusedHostedIdentity({...env,...change},head,[base]));
 assert.throws(()=>requireFocusedHostedIdentity(env,head,[base,head]));
 assert.throws(()=>requireFocusedHostedIdentity(env,head,[head]));
});
test('closed actual producer receipt and observer transport, not assumed package equality',()=>{
 const raw=read('./focused-current-qa-producer-receipt.json'),hash=H(raw);
 assert.ok(workflow.includes('FOCUSED_PRODUCER_RECEIPT_SHA: '+hash));
 const r=verifyFocusedProducerEvidence(raw,hash);
 assert.equal(r.artifactId,'17860747482');assert.equal(r.producerRun,'51817514602');assert.equal(r.producerJob,'160196560121');
 assert.ok(workflow.includes('PUBLIC_COMMIT: '+r.checkoutCommit));assert.ok(workflow.includes(r.manifestSHA));
 assert.throws(()=>verifyFocusedProducerEvidence(Buffer.from(JSON.stringify({...r,htmlSHA:'b'.repeat(64)})),hash));
 const pin=JSON.parse(read('./focused-current-qa-harness-pin.json'));
 let actual=0;
 for(const [name,digest]of Object.entries(pin.files))if(name.startsWith('test/')&&!name.includes('publisher-')){
  const file=name.split('/').pop();let b;
  try{b=read('./focused-current-qa-harness/'+file);}catch{b=read('./'+file);}
  assert.equal(H(b),digest);actual++;
 }
 assert.equal(actual,11);
});
test('one actual focused job uses immutable existing inputs, no full matrix or artifact publishing',()=>{
 assert.match(workflow,/on:\n  push:\n    branches: \[review\/focused-qa-ccb74e\]\npermissions:\n  contents: read\njobs:\n  focused:/);
 assert.doesNotMatch(workflow,/workflow_dispatch:|pull_request:|id-token:|secrets\.|upload-artifact|download-artifact|matrix:|deploy|force:|continue-on-error|--lite/);
 assert.equal((workflow.match(/npm run build\n/g)||[]).length,1);
 assert.equal((workflow.match(/npm run build -- --ci-test-fixture/g)||[]).length,1);
 assert.equal((workflow.match(/node ci\/focused-current-qa-run\.mjs fixture:foamtec-14/g)||[]).length,1);
 assert.match(workflow,/sha256sum -c SHA256SUMS/);assert.match(workflow,/node scripts\/verify-dist\.mjs/);
 assert.match(workflow,/python3 -B scripts\/verify_fixtures\.py/);
 assert.match(workflow,/persist-credentials: false/);
});
