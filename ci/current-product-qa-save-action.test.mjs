import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {ordinarySaveDownload} from './current-product-qa-save-action.mjs';
const timeout=message=>Object.assign(new Error(message),{name:'TimeoutError'});
function mockPage(click,download){const calls=[];return {calls,page:{waitForEvent(name,options){calls.push(['download',name,options]);return download();},locator(selector){assert.equal(selector,'#save');return {click(options){calls.push(['click',selector,options]);return click();}}}}};}
test('one actual Save pointer action and download waiter preserve both original bounds',async()=>{
 const f={path:()=>null};const {page,calls}=mockPage(async()=>{},async()=>f);const logs=[];
 assert.equal(await ordinarySaveDownload(page,x=>logs.push(x)),f);
 assert.deepEqual(calls,[['download','download',{timeout:60000}],['click','#save',{timeout:10000}]]);assert.deepEqual(logs,[]);
 const harness=readFileSync(new URL('./current-product-qa-run.mjs',import.meta.url),'utf8');
 assert.match(harness,/stage='ordinary-save';const download=await ordinarySaveDownload\(page,/u);
 assert.match(harness,/await readFile\(await download.path\(\)\)/u);
});
test('real click timeout produces bounded actionability classification without raw DOM/error disclosure',async()=>{
 for(const [message,reason] of [['element is not stable','not-stable'],['element is not visible','not-visible'],['element is not enabled','not-enabled'],['private DOM sample intercepts pointer events','pointer-intercepted'],['element was detached','detached'],['element is outside of the viewport','outside-viewport'],['unknown private message','click-timeout-unclassified']]){
  const failure=timeout(message),logs=[];const {page,calls}=mockPage(async()=>{throw failure;},()=>new Promise(()=>{}));
  await assert.rejects(ordinarySaveDownload(page,x=>logs.push(x)),e=>e===failure);
  assert.deepEqual(logs,[{phase:'button-click',reason,clicked:false,downloadReceived:false,before:null,after:{status:'unavailable',snapshot:null}}]);assert.equal(calls.length,2);
  assert.equal(JSON.stringify(logs).includes('private'),false);
 }
});
test('successful click but absent download is distinct; no fallback and observer failure preserves original error',async()=>{
 const failure=timeout('raw private event data'),logs=[];const {page,calls}=mockPage(async()=>{},()=>new Promise((_resolve,reject)=>setTimeout(()=>reject(failure),0)));
 await assert.rejects(ordinarySaveDownload(page,x=>{logs.push(x);throw Error('observer failed');}),e=>e===failure);
 assert.deepEqual(logs,[{phase:'download-event',reason:'download-event-timeout',clicked:true,downloadReceived:false,before:null,after:{status:'unavailable',snapshot:null}}]);assert.equal(calls.length,2);
});

test('malformed error diagnostics cannot replace the actual failed action',async()=>{
 const failure=Object.defineProperty(new Error('held'),'message',{get(){throw Error('getter');}}),logs=[];failure.name='TimeoutError';
 const {page}=mockPage(async()=>{throw failure;},()=>new Promise(()=>{}));
 try{await ordinarySaveDownload(page,x=>logs.push(x));assert.fail('expected failure');}catch(error){assert.equal(error,failure);}
 assert.deepEqual(logs,[{phase:'button-click',reason:'action-refused',clicked:false,downloadReceived:false,before:null,after:{status:'unavailable',snapshot:null}}]);
});

import {domWitness} from './current-product-qa-dom-witness.mjs';
const ready={count:1,connected:true,disabled:false,visible:true,viewport:'inside',pointer:'self-or-descendant'};
test('same original pointer action reports only closed pre/post states after an unclassified failure',async()=>{
 const failure=timeout('waiting for locator("#save")\nwaiting for element to be visible, enabled and stable'),logs=[];
 const {page,calls}=mockPage(async()=>{throw failure;},()=>new Promise(()=>{}));
 page.evaluate=async(fn,mode)=>{assert.equal(fn,domWitness);assert.equal(mode,'save-only');return {...ready,disabled:true,pointer:'other'};};
 await assert.rejects(ordinarySaveDownload(page,x=>logs.push(x),ready),e=>e===failure);
 assert.deepEqual(calls,[['download','download',{timeout:60000}],['click','#save',{timeout:10000}]]);
 assert.deepEqual(logs,[{phase:'button-click',reason:'actionability-wait-unclassified',clicked:false,downloadReceived:false,before:ready,after:{status:'observed',snapshot:{...ready,disabled:true,pointer:'other'}}}]);
});
test('post-failure renderer snapshot timeout/foreign/accessor is held, never retried or leaked',async()=>{
 const failure=timeout('performing click action'),logs=[],{page,calls}=mockPage(async()=>{throw failure;},()=>new Promise(()=>{}));let getter=0;
 page.evaluate=async()=>Object.defineProperty({...ready},'pointer',{get(){getter++;return 'private DOM';}});
 await assert.rejects(ordinarySaveDownload(page,x=>logs.push(x),{...ready,raw:'private'}),e=>e===failure);
 assert.equal(getter,0);assert.equal(calls.length,2);
 assert.deepEqual(logs[0],{phase:'button-click',reason:'pointer-dispatch-wait',clicked:false,downloadReceived:false,before:null,after:{status:'unavailable',snapshot:null}});
 const blocked=mockPage(async()=>{throw failure;},()=>new Promise(()=>{}));blocked.page.evaluate=()=>new Promise(()=>{});
 const later=[];await assert.rejects(ordinarySaveDownload(blocked.page,x=>later.push(x),ready),e=>e===failure);
 assert.equal(blocked.calls.length,2);assert.deepEqual(later[0].after,{status:'snapshot-timeout',snapshot:null});
});
test('browser witness samples geometry and hit ownership only, never DOM or coordinates',()=>{
 const prior={document:globalThis.document,getComputedStyle:globalThis.getComputedStyle,innerWidth:globalThis.innerWidth,innerHeight:globalThis.innerHeight};
 const rect={left:10,top:5,right:60,bottom:35,width:50,height:30},node={isConnected:true,disabled:false,matches:()=>false,getAttribute:()=>null,getBoundingClientRect:()=>rect,contains:h=>h===child},child={},foreign={};
 try{
  globalThis.innerWidth=100;globalThis.innerHeight=80;globalThis.getComputedStyle=()=>({display:'block',visibility:'visible'});
  globalThis.document={querySelectorAll:()=>[node],elementFromPoint:()=>child};
  assert.deepEqual(domWitness('save-only'),ready);
  globalThis.document.elementFromPoint=()=>foreign;assert.equal(domWitness('save-only').pointer,'other');
  rect.left=-10;rect.right=40;assert.equal(domWitness('save-only').viewport,'partial');
  rect.left=-60;rect.right=-10;assert.equal(domWitness('save-only').viewport,'outside');assert.equal(domWitness('save-only').pointer,'unknown');
  globalThis.document.querySelectorAll=()=>[node,foreign];assert.deepEqual(domWitness('save-only'),{count:2,connected:null,disabled:null,visible:null,viewport:'unknown',pointer:'unknown'});
 }finally{for(const [k,v]of Object.entries(prior)){if(v===undefined)delete globalThis[k];else globalThis[k]=v;}}
});
