import test from 'node:test';import assert from 'node:assert/strict';
import {closedPhaseMessage,traceObserver,cdpObserver,installUiPhaseListener,recordClosedPhase} from './current-product-qa-lithius-phase-stream.mjs';
test('closed stream denies wrong source page and unknown data, emits no raw value',()=>{
 const out=[],o=traceObserver(x=>out.push(x));o.attribute('data-adaptive-preview-trace-page','2');o.attribute('data-adaptive-preview-trace','["adaptive-target-fit"]');assert.deepEqual(out,[]);
 o.arm();o.attribute('data-adaptive-preview-trace','["adaptive-target-fit","private-raw-unknown"]');o.attribute('data-adaptive-preview-trace-page','1');assert.deepEqual(out,[]);
 o.attribute('data-adaptive-preview-trace','["adaptive-target-fit"]');o.attribute('data-adaptive-preview-trace-page','2');assert.deepEqual(out,[{kind:'adaptive',phase:'adaptive-target-fit'}]);
 o.attribute('data-adaptive-preview-trace','["adaptive-target-fit","adaptive-target-fit-current"]');assert.deepEqual(out.at(-1),{kind:'adaptive',phase:'adaptive-target-fit-current'});
 assert.equal(closedPhaseMessage({kind:'host',phase:'private-unknown'}),null);assert.equal(closedPhaseMessage({kind:'host',phase:'identity',raw:'secret'}),null);
});

test('full ready requires actual selected confirmation and current committed page/trace, not stale prior ready',()=>{
 const o=traceObserver(()=>{});o.arm();o.attribute('data-adaptive-preview-trace','["adaptive-owner-accepted"]');o.attribute('data-adaptive-preview-trace-page','2');
 o.attribute('data-page','1');o.attribute('data-ready','true');assert.equal(o.attribute('data-images-ready','true'),false);assert.equal(o.confirmSelected(),false);
 o.attribute('data-adaptive-preview-trace-page','1');assert.equal(o.attribute('data-page','2'),false);o.attribute('data-adaptive-preview-trace','["adaptive-owner-accepted"]');assert.equal(o.attribute('data-adaptive-preview-trace-page','2'),true);
 const b=traceObserver(()=>{});b.arm();b.attribute('data-adaptive-preview-trace','["adaptive-owner-accepted"]');b.attribute('data-adaptive-preview-trace-page','2');b.attribute('data-page','2');b.attribute('data-ready','true');assert.equal(b.attribute('data-images-ready','true'),false);assert.equal(b.confirmSelected(),true);assert.equal(b.attribute('data-native-body-only','true'),false);
});

test('last actual updating attribute removal independently delivers ready',async()=>{
 const handlers={},session={send:async(name)=>name==='DOM.getDocument'?{root:{nodeId:1}}:name==='DOM.querySelector'?{nodeId:2}:{},on:(name,cb)=>handlers[name]=cb};
 let ready=0;const o=await cdpObserver({newCDPSession:async()=>session},{},()=>{},()=>ready++);o.arm();o.confirmSelected();
 const put=(name,value)=>handlers['DOM.attributeModified']({nodeId:2,name,value});
 put('data-adaptive-preview-trace','["adaptive-owner-accepted"]');put('data-adaptive-preview-trace-page','2');put('data-page','2');put('data-updating','true');put('data-ready','true');put('data-images-ready','true');assert.equal(ready,0);
 handlers['DOM.attributeRemoved']({nodeId:2,name:'data-updating'});assert.equal(ready,1);
});

test('product current UI phase binding accepts only page2, actual stage and monotonic ticket, no raw event',()=>{
 const stage={},foreign={},messages=[];let cb;const priorDoc=globalThis.document,priorBinding=globalThis.__lithiusClosedUiPhase;
 try{globalThis.document={getElementById:id=>id==='pdf-compare-stage'?stage:null,addEventListener:(name,fn,capture)=>{assert.equal(name,'paperflow-preview-ui-phase');assert.equal(capture,true);cb=fn;}};globalThis.__lithiusClosedUiPhase=async p=>messages.push(p);
  installUiPhaseListener(['ui-direct-request','ui-layout-enter']);
  const event=(target,page,ticket,phase)=>cb({target,detail:{page,ticket,phase,raw:'no-release'}});
  event(foreign,2,1,'ui-direct-request');event(stage,1,1,'ui-direct-request');event(stage,2,1,'private-unknown');event(stage,2,2,'ui-direct-request');event(stage,2,1,'ui-layout-enter');event(stage,2,2,'ui-layout-enter');
  assert.deepEqual(messages,['ui-direct-request','ui-layout-enter']);assert.deepEqual(closedPhaseMessage({kind:'ui',phase:'ui-direct-request'}),{kind:'ui',phase:'ui-direct-request'});assert.equal(closedPhaseMessage({kind:'ui',phase:'private-unknown'}),null);
 }finally{if(priorDoc===undefined)delete globalThis.document;else globalThis.document=priorDoc;if(priorBinding===undefined)delete globalThis.__lithiusClosedUiPhase;else globalThis.__lithiusClosedUiPhase=priorBinding;}
});

test('sliding repeated trace cannot consume late first distinct phase; first and last receipt retained',()=>{
 const map=new Map(),o=traceObserver(m=>recordClosedPhase(map,m,map.size+1));o.arm();o.attribute('data-adaptive-preview-trace-page','2');
 for(let i=0;i<300;i++){o.attribute('data-adaptive-preview-trace',i%2?'["adaptive-target-fit","adaptive-target-fit-current"]':'["adaptive-target-fit-current","adaptive-target-fit"]');}
 o.attribute('data-adaptive-preview-trace','["adaptive-target-fit","adaptive-target-fit-current","adaptive-preview-resource-current"]');assert.equal(map.size,3);assert.ok(map.has('adaptive:adaptive-preview-resource-current'));
 assert.deepEqual(recordClosedPhase(map,{kind:'ui',phase:'ui-direct-return'},400),{kind:'ui',phase:'ui-direct-return',elapsedMs:400,lastElapsedMs:400});
 recordClosedPhase(map,{kind:'ui',phase:'ui-direct-return'},500);assert.equal(map.get('ui:ui-direct-return').lastElapsedMs,500);assert.equal(map.get('ui:ui-direct-return').elapsedMs,400);
});

test('four selected owner filter current phases are static and raw-free',()=>{for(const phase of ['ui-layout-adaptive-filter-pending-enter', 'ui-layout-adaptive-filter-pending-return', 'ui-layout-adaptive-filter-cover-enter', 'ui-layout-adaptive-filter-cover-return']){assert.deepEqual(closedPhaseMessage({kind:'ui',phase}),{kind:'ui',phase});assert.equal(closedPhaseMessage({kind:'ui',phase,raw:'foreign'}),null);}assert.equal(closedPhaseMessage({kind:'ui',phase:'ui-layout-adaptive-filter-private'}),null);});
