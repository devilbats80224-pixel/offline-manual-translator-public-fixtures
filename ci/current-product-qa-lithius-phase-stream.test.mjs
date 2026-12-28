import test from 'node:test';import assert from 'node:assert/strict';
import {closedPhaseMessage,traceObserver} from './current-product-qa-lithius-phase-stream.mjs';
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
