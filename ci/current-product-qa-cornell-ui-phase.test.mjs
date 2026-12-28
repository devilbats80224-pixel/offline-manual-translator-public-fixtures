import test from 'node:test';import assert from 'node:assert/strict';import {domWitness,validateNativeBodyProjectionWitness} from './current-product-qa-dom-witness.mjs';import {sameReadinessBody,sameReadinessPage} from './current-product-qa-readiness-pages.mjs';
import {NATIVE_UI_PREVIEW_PHASES,projectNativeUiPreviewPhase,createCornellPaintWaiter,projectNativeUiOmissionPhaseBatch,createCornellUiPhaseReceipt,projectCornellModelPhase,createCornellModelPhaseReceipt} from './current-product-qa-cornell-ui-phase.mjs';
test('same exact existing Body finite UI phase schema, no arbitrary console text',()=>{
 const v={page:1,ticket:1,phase:'ui-first-paint',at:3};assert.equal(NATIVE_UI_PREVIEW_PHASES.length,new Set(NATIVE_UI_PREVIEW_PHASES).size);assert.deepEqual(projectNativeUiPreviewPhase(v,14),v);assert.equal(projectNativeUiPreviewPhase({...v,phase:'private source'},14),null);assert.equal(projectNativeUiPreviewPhase({...v,other:'private'},14),null);
 assert.deepEqual(projectNativeUiOmissionPhaseBatch({page:1,ticket:1,phases:[{phase:'ui-layout-damage-omission-input-current',at:1}]},14),[{page:1,ticket:1,phase:'ui-layout-damage-omission-input-current',at:1}]);
});

test('one page only, retain first and current latest actual tickets; late middle cannot mask',()=>{
 const r=createCornellUiPhaseReceipt(),v={page:1,ticket:1,phase:'ui-selected',at:1};
 r.push(v,1);r.push({...v,ticket:2},2);r.push({...v,ticket:3},3);r.push({...v,ticket:2,phase:'ui-finished'},4);r.push({...v,page:2,ticket:4},5);r.push({...v,ticket:3,phase:'ui-direct-enter'},6);
 assert.deepEqual(r.read().map(x=>[x.ticket,x.phase]),[[1,'ui-selected'],[3,'ui-selected'],[3,'ui-direct-enter']]);
});

test('material phase projection admits only the finite existing adaptive boundaries',()=>{
 for(const phase of ['ui-layout-adaptive-source-readback','ui-layout-adaptive-filtered-source-cohort-render','ui-layout-adaptive-preview-resource-current'])assert.ok(projectNativeUiPreviewPhase({page:1,ticket:1,phase,at:3},14));
 assert.equal(projectNativeUiPreviewPhase({page:1,ticket:1,phase:'ui-layout-adaptive-source-raw-payload',at:3},14),null);
});

test('wait for actual matching newest page paint, no foreign or stale ticket authority',async()=>{
 const r=createCornellUiPhaseReceipt(),w=createCornellPaintWaiter(r),push=(ticket,phase,at=1)=>{r.push({page:1,ticket,phase,at},at);w.notify();};
 push(1,'ui-frame-mounted');push(1,'ui-first-paint',2);assert.equal((await w.wait(10)).ticket,1);
 push(2,'ui-selected');const pending=w.wait(100,1);push(1,'ui-first-paint',3);push(2,'ui-frame-mounted',3);push(2,'ui-first-paint',4);assert.equal((await pending).ticket,2);
 push(3,'ui-selected');assert.equal(await w.wait(5,2),null);assert.equal(await w.wait(120001),null);
});

test('selected DOM witness reads only selected actual body card and separate live scope; cross/stale holds',()=>{
 const edition='a'.repeat(64),events=[],dataset={},selected={querySelector:q=>q==='h3'?{textContent:'PDF 第 1 頁'}:q.includes('source')?{textContent:'Source'}:q.includes('translation')?{textContent:'翻譯',dataset:{}}:null,querySelectorAll:()=>[]};
 const unrelated={querySelector:q=>{if(q==='h3')return {textContent:'PDF 第 2 頁'};throw Error('foreign page read')}};
 const progress={dataset,dispatchEvent:e=>{events.push(e.type);const v=e.detail;dataset.nativeSelectedMainObservation=JSON.stringify({schema:'current-selected-native-main-observation-v1',edition:v.edition,page:v.page,paragraphs:[],cross:[],split:[]});}};
 const doc={querySelectorAll:q=>q==='#results > section'?[selected,unrelated]:[],getElementById:id=>id==='progress'?progress:null};
 const CE=class{constructor(type,{detail}){this.type=type;this.detail=detail;}},run=new Function('document','CustomEvent','return ('+domWitness.toString()+')')(doc,CE);
 const got=run({edition,page:1});assert.deepEqual(got.body,{1:{source:['Source'],target:['翻譯']}});assert.equal(validateNativeBodyProjectionWitness(got),true);assert.deepEqual(events,['paperflow-native-selected-main-observe']);
 progress.dispatchEvent=()=>{};assert.throws(()=>run({edition,page:1}),/selected-native-main-held/u);
 progress.dispatchEvent=()=>{dataset.nativeSelectedMainObservation=JSON.stringify({schema:'current-selected-native-main-observation-v1',edition:'b'.repeat(64),page:1,paragraphs:[],cross:[],split:[]});};assert.throws(()=>run({edition,page:1}),/selected-native-main-held/u);
 progress.dispatchEvent=()=>{dataset.nativeSelectedMainObservation=JSON.stringify({schema:'current-selected-native-main-observation-v1',edition,page:1,paragraphs:[],cross:[{}],split:[]});};assert.throws(()=>run({edition,page:1}),/selected-native-main-held/u);
});

test('legitimate newly ready graphic does not invalidate exact current body, full current still requires exact graphic',()=>{
 const body={source:['Source'],target:['翻譯']},before={body:{1:body}},after={body:{1:structuredClone(body)},ocr:{1:{source:['Figure'],target:['圖']}}};
 assert.equal(sameReadinessBody(before,after,1),true);assert.equal(sameReadinessPage(before,after,1),false);assert.equal(sameReadinessPage(after,structuredClone(after),1),true);
 assert.equal(sameReadinessBody(before,{...after,body:{1:{...body,target:['錯誤']}}},1),false);assert.equal(sameReadinessBody(before,after,2),false);
 assert.ok(projectNativeUiPreviewPhase({page:1,ticket:2,phase:'ui-layout-adaptive-owner-body-carry-current',at:5},14));
});


test('actual selected figure event projection accepts bounded current numeric row only, not other pages or raw keys',async()=>{
 const {projectCornellFigureTimingEvent}=await import('./current-product-qa-cornell-ui-phase.mjs');
 const keys=['page', 'sourceOpenAt', 'pageOpenMs', 'workerBootAt', 'workerBootDoneAt', 'workerBootCalls', 'workerBootCompleted', 'workerBootMs', 'dedupedLabelCount', 'dedupedWordCount', 'dedupedCharacterCount', 'scanPasses', 'scanAt', 'scanLastAt', 'sourceReadyAt', 'sourceReadyLastAt', 'renderMs', 'cropRenderMs', 'recognizeCalls', 'recognizeCompleted', 'recognizeAt', 'recognizeLastAt', 'recognizeDoneAt', 'recognizeMs', 'ownerCheckMs', 'consumeAt', 'consumeLastAt', 'consumeDoneAt', 'consumeMs', 'readingMs', 'commitAt', 'commitMs', 'previewAttempts', 'previewAt', 'previewLastAt', 'previewDoneAt', 'previewMs'],r=Object.fromEntries(keys.map(k=>[k,0]));r.page=1;r.dedupedLabelCount=2;r.dedupedWordCount=3;r.dedupedCharacterCount=9;r.commitAt=12;
 const value={schema:'ocr-pipeline-timing-v2',rows:[r]};assert.equal(projectCornellFigureTimingEvent(value).dedupedCharacterCount,9);
 for(const bad of [{...value,rows:[{...r,page:2}]},{...value,rows:[r,r]},{...value,rows:[{...r,raw:'private'}]},{...value,rows:[{...r,workerBootMs:'raw'}]}])assert.equal(projectCornellFigureTimingEvent(bad),null);
});

test('selected completed ordered figure event schedules one passive wait, noncommit/foreign/expiry never credit',async()=>{
 const {createCornellFigureCommitWaiter}=await import('./current-product-qa-cornell-ui-phase.mjs'),w=createCornellFigureCommitWaiter();
 const pending=w.wait(100);w.push({page:1,commitAt:null});w.push({page:2,commitAt:1});const valid={page:1,commitAt:12};w.push(valid);assert.equal(await pending,valid);assert.equal(await w.wait(20),valid);
 const late=createCornellFigureCommitWaiter(),expired=late.wait(5);assert.equal(await expired,null);late.push(valid);assert.equal(await expired,null);assert.equal(await late.wait(0),null);
});

test('partial source joint and exact whole-owner refusal subtype are closed observations only',()=>{
 const phases=['ui-layout-adaptive-filtered-source-whole-owner-page-held','ui-layout-adaptive-filtered-source-whole-owner-opacity-held','ui-layout-adaptive-filtered-source-whole-owner-protected-held','ui-layout-adaptive-filtered-source-whole-owner-unowned-held','ui-layout-adaptive-filtered-source-whole-owner-ambiguous-held','ui-layout-adaptive-filtered-source-whole-owner-outside-own-held','ui-layout-adaptive-filtered-source-whole-owner-blank-held','ui-layout-adaptive-filtered-source-partial-owner-render','ui-layout-adaptive-filtered-source-partial-owner-current','ui-layout-adaptive-filtered-source-partial-owner-row-current'];
 for(const phase of phases)assert.deepEqual(projectNativeUiPreviewPhase({page:1,ticket:1,phase,at:1},14),{page:1,ticket:1,phase,at:1});
 assert.equal(projectNativeUiPreviewPhase({page:1,ticket:1,phase:'ui-layout-adaptive-filtered-source-whole-owner-private-held',at:1},14),null);
});

test('model phase counters bind only exact observed selected UI event, no raw or late ticket identity',()=>{
 const phase={page:1,ticket:1,phase:'ui-first-paint',at:100},value={...phase,workerRequests:10,bodyRequests:7,figureRequests:2,otherRequests:1,primaryRequests:7,anchorRetries:1,compactRetries:1,otherReasonRequests:1};
 const ui=createCornellUiPhaseReceipt(),r=createCornellModelPhaseReceipt(ui);
 r.push(value);assert.deepEqual(r.read(),[]);
 ui.push(phase,100);r.push(value);assert.deepEqual(r.read(),[value]);
 for(const bad of [{...value,page:2},{...value,phase:'ui-layout-enter'},{...value,bodyRequests:8},{...value,workerRequests:NaN},{...value,private:'raw'}])assert.equal(projectCornellModelPhase(bad),null);
 r.push({...value,ticket:2});assert.deepEqual(r.read(),[value]);
});
