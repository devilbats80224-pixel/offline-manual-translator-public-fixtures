import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {captureCurrentPreviewFrame,decodePreviewPair,previewPpm,projectPreviewAssociation,paragraphObserverMemoryPolicy,previewFrameRefusal,validatePreviewRefusal,previewIndependentVisualObserved} from './current-product-qa-preview.mjs';
const sha=x=>createHash('sha256').update(x).digest('hex');
test('actual Preview-only receipt independently checks current opaque frame hashes, does not imply Save or Chinese identity',()=>{
 const a=Buffer.from([255,255,255,255,255,255,255,255]),b=Buffer.from([0,0,0,255,255,255,255,255]);
 const raw={w:2,h:1,route:'direct',originalSHA:sha(a),targetSHA:sha(b),original:a.toString('base64'),target:b.toString('base64')};
 const pair=decodePreviewPair(raw);assert.ok(pair);assert.equal(pair.receipt.changedPixels,1);assert.equal(pair.receipt.saveVerified,false);assert.equal(pair.receipt.privateGenerationCurrent,true);
 assert.equal(previewPpm(pair.source).length,17);assert.equal(decodePreviewPair({...raw,targetSHA:sha(a)}),null);
 const bad=Buffer.from(b);bad[3]=254;assert.equal(decodePreviewPair({...raw,target:bad.toString('base64'),targetSHA:sha(bad)}),null);
 assert.equal(decodePreviewPair({...raw,route:'foreign'}),null);
});
test('current product frame witness is required and cannot be synthesized by a missing or mismatched stage receipt',async()=>{
 const data=new Uint8ClampedArray([255,255,255,255]),canvas=()=>({width:1,height:1,isConnected:true,getContext:()=>({getImageData:()=>({data:data.slice()})})}),a=canvas(),b=canvas();
 const edition='a'.repeat(64),proof={schema:'current-preview-frame-v1',edition,page:1,width:1,height:1,current:true},stage={dataset:{renderPath:'direct'},dispatchEvent(){this.dataset.previewFrameObservation=JSON.stringify(proof);}};
 const original=globalThis.document;globalThis.document={getElementById:id=>({'pdf-compare-stage':stage,'pdf-compare-before':a,'pdf-compare-after':b}[id])};
 try{assert.ok(await captureCurrentPreviewFrame({edition,page:1}));proof.current=false;assert.equal(await captureCurrentPreviewFrame({edition,page:1}),null);assert.deepEqual(await captureCurrentPreviewFrame({edition,page:1,diagnostic:true}),{held:'frame-generation-held'});proof.current=true;proof.page=2;assert.equal(await captureCurrentPreviewFrame({edition,page:1}),null);}finally{globalThis.document=original;}
});

test('418 exact verified static seed target hashes are actual baseline/readback, never new promotion; SOP stays isolated',()=>{
 const edition='b'.repeat(64),seeds=Array.from({length:418},(_,i)=>({key:sha(String(i)),translation:'核對'+i,targetSHA:sha('核對'+i)})),rows=seeds.map(({key,targetSHA})=>({key,targetSHA})),before={records:0,revision:2,memoryRows:rows},after={records:1,revision:3,memoryRows:[...rows,{key:sha('new'),targetSHA:sha('新譯文')}]},terminal={edition,historySaved:true};
 const result=projectPreviewAssociation({mode:'ordinary',edition,seeds,before,after,terminal});assert.equal(result.seedReadbackCount,418);assert.equal(result.newUnverifiedCount,1);assert.equal(result.automaticPromotion,false);
 assert.equal(projectPreviewAssociation({mode:'ordinary',edition,seeds,before,after:{...after,memoryRows:after.memoryRows.slice(1)},terminal}),null);
 assert.equal(projectPreviewAssociation({mode:'ordinary',edition,seeds,before:{...before,memoryRows:rows.map((r,i)=>i? r:{...r,targetSHA:sha('wrong')})},after,terminal}),null);
 const empty={records:0,revision:null,memoryRows:[]};assert.equal(projectPreviewAssociation({mode:'sop',edition,seeds:[],before:empty,after:empty,terminal:{edition,historySaved:false}}).seedReadbackCount,0);
 assert.equal(projectPreviewAssociation({mode:'sop',edition,seeds:[],before:empty,after,terminal:{edition,historySaved:false}}),null);
});

test('SOP paragraph proof uses actual disabled memory plus zero durable stores, ordinary gate unchanged',()=>{
 const edition='b'.repeat(64),empty={records:0,revision:null,memoryRows:[]},terminal={edition,historySaved:false};
 const sop={previewOnly:true,mode:'sop',memoryEnabled:false,edition,seeds:[],before:empty,after:empty,terminal};
 assert.equal(paragraphObserverMemoryPolicy(sop),true);
 for(const bad of [
  {memoryEnabled:true},{memoryEnabled:undefined},{mode:'foreign'},{seeds:[{key:sha('seed')}]},
  {before:{...empty,records:1}},{after:{...empty,records:1}},
  {after:{...empty,memoryRows:[{key:sha('key'),targetSHA:sha('target')}]}},
  {terminal:{edition,historySaved:true}},{terminal:{edition:'c'.repeat(64),historySaved:false}},{after:null}
 ])assert.equal(paragraphObserverMemoryPolicy({...sop,...bad}),false);
 assert.equal(paragraphObserverMemoryPolicy({...sop,mode:'ordinary',memoryEnabled:true}),true);
 assert.equal(paragraphObserverMemoryPolicy({...sop,mode:'ordinary'}),false);
 assert.equal(paragraphObserverMemoryPolicy({...sop,previewOnly:false,memoryEnabled:true}),true);
 assert.equal(paragraphObserverMemoryPolicy({...sop,previewOnly:false}),false);
});

test('closed preview frame/OCR stages preserve hold and reject unknown diagnostics',()=>{
 assert.equal(previewFrameRefusal({held:'raw-exception'}),'frame-decode-held');
 assert.equal(previewFrameRefusal({held:'frame-generation-held'}),'frame-generation-held');
 assert.equal(validatePreviewRefusal({frame:{schema:'actual-current-preview-held-v1',stage:'frame-generation-held'},independentVisualRefusal:null}),true);
 assert.equal(validatePreviewRefusal({frame:{schema:'actual-current-preview-held-v1',stage:'raw'},independentVisualRefusal:null}),false);
 assert.equal(validatePreviewRefusal({frame:{schema:'actual-current-preview-held-v1',stage:'frame-generation-held'},independentVisualRefusal:'source-ocr-held'}),false);
 assert.equal(validatePreviewRefusal({frame:{schema:'actual-current-preview-canvas-v1'},independentVisualRefusal:'target-ocr-held'}),true);
 assert.equal(validatePreviewRefusal({frame:{schema:'actual-current-preview-canvas-v1'},independentVisualRefusal:'raw-exception'}),false);
});

test('paired current frame alone cannot make a held independent visual sample complete',()=>{
 const ready={frame:{schema:'actual-current-preview-canvas-v1'},visualStatus:'independent-ocr-and-raster-observed',independentVisualRefusal:null,independentVisualCounts:{sourceVisualLines:3,targetVisualLines:2,unmatchedVisual:1,literalVisual:1,sameTextChangedPixels:1},visibleResiduals:[]};
 assert.equal(previewIndependentVisualObserved(ready),true);
 for(const bad of [{visualStatus:'not-observed'},{visualStatus:'geometry-mismatch'},{independentVisualRefusal:'source-ocr-held'},{independentVisualRefusal:'target-ocr-held'},{independentVisualRefusal:'raster-comparison-held'},{independentVisualRefusal:'graphic-observation-held'},{independentVisualCounts:null},{independentVisualCounts:{...ready.independentVisualCounts,sourceVisualLines:4}},{frame:{schema:'actual-current-preview-held-v1'}},{visibleResiduals:[{}]}])assert.equal(previewIndependentVisualObserved({...ready,...bad}),false);
 assert.equal(previewIndependentVisualObserved({...ready,independentVisualCounts:{...ready.independentVisualCounts,sourceVisualLines:4},visibleResiduals:[{}]}),true);
});
