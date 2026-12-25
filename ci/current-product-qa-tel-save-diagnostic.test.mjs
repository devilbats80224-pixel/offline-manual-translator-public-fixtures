import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {telDiagnosticIdentity} from './current-product-qa-tel-save-diagnostic-package.mjs';
import {diagnosticIdentity,diagnosticProducer} from './current-product-qa-association-diagnostic-package.mjs';
const base={GITHUB_EVENT_NAME:'push',GITHUB_REF:'refs/heads/review/tel-save-association-diagnostic-68df510',GITHUB_REPOSITORY:'devilbats80224-pixel/offline-manual-translator-public-fixtures',GITHUB_REPOSITORY_ID:'1509056338',GITHUB_REPOSITORY_OWNER_ID:'260052141',FIXTURE_PRIVATE:'false',PUBLIC_COMMIT:diagnosticIdentity.publicCommit,PUBLIC_TREE:diagnosticIdentity.publicTree,GITHUB_RUN_ID:'12',GITHUB_RUN_ATTEMPT:'1',FIXTURE_CHECKOUT_SHA:'a'.repeat(40),GITHUB_SHA:'a'.repeat(40),PR_HEAD_SHA:'',PR_BASE_SHA:''};
test('exact TEL diagnostic source identity, previous actual shared package and no formal event',()=>{
 const r=telDiagnosticIdentity(base);assert.equal(r.telSaveDiagnosticOnly,true);assert.equal(r.previousAssociationRun,'51844785292');assert.equal(r.previousAssociationArtifactId,'17872130077');assert.equal(diagnosticProducer.htmlSHA,'6eecd67b3385628c02f4034a91d3c3c448bde2b0bbfb336b21880d356b6359d0');
 for(const k of Object.keys(base))assert.throws(()=>telDiagnosticIdentity({...base,[k]:'wrong'}));
});
test('TEL-only ordinary Save and exact unchanged reading deadlines and observer path',()=>{
 const src=readFileSync(new URL('./current-product-qa-tel-save-diagnostic-run.mjs',import.meta.url),'utf8'),old=readFileSync(new URL('./current-product-qa-run.mjs',import.meta.url),'utf8');
 for(const pin of ['deadline=began+300000','ordinarySaveDownload(page','waitForFunction(edition','readAssociationStores,row.sha256','JSON.stringify(savedTerminal)===JSON.stringify(associationTerminal)','JSON.stringify(savedAssociation)===JSON.stringify(associationAfter)','JSON.stringify(savedDom.body)===JSON.stringify(body)','outPages=await inspect(out)','projectAssociation({','projectCurrentPageQA({','if(receipts.some(r=>!r.successful||r.association===null))']){assert.ok(src.includes(pin));assert.ok(old.includes(pin));}
 for(const pin of ["selected=groups[shard].rows.filter(r=>r.id==='tel-lithius-pm')",'selected[0].pages===17',"mark('ordinary-download-action-returned')","mark('download-file-read')","mark('post-save-terminal-returned')","mark('post-save-IDB-returned')","mark('post-save-DOM-exact')","mark('independent-reopen-exact')","schema:'tel-save-association-diagnostic-v1'"])assert.ok(src.includes(pin));
 const y=readFileSync(new URL('../.github/workflows/current-product-qa-tel-save-diagnostic-68df510.yml',import.meta.url),'utf8');
 for(const pin of ['branches: [review/tel-save-association-diagnostic-68df510]','PUBLIC_BATCH_SHARD: 2','node test/current-product-qa-tel-save-diagnostic-run.mjs','artifact-ids:','digest-mismatch: error','--full-only'])assert.ok(y.includes(pin));
 for(const forbidden of ['pull_request:','workflow_dispatch:','secrets.','private-drive','deploy','matrix:','aggregate:'])assert.ok(!y.includes(forbidden));
});
