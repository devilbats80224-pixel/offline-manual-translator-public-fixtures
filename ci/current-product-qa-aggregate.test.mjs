import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {fixedShards} from './current-product-qa-shards.mjs';
import {aggregateCurrentQA} from './current-product-qa-aggregate.mjs';
const sha=b=>createHash('sha256').update(b).digest('hex');
const pcs=[8,4,9,11,5,6,17,18,3,7,1,7,6,8,4,7,4,5,7,7,8,7,9,5,8,7,7,5,10,6,4,6,13,10,4,2,11,8,7,4,8,7,17,7,3,4,9,7,14,8,15];
const manifest={schema:1,rows:pcs.map((pages,i)=>({id:'synthetic-'+i,pages,sha256:sha(String(i)),bytes:i===50?87013468-50*1700000:1700000}))};
const expected={packageSha:'a'.repeat(64),manifestSha:'b'.repeat(64),publicCommit:'c'.repeat(40),fixtureCheckoutSHA:'a'.repeat(40),prHeadSHA:'b'.repeat(40),prBaseSHA:'c'.repeat(40),run:'1',attempt:'1'};
const make=()=>fixedShards(manifest).map((g,shard)=>({schema:4,...expected,shard,receipts:g.rows.map(r=>{const d={id:r.id,sourceSha:r.sha256,packageSha:expected.packageSha,pages:r.pages,stage:'observed',failureReason:null,successful:true,outputSha:'d'.repeat(64),resultSha:null,memoryHits:0,procedureHits:0,reviewedPack:'unknown',modelRequests:0,pagesObserved:[],outward:0,progressSnapshots:[]};
 const counts=Object.fromEntries(['approvedLiteral','definiteTextUntranslated','unboundIdenticalEnglish','partialEnglishLeft','noChineseBound','emptyBound','qualityFlag','chineseScreenClear','unboundSource','other','duplicateRecognizedSource','actualUnplacedReport','originalNativeStillSearchable','nativeTargetAtAnchor','placementUnknown','verifiedProcedureRelation'].map(k=>[k,0]));
 for(let p=1;p<=r.pages;p++)d.pagesObserved.push({schema:'actual-current-page-qa-projection-v1',document:r.id,page:p,edition:r.sha256,packageSHA:expected.packageSha,outputSHA:d.outputSha,sourceNativeSHA:'e'.repeat(64),outputNativeSHA:'f'.repeat(64),sourceGeometrySHA:'e'.repeat(64),outputGeometrySHA:'e'.repeat(64),bodySourceNonemptyCount:0,bodyPaired:true,ocrPaired:false,sourceNativeItems:0,sourceNativeBoundItems:0,sourceNativeUnboundItems:0,omittedRows:0,counts,rows:[],visualStatus:'not-observed',sourceGraphicObservation:null,independentVisualCounts:Object.fromEntries(['sourceVisualLines','targetVisualLines','nativeOverlapVisual','visualOnlySourceCandidates','unmatchedVisual','literalVisual','sameTextChangedPixels'].map(k=>[k,null])),visibleResiduals:[],observedPairIdentityComplete:true,sourceRegionAcceptance:'unknown',semanticAcceptance:'unknown',visualAcceptance:'unknown'});
 d.resultSha=sha(JSON.stringify([d.sourceSha,d.packageSha,d.outputSha,d.pagesObserved]));return d;})}));
test('strict aggregate checks 51/384 exact current paired output yet never grants semantic/visual acceptance',()=>{
 const r=aggregateCurrentQA(manifest,make(),expected);assert.equal(r.completeActualPairedOutput,true);assert.equal(r.totals.completePairedPages,384);assert.equal(r.totals.visualUnknownPages,384);assert.equal(r.visualAcceptance,'unknown');
 const missing=make().slice(1),m=aggregateCurrentQA(manifest,missing,expected);assert.equal(m.completeActualPairedOutput,false);assert.equal(m.missingShards,1);assert.equal(m.totals.visualUnknownPages,384);
});
test('foreign commit, altered page, raw snippet and duplicate shard refused',()=>{
 for(const mutate of [a=>a[0].publicCommit='d'.repeat(40),a=>a[0].fixtureCheckoutSHA='e'.repeat(40),a=>a[0].prHeadSHA='f'.repeat(40),a=>a[0].receipts[0].pagesObserved[0].page=2,a=>a[0].receipts[0].pagesObserved[0].sourceSnippet='secret',a=>a.push(a[0])]){
  const a=make();mutate(a);assert.throws(()=>aggregateCurrentQA(manifest,a,expected));
 }
});
test('actual saved page geometry mismatch remains held even with valid pair digest',()=>{
 const a=make(),d=a[0].receipts[0];d.pagesObserved[0].outputGeometrySHA='d'.repeat(64);d.resultSha=sha(JSON.stringify([d.sourceSha,d.packageSha,d.outputSha,d.pagesObserved]));d.successful=false;
 const r=aggregateCurrentQA(manifest,a,expected);assert.equal(r.completeActualPairedOutput,false);assert.equal(r.totals.outputGeometryMismatchPages,1);
});

test('unplaced diagnostic totals preserve original counts and reject invented reason, foreign anchor or raw fields',async()=>{
 const {placementFailureAnchorSHA}=await import('./current-product-qa-placement.mjs');
 const setup=()=>{const all=make(),d=all[0].receipts[0],p=d.pagesObserved[0];
  const row={kind:'body',ordinal:1,sourceSHA:'1'.repeat(64),targetSHA:'2'.repeat(64),sourceAnchorSHA:null,visualAnchorSHA:null,category:'chineseScreenClear',placement:'actualUnplacedReport',placementFailureKind:'fit-overflow',placementFailureAnchorSHA:null,placementStyleDiagnostic:null,procedureRelation:false,qaFlags:[]};
  row.placementFailureAnchorSHA=placementFailureAnchorSHA({...row,edition:p.edition,page:p.page});p.rows=[row];p.counts={...p.counts,chineseScreenClear:1,actualUnplacedReport:1};p.bodySourceNonemptyCount=1;
  const repin=()=>{d.resultSha=sha(JSON.stringify([d.sourceSha,d.packageSha,d.outputSha,d.pagesObserved]));};repin();return {all,d,p,row,repin};
 };
 const a=setup(),r=aggregateCurrentQA(manifest,a.all,expected);assert.equal(r.totals.counts.actualUnplacedReport,1);assert.deepEqual(r.totals.placementFailureKinds,{'fit-overflow':1});
 const held=setup();held.row.placementFailureKind='unknown';held.row.placementFailureAnchorSHA=null;held.repin();assert.deepEqual(aggregateCurrentQA(manifest,held.all,expected).totals.placementFailureKinds,{unknown:1});
 for(const mutate of [x=>x.row.placementFailureKind='made-up',x=>x.row.placementFailureAnchorSHA='3'.repeat(64),x=>x.row.placementFailureAnchorSHA=null,x=>x.row.reason='private raw',x=>{x.row.placement='placementUnknown';x.p.counts.actualUnplacedReport=0;x.p.counts.placementUnknown=1;},x=>x.p.counts.actualUnplacedReport=0]){
  const x=setup();mutate(x);x.repin();assert.throws(()=>aggregateCurrentQA(manifest,x.all,expected));
 }
 const omitted=setup();omitted.p.rows=[];omitted.p.omittedRows=1;omitted.p.observedPairIdentityComplete=false;omitted.d.successful=false;omitted.repin();const partial=aggregateCurrentQA(manifest,omitted.all,expected);assert.equal(partial.completeActualPairedOutput,false);assert.equal(partial.totals.counts.actualUnplacedReport,1);assert.deepEqual(partial.totals.placementFailureKinds,{unknown:1});
});

test('aggregate preserves broad style counts while validating and counting exact subtypes',async()=>{
 const {placementFailureAnchorSHA}=await import('./current-product-qa-placement.mjs');
 const setup=()=>{const all=make(),d=all[0].receipts[0],p=d.pagesObserved[0];
  const row={kind:'body',ordinal:1,sourceSHA:'1'.repeat(64),targetSHA:'2'.repeat(64),sourceAnchorSHA:null,visualAnchorSHA:null,category:'chineseScreenClear',placement:'actualUnplacedReport',placementFailureKind:'style-ink-or-font-unconfirmed',placementFailureAnchorSHA:null,placementStyleDiagnostic:{styleAt:'ink-unconfirmed',colorPlan:'paired-label-unbound'},procedureRelation:false,qaFlags:[]};
  p.rows=[row];p.counts={...p.counts,chineseScreenClear:1,actualUnplacedReport:1};p.bodySourceNonemptyCount=1;
  const anchor=()=>{row.placementFailureAnchorSHA=placementFailureAnchorSHA({...row,edition:p.edition,page:p.page});},repin=()=>{d.resultSha=sha(JSON.stringify([d.sourceSha,d.packageSha,d.outputSha,d.pagesObserved]));};anchor();repin();return {all,row,anchor,repin};
 };
 const a=setup(),r=aggregateCurrentQA(manifest,a.all,expected);
 assert.deepEqual(r.totals.placementFailureKinds,{'style-ink-or-font-unconfirmed':1});assert.deepEqual(r.totals.styleAtFailureKinds,{'ink-unconfirmed':1});assert.deepEqual(r.totals.styleColorPlanKinds,{'paired-label-unbound':1});
 const legacy=setup();legacy.row.placementStyleDiagnostic={styleAt:'unknown',colorPlan:'unknown'};legacy.anchor();legacy.repin();assert.deepEqual(aggregateCurrentQA(manifest,legacy.all,expected).totals.styleAtFailureKinds,{unknown:1});
 for(const mutate of [x=>{x.row.placementStyleDiagnostic.styleAt='font-traits-unconfirmed';},x=>{x.row.placementStyleDiagnostic.private='secret';x.anchor();},x=>{x.row.placementStyleDiagnostic.colorPlan='raw ink';x.anchor();},x=>{x.row.placementStyleDiagnostic=null;x.anchor();},x=>{x.row.placementFailureKind='fit-overflow';x.anchor();}]){
  const x=setup();mutate(x);x.repin();assert.throws(()=>aggregateCurrentQA(manifest,x.all,expected));
 }
});
