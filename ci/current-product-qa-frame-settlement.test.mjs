import test from 'node:test';
import assert from 'node:assert/strict';
import {observeCurrentPreviewSettlement} from './current-product-qa-frame-settlement.mjs';
test('actual current base to advanced generation is reobserved only after the same current readiness',async()=>{
 let at=10,captures=0,waits=0;const held={pair:null,refusal:'frame-generation-held'},pair={receipt:{schema:'actual-current-preview-canvas-v1'}},current={pair,refusal:null};
 const v=await observeCurrentPreviewSettlement({capture:async()=>++captures===1?held:current,waitCurrent:async ms=>{assert.equal(ms,90);waits++;at=30;return true;},deadline:100,clock:()=>at});
 assert.equal(v.result,current);assert.equal(v.initialRefusal,'frame-generation-held');assert.equal(v.reobserved,true);assert.equal(captures,2);assert.equal(waits,1);assert.equal(v.readElapsedMs,20);
});
test('foreign/identity refusal, expired wait and second refused generation stay held',async()=>{
 let calls=0,waits=0,at=10;const wrong={pair:null,refusal:'frame-identity-held'},held={pair:null,refusal:'frame-generation-held'};
 const make=(first,ready,deadline=100)=>observeCurrentPreviewSettlement({capture:async()=>{calls++;return first;},waitCurrent:async()=>{waits++;return ready;},deadline,clock:()=>at});
 assert.equal((await make(wrong,true)).result,wrong);assert.equal(calls,1);assert.equal(waits,0);
 assert.equal((await make(held,false)).result,held);assert.equal(calls,2);assert.equal(waits,1);
 assert.equal((await make(held,true,10)).result,held);assert.equal(calls,3);assert.equal(waits,1);
 const twice=await make(held,true);assert.equal(twice.result,held);assert.equal(twice.reobserved,true);assert.equal(calls,5);assert.equal(waits,2);
});

import {createCornellUiPhaseReceipt} from './current-product-qa-cornell-ui-phase.mjs';
test('first actual current paint survives later upgrade while a retired late paint never wins',()=>{
 const r=createCornellUiPhaseReceipt();for(const [ticket,phase,at] of [[1,'ui-selected',1],[2,'ui-selected',2],[2,'ui-frame-mounted',3],[2,'ui-first-paint',4],[3,'ui-selected',5]])r.push({page:1,ticket,phase,at},at);
 assert.equal(r.read().some(x=>x.ticket===2),false);assert.equal(r.firstPaint().mount.ticket,2);assert.equal(r.firstPaint().paint.at,4);
 const stale=createCornellUiPhaseReceipt();for(const [ticket,phase,at] of [[1,'ui-selected',1],[1,'ui-frame-mounted',2],[2,'ui-selected',3],[1,'ui-first-paint',4]])stale.push({page:1,ticket,phase,at},at);
 assert.equal(stale.firstPaint(),null);
});
