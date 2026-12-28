import test from 'node:test';import assert from 'node:assert/strict';
import {sameReadinessPage,readinessPageSnapshot,readinessPassPages,projectReadinessPage} from './current-product-qa-readiness-pages.mjs';
test('same current page body and OCR exact, not other page or target changes',()=>{
 const a={body:{1:{source:['a'],target:['b']},2:{source:['x'],target:['y']}},ocr:{1:{source:['s'],target:['t']}}};
 const snap=readinessPageSnapshot(a,1);assert.deepEqual(Object.keys(snap.body),['1']);assert.deepEqual(Object.keys(snap.ocr),['1']);assert.equal(readinessPageSnapshot(a,3),null);assert.equal(sameReadinessPage(snap,a,1),true);
 const b=structuredClone(a);b.body[2].target=['new'];assert.equal(sameReadinessPage(a,b,1),true);
 b.body[1].target=['new'];assert.equal(sameReadinessPage(a,b,1),false);
 assert.equal(sameReadinessPage(a,{...a,ocr:{}},1),false);assert.equal(sameReadinessPage(a,b,3),false);
});
test('only previously unobserved full pages may revisit, no successful repeat',()=>{
 assert.deepEqual(readinessPassPages(4,new Set([1]),new Set([1,2]),1),[3,4]);
 assert.deepEqual(readinessPassPages(4,new Set([1,3]),new Set([1,2,3]),2),[2]);assert.deepEqual(readinessPassPages([13,14,12,1,2],new Set([13,14]),new Set([13,14,12]),2),[12]);
});
test('body-only never full, independently current visual requires all gates, public receipt minimal',()=>{
 const full={schema:'actual-current-preview-canvas-v1',privateGenerationCurrent:true,originalSHA:'private',width:100},base={page:1,frame:full,bodyPaired:true,identityComplete:true,visualObserved:true,early:true,attempt:{stage:'full-current',count:1,elapsedMs:4}};
 assert.equal(projectReadinessPage(base).fullyObserved,true);assert.equal(projectReadinessPage({...base,visualObserved:false}).fullyObserved,false);
 assert.equal(projectReadinessPage({...base,frame:{schema:'actual-current-body-preview-canvas-v1',privateGenerationCurrent:true}}).fullyObserved,false);assert.equal(JSON.stringify(projectReadinessPage(base)).includes('private'),false);assert.equal(Object.hasOwn(projectReadinessPage(base),'width'),false);assert.equal(projectReadinessPage({...base,outward:1}).fullyObserved,false);assert.equal(projectReadinessPage({...base,pageErrors:1}).stage,'app-error-held');assert.equal(projectReadinessPage({...base,pageErrors:1}).fullyObserved,false);assert.equal(projectReadinessPage({...base,attempt:{...base.attempt,firstRefusal:'private raw'}}).firstRefusal,null);assert.equal(projectReadinessPage({...base,attempt:{...base.attempt,firstRefusal:'frame-decode-exception-held'}}).firstRefusal,'frame-decode-exception-held');
});

test('terminal no-raster ledger requires unchanged body, zero actual scan and exact same current original/target/owner pixels',async()=>{
 const {readinessPageDrift,observedNoRasterLedgerOnly,exactSameCurrentPreviewPixels}=await import('./current-product-qa-readiness-pages.mjs');
 const a={body:{1:{source:['a'],target:['譯文']}},ocr:{}},b={...a,ocr:{1:{source:['本頁無可確認的圖中文字。'],target:['本頁無可辨識的點陣圖片。']}}},timing={page:1,scanPasses:0,recognizeCalls:0,dedupedLabelCount:0,dedupedWordCount:0,dedupedCharacterCount:0,commitAt:100};
 assert.equal(readinessPageDrift(a,b,1),'figure-projection-changed');assert.equal(observedNoRasterLedgerOnly(a,b,1,timing),true);assert.equal(observedNoRasterLedgerOnly(a,b,1,{...timing,recognizeCalls:1}),false);assert.equal(observedNoRasterLedgerOnly(a,b,1,{...timing,commitAt:null}),false);
 const changed={...b,body:{1:{source:['a'],target:['新譯']}}};assert.equal(readinessPageDrift(a,changed,1),'body-projection-changed');assert.equal(observedNoRasterLedgerOnly(a,changed,1,timing),false);assert.equal(observedNoRasterLedgerOnly(a,{...a,ocr:{1:{source:['real'],target:['圖字']}}},1,timing),false);
 const first={schema:'actual-current-preview-canvas-v1',route:'direct',width:10,height:10,originalSHA:'a'.repeat(64),targetSHA:'b'.repeat(64),changedPixels:5,privateGenerationCurrent:true,adaptive:{rows:[{ordinal:0}]}};
 assert.equal(exactSameCurrentPreviewPixels(first,{...first}),true);for(const bad of [{...first,targetSHA:'c'.repeat(64)},{...first,originalSHA:'c'.repeat(64)},{...first,privateGenerationCurrent:false},{...first,adaptive:{rows:[]}}])assert.equal(exactSameCurrentPreviewPixels(first,bad),false);
});

test('terminal identical-frame readback never begins a later step or credits late result beyond same absolute deadline',async()=>{
 const {reobserveBeforeReadinessDeadline}=await import('./current-product-qa-readiness-pages.mjs');
 for(const expire of [0,1,2,3,4]){
  let now=expire===0?100:0,calls=[];
  const step=n=>async()=>{calls.push(n);if(expire===n)now=100;return {};};
  const result=await reobserveBeforeReadinessDeadline({deadline:100,clock:()=>now,readBefore:step(1),readFrame:step(2),readAfter:step(3)});
  assert.deepEqual(calls,Array.from({length:Math.min(expire,3)},(_,i)=>i+1));assert.equal(!!result,expire===4);
 }
});

test('observed concrete body, figure or actual frame drift irreversibly retires previous selected frame despite restored terminal data',async()=>{
 const {retireReadinessFrame,readinessPageDrift}=await import('./current-product-qa-readiness-pages.mjs'),prior={body:{1:{source:['a'],target:['譯文']}},ocr:{}};
 for(const drift of ['body-projection-changed','figure-projection-changed','same-paint-reobserve-held']){
  const frame={receipt:{schema:'actual-current-preview-canvas-v1',privateGenerationCurrent:true,originalSHA:'private'}},frames=new Map([[1,frame]]),entry={stage:'full-current',sameFrameReobserved:true};
  assert.equal(retireReadinessFrame(frames,1,entry,drift),true);assert.equal(readinessPageDrift(prior,structuredClone(prior),1),null);
  assert.equal(frames.has(1),false);assert.equal(entry.stage,drift);assert.equal(entry.sameFrameReobserved,false);
 }
});

test('independent native-only source covers all actual original ink and never pretends source OCR',async()=>{
 const {captureNativeOnlyVisualSource,observeNativeOnlyVisualSource}=await import('./current-product-qa-native-only-visual.mjs'),view={width:20,height:20,convertToViewportPoint:(x,y)=>[x,20-y]},items=[{str:'A',transform:[3,0,0,3,3,12],width:3,height:3},{str:'B',transform:[3,0,0,3,10,5],width:3,height:3}],inv={needsQuickScan:false,nativeDecorationCount:1},opts={items,viewport:view,inventory:inv,isDecorationOnly:x=>x===inv,expected:{items:2,chars:2,decorations:1}};
 const token=captureNativeOnlyVisualSource(opts);assert.ok(token);const frame={width:20,height:20,pixels:Buffer.alloc(20*20*3,255)};frame.pixels.fill(0,(7*20+4)*3,(7*20+4)*3+3);frame.pixels.fill(0,(14*20+11)*3,(14*20+11)*3+3);
 const q=observeNativeOnlyVisualSource(token,frame);assert.ok(q?.proof.allSourceInkCovered);assert.equal(q.proof.sourceOCR,false);assert.ok(q.lines.every(x=>x.confidence===null));
 const outside={...frame,pixels:Buffer.from(frame.pixels)};outside.pixels[0]=0;assert.equal(observeNativeOnlyVisualSource(token,outside),null);assert.equal(observeNativeOnlyVisualSource(token,{...frame,width:21}),null);assert.equal(captureNativeOnlyVisualSource({...opts,inventory:{...inv}}),null);
});

test('native source method cannot grant independent visual without actual target OCR or exact selected original proof',async()=>{
 const {previewIndependentVisualObserved}=await import('./current-product-qa-preview.mjs');
 const p={page:1,edition:'00f31ba740ad48291f44630b04535e649f3be106ac801ed7151176736abeb042',frame:{schema:'actual-current-preview-canvas-v1'},visualStatus:'independent-native-source-and-ocr-target-raster-observed',nativeOnlySourceProof:{schema:'independent-native-source-raster-v1',nativeItems:34,nonspaceChars:2348,decorationCount:8,allSourceInkCovered:true,sourceOCR:false},independentVisualRefusal:null,visibleResiduals:[],independentVisualCounts:{sourceVisualLines:34,targetVisualLines:10,literalVisual:10,unmatchedVisual:22,sameTextChangedPixels:2}};
 assert.equal(previewIndependentVisualObserved(p),true);
 for(const bad of [{...p,page:2},{...p,edition:'a'.repeat(64)},{...p,independentVisualRefusal:'target-ocr-held'},{...p,nativeOnlySourceProof:{...p.nativeOnlySourceProof,sourceOCR:true}},{...p,nativeOnlySourceProof:{...p.nativeOnlySourceProof,allSourceInkCovered:false}},{...p,independentVisualCounts:{...p.independentVisualCounts,targetVisualLines:null}}])assert.equal(previewIndependentVisualObserved(bad),false);
});
