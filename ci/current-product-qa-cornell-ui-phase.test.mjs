import test from 'node:test';import assert from 'node:assert/strict';
import {NATIVE_UI_PREVIEW_PHASES,projectNativeUiPreviewPhase,projectNativeUiOmissionPhaseBatch,createCornellUiPhaseReceipt,createCornellMountedFrameMailbox,installCornellMountedFrameCapture} from './current-product-qa-cornell-ui-phase.mjs';
test('same exact existing Body finite UI phase schema, no arbitrary console text',()=>{
 const v={page:1,ticket:1,phase:'ui-first-paint',at:3};assert.equal(NATIVE_UI_PREVIEW_PHASES.length,new Set(NATIVE_UI_PREVIEW_PHASES).size);assert.deepEqual(projectNativeUiPreviewPhase(v,14),v);assert.equal(projectNativeUiPreviewPhase({...v,phase:'private source'},14),null);assert.equal(projectNativeUiPreviewPhase({...v,other:'private'},14),null);
 assert.deepEqual(projectNativeUiOmissionPhaseBatch({page:1,ticket:1,phases:[{phase:'ui-layout-damage-omission-input-current',at:1}]},14),[{page:1,ticket:1,phase:'ui-layout-damage-omission-input-current',at:1}]);
});

test('one page only, retain first and current latest actual tickets; late middle cannot mask',()=>{
 const r=createCornellUiPhaseReceipt(),v={page:1,ticket:1,phase:'ui-selected',at:1};
 r.push(v,1);r.push({...v,ticket:2},2);r.push({...v,ticket:3},3);r.push({...v,ticket:2,phase:'ui-finished'},4);r.push({...v,page:2,ticket:4},5);r.push({...v,ticket:3,phase:'ui-direct-enter'},6);
 assert.deepEqual(r.read().map(x=>[x.ticket,x.phase]),[[1,'ui-selected'],[3,'ui-selected'],[3,'ui-direct-enter']]);
});

test('event capture is withheld before matching true first paint, foreign ticket/page and repeated frame cannot grant it',async()=>{
 const box=createCornellMountedFrameMailbox(),v={type:'frame',page:1,ticket:3,kind:'full',capture:{held:'test-only'},before:{},after:{}};
 assert.equal(box.submit({...v,page:2}),false);assert.equal(box.submit(v),true);assert.equal(box.submit(v),false);
 box.submit({type:'paint',page:1,ticket:4});assert.equal(await box.take('first',4),null);
 box.submit({type:'paint',page:1,ticket:3});assert.equal(await box.take('full',20),v);
 assert.equal(await box.take('full',4),null);box.close();
});
test('mounted receipt can arrive before observer wait; body and full remain separate',async()=>{
 const box=createCornellMountedFrameMailbox(),body={type:'frame',page:1,ticket:1,kind:'body',capture:null,before:null,after:null},full={...body,ticket:2,kind:'full'};
 box.submit(body);box.submit({type:'paint',page:1,ticket:1});assert.equal(await box.take('first',10),body);
 box.submit({type:'paint',page:1,ticket:2});box.submit(full);assert.equal(await box.take('full',10),full);box.close();
});

test('pre-navigation local mounted observer script is valid, exact frame binding rejects foreign payload',async()=>{
 let script,bind;const frame={},page={mainFrame:()=>frame,exposeBinding:async(_name,fn)=>{bind=fn;},addInitScript:async({content})=>{script=content;}};
 const box=await installCornellMountedFrameCapture(page,{edition:'a'.repeat(64)});assert.doesNotThrow(()=>new Function(script));
 assert.equal(bind({page,frame},{type:'paint',page:1,ticket:1,nonce:'forged'}),false);assert.equal(await box.take('first',3),null);box.close();
});
