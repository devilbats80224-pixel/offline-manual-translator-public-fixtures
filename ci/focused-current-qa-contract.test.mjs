import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {selectFocusedQA,projectFocusedQA,projectFocusedSaveDiagnostic,fixedManifestSHA} from './focused-current-qa-contract.mjs';
import {verifyFocusedProducerEvidence} from './focused-current-qa-run.mjs';
import {aggregateCurrentQA} from './current-product-qa-aggregate.mjs';
const H=x=>createHash('sha256').update(x).digest('hex'),manifestBytes=readFileSync(new URL('../manifest.json',import.meta.url)),manifest=JSON.parse(manifestBytes);
const expected={packageSha:'a'.repeat(64),manifestSha:fixedManifestSHA,publicCommit:'c'.repeat(40),fixtureCheckoutSHA:'a'.repeat(40),prHeadSHA:'',prBaseSHA:'',run:'1',attempt:'1'};
const heldReceipt=t=>({schema:4,...expected,shard:t.shard,receipts:t.executed.map(r=>({id:r.id,sourceSha:r.sourceSHA,packageSha:expected.packageSha,pages:r.pages,stage:'ordinary-save',failureReason:'bounded-stage-timeout',successful:false,outputSha:null,resultSha:null,memoryHits:null,procedureHits:null,reviewedPack:'unknown',modelRequests:null,pagesObserved:[],outward:0,progressSnapshots:[]}))});
test('bounded manifest fixture or existing shard selector, no whole census or source path override',()=>{
 const focused=selectFocusedQA(manifestBytes,'fixture:foamtec-14');assert.equal(focused.shard,9);assert.equal(focused.requested.length,1);assert.equal(focused.requested[0].pages,8);assert.ok(focused.executed.length>1&&focused.executed.length<51);assert.equal(focused.wholeCorpusAcceptance,false);
 const shard=selectFocusedQA(manifestBytes,'shard:9');assert.deepEqual(shard.executed,focused.executed);assert.deepEqual(shard.requested,shard.executed);
 for(const bad of ['all','fixture:../foamtec-14','fixture:missing','fixture:Foamtec-14','fixture:foamtec-14\n','shard:12','shard:-1','shard:09','shard:9;true','shard:0,1'])assert.throws(()=>selectFocusedQA(manifestBytes,bad));
 assert.throws(()=>selectFocusedQA(Buffer.concat([manifestBytes,Buffer.from(' ')]),'fixture:foamtec-14'));
 assert.throws(()=>{focused.requested[0].pages=1;});
});
test('strict aggregate validates existing bounded shard receipt but focused result can never pass full aggregate',()=>{
 const t=selectFocusedQA(manifestBytes,'fixture:foamtec-14'),receipt=heldReceipt(t),sha=H(JSON.stringify(receipt));
 const report=projectFocusedQA(t,aggregateCurrentQA,receipt,expected,{runnerExit:1,sourceReceiptSHA:sha});
 assert.equal(report.schema,'focused-current-product-qa-v1');assert.equal(report.requestedDocuments.length,1);assert.equal(report.focusedSuccessful,false);assert.equal(report.missingShards,11);assert.equal(report.wholeCorpusAcceptance,false);assert.equal(report.semanticAcceptance,'unknown');assert.equal(report.visualAcceptance,'unknown');
 assert.throws(()=>aggregateCurrentQA(manifest,[report],expected),'focused receipt cannot be presented as schema4 shard');
 assert.throws(()=>projectFocusedQA(t,aggregateCurrentQA,receipt,expected,{runnerExit:0,sourceReceiptSHA:sha}));
 assert.throws(()=>projectFocusedQA(t,aggregateCurrentQA,{...receipt,shard:8},expected,{runnerExit:1,sourceReceiptSHA:sha}));
 const missing=structuredClone(receipt);missing.receipts.pop();assert.throws(()=>projectFocusedQA(t,aggregateCurrentQA,missing,expected,{runnerExit:1,sourceReceiptSHA:sha}));
 const wrong=structuredClone(receipt);wrong.receipts[0].sourceSha=H('different');assert.throws(()=>projectFocusedQA(t,aggregateCurrentQA,wrong,expected,{runnerExit:1,sourceReceiptSHA:sha}));
 assert.throws(()=>projectFocusedQA({...t},aggregateCurrentQA,receipt,expected,{runnerExit:1,sourceReceiptSHA:sha}));
});
test('focus only emits closed selected-document action diagnostics, never runner raw text or unexpected fields',()=>{
 const t=selectFocusedQA(manifestBytes,'fixture:foamtec-14'),line={id:'foamtec-14',stage:'ordinary-save-diagnostic',phase:'button-click',reason:'actionability-wait-unclassified',clicked:false,downloadReceived:false,before:{count:1,connected:true,disabled:false,visible:true,viewport:'inside',pointer:'other'},after:{status:'snapshot-timeout',snapshot:null}};
 assert.deepEqual(projectFocusedSaveDiagnostic(JSON.stringify(line),t),line);
 assert.equal(projectFocusedSaveDiagnostic(JSON.stringify({...line,id:'foamtec-34'}),t),null);
 assert.equal(projectFocusedSaveDiagnostic(JSON.stringify({...line,raw:'private text'}),t),null);
 assert.equal(projectFocusedSaveDiagnostic(JSON.stringify({...line,reason:'private text'}),t),null);
 assert.equal(projectFocusedSaveDiagnostic(JSON.stringify({...line,after:{status:'observed',snapshot:null}}),t),null);
});
test('exact reviewed producer evidence requires the independently pinned source and separately authenticated receipt digest',()=>{
 const p={schema:'focused-official-producer-receipt-v1',sourcePinSHA:'5234e53d1ba957d5dbc2444918f0a3265082ab3e341668c80a1a7b38fe8ddce9',checkoutCommit:'9d973bfa620f657c70f44dbf737a4cf2a9216353',branchHead:'ccb74e664b21d63422aaa55af07d82b487c97872',baseCommit:'58e5d4a32ffdad385015d7143e3fc9f6ec4f54c1',tree:'dfb22ff67b7c279e5c5a32d0520ab231c32b8302',artifactId:'1',producerRun:'2',producerJob:'3',artifactSHA:H('synthetic'),artifactBytes:100,manifestSHA:H('manifest'),manifestBytes:289,htmlSHA:H('synthetic HTML'),htmlBytes:500,ciFixtureSHA:H('fixture')};
 const b=Buffer.from(JSON.stringify(p));assert.equal(verifyFocusedProducerEvidence(b,H(b)).checkoutCommit,p.checkoutCommit);
 assert.throws(()=>verifyFocusedProducerEvidence(b,null));assert.throws(()=>verifyFocusedProducerEvidence(b,H('foreign')));
 for(const q of [{...p,tree:'a'.repeat(40)},{...p,artifactId:0},{...p,ownerApproval:true},{...p,sourcePinSHA:H('foreign')}]){const x=Buffer.from(JSON.stringify(q));assert.throws(()=>verifyFocusedProducerEvidence(x,H(x)));}
});

import {verifyTrackedProductSource} from './focused-current-qa-source-closure.mjs';
import {mkdtemp,mkdir,writeFile,rm,symlink,realpath} from 'node:fs/promises';
import {join} from 'node:path';
import {tmpdir} from 'node:os';
import {spawnSync} from 'node:child_process';
test('dirty imported product src with unchanged HEAD/tree is rejected before any observer import',async()=>{
 const dir=await realpath(await mkdtemp(join(process.env.RUNNER_TEMP??tmpdir(),'focused-source-synthetic-')));
 try{
  const g=(...args)=>{const r=spawnSync('git',args,{cwd:dir,encoding:'utf8',env:{...process.env,GIT_CONFIG_GLOBAL:'/dev/null',GIT_TERMINAL_PROMPT:'0'}});assert.equal(r.status,0);return r.stdout.trim();};
  g('init','-q');await mkdir(join(dir,'src'));await mkdir(join(dir,'src','nested'));
  const a='export const value=1;\n',b='export const other=2;\n';await writeFile(join(dir,'src','core.mjs'),a);await writeFile(join(dir,'src','nested','other.mjs'),b);
  g('add','src');g('-c','user.name=Synthetic Fixture','-c','user.email=fixture@example.invalid','-c','commit.gpgsign=false','commit','-qm','synthetic product source');
  const head=g('rev-parse','HEAD'),tree=g('rev-parse','HEAD^{tree}'),pin={sourceTreeSHA:g('rev-parse','HEAD:src'),sourceFiles:2,sourceBytes:Buffer.byteLength(a+b)};
  assert.deepEqual(await verifyTrackedProductSource(dir,pin),{sourceTreeSHA:pin.sourceTreeSHA,files:2,bytes:pin.sourceBytes});
  await writeFile(join(dir,'src','core.mjs'),a.replace('1','9'));assert.equal(g('rev-parse','HEAD'),head);assert.equal(g('rev-parse','HEAD^{tree}'),tree);await assert.rejects(verifyTrackedProductSource(dir,pin),'unchanged Git metadata does not prove dirty imported source');
  await writeFile(join(dir,'src','core.mjs'),a);await writeFile(join(dir,'src','injected.mjs'),'new module');await assert.rejects(verifyTrackedProductSource(dir,pin));await rm(join(dir,'src','injected.mjs'));
  await mkdir(join(dir,'src','foreign'));await assert.rejects(verifyTrackedProductSource(dir,pin));await rm(join(dir,'src','foreign'),{recursive:true});
  await rm(join(dir,'src','core.mjs'));await symlink(join(dir,'src','nested','other.mjs'),join(dir,'src','core.mjs'));await assert.rejects(verifyTrackedProductSource(dir,pin));await rm(join(dir,'src','core.mjs'));await writeFile(join(dir,'src','core.mjs'),a);
  assert.equal((await verifyTrackedProductSource(dir,pin)).files,2);
 }finally{await rm(dir,{recursive:true,force:true});}
});
test('non-unique Save witness can only be null/unknown, not actionable',()=>{
 const t=selectFocusedQA(manifestBytes,'fixture:foamtec-14'),line={id:'foamtec-14',stage:'ordinary-save-diagnostic',phase:'button-click',reason:'click-timeout-unclassified',clicked:false,downloadReceived:false,before:{count:2,connected:true,disabled:false,visible:true,viewport:'inside',pointer:'other'},after:{status:'unavailable',snapshot:null}};
 assert.equal(projectFocusedSaveDiagnostic(JSON.stringify(line),t),null);
 line.before={count:2,connected:null,disabled:null,visible:null,viewport:'unknown',pointer:'unknown'};assert.ok(projectFocusedSaveDiagnostic(JSON.stringify(line),t));
 line.after={status:'observed',snapshot:{count:0,connected:false,disabled:null,visible:null,viewport:'unknown',pointer:'unknown'}};assert.equal(projectFocusedSaveDiagnostic(JSON.stringify(line),t),null);
});
