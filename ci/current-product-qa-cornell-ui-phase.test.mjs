import test from 'node:test';import assert from 'node:assert/strict';
import {NATIVE_UI_PREVIEW_PHASES,projectNativeUiPreviewPhase,createCornellPaintWaiter,projectNativeUiOmissionPhaseBatch,createCornellUiPhaseReceipt} from './current-product-qa-cornell-ui-phase.mjs';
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
