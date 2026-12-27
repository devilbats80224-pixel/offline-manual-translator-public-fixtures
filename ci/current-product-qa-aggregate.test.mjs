import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {fixedShards} from './current-product-qa-shards.mjs';
import {aggregateCurrentQA,telReadingRegression} from './current-product-qa-aggregate.mjs';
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

// Actual prior current-product run51700942596 hash-only regression roster;
// target digests from independently reviewed source/context receipts.
test('known TEL whole-English regressions stay distinct from actual corpus completeness and semantic approval',()=>{
 const edition='1e08aa896827a0c5a06e2613b4bb6e219e44bd714dcf86987429a4cc84d64122',id='tel-lithius-pm';
 const prior=[
  [2,"body",4,"bf149f31ec6999a227d4d9adc2da3fbd87bebe82e9f96afca7a5d7d95f997c3b","68b4fe60b3efbd6c404d65719ec6661460dac90675722ac4effbabef4863544c","a2b868ee79acf0c4d7e6f9de43a522a2d80ad41efd78f645253909008165a6df","a3580854ce1410afb8f8afdd74b2467ab390434e44caa84f3fefc2101e467ee9"],
  [3,"body",4,"a2b9c05328618bc53cf85d326b7f2bb249bb63c293a603c67d0b4c94a648f592","99742a280fe96f0f4834e956c2ba1933ac05cf07afb21385fec0c19eac0936bf",null,"84a687e703eeca2123ce6b0ee2f76e4b23f41e84d0fbccde910b694624644c0a"],
  [3,"ocr",2,"9c6af228bba384031c95dac777856d69d453e292af2b7414b7c95d41f2b8f452",null,"492a7823f554ef1daf13126425c85fd1a4c4cf43eab5611a84b9a1d847cb00f5","4d6248cea1a6f8211e672a65f98ac1444bafc0bde48ccbaf37eaa518964ee29f"],
  [4,"ocr",3,"003a6d8cc7b9980c87104cc8d7d9c9c337bfbbe96da6544b0a8fa5e70ae9e6e7",null,"30ce84c998a8273c7d8db2cdcc38329621a8afbcba29f071683c5804065f060b","cabed03b66534225e2957941b1c819d5160e403d3a987f7671feb6befd749d43"],
  [9,"body",6,"dcc8d6fd2e497d623ea3a215a2d89a402c3a007e82e8e9f018042bc6d1dad4dc","5de0542ccb31aeeef90e3b5a971c808f3b417c5611d0c751f70233f29af46ccb",null,"50cb79605fe17000b25c688b437033f9cebac0e785537a68a79ab8a230c4a36d"],
  [12,"body",12,"ae162b23e77316f69990d0ef96beee71b8ee819884943df8f5890a75e8545c9e","5ad9a6d7f0dc15fd87e14acad41143d0a18fba03d75d7f39002d85d18e850c36",null,"ac96565809213ab74a4da31172d1938058b29b7876087472b110a22179a41d4e"],
  [13,"body",8,"b3e5bd5f4a41e7646ed8e6626ddd90c34dc28b318361f701ed8782c96f386b89","e72c4a6d9d1f7df808b563a88ed94d8b8a04d93985ca0b5b740e6db2510e6a17",null,"4cdc1a053e50681546adc9f22cbb687103cfa7f7966750073e3072f5f6376316"],
  [15,"body",10,"f5c4f6d9f72500f9814f25fd8608cf650384736120166dd0617c2c4813874618","36056e43b455678feb4d9c1c70ab59b1fe5c8b0d4423812579f6ff40d2e73840",null,"23ec3718bec0faa0c4425de18d39b622e8f4507c1573b0c43db1acefb9141070"],
  [16,"body",13,"799e9712432c20af7fcf04dbda82a38e6fe1672709a2683c2f9c3a68cbe92c22","bc7e4af86f458d50e3a104075fd946e6a9fbedd1559aed65cc8d223e8273b237",null,"a808226e9a3038a33e33ed34c6caf612693aecdf04155db41af9cc723c06b912"],
  [16,"ocr",2,"e2a11fa1f402e7aa63d110dd9c0e27dac5c1478ebcaf6487c33e27dae6565194",null,"9a855e8db39470be1accdeede37ab4e0c883020e3a0179479a3d0257dbdd9151","12334620a27f0c80ac01900dce7dc90ac6267aeee6da8dc1b1d3bf5dc33c638c"],
  [1,"body",25,"143a7ddebb0e73f890a2dcc0a9faa621ef60076e962bca1c16e4c086d91256db","342081aa7b9d4b60143ea0ec7202d61a94ffa8c11fec453602968d0479be9c89",null,"ea9203076466701a7c12f179d9b1e9b32dcc75d4d6f4d59a9bf662735b439fa6"],
  [16,"body",9,"8c75f43d18b5c9e075ad35f7d51c7efffdad98ff541579358006a28e53098593","e6695da07eaffe1d5fc6319dfbf972069edd86978fa04157ad1b9ecb8d8f0a9c",null,"8afc76cd81d7a522ade891ab57f61f8726f795a209569c85e17304cf20614287"],
 ];
 const makeTel=(correct=false)=>{
  const pagesObserved=[];
  for(const [page,kind,ordinal,sourceSHA,sourceAnchorSHA,visualAnchorSHA,target] of prior){
   let p=pagesObserved.find(p=>p.page===page);
   if(!p){p={schema:'actual-current-page-qa-projection-v1',page,document:id,edition,omittedRows:0,bodyPaired:true,ocrPaired:true,rows:[]};pagesObserved.push(p);}
   p.rows.push({kind,ordinal,sourceSHA,targetSHA:correct?target:sourceSHA,sourceAnchorSHA,visualAnchorSHA});
  }
  return [{id,sourceSha:edition,pagesObserved}];
 };
 const old=telReadingRegression(makeTel());assert.equal(old.complete,false);assert.equal(old.unchangedRows,12);
 const good=telReadingRegression(makeTel(true));assert.equal(good.complete,true);assert.equal(good.exactReviewedRows,12);assert.equal(good.reviewRequiredRows,0);
 // Preserve the previous ten exact expected rows; even if all ten are
 // corrected, two newly known native rows remaining in English must fail.
 // The actual latest typed artifact has seven corrected body rows and all
 // three older OCR plus these two new body rows still unchanged.
 const latest=makeTel(true),newRows=prior.slice(-2);
 const lookup=(docs,[page,kind,ordinal])=>docs[0].pagesObserved.find(x=>x.page===page).rows.find(x=>x.kind===kind&&x.ordinal===ordinal);
 for(const spec of newRows){const r=lookup(latest,spec);r.targetSHA=r.sourceSHA;}
 const latestHeld=telReadingRegression(latest);
 assert.equal(latestHeld.expectedRows,12);assert.equal(latestHeld.exactReviewedRows,10);assert.equal(latestHeld.unchangedRows,2);assert.equal(latestHeld.complete,false);
 for(const spec of prior.filter(row=>row[1]==='ocr')){const r=lookup(latest,spec);r.targetSHA=r.sourceSHA;}
 const priorActual=telReadingRegression(latest);assert.equal(priorActual.exactReviewedRows,7);assert.equal(priorActual.unchangedRows,5);assert.equal(priorActual.complete,false);
 for(const spec of newRows){
  for(const mutate of [
   (r,p)=>r.targetSHA='a'.repeat(64),(r,p)=>r.sourceSHA='a'.repeat(64),
   (r,p)=>r.sourceAnchorSHA=null,(r,p)=>r.sourceAnchorSHA='a'.repeat(64),
   (r,p)=>r.ordinal++, (r,p)=>p.bodyPaired=false,
   (r,p)=>p.rows.splice(p.rows.indexOf(r),1),
   (r,p)=>p.rows.push({...r,ordinal:r.ordinal+100}),
   (r,p)=>{r.kind='ocr';r.visualAnchorSHA=r.sourceAnchorSHA;r.sourceAnchorSHA=null;} // OCR cannot substitute native
  ]){const x=makeTel(true),r=lookup(x,spec),p=x[0].pagesObserved.find(q=>q.page===spec[0]);mutate(r,p);
    assert.equal(telReadingRegression(x).complete,false);
  }
 }

 for(const mutate of [
  x=>x[0].sourceSha='a'.repeat(64),
  x=>x[0].pagesObserved[0].omittedRows=1,
  x=>x[0].pagesObserved[0].rows=[],
  x=>x[0].pagesObserved[0].rows[0].sourceAnchorSHA='b'.repeat(64),
  x=>x[0].pagesObserved[1].rows.find(r=>r.kind==='ocr').visualAnchorSHA='c'.repeat(64),
  x=>x[0].pagesObserved[1].rows.find(r=>r.kind==='ocr').sourceSHA='d'.repeat(64),
  x=>x[0].pagesObserved[1].rows.find(r=>r.kind==='ocr').ordinal++,
  x=>x[0].pagesObserved[1].ocrPaired=false,
  x=>x[0].pagesObserved[0].rows.push(x[0].pagesObserved[0].rows[0]),
 ]){const x=makeTel(true);mutate(x);const r=telReadingRegression(x);assert.equal(r.complete,false);assert.ok(r.unknownRows>0);}
 // A new ordinal does not constitute a second independent physical
 // source witness. A true repeated printed source at a different anchor is
 // outside this scoped reading gate and must not be discarded.
 for(const kind of ['body','ocr']){
  const x=makeTel(true),p=x[0].pagesObserved.find(p=>p.rows.some(r=>r.kind===kind)),r=p.rows.find(r=>r.kind===kind);
  const duplicate={...r,ordinal: r.ordinal+100,targetSHA:r.sourceSHA};
  p.rows.push(duplicate);
  const refused=telReadingRegression(x);assert.equal(refused.complete,false);assert.equal(refused.unknownRows,1);
  duplicate[kind==='body'?'sourceAnchorSHA':'visualAnchorSHA']='e'.repeat(64);
  assert.equal(telReadingRegression(x).complete,true);
 }
 for(const kind of ['body','ocr']){
  const x=makeTel(true),r=x[0].pagesObserved.flatMap(p=>p.rows).find(r=>r.kind===kind);r.targetSHA='f'.repeat(64);
  const held=telReadingRegression(x);assert.equal(held.complete,false);assert.equal(held.reviewRequiredRows,1);
  r.targetSHA=r.sourceSHA;assert.equal(telReadingRegression(x).unchangedRows,1);
 }
 const actual=aggregateCurrentQA(manifest,make(),expected);assert.equal(actual.completeActualPairedOutput,true);assert.equal(actual.telReadingRegression.complete,false);assert.equal(actual.telReadingRegression.unknownRows,12);assert.equal(actual.semanticAcceptance,'unknown');assert.equal(actual.visualAcceptance,'unknown');
});

test('Yale ink telemetry only accepts exact original physical identity and typed bounded metadata',async()=>{
 const {validPlacementStyleDiagnostic}=await import('./current-product-qa-placement.mjs');
 const identity={edition:'74d40a3588a7d5680a89357920155c187bb904dede174113593b8ba2abbe0a7c',page:3,kind:'body',ordinal:30,
 sourceSHA:'017adcb58439cd600c0feefa22d331b0ddaab24b25d2f2c38dd7453349e9acd4',targetSHA:'e0fd5e3d33b0766dc5a3249613fc8f4c3e9ae5f79c3a8e78c3e175b3992d064f',
 sourceAnchorSHA:'b5b4606de95432a8e2b2ff572ebb14f0a856c3fa8ccfcc9ff08f0330b4dfc857',visualAnchorSHA:'4ff70fa8d54eb37590309653a0b858dabba5659764430ea3698a7f910141099a'};
 const good={styleAt:'ink-unconfirmed',colorPlan:'paired-label-unbound',inkProbe:[{stage:'style',reason:'mixed-hue',changed:10,leaders:[{hue:'neutral',count:5,energy:200},{hue:'red',count:3,energy:150}],crop:[100,200,100,20]}]};
 assert.equal(validPlacementStyleDiagnostic(good,identity),true);
 const otherIdentities=[
  {...identity,page:4,ordinal:21,sourceSHA:'5ef2df64d54f2e9e464061cb82ae3e7b1d82df713c0eeac5bdc82e310361a8c9',targetSHA:'1ba84a3ffdf7e7bd6f8a53e184d81c2917cb9560bf1631d20b870ec7eda0ba1e',sourceAnchorSHA:'70a614a04eb9d5321e6de53f2caad5ee1050b5d63f1d2de49d18e5710a841281',visualAnchorSHA:'ac48dd1ecab39afbb912fd9c60403a0384113c7e778b4763196b7b4929e93495'},
  {...identity,page:7,ordinal:25,sourceSHA:'05dbebd874df092d6bca462943641c94d14ebfaf8d5effb1502a3ae1f788a3cc',targetSHA:'de3729de43508e0a8ff207b670ce565b1944aa9dd973462d1eb5c19c993fc076',sourceAnchorSHA:'7dd420fde71994ff4db2a4ea78cc0eabd490aa8421845048c53f6ddf47abda1f',visualAnchorSHA:'286bcc4debabf68e8c0e6a3fcdfaac2a86f19221feeff8e3a2ecc681074fd7cf'},
 ];
 for(const exact of [identity,...otherIdentities]){
  assert.equal(validPlacementStyleDiagnostic(good,exact),true);
  for(const key of Object.keys(exact)){
   let calls=0;const getter={...exact};Object.defineProperty(getter,key,{get(){calls++;return exact[key];}});
   assert.equal(validPlacementStyleDiagnostic(good,getter),false);assert.equal(calls,0);
   const inherited={...exact};delete inherited[key];Object.setPrototypeOf(inherited,{[key]:exact[key]});
   assert.equal(validPlacementStyleDiagnostic(good,inherited),false);
  }
  for(const key of ['page','ordinal']){
   let calls=0;assert.equal(validPlacementStyleDiagnostic(good,{...exact,[key]:{valueOf(){calls++;return exact[key];}}}),false);assert.equal(calls,0);
   assert.equal(validPlacementStyleDiagnostic(good,{...exact,[key]:String(exact[key])}),false);
  }
 }

 assert.equal(validPlacementStyleDiagnostic({styleAt:good.styleAt,colorPlan:good.colorPlan}),true);
 for(const k of ['edition','sourceSHA','targetSHA','sourceAnchorSHA','visualAnchorSHA','kind','page','ordinal'])assert.equal(validPlacementStyleDiagnostic(good,{...identity,[k]:null}),false);
 for(const mutate of [x=>x.inkProbe[0].raw='private',x=>x.inkProbe[0].leaders[0].rgb=[0,0,0],x=>x.inkProbe[0].crop=[1,2,0,3],x=>x.inkProbe[0].changed=1e10,x=>x.inkProbe[0].leaders[1].count=1,x=>delete x.inkProbe[0],x=>x.inkProbe.push(...Array(16).fill(x.inkProbe[0]))]){
  const v=structuredClone(good);mutate(v);assert.equal(validPlacementStyleDiagnostic(v,identity),false);
 }
 const v=structuredClone(good);let invoked=0;Object.defineProperty(v.inkProbe[0],'crop',{get(){invoked++;return [1,2,3,4];}});assert.equal(validPlacementStyleDiagnostic(v,identity),false);assert.equal(invoked,0);
});

test('rotated stage exact current source/target and original cardinal page only; historical broad reasons unchanged',async()=>{
 const {placementFailureReader,sourceRotationProof,rotatedPlacementStages}=await import('./current-product-qa-placement.mjs');
 const setup=(stage='source-frame')=>{const all=make(),d=all[0].receipts[0],p=d.pagesObserved[0],source='Synthetic native row',target='測試原文',geometry=JSON.stringify([[0,0,600,800],90]);p.sourceGeometrySHA=p.outputGeometrySHA=sha(geometry);
  const l={page:p.page,state:'unsupported-layout',reason:'旋轉頁或非水平文字',source,translation:target,rotatedDiagnostic:{stage}};const body={source:[source],target:[target]},id={placement:'actualUnplacedReport',kind:'body',ordinal:1,sourceSHA:sha(source),targetSHA:sha(target),source,target,sourceAnchorSHA:null,visualAnchorSHA:null};
  const reader=(layout=[l],rotation=sourceRotationProof(geometry,p.sourceGeometrySHA))=>placementFailureReader({layout,page:p.page,edition:p.edition,body,ocr:null,omittedRows:0,sourceGeometrySHA:p.sourceGeometrySHA,sourceRotation:rotation})(id);
  const row={kind:'body',ordinal:1,sourceSHA:id.sourceSHA,targetSHA:id.targetSHA,sourceAnchorSHA:null,visualAnchorSHA:null,category:'chineseScreenClear',placement:id.placement,...reader(),procedureRelation:false,qaFlags:[]};p.rows=[row];p.counts={...p.counts,chineseScreenClear:1,actualUnplacedReport:1};p.bodySourceNonemptyCount=1;const repin=()=>{d.resultSha=sha(JSON.stringify([d.sourceSha,d.packageSha,d.outputSha,d.pagesObserved]));};repin();return {all,p,row,l,reader,repin,geometry};};
 assert.equal(rotatedPlacementStages.length,12);for(const stage of rotatedPlacementStages){const x=setup(stage),r=aggregateCurrentQA(manifest,x.all,expected);assert.deepEqual(r.totals.rotatedPlacementStageKinds,{[stage]:1});assert.deepEqual(r.totals.placementFailureKinds,{'rotated-or-nonhorizontal-held':1});assert.equal(r.totals.counts.actualUnplacedReport,1);assert.equal(r.visualAcceptance,'unknown');}
 const x=setup();const old=x.row.placementFailureAnchorSHA;delete x.row.placementRotatedDiagnostic;x.repin();assert.equal(aggregateCurrentQA(manifest,x.all,expected).totals.rotatedPlacementStageKinds,undefined);assert.equal(x.reader().placementFailureAnchorSHA,old);assert.equal(x.reader([x.l],null).placementRotatedDiagnostic,undefined);assert.equal(sourceRotationProof(x.geometry,sha('foreign')),null);
 for(const l of [{...x.l,rotatedDiagnostic:{stage:'unknown'}},{...x.l,rotatedDiagnostic:{stage:'source-frame',raw:'extra'}},{...x.l,rotatedDiagnostic:Object.create({stage:'source-frame'})},{...x.l,rotatedDiagnostic:{get stage(){throw Error('getter');}}},{...x.l,translation:'foreign'},{...x.l,state:'overflow'},{...x.l,reason:'other unsupported'}])assert.equal(x.reader([l]).placementRotatedDiagnostic,undefined);
 assert.equal(x.reader([x.l,x.l]).placementRotatedDiagnostic,undefined);
 for(const mutate of [q=>q.row.placementRotatedDiagnostic.stage='target-fit',q=>q.row.placementRotatedDiagnostic.rotation=180,q=>q.row.placementRotatedDiagnostic.extra='raw',q=>q.row.sourceSHA=sha('foreign'),q=>q.p.sourceGeometrySHA=q.p.outputGeometrySHA=sha('foreign geometry')]){const q=setup();mutate(q);q.repin();assert.throws(()=>aggregateCurrentQA(manifest,q.all,expected));}
});

test('aggregate forwards only closed source-bound body failure diagnostics without changing source, translation or output acceptance',()=>{
 const all=make(),d=all[0].receipts[0],p=d.pagesObserved[0],sourceSHA='1'.repeat(64),targetSHA='2'.repeat(64);
 p.rows=[{kind:'body',ordinal:1,sourceSHA,targetSHA,sourceAnchorSHA:null,visualAnchorSHA:null,category:'partialEnglishLeft',placement:'placementUnknown',placementFailureKind:null,placementFailureAnchorSHA:null,placementStyleDiagnostic:null,procedureRelation:false,qaFlags:[]}];
 p.counts={...p.counts,partialEnglishLeft:1,placementUnknown:1};p.bodySourceNonemptyCount=1;
 d.resultSha=sha(JSON.stringify([d.sourceSha,d.packageSha,d.outputSha,d.pagesObserved]));
 const prior=aggregateCurrentQA(manifest,all,expected);
 const row={page:1,ordinal:1,sourceSHA,targetSHA,geometrySHA:'3'.repeat(64),sourceNativeSHA:p.sourceNativeSHA,sourceGeometrySHA:p.sourceGeometrySHA,ownerKind:'native-extraction-source-items-only',firstModelStage:'primary',firstModelIssue:'draft-source-echo',terminalIssue:'english-clause-left'};
 const evidence={schema:'source-bound-local-body-failure-v1',edition:d.sourceSha,rows:[row],sourceOnly:true,semanticAcceptance:'unknown',paintAuthority:false,automaticPromotion:false};
 d.bodyFailureEvidence=evidence;
 const report=aggregateCurrentQA(manifest,all,expected);
 assert.deepEqual(report.totals,prior.totals);assert.equal(report.completeActualPairedOutput,prior.completeActualPairedOutput);
 assert.deepEqual(report.bodyFailureReport.rows,[{document:d.id,edition:d.sourceSha,...row}]);assert.equal(report.bodyFailureReport.paintAuthority,false);
 for(const patch of [{terminalIssue:'private text'},{ordinal:2},{sourceSHA:'4'.repeat(64)},{targetSHA:'4'.repeat(64)},{sourceNativeSHA:'4'.repeat(64)}]){
  d.bodyFailureEvidence={...evidence,rows:[{...row,...patch}]};assert.throws(()=>aggregateCurrentQA(manifest,all,expected));
 }
 d.bodyFailureEvidence={...evidence,rows:[row,row]};assert.throws(()=>aggregateCurrentQA(manifest,all,expected));
});
