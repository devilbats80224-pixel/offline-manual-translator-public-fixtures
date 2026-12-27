import test from 'node:test';
import assert from 'node:assert/strict';
import {target,projectTargetOutcome} from './current-product-qa-preview-target.mjs';
test('targeted real harness evidence must bind exact source, target page, direct adaptive owner and altered Canvas, not raw logs',()=>{
 const packageSHA='a'.repeat(64),r={stage:'actual-adaptive-preview-accepted',packageSHA,edition:target.edition,targetPage:5,knownTarget:true,outward:0,errors:[],dataset:{page:'5',ready:'true',imagesReady:'true',renderPath:'direct',adaptivePreviewTrace:JSON.stringify(['adaptive-owner-accepted','direct-adaptive-committed']),extra:'private synthetic marker'},before:[10,20,'b'.repeat(64)],after:[10,20,'c'.repeat(64)]};
 const read=(x,status=0)=>projectTargetOutcome({stdout:JSON.stringify(x),status,packageSHA});
 const p=read(r);assert.equal(p.accepted,true);assert.equal(p.saveVerified,false);assert.equal(p.wholeDocumentSemanticAcceptance,false);assert.doesNotMatch(JSON.stringify(p),/private synthetic marker/u);
 for(const patch of [{edition:'d'.repeat(64)},{knownTarget:false},{outward:1},{dataset:{...r.dataset,adaptivePreviewTrace:'[]'}},{after:r.before},{targetPage:6}])assert.equal(read({...r,...patch}).accepted,false);
 assert.equal(read(r,1).accepted,false);assert.equal(read({stage:'held-target-preview-ready',detail:'private synthetic error'},1).detail,'unproved');
});

test('first explicit held terminal wins over normal browser teardown; retain only closed preterminal route',()=>{
 const packageSHA='a'.repeat(64),route=['cover-selected','ordinary-primary-resource-graph-current','adaptive-read-clean','private raw synthetic text','adaptive-target-fit'];
 const rows=[{stage:'preview-live-route',trace:JSON.stringify(route)},{stage:'held-target-preview-ready',detail:'timeout',outward:0,errors:[]},{stage:'browser-disconnected'},{stage:'preview-live-route',trace:JSON.stringify(['direct-adaptive-committed'])}];
 const out=projectTargetOutcome({stdout:rows.map(x=>JSON.stringify(x)).join('\n'),status:1,packageSHA});
 assert.equal(out.stage,'held-target-preview-ready');assert.equal(out.detail,'timeout');assert.equal(out.terminalObserved,true);assert.equal(out.browserEventAfterTerminal,true);assert.equal(out.browserEventBeforeTerminal,null);
 assert.deepEqual(out.lastKnownTrace,route.filter(x=>!x.includes('private')));assert.equal(out.lastKnownStage,'adaptive-target-fit');assert.doesNotMatch(JSON.stringify(out),/private raw/u);
 const ambiguous=projectTargetOutcome({stdout:JSON.stringify({stage:'browser-disconnected'}),status:1,packageSHA});assert.equal(ambiguous.stage,'target-harness-held');assert.equal(ambiguous.terminalObserved,false);assert.equal(ambiguous.browserEventBeforeTerminal,'disconnect');
 const actualHeld=projectTargetOutcome({stdout:[{stage:'actual-adaptive-preview-held',knownTarget:true,dataset:{renderPath:'direct',adaptivePreviewTrace:JSON.stringify(['cover-selected','adaptive-owner-compose-held'])},outward:0,errors:[]},{stage:'held-target-preview-readback',detail:'assertion-held'},{stage:'browser-disconnected'}].map(x=>JSON.stringify(x)).join('\n'),status:1,packageSHA});
 assert.equal(actualHeld.stage,'actual-adaptive-preview-held');assert.equal(actualHeld.knownTarget,true);assert.equal(actualHeld.lastKnownStage,'adaptive-owner-compose-held');
});
