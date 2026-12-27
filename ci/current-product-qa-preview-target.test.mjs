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
