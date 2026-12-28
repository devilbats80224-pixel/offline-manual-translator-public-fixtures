import test from 'node:test';
import assert from 'node:assert/strict';
import {target,projectTargetOutcome,extendObservationHarness,projectProofObservation} from './current-product-qa-preview-target.mjs';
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

test('preserve exact graph first refusal and bounded counts without leaking unknown trace values',()=>{
 const packageSHA='a'.repeat(64),prefix='ordinary-primary-resource-graph-';
 const route=['cover-selected',prefix+'chunked',prefix+'original-objects-deadline',prefix+'count-1022-ms-5231',prefix+'held','adaptive-hook-source-held','direct-other-committed'];
 const outcome=trace=>projectTargetOutcome({stdout:[{stage:'actual-adaptive-preview-held',knownTarget:true,dataset:{renderPath:'direct',adaptivePreviewTrace:JSON.stringify(trace)},outward:0,errors:[]},{stage:'browser-disconnected'}].map(x=>JSON.stringify(x)).join('\n'),status:1,packageSHA});
 const r=outcome(route);assert.equal(r.accepted,false);assert.deepEqual(r.lastKnownTrace,route);assert.deepEqual(r.firstGraphRefusal,{phase:'original-objects',reason:'deadline',compared:1022,elapsedMs:5231});
 const other=outcome([prefix+'derivative-load-graph-exception',prefix+'count-0-ms-52',prefix+'held']);assert.deepEqual(other.firstGraphRefusal,{phase:'derivative-load',reason:'graph-exception',compared:0,elapsedMs:52});
 const bad=[prefix+'source-digest-private-marker',prefix+'private-marker-deadline',prefix+'count-1025-ms-3',prefix+'count-0-ms-300001',prefix+'count-01-ms-3',prefix+'count-1-ms-3-private'];
 assert.deepEqual(outcome(bad).lastKnownTrace,[]);assert.equal(outcome(bad).firstGraphRefusal,null);
 const missing=outcome([prefix+'inventory-inventory',prefix+'held']);assert.deepEqual(missing.firstGraphRefusal,{phase:'inventory',reason:'inventory',compared:null,elapsedMs:null});
});

test('full source fallback keeps only exact baseline, context, render and raw exterior closed stages',()=>{
 const packageSHA='a'.repeat(64),route=['adaptive-filtered-source-crop-baseline','adaptive-filtered-source-crop-mismatch-held','adaptive-filtered-source-full-baseline','adaptive-filtered-source-full-current','adaptive-filtered-source-render','adaptive-filtered-source-full-raw-exterior-held','adaptive-filtered-source-full-private-synthetic-held','adaptive-hook-carrier-held'];
 const out=projectTargetOutcome({stdout:JSON.stringify({stage:'actual-adaptive-preview-held',knownTarget:true,dataset:{renderPath:'direct',adaptivePreviewTrace:JSON.stringify(route)},outward:0,errors:[]}),status:1,packageSHA});
 assert.equal(out.accepted,false);assert.equal(out.saveVerified,false);assert.deepEqual(out.lastKnownTrace,route.filter(x=>!x.includes('private')));assert.doesNotMatch(JSON.stringify(out),/private-synthetic/u);
 const closed=['crop-context-held','crop-render-held','full-context-held','full-render-held','full-mismatch-held'].map(x=>'adaptive-filtered-source-'+x);
 const o=projectTargetOutcome({stdout:JSON.stringify({stage:'actual-adaptive-preview-held',dataset:{adaptivePreviewTrace:JSON.stringify(closed)}}),status:1,packageSHA});assert.deepEqual(o.lastKnownTrace,closed);
});

test('bounded relative readiness poll timing preserves repeated stages without raw or post-terminal fields',()=>{
 const packageSHA='a'.repeat(64),s='adaptive-filtered-source-render',r='adaptive-filtered-source-current',rows=[
 {stage:'preview-live-route',trace:JSON.stringify([s]),elapsedMs:1234},
 {stage:'preview-live-route',trace:JSON.stringify([s,r,'private raw synthetic']),elapsedMs:2345},
 {stage:'preview-live-route',trace:JSON.stringify([s,r,s]),elapsedMs:3456},
 {stage:'preview-live-route',trace:JSON.stringify([s,r,'adaptive-owner-accepted']),elapsedMs:12},
 {stage:'preview-live-route',trace:JSON.stringify([s,'adaptive-target-visible']),elapsedMs:300001},
 {stage:'preview-live-route',trace:JSON.stringify(['private-only']),elapsedMs:4000},
 {stage:'held-target-preview-ready',detail:'assertion-held',readyElapsedMs:75040},
 {stage:'preview-live-route',trace:JSON.stringify(['adaptive-owner-accepted']),elapsedMs:76000},
 {stage:'browser-disconnected'}];
 const out=projectTargetOutcome({stdout:rows.map(x=>JSON.stringify(x)).join('\n'),status:1,packageSHA});
 assert.equal(out.accepted,false);assert.deepEqual(out.timing,{readyElapsedMs:75040,stageFirstObserved:[{stage:s,elapsedMs:1234},{stage:r,elapsedMs:2345}],observations:[{stage:s,elapsedMs:1234},{stage:r,elapsedMs:2345},{stage:s,elapsedMs:3456}]});
 assert.doesNotMatch(JSON.stringify(out.timing),/private|adaptive-owner-accepted|adaptive-target-visible/u);
 const good={stage:'actual-adaptive-preview-accepted',packageSHA,edition:target.edition,targetPage:target.page,knownTarget:true,outward:0,errors:[],readyElapsedMs:4500,dataset:{page:String(target.page),ready:'true',imagesReady:'true',renderPath:'direct',adaptivePreviewTrace:JSON.stringify(['adaptive-owner-accepted','direct-adaptive-committed'])},before:[10,20,'b'.repeat(64)],after:[10,20,'c'.repeat(64)]};
 const positive=projectTargetOutcome({stdout:[rows[0],good].map(x=>JSON.stringify(x)).join('\n'),status:0,packageSHA});assert.equal(positive.accepted,true);assert.equal(positive.timing.readyElapsedMs,4500);assert.deepEqual(positive.timing.observations,[{stage:s,elapsedMs:1234}]);
});

test('extended correctness diagnostic never passes prior strict latency or release gates',()=>{
 const input="let ready=false,last='',deadline=Date.now()+75000;while(Date.now()<deadline){if(snap.ready){ready=true;readyElapsed=observedElapsed();break;}}";
 const extended=extendObservationHarness(input);assert.match(extended,/deadline=Date.now\(\)\+75000,observeDeadline=deadline\+105000/u);assert.match(extended,/while\(Date.now\(\)<observeDeadline\)/u);assert.match(extended,/strict-preview-latency-held/u);assert.throws(()=>extendObservationHarness(input+input));assert.throws(()=>extendObservationHarness('invented'));
 const packageSHA='a'.repeat(64),r={stage:'actual-adaptive-preview-accepted',packageSHA,edition:target.edition,targetPage:target.page,knownTarget:true,outward:0,errors:[],readyElapsedMs:85000,dataset:{page:'5',ready:'true',imagesReady:'true',renderPath:'direct',adaptivePreviewTrace:JSON.stringify(['adaptive-owner-accepted','direct-adaptive-committed'])},before:[10,20,'b'.repeat(64)],after:[10,20,'c'.repeat(64)]};
 const q=projectProofObservation({stdout:JSON.stringify(r),status:0,packageSHA});
 assert.equal(q.actualCorrectnessVerified,true);assert.equal(q.accepted,false);assert.equal(q.saveVerified,false);assert.equal(q.wholeDocumentSemanticAcceptance,false);assert.equal(q.priorStrict75sHeld,true);assert.equal(q.observedLatency,'beyond-strict-75s');
 const early=projectProofObservation({stdout:JSON.stringify({...r,readyElapsedMs:70000}),status:0,packageSHA});assert.equal(early.actualCorrectnessVerified,true);assert.equal(early.accepted,false);assert.equal(early.priorStrict75sHeld,true);
 const held=projectProofObservation({stdout:JSON.stringify({stage:'held-target-preview-ready',readyElapsedMs:180001}),status:1,packageSHA});assert.equal(held.actualCorrectnessVerified,false);assert.equal(held.accepted,false);assert.equal(held.priorStrict75sHeld,true);
});

test('new-build terminal observation never passes and distinguishes prior product latency from current measured latency',()=>{
 const packageSHA='a'.repeat(64),r={stage:'actual-adaptive-preview-accepted',packageSHA,edition:target.edition,targetPage:target.page,knownTarget:true,outward:0,errors:[],readyElapsedMs:81000,dataset:{page:'5',ready:'true',imagesReady:'true',renderPath:'direct',adaptivePreviewTrace:JSON.stringify(['adaptive-owner-accepted','direct-adaptive-committed'])},before:[10,20,'b'.repeat(64)],after:[10,20,'c'.repeat(64)]};
 const q=projectProofObservation({stdout:JSON.stringify(r),status:0,packageSHA,buildObservation:true});assert.equal(q.actualCorrectnessVerified,true);assert.equal(q.accepted,false);assert.equal(q.saveVerified,false);assert.equal(q.wholeDocumentSemanticAcceptance,false);assert.equal(q.sameCandidatePriorStrict75sHeld,false);assert.equal(q.priorStrict75sHeld,true);assert.equal(q.strict75sCurrentStatus,'held-latency');
 const early=projectProofObservation({stdout:JSON.stringify({...r,readyElapsedMs:70000}),status:0,packageSHA,buildObservation:true});assert.equal(early.strict75sCurrentStatus,'observed-correct-within-75s');assert.equal(early.accepted,false);
 const closed=['adaptive-host-context-current','adaptive-owner-host-context-held','adaptive-host-original-sha-held','adaptive-host-prior-delta-held','adaptive-host-terminal-held'];
 const held=projectTargetOutcome({stdout:JSON.stringify({stage:'actual-adaptive-preview-held',dataset:{adaptivePreviewTrace:JSON.stringify([...closed,'adaptive-host-private-synthetic-held'])}}),status:1,packageSHA});assert.deepEqual(held.lastKnownTrace,closed);
});

test('retain only closed exact source and host frame reuse stages, no arbitrary suffix',()=>{
 const route=['adaptive-filtered-source-retained-full-current','adaptive-host-retained-frame-current','adaptive-host-opaque-source-equivalent-current','adaptive-host-retained-frame-current-private'];
 const out=projectTargetOutcome({stdout:JSON.stringify({stage:'actual-adaptive-preview-held',dataset:{adaptivePreviewTrace:JSON.stringify(route)}}),status:1,packageSHA:'a'.repeat(64)});
 assert.deepEqual(out.lastKnownTrace,route.slice(0,3));assert.equal(out.accepted,false);
});
