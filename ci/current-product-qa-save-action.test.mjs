import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {ordinarySaveDownload,armOrdinarySaveWitness,consumeOrdinarySaveWitness,trustedReceiptDiagnostic,projectWitnessTiming} from './current-product-qa-save-action.mjs';
const timeout=message=>Object.assign(new Error(message),{name:'TimeoutError'});
function mockPage(click,download){const calls=[];return {calls,page:{waitForEvent(name,options){calls.push(['download',name,options]);return download();},locator(selector){assert.equal(selector,'#save');return {click(options){calls.push(['click',selector,options]);return click();}}}}};}
test('one actual Save pointer action and download waiter preserve both original bounds',async()=>{
 const f={path:()=>null};const {page,calls}=mockPage(async()=>{},async()=>f);const logs=[];
 assert.equal(await ordinarySaveDownload(page,x=>logs.push(x)),f);
 assert.deepEqual(calls,[['download','download',{timeout:60000}],['click','#save',{timeout:10000}]]);assert.deepEqual(logs,[]);
 const harness=readFileSync(new URL('./current-product-qa-run.mjs',import.meta.url),'utf8');
 assert.match(harness,/stage='ordinary-save';const download=await ordinarySaveDownload\(page,/u);
 assert.match(harness,/await readFile\(await download.path\(\)\)/u);
 assert.match(harness,/observation\?\.saveActionability,\{edition:row.sha256,terminal:associationTerminal\}\)/u);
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

const saveIdentity={edition:'a'.repeat(64),terminal:{edition:'a'.repeat(64),historySaved:true,state:'not-eligible',batch:null}};
test('timeout after exactly one witnessed trusted action waits the original download, one click only',async()=>{const file={path:()=>null},failure=timeout('performing click action'),logs=[];const {page,calls}=mockPage(async()=>{throw failure;},async()=>file);let arms=0,consumed=0;page.evaluate=(fn,args)=>{if(fn===armOrdinarySaveWitness){arms++;assert.equal(args.edition,saveIdentity.edition);return true;}if(fn===consumeOrdinarySaveWitness&&!args.discard){consumed++;return {count:1,accepted:true,elapsedMs:9000};}return null;};assert.equal(await ordinarySaveDownload(page,x=>logs.push(x),null,saveIdentity),file);assert.equal(arms,1);assert.equal(consumed,1);assert.deepEqual(calls,[['download','download',{timeout:60000}],['click','#save',{timeout:10000}]]);assert.equal(logs[0].phase,'trusted-click-download-confirmed');});
test('missing, late, duplicate, stale or no download cannot pass pointer completion timeout',async()=>{for(const receipt of [null,{count:0,accepted:false,elapsedMs:null},{count:1,accepted:true,elapsedMs:10001},{count:2,accepted:true,elapsedMs:1},{count:1,accepted:false,elapsedMs:1}]){const failure=timeout('performing click action'),{page,calls}=mockPage(async()=>{throw failure;},async()=>({}));page.evaluate=(fn,args)=>fn===armOrdinarySaveWitness?true:fn===consumeOrdinarySaveWitness&&!args.discard?receipt:null;await assert.rejects(ordinarySaveDownload(page,()=>{},null,saveIdentity),e=>e===failure);assert.equal(calls.length,2);}const {page,calls}=mockPage(async()=>{throw timeout('pointer');},async()=>{throw timeout('download disappeared');});page.evaluate=(fn,args)=>fn===armOrdinarySaveWitness?true:fn===consumeOrdinarySaveWitness&&!args.discard?{count:1,accepted:true,elapsedMs:1}:null;await assert.rejects(ordinarySaveDownload(page,()=>{},null,saveIdentity));assert.equal(calls.length,2);});
test('browser passive witness uses exact live control, terminal and one trusted primary event before cutoff',()=>{const prior={document:globalThis.document,performance:globalThis.performance};const token='fixture-token',terminalJSON=JSON.stringify(saveIdentity.terminal);let listener,clock=0,button,progress,doc;const reset=()=>{button={isConnected:true,disabled:false,contains:x=>x===button};progress={isConnected:true,dataset:{associationBatchTerminal:terminalJSON},dispatchEvent:()=>{}};doc={querySelectorAll:s=>[s==='#save'?button:progress],querySelector:s=>s==='#save'?button:progress,addEventListener(_type,l){listener=l;},removeEventListener(){listener=null;}};globalThis.document=doc;clock=0;};const ev=(over={})=>({target:button,isTrusted:true,button:0,detail:1,...over});try{Object.defineProperty(globalThis,'performance',{value:{now:()=>clock},configurable:true,writable:true});for(const scenario of ['valid','untrusted','late','duplicate','terminal-drift','control-replaced','no-dispatch']){reset();assert.equal(armOrdinarySaveWitness({token,edition:saveIdentity.edition,terminalJSON}),true);clock=scenario==='late'?10001:9000;if(scenario!=='no-dispatch'){const event=ev(scenario==='untrusted'?{isTrusted:false}:{});listener(event);if(scenario==='duplicate')listener(event);}if(scenario==='terminal-drift')progress.dataset.associationBatchTerminal=JSON.stringify({...saveIdentity.terminal,state:'held'});if(scenario==='control-replaced')button={...button};const r=consumeOrdinarySaveWitness({token});assert.equal(r.accepted,scenario==='valid',scenario);if(scenario!=='valid')assert.equal(trustedReceiptDiagnostic(r),({untrusted:'event-untrusted',late:'event-outside-deadline',duplicate:'duplicate-click','terminal-drift':'identity-after-download-changed','control-replaced':'identity-after-download-changed','no-dispatch':'no-click-observed'})[scenario]);assert.equal(consumeOrdinarySaveWitness({token}),null);}}finally{delete globalThis.__fixtureOrdinarySaveWitnessV1;if(prior.document===undefined)delete globalThis.document;else globalThis.document=prior.document;Object.defineProperty(globalThis,'performance',{value:prior.performance,configurable:true,writable:true});}});

test('closed witness diagnostic reports no raw receipt and does not evaluate getters',()=>{let called=0;
 assert.equal(trustedReceiptDiagnostic(null),'receipt-unavailable');
 assert.equal(trustedReceiptDiagnostic({hold:'arbitrary personal data'}),'receipt-malformed');
 assert.equal(trustedReceiptDiagnostic(Object.defineProperty({},'hold',{get(){called++;return 'event-untrusted';}})),'receipt-malformed');
 assert.equal(called,0);
});

test('successful pointer and download still fail without bounded passive receipt, logging only reason',async()=>{
 const {page,calls}=mockPage(async()=>{},async()=>({}));const logs=[];
 page.evaluate=(fn,args)=>fn===armOrdinarySaveWitness?true:
  fn===consumeOrdinarySaveWitness?(args.discard?null:Promise.reject(Error('sensitive page path'))):ready;
 await assert.rejects(ordinarySaveDownload(page,d=>logs.push(d),ready,saveIdentity),/trusted click receipt refused/u);
 assert.deepEqual(calls,[['download','download',{timeout:60000}],['click','#save',{timeout:10000}]]);
 assert.equal(logs[0].witnessHold,'receipt-observation-error');
 assert.equal(logs[0].clicked,true);assert.equal(logs[0].downloadReceived,true);
 assert.equal(JSON.stringify(logs).includes('sensitive'),false);
});

test('failed receipt read may report bounded queue and terminal-check timing, never accept on timing',async()=>{
 const {page,calls}=mockPage(async()=>{},async()=>({}));const logs=[];
 page.evaluate=(fn,args)=>fn===armOrdinarySaveWitness?true:
  fn===consumeOrdinarySaveWitness?(args.discard?{queueMs:1300,terminalCheckMs:25}:Promise.reject(Error('sensitive content'))):ready;
 await assert.rejects(ordinarySaveDownload(page,d=>logs.push(d),ready,saveIdentity),/trusted click receipt refused/u);
 assert.deepEqual(calls,[['download','download',{timeout:60000}],['click','#save',{timeout:10000}]]);
 assert.deepEqual(logs[0].witnessTiming,{queueMs:1300,terminalCheckMs:25});
 assert.equal(logs[0].witnessHold,'receipt-observation-error');
 let visited=0;assert.equal(projectWitnessTiming({queueMs:1,terminalCheckMs:2,raw:'private'}),null);
 assert.equal(projectWitnessTiming(Object.defineProperty({terminalCheckMs:2},'queueMs',{get(){visited++;return 1;}})),null);assert.equal(visited,0);
 assert.equal(projectWitnessTiming({queueMs:0,terminalCheckMs:-1}),null);
});

test('before any pointer or download request, invalid identity and refused witness emit closed first-stage diagnostics',async()=>{
 for(const scenario of ['identity','refused','error']){
  const {page,calls}=mockPage(async()=>{},async()=>({}));const logs=[];
  page.evaluate=async(fn)=>{if(fn===armOrdinarySaveWitness){if(scenario==='error')throw Error('private page detail');return false;}return ready;};
  await assert.rejects(ordinarySaveDownload(page,d=>logs.push(d),ready,scenario==='identity'?{...saveIdentity,edition:'foreign'}:saveIdentity));
  assert.deepEqual(calls,[]);assert.equal(logs.length,1);
  assert.equal(logs[0].phase,'witness-arm');assert.equal(logs[0].reason,({identity:'arm-identity-refused',refused:'arm-witness-refused',error:'arm-observation-error'})[scenario]);
  assert.equal(logs[0].clicked,false);assert.equal(logs[0].downloadReceived,false);assert.equal(JSON.stringify(logs).includes('private'),false);
 }
});

test('bounded witness arming timeout starts no click and discards only its own late passive arm',async t=>{
 const {page,calls}=mockPage(async()=>{},async()=>({}));const logs=[];let finishArm,armToken;const discarded=[];
 page.evaluate=(fn,arg)=>{if(fn===armOrdinarySaveWitness){armToken=arg.token;return new Promise(r=>{finishArm=r;});}if(fn===consumeOrdinarySaveWitness){discarded.push(arg);return null;}return ready;};
 t.mock.timers.enable({apis:['setTimeout']});
 try{
  const pending=ordinarySaveDownload(page,x=>logs.push(x),ready,saveIdentity);pending.catch(()=>{});
  await new Promise(r=>setImmediate(r));assert.equal(typeof finishArm,'function');t.mock.timers.tick(10000);
  await assert.rejects(pending,e=>e.name==='TimeoutError');
  assert.deepEqual(calls,[]);assert.equal(logs[0].phase,'witness-arm');assert.equal(logs[0].reason,'arm-observation-timeout');
  finishArm(true);await new Promise(r=>setImmediate(r));
  assert.equal(discarded.length,1);assert.equal(discarded[0].token,armToken);assert.equal(discarded[0].discard,true);assert.deepEqual(calls,[]);
 }finally{t.mock.timers.reset();}
});

test('actual serialized DOM snapshot reads only closed local body diagnostic records; save-only never invokes it',()=>{
 const doc=Object.getOwnPropertyDescriptor(globalThis,'document'),old=Object.getOwnPropertyDescriptor(globalThis,'__readLocalBodyFailureRows');
 const row={page:1,ordinal:1,sourceSHA:'a'.repeat(64),targetSHA:'b'.repeat(64),geometrySHA:'c'.repeat(64),firstModelStage:'primary',firstModelIssue:'protected-anchor-unmatched',terminalIssue:'english-clause-left'};
 const base={schema:'local-native-body-failure-v1',edition:'d'.repeat(64),rows:[row]};let reads=0,returned=base,getter=0;
 try{
  Object.defineProperty(globalThis,'document',{value:{querySelectorAll:()=>[],querySelector:()=>null,getElementById:()=>null},configurable:true});
  Object.defineProperty(globalThis,'__readLocalBodyFailureRows',{value:()=>{reads++;return returned;},configurable:true});
  const run=new Function('return ('+domWitness.toString()+')')();
  assert.equal(run('save-only').count,0);assert.equal(reads,0);assert.deepEqual(run().localBodyFailures,base);assert.equal(reads,1);
  for(const bad of [{...row,terminalIssue:'private raw text'},{...row,raw:'private'},{...row,firstModelIssue:null},Object.defineProperty({...row},'sourceSHA',{get(){getter++;return row.sourceSHA;}})]){
   returned={...base,rows:[bad]};assert.equal(run().localBodyFailures,null);
  }
  returned={...base,rows:[row,row]};assert.equal(run().localBodyFailures,null);assert.equal(getter,0);
 }finally{if(doc)Object.defineProperty(globalThis,'document',doc);else delete globalThis.document;if(old)Object.defineProperty(globalThis,'__readLocalBodyFailureRows',old);else delete globalThis.__readLocalBodyFailureRows;}
});

test('terminal DOM observation projects only finite exact local model counters; scoped and Save reads omit it',()=>{
 const names=['document','__observeLocalModelRequests','__readLocalModelRequests'],old=new Map(names.map(k=>[k,Object.getOwnPropertyDescriptor(globalThis,k)]));
 const fields=['workerRequests','nativeAlternateRequests','localFallbackRequests','unknownProvenance','unboundSourceRequests','untrackedRequests','duplicateInputRequests','sameCapturedContextDuplicates','sameSourceContextDuplicates','sameReasonSourceContextDuplicates','differentCapturedContextOnly','sourceGroups','rawFigureMemoHits','rawFigureMemoStores'];
 const base={...Object.fromEntries(fields.map(k=>[k,0])),areas:{},reasons:{},nativeAreas:{},localFallbackAreas:{}};
 let reads=0,returned={...base,raw:'private'};
 try{
  Object.defineProperty(globalThis,'document',{value:{querySelectorAll:()=>[],querySelector:()=>null,getElementById:()=>null},configurable:true});
  Object.defineProperty(globalThis,'__observeLocalModelRequests',{value:true,configurable:true});
  Object.defineProperty(globalThis,'__readLocalModelRequests',{value:()=>{reads++;return returned;},configurable:true});
  const run=new Function('return ('+domWitness.toString()+')')();
  run('save-only');assert.equal(reads,0);
  assert.deepEqual(run().localModelRequests,base);assert.equal(reads,1);
  returned={...base,areas:{privateRaw:1}};assert.equal(run().localModelRequests,null);
  returned={...base,workerRequests:NaN};assert.equal(run().localModelRequests,null);
  returned={...base};Object.defineProperty(returned,'workerRequests',{get(){throw Error('never');}});assert.equal(run().localModelRequests,null);
 }finally{for(const [k,d] of old){if(d)Object.defineProperty(globalThis,k,d);else delete globalThis[k];}}
});
