import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {fixedShards} from './current-product-qa-shards.mjs';
import {aggregateCurrentQA} from './current-product-qa-aggregate.mjs';
import {aggregateCurrentQAWithLedger,currentQARequiredSuccess} from './current-product-qa-aggregate-ledger.mjs';
import {placementFailureAnchorSHA} from './current-product-qa-placement.mjs';
const sha=b=>createHash('sha256').update(b).digest('hex');
const pages=[8,4,9,11,5,6,17,18,3,7,1,7,6,8,4,7,4,5,7,7,8,7,9,5,8,7,7,5,10,6,4,6,13,10,4,2,11,8,7,4,8,7,17,7,3,4,9,7,14,8,15];
const manifest={schema:1,rows:pages.map((n,i)=>({id:'synthetic-'+i,pages:n,sha256:sha(String(i)),bytes:i===50?87013468-50*1700000:1700000}))};
const manifestBytes=Buffer.from(JSON.stringify(manifest));
const expected={packageSha:'a'.repeat(64),manifestSha:sha(manifestBytes),publicCommit:'c'.repeat(40),fixtureCheckoutSHA:'a'.repeat(40),prHeadSHA:'b'.repeat(40),prBaseSHA:'c'.repeat(40),run:'1',attempt:'1'};
const countKeys=['approvedLiteral','definiteTextUntranslated','unboundIdenticalEnglish','partialEnglishLeft','noChineseBound','emptyBound','qualityFlag','chineseScreenClear','unboundSource','other','duplicateRecognizedSource','actualUnplacedReport','originalNativeStillSearchable','nativeTargetAtAnchor','placementUnknown','verifiedProcedureRelation'];
const make=()=>fixedShards(manifest).map((g,shard)=>({schema:4,...expected,shard,receipts:g.rows.map(r=>{
 const d={id:r.id,sourceSha:r.sha256,packageSha:expected.packageSha,pages:r.pages,stage:'observed',failureReason:null,successful:true,outputSha:'d'.repeat(64),resultSha:null,memoryHits:0,procedureHits:0,reviewedPack:'unknown',modelRequests:0,pagesObserved:[],outward:0,progressSnapshots:[]};
 for(let p=1;p<=r.pages;p++)d.pagesObserved.push({schema:'actual-current-page-qa-projection-v1',document:r.id,page:p,edition:r.sha256,packageSHA:expected.packageSha,outputSHA:d.outputSha,sourceNativeSHA:'e'.repeat(64),outputNativeSHA:'f'.repeat(64),sourceGeometrySHA:'e'.repeat(64),outputGeometrySHA:'e'.repeat(64),bodySourceNonemptyCount:0,bodyPaired:true,ocrPaired:false,sourceNativeItems:0,sourceNativeBoundItems:0,sourceNativeUnboundItems:0,omittedRows:0,counts:Object.fromEntries(countKeys.map(k=>[k,0])),rows:[],visualStatus:'not-observed',sourceGraphicObservation:null,independentVisualCounts:Object.fromEntries(['sourceVisualLines','targetVisualLines','nativeOverlapVisual','visualOnlySourceCandidates','unmatchedVisual','literalVisual','sameTextChangedPixels'].map(k=>[k,null])),visibleResiduals:[],observedPairIdentityComplete:true,sourceRegionAcceptance:'unknown',semanticAcceptance:'unknown',visualAcceptance:'unknown'});
 d.resultSha=sha(JSON.stringify([d.sourceSha,d.packageSha,d.outputSha,d.pagesObserved]));return d;
})}));
const encode=shards=>shards.map(x=>{const bytes=Buffer.from(JSON.stringify(x));return {shard:x.shard,bytes,receiptSHA:sha(bytes)};});
const run=shards=>aggregateCurrentQAWithLedger({manifestBytes,receipts:encode(shards),expected});
const repin=d=>{d.resultSha=sha(JSON.stringify([d.sourceSha,d.packageSha,d.outputSha,d.pagesObserved]));};
test('same 51/384 aggregate unchanged, derives only compact deterministic diagnostic and retains unknown inventory',()=>{
 const a=make(),old=aggregateCurrentQA(manifest,a,expected),v=run(a);
 const {defectLedger,...base}=v;assert.deepEqual(base,old);assert.equal(defectLedger.status,'derived');assert.equal(defectLedger.summary.graphicInventoryUnknownPages,384);assert.equal(defectLedger.summary.ocrUnpairedUnknownPages,384);assert.equal(defectLedger.visualAcceptance,'unknown');assert.equal(defectLedger.automaticPromotion,false);assert.equal(defectLedger.documents,undefined);assert.equal(defectLedger.tmProvenance.summary.automaticMemoryEligible,0);assert.equal(defectLedger.tmProvenance.entries.length,0);assert.deepEqual(run([...a].reverse()),v);
 assert.equal(currentQARequiredSuccess(v),false); // TEL reviewed reading gate is still required.
 const c=defectLedger.completionReport;
 assert.equal(c.rowObservations,0);assert.equal(c.findingKeys,0);
 assert.equal(c.pagesWithNoBodyMarker,384);assert.equal(c.graphicsInventoryUnknownPages,384);
 assert.equal(defectLedger.completionWork.summary.documents,51);assert.equal(defectLedger.completionWork.summary.pages,384);assert.equal(defectLedger.completionWork.completeTranslationAcceptance,false);assert.equal(defectLedger.executorBatches['native-graphic-inventory'].documents,51);
 assert.equal(c.completeTranslationAcceptance,false);assert.equal(c.semanticAcceptance,'unknown');assert.equal(c.visualAcceptance,'unknown');
 assert.equal(currentQARequiredSuccess({...v,telReadingRegression:{complete:true}}),true);

});
test('missing shard retains original partial diagnostic and cannot pass; digest/foreign identity refuses',()=>{
 const a=make().slice(1),v=run(a);assert.equal(v.completeActualPairedOutput,false);assert.equal(v.defectLedger.status,'not-derived-incomplete-aggregate');assert.equal(v.defectLedger.completionReport.status,'held-incomplete-evidence');assert.equal(v.defectLedger.completionReport.completeTranslationAcceptance,false);assert.equal(v.defectLedger.completionWork,undefined);assert.equal(currentQARequiredSuccess(v),false);
 const clean=make(),receipts=encode(clean);receipts[0].receiptSHA=sha('stale');assert.throws(()=>aggregateCurrentQAWithLedger({manifestBytes,receipts,expected}),/digest/);
 clean[0].run='foreign';assert.throws(()=>run(clean));
});
test('identity inconsistent with claimed protected literal is old aggregate compatible but ledger refusal holds mandatory result',()=>{
 const a=make(),d=a[0].receipts[0],p=d.pagesObserved[0];p.bodySourceNonemptyCount=1;p.sourceNativeItems=1;p.sourceNativeBoundItems=1;p.rows=[{kind:'body',ordinal:1,sourceSHA:sha('s'),targetSHA:sha('wrong'),sourceAnchorSHA:sha('native'),visualAnchorSHA:null,category:'approvedLiteral',placement:'originalNativeStillSearchable',placementFailureKind:null,placementFailureAnchorSHA:null,placementStyleDiagnostic:null,procedureRelation:false,qaFlags:[]}];p.counts.approvedLiteral=1;p.counts.originalNativeStillSearchable=1;repin(d);
 assert.equal(aggregateCurrentQA(manifest,a,expected).completeActualPairedOutput,true);
 const v=run(a);assert.equal(v.defectLedger.status,'refused-typed-ledger');assert.equal(v.defectLedger.completionReport.completeTranslationAcceptance,false);assert.equal(v.defectLedger.summary,null);assert.equal(currentQARequiredSuccess({...v,telReadingRegression:{complete:true}}),false);
});
test('raised-degree component exact typed flag no auto promotion; unknown future flag not emitted raw or accepted',()=>{
 const a=make(),d=a[0].receipts[0],p=d.pagesObserved[0];p.bodySourceNonemptyCount=2;p.sourceNativeItems=2;p.sourceNativeBoundItems=2;
 const row={kind:'body',ordinal:1,sourceSHA:sha('s'),targetSHA:sha('t'),sourceAnchorSHA:sha('native'),visualAnchorSHA:null,category:'other',placement:'originalNativeStillSearchable',placementFailureKind:null,placementFailureAnchorSHA:null,placementStyleDiagnostic:null,procedureRelation:false,qaFlags:['reviewed-raised-degree-component']};
 p.rows=[row,{...row,ordinal:2,sourceAnchorSHA:sha('native2'),category:'chineseScreenClear',qaFlags:['future-private-flag']}];p.counts.other=1;p.counts.chineseScreenClear=1;p.counts.originalNativeStillSearchable=2;repin(d);
 const v=run(a);assert.equal(v.defectLedger.status,'derived');assert.equal(v.defectLedger.summary.rowFirstStage['translation-relation-unproved'],1);assert.equal(v.defectLedger.summary.rowFirstStage['translation-quality-review'],1);assert.equal(v.defectLedger.automaticPromotion,false);
 assert.ok(!JSON.stringify(v.defectLedger).includes('future-private-flag'));
 assert.equal(currentQARequiredSuccess({...v,telReadingRegression:{complete:true}}),true); // only mandatory gates, not semantic/visual.
});

test('complete aggregate and ledger agree on anchored unknown layout observation without cause promotion',()=>{
 const a=make(),d=a[0].receipts[0],p=d.pagesObserved[0];
 p.bodySourceNonemptyCount=1;p.sourceNativeItems=1;p.sourceNativeUnboundItems=1;
 const row={kind:'body',ordinal:1,sourceSHA:sha('synthetic-source'),targetSHA:sha('synthetic-target'),sourceAnchorSHA:null,visualAnchorSHA:sha('visual-observation'),category:'chineseScreenClear',placement:'actualUnplacedReport',placementFailureKind:'unknown',placementFailureAnchorSHA:null,placementStyleDiagnostic:null,procedureRelation:false,qaFlags:[]};
 row.placementFailureAnchorSHA=placementFailureAnchorSHA({...row,edition:p.edition,page:p.page});
 p.rows=[row];p.counts.chineseScreenClear=1;p.counts.actualUnplacedReport=1;repin(d);
 const old=aggregateCurrentQA(manifest,a,expected),v=run(a),{defectLedger,...base}=v;
 assert.deepEqual(base,old);assert.equal(v.completeActualPairedOutput,true);assert.equal(defectLedger.status,'derived');assert.equal(defectLedger.summary.placementCause.unknown,1);assert.equal(defectLedger.summary.visualOnlyObservations,1);assert.equal(defectLedger.summary.physicalOwnerKeys,0);assert.equal(defectLedger.semanticAcceptance,'unknown');assert.equal(defectLedger.visualAcceptance,'unknown');assert.equal(defectLedger.automaticPromotion,false);
 row.placementFailureAnchorSHA=sha('foreign-row');repin(d);assert.throws(()=>run(a),/invalid placement failure diagnostic/);
 row.placementFailureAnchorSHA=null;repin(d);assert.equal(run(a).defectLedger.summary.placementCause.unknown,1);
});

test('partial receipt keeps source-only grouped review and exact conflicting context apart from output acceptance',()=>{
 const shards=make().slice(1),docs=shards.flatMap(s=>s.receipts),[a,b,c]=docs.filter(d=>d.pages>1);
 const mk=(p,sourceSHA,targetSHA,ordinal=1)=>({kind:'body',ordinal,sourceSHA,targetSHA,sourceAnchorSHA:sha(p.edition+':'+ordinal),visualAnchorSHA:null,category:'chineseScreenClear',placement:'placementUnknown',placementFailureKind:null,placementFailureAnchorSHA:null,placementStyleDiagnostic:null,procedureRelation:true,qaFlags:[]});
 const put=(p,r)=>{p.bodySourceNonemptyCount=1;p.sourceNativeItems=1;p.sourceNativeBoundItems=1;p.rows=[r];p.counts[r.category]=1;p.counts[r.placement]=1;};
 const scope='fab:amat-p5000-pecvd',profile='fab',sourceSHA=sha('same source'),nextSHA=sha('same neighbor');
 for(const [d,t] of [[a,'target A'],[b,'target B']]){
  const [p,n]=d.pagesObserved,r=mk(p,sourceSHA,sha(t)),next=mk(n,nextSHA,sha('neighbor target'));put(p,r);put(n,next);
  const context={profile,scopeSHA:sha(JSON.stringify(scope)),previousSHA:'document-start',nextSHA,contextSHA:sha(JSON.stringify(['reviewed-native-context-v1',profile,scope,'complete-native-prose','document-start',sourceSHA,nextSHA]))};
  const q=(page,row,first)=>({page:page.page,ordinal:row.ordinal,sourceSHA:row.sourceSHA,targetSHA:row.targetSHA,nativeAnchorSHA:row.sourceAnchorSHA,sourceNativeSHA:page.sourceNativeSHA,sourceGeometrySHA:page.sourceGeometrySHA,pageReceiptSHA:sha('history'),liveState:'verified-current-relation',context:first?context:null,state:first?'new-context-review-input':'held',memoryState:'not-found',memoryScopeSHA:null,memoryProofSHA:null,memoryPairSHA:null,memoryReproof:null});
  d.association={schema:'fresh-association-observer-v2',edition:d.sourceSha,terminalState:'not-eligible',historyReadback:true,batch:null,baselineMemoryCount:0,finalMemoryCount:0,beforeRevision:null,afterRevision:null,rows:[q(p,r,true),q(n,next,false)],automaticPromotion:false};repin(d);
 }
 const p=c.pagesObserved[0],r=mk(p,sha('held source'),sha('held source'));r.sourceAnchorSHA=null;r.category='unboundSource';r.procedureRelation=false;put(p,r);p.sourceNativeBoundItems=0;p.sourceNativeUnboundItems=1;p.bodyPaired=false;p.observedPairIdentityComplete=false;p.outputNativeSHA=null;p.outputGeometrySHA=null;c.successful=false;
 const q={ordinal:1,sourceSHA:r.sourceSHA,targetSHA:r.targetSHA,readingState:'unchanged-nonliteral-candidate',geometrySHA:sha('source geometry'),kind:'native-extraction-source-items-only',memberIndices:[0],memberSHA:sha('source member'),lineItemSHAs:[sha('line')]};q.ownerSHA=sha(JSON.stringify(['native-reading-owner-only-v1',p.edition,p.page,p.sourceNativeSHA,p.sourceGeometrySHA,q.ordinal,q.sourceSHA,q.targetSHA,q.readingState,q.geometrySHA,q.kind,q.memberIndices,q.memberSHA,q.lineItemSHAs]));p.nativeReadingOwnership={schema:'native-reading-owner-only-v1',edition:p.edition,page:p.page,sourceNativeSHA:p.sourceNativeSHA,sourceGeometrySHA:p.sourceGeometrySHA,sourceNativeItems:1,additionalItems:1,rows:[q],physicalOwnerAcceptance:'unknown',semanticAcceptance:'unknown',visualAcceptance:'unknown'};repin(c);
 const old=aggregateCurrentQA(manifest,shards,expected),v=run(shards),{defectLedger,...base}=v,g=defectLedger.partialSourceAssociation;
 assert.deepEqual(base,old);assert.equal(defectLedger.status,'not-derived-incomplete-aggregate');assert.equal(currentQARequiredSuccess({...v,telReadingRegression:{complete:true}}),false);assert.equal(defectLedger.completionWork,undefined);assert.equal(g.summary.contextConflictHeld,2);assert.equal(g.summary.sourceGroups,1);assert.equal(g.summary.observedNewDurableKeys,0);assert.ok(g.summary.missingReceipts>0);assert.equal(g.sourceGroups[0].outputState,'output-held-or-unknown');assert.equal(g.sourceGroups[0].ownerSHA,q.ownerSHA);assert.equal(g.associations.length,2);assert.ok(g.associations.every(x=>x.reviewRoute==='conflicting-context-held'&&x.outputState==='paired-output-observed'));assert.equal(g.automaticStore,false);assert.equal(g.paintAuthority,false);assert.equal(g.executorAuthority,false);assert.equal(g.completeTranslationAcceptance,false);
 // A malformed owner cannot pass the old validator through the new report.
 q.ownerSHA=sha('forged');repin(c);assert.throws(()=>run(shards),/source-only reading owner/);
});
