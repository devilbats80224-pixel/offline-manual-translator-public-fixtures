import {NATIVE_UI_PREVIEW_PHASES,projectNativeUiPreviewPhase,projectProgressivePreviewStage,projectDamagedGroupFrame,validateDamagedPreviewPlacement,PREVIEW_DAMAGE_VISIBLE_TRACE_VOCABULARY,PREVIEW_DAMAGE_AUTHORED_TRACE_VOCABULARY,PREVIEW_DAMAGE_ADAPTIVE_FLOW_TRACE_VOCABULARY,PREVIEW_DAMAGE_LAYER_TRACE_VOCABULARY,PREVIEW_DAMAGE_MERGE_TRACE_VOCABULARY,PREVIEW_NATIVE_RASTER_LABEL_TRACE_VOCABULARY,PREVIEW_PRIMARY_NATIVE_REPROOF_TRACE,PREVIEW_RETAINED_HEADING_TRACE_VOCABULARY,PREVIEW_RETAINED_VECTOR_REFUSAL_TRACE_VOCABULARY,PREVIEW_OPTICAL_GRAPH_REFUSAL_TRACE_VOCABULARY} from './current-product-qa-preview.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {captureCurrentPreviewFrame,decodePreviewPair,previewPpm,projectPreviewAssociation,paragraphObserverMemoryPolicy,previewFrameRefusal,validatePreviewRefusal,previewIndependentVisualObserved,projectAdaptiveGroupFrame,projectCornellReviewedTarget,projectPreviewAdaptiveTrace,validatePreviewAdaptiveTrace,PREVIEW_ADAPTIVE_TRACE_VOCABULARY,projectPreviewMainRelations,validatePreviewMainRelations,projectTelReviewedTarget} from './current-product-qa-preview.mjs';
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

test('Cornell exact whole group physical witness is distinct from current pixel change; foreign/stale/partial held',()=>{
 const edition='00f31ba740ad48291f44630b04535e649f3be106ac801ed7151176736abeb042',targetPin={page:6,members:[7,8],sourceSHA:'1edce077d8e8ae0d4f8de2c5f238723fee981793966f000c009c47decf46b9c1',targetSHA:'292dd9f922ebf2b373ead505c02874402fa2d22bc7133884c9a41ab273b7dc9e'};
 const g={role:'reviewed-native-paragraph-v1',members:[6,7],sourceSHA:targetPin.sourceSHA,targetSHA:targetPin.targetSHA,geometrySha:sha('geometry'),beforeRegionSha:sha('before'),afterRegionSha:sha('after'),changedPixels:3,sourceLines:9,targetLines:3,kind:'adaptive-reviewed-paragraph-region',previewOnly:true,saveVerified:false},group={schema:'adaptive-reviewed-paragraph-preview-placement-v1',edition,page:6,groups:[g]};
 const evidence=projectAdaptiveGroupFrame(group,{w:4,h:4,edition,page:6});assert.equal(evidence,group);
 for(const bad of [{...group,page:7},{...group,groups:[g,g]},{...group,groups:[{...g,members:[7,6]}]},{...group,groups:[{...g,saveVerified:true}]},{...group,groups:[{...g,geometrySha:'raw'}]}])assert.equal(projectAdaptiveGroupFrame(bad,{w:4,h:4,edition,page:6}),null);
 const pages=Array.from({length:14},(_,i)=>({edition,page:i+1,frame:{schema:'actual-current-preview-canvas-v1',width:4,height:4,originalSHA:sha('before frame'),targetSHA:sha('after frame'),changedPixels:3,privateGenerationCurrent:true,...(i===5?{adaptiveGroups:group}:{})},visualStatus:'independent-ocr-and-raster-observed',independentVisualRefusal:null,independentVisualCounts:{sourceVisualLines:0,targetVisualLines:0,unmatchedVisual:0,literalVisual:0,sameTextChangedPixels:0},visibleResiduals:[]}));
 const pins=[{page:6,members:[3,4],sourceSHA:'465c20450a8c89963b4e1fe31596bd59ad583b3196414c5ddcca8989d7457fdf',targetSHA:'cce0cfce794ea4d8004c8c976bbfdb90a4abaffde1b5fd53cdfaeecaba0b700c'},{page:12,members:[6,7],sourceSHA:'23f12ecfc919ca36a59c4449ac10ce1237af029d961573589bce29c4691565ac',targetSHA:'32bceef62229eda41d59e6bd884054cf754a0058cb2171548a7c4af8edf4c3ea'},targetPin];
 const d={id:'asml-cornell-stepper-training',mode:'ordinary',sourceSha:edition,pages:14,saveVerified:false,wholeDocumentSemanticAcceptance:false,observationsComplete:true,outward:0,previewPages:pages,nativeParagraphs:{rows:pins.map((q,i)=>({...q,members:q.members.map(ordinal=>({page:q.page,ordinal})),status:'whole-reading-screened',automaticPromotion:false,placementAcceptance:'unknown',...(i===2?{priorReviewedParagraphRole:'reviewed-native-paragraph-v1'}:{})}))}};
 let proof=projectCornellReviewedTarget(d);assert.equal(proof.semanticGroupsCurrent,true);assert.equal(proof.physicalGroupCurrent,true);assert.equal(proof.pagesCurrent,true);assert.equal(proof.saveVerified,false);
 delete pages[5].frame.adaptiveGroups;proof=projectCornellReviewedTarget(d);assert.equal(proof.semanticGroupsCurrent,true);assert.equal(proof.physicalGroupCurrent,false);
 pages[5].frame.adaptiveGroups=group;d.nativeParagraphs.rows[0].targetSHA=sha('foreign');assert.equal(projectCornellReviewedTarget(d).semanticGroupsCurrent,false);
});

test('current-generation trace is finite evidence only, never arbitrary raw diagnostic',()=>{
 const stages=['cover-selected','adaptive-cover-group-records-current','adaptive-cover-group-selected','adaptive-cover-group-approved-role-held','adaptive-group-hook-enter','adaptive-group-source-union-held','adaptive-group-source-binding-held','adaptive-group-source-held','ordinary-primary-source-protected-overlap-held'];
 assert.equal(PREVIEW_DAMAGE_VISIBLE_TRACE_VOCABULARY.length,13);assert.equal(PREVIEW_DAMAGE_AUTHORED_TRACE_VOCABULARY.length,15);assert.ok(PREVIEW_ADAPTIVE_TRACE_VOCABULARY.filter(x=>!PREVIEW_DAMAGE_VISIBLE_TRACE_VOCABULARY.includes(x)&&!PREVIEW_DAMAGE_AUTHORED_TRACE_VOCABULARY.includes(x)&&!PREVIEW_DAMAGE_ADAPTIVE_FLOW_TRACE_VOCABULARY.includes(x)&&!PREVIEW_DAMAGE_LAYER_TRACE_VOCABULARY.includes(x)&&!PREVIEW_DAMAGE_MERGE_TRACE_VOCABULARY.includes(x)&&!PREVIEW_NATIVE_RASTER_LABEL_TRACE_VOCABULARY.includes(x)&&!PREVIEW_PRIMARY_NATIVE_REPROOF_TRACE.includes(x)&&!PREVIEW_RETAINED_HEADING_TRACE_VOCABULARY.includes(x)&&!PREVIEW_RETAINED_VECTOR_REFUSAL_TRACE_VOCABULARY.includes(x)&&!PREVIEW_OPTICAL_GRAPH_REFUSAL_TRACE_VOCABULARY.includes(x)).length<=512);
 assert.ok(stages.every(s=>PREVIEW_ADAPTIVE_TRACE_VOCABULARY.includes(s)));assert.equal(PREVIEW_DAMAGE_ADAPTIVE_FLOW_TRACE_VOCABULARY.length,4);assert.ok(validatePreviewAdaptiveTrace(projectPreviewAdaptiveTrace(PREVIEW_DAMAGE_ADAPTIVE_FLOW_TRACE_VOCABULARY)));assert.equal(projectPreviewAdaptiveTrace(["damaged-preview-adaptive-role-flow-raw-text"]),null);
 const p=projectPreviewAdaptiveTrace(stages);assert.ok(validatePreviewAdaptiveTrace(p));
 assert.equal(projectPreviewAdaptiveTrace([...stages,'raw-unknown-text']),null);
 assert.equal(projectPreviewAdaptiveTrace(Array(49).fill('cover-selected')),null);
 assert.equal(projectPreviewAdaptiveTrace(['ordinary-primary-resource-graph-count-1025-ms-1']),null);
 assert.equal(validatePreviewAdaptiveTrace({...p,traceSHA:sha('foreign')}),false);
});

test('independently enriched damaged main source survives Preview DTO with no physical or store credit',()=>{
 const edition=sha('edition'),source='synthetic damaged �',logical='synthetic recovered',target='核對譯文',p={items:[['item']],geometry:'geometry',logicalCandidateCount:1,logicalSourceProofs:[{ordinal:1,kind:'damaged-ligature',source:logical,originalSource:source,rawIndices:[0],operators:[2]}]};
 const marker={members:[{page:1,ordinal:1,originalSourceSHA:sha(source),logicalSourceSHA:sha(logical)}],sourceSHA:sha(logical),targetSHA:sha(target),role:'reviewed-damaged-logical-reading'};
 const body={1:{source:[source],target:[source]}},v=projectPreviewMainRelations({edition,split:[marker],cross:[],sourcePages:[p],body});
 assert.ok(v);const m=v.groups[0].members[0],raw={kind:'body',ordinal:1,sourceSHA:sha(source),targetSHA:sha(source)};
 const d={sourceSha:edition,pages:1,previewPages:[{page:1,sourceNativeSHA:m.sourceNativeSHA,sourceGeometrySHA:m.sourceGeometrySHA,rows:[raw]}],nativeLogical:{rows:[{page:1,ordinal:1,originalSourceSHA:sha(source),sourceSHA:sha(logical),sourceProofSHA:m.logicalProofSHA,automaticPromotion:false,placementAcceptance:'unknown'}]}};
 assert.equal(validatePreviewMainRelations(v,d),true);assert.equal(v.groups[0].physicalAcceptance,'unknown');assert.equal(v.groups[0].automaticPromotion,false);
 assert.equal(projectPreviewMainRelations({edition,split:[marker],cross:[],sourcePages:[{...p,logicalSourceProofs:[]}],body}),null);
 assert.equal(validatePreviewMainRelations(v,{...d,nativeLogical:{rows:[]}}),false);
 assert.equal(validatePreviewMainRelations(v,{...d,previewPages:[{...d.previewPages[0],rows:[{...raw,targetSHA:sha(target)}]}]}),false);
 assert.equal(validatePreviewMainRelations({...v,indexSHA:sha('wrong')},d),false);
});

test('new TEL exact corrected source + current main caption requires actual independent source proof, not frame change',()=>{
 const edition='74e5101041acbe79c79ffbb571f20b04756fec4f42e5b6223520d47c49321e03',original='4d745a714164f1b46bfa8dccd3c471f32952b3eb781b9fc1d9119f4bf8dd3939',logical='7b68fe5510851da3d89100c569d3265e044d8656d95750c376b7a0972dea7330',target='ade39a88c14e55685a77f58f958227ed7d105394722293b106e8324979f5107b';
 const m={page:1,ordinal:10,sourceNativeSHA:sha('native'),sourceGeometrySHA:sha('geometry'),originalSourceSHA:original,logicalSourceSHA:logical,logicalProofSHA:sha('source-proof')},groups=[{role:'reviewed-damaged-logical-reading',sourceSHA:logical,targetSHA:target,members:[m],mainReadingCurrent:true,physicalAcceptance:'unknown',automaticPromotion:false}];
 const pages=Array.from({length:7},(_,i)=>({page:i+1,edition,sourceNativeSHA:m.sourceNativeSHA,sourceGeometrySHA:m.sourceGeometrySHA,rows:i?[]:[{kind:'body',ordinal:10,sourceSHA:original,targetSHA:original}],frame:{schema:'actual-current-preview-canvas-v1',privateGenerationCurrent:true,originalSHA:sha('before'),targetSHA:sha('after')},visualStatus:'independent-ocr-and-raster-observed',independentVisualRefusal:null,independentVisualCounts:{sourceVisualLines:0,targetVisualLines:0,unmatchedVisual:0,literalVisual:0,sameTextChangedPixels:0},visibleResiduals:[]}));
 const d={id:'tel-oxs-appnote',mode:'ordinary',sourceSha:edition,pages:7,saveVerified:false,wholeDocumentSemanticAcceptance:false,observationsComplete:true,outward:0,previewPages:pages,nativeLogical:{rows:[{page:1,ordinal:10,originalSourceSHA:original,sourceSHA:logical,sourceProofSHA:m.logicalProofSHA,automaticPromotion:false,placementAcceptance:'unknown'}]},previewMainRelations:{schema:'preview-current-main-relations-v1',edition,groups,indexSHA:sha(JSON.stringify(groups)),saveVerified:false,wholeDocumentSemanticAcceptance:false}};
 assert.equal(projectTelReviewedTarget(d).captionCurrent,true);assert.equal(projectTelReviewedTarget(d).pagesCurrent,true);assert.equal(projectTelReviewedTarget(d).physicalAcceptance,'unknown');
 assert.equal(projectTelReviewedTarget({...d,previewMainRelations:null}).captionCurrent,false);
 assert.equal(projectTelReviewedTarget({...d,nativeLogical:{rows:[]}}).captionCurrent,false);
 groups[0].targetSHA=sha('wrong');d.previewMainRelations.indexSHA=sha(JSON.stringify(groups));assert.equal(projectTelReviewedTarget(d).captionCurrent,false);
});

test('damaged owner preview requires current exact main target and independent changed rectangle bytes',async()=>{
 const H=x=>createHash('sha256').update(x).digest('hex'),edition='e'.repeat(64),sourceSHA='a'.repeat(64),targetSHA='b'.repeat(64),source=Buffer.alloc(9,255),target=Buffer.from(source);target[0]=10;target[6]=20;
 const rect=[2,0,3,1],g={ordinal:4,sourceSHA,targetSHA,rects:[rect],beforeRegionSha:H(JSON.stringify([[rect,H(source.subarray(6,9))]])),afterRegionSha:H(JSON.stringify([[rect,H(target.subarray(6,9))]])),changedPixels:1,previewOnly:true,saveVerified:false},v={schema:'reviewed-damaged-preview-placement-v1',edition,page:1,groups:[g]},args={w:3,h:1,source,target};
 assert.deepEqual(projectDamagedGroupFrame(v,args),v);
 assert.equal(projectDamagedGroupFrame({...v,groups:[{...g,changedPixels:2}]},args),null);
 assert.equal(projectDamagedGroupFrame({...v,groups:[{...g,afterRegionSha:'0'.repeat(64)}]},args),null);
 assert.equal(projectDamagedGroupFrame({...v,groups:[g,{...g,ordinal:5}]},args),null);
 const p={page:1,frame:{width:3,height:1}},d={sourceSha:edition,previewMainRelations:{groups:[{role:'reviewed-damaged-logical-reading',targetSHA,members:[{page:1,ordinal:5,originalSourceSHA:sourceSHA}]}]}};
 assert.equal(validateDamagedPreviewPlacement(v,d,p),true);assert.equal(validateDamagedPreviewPlacement({...v,groups:[{...g,targetSHA:'c'.repeat(64)}]},d,p),false);
});

test('measured source support trace preserves only closed geometry digest and bounded pixel counts',()=>{
 const hash='asp-'+'a'.repeat(64),counts='asp-delta-42-0-0-1',reason='adaptive-preview-source-paint-measured-current',p=projectPreviewAdaptiveTrace([hash,counts,reason]);assert.ok(p);assert.equal(validatePreviewAdaptiveTrace(p),true);
 for(const unsafe of ['asp-raw-text','asp-'+'A'.repeat(64),'asp-delta-1440001-0-0-0','asp-delta-01-0-0-0','asp-delta-0-0-0-0-0','adaptive-preview-source-paint-measured-unbounded'])assert.equal(projectPreviewAdaptiveTrace([unsafe]),null);
 assert.equal(PREVIEW_DAMAGE_VISIBLE_TRACE_VOCABULARY.length,13);assert.equal(PREVIEW_DAMAGE_AUTHORED_TRACE_VOCABULARY.length,15);assert.ok(PREVIEW_ADAPTIVE_TRACE_VOCABULARY.filter(x=>!PREVIEW_DAMAGE_VISIBLE_TRACE_VOCABULARY.includes(x)&&!PREVIEW_DAMAGE_AUTHORED_TRACE_VOCABULARY.includes(x)&&!PREVIEW_DAMAGE_ADAPTIVE_FLOW_TRACE_VOCABULARY.includes(x)&&!PREVIEW_DAMAGE_LAYER_TRACE_VOCABULARY.includes(x)&&!PREVIEW_DAMAGE_MERGE_TRACE_VOCABULARY.includes(x)&&!PREVIEW_NATIVE_RASTER_LABEL_TRACE_VOCABULARY.includes(x)&&!PREVIEW_PRIMARY_NATIVE_REPROOF_TRACE.includes(x)&&!PREVIEW_RETAINED_HEADING_TRACE_VOCABULARY.includes(x)&&!PREVIEW_RETAINED_VECTOR_REFUSAL_TRACE_VOCABULARY.includes(x)&&!PREVIEW_OPTICAL_GRAPH_REFUSAL_TRACE_VOCABULARY.includes(x)).length<=512);
});

test('progressive preview stage is passive and never promotes incomplete or stale page',async()=>{
 const {projectProgressivePreviewStage}=await import('./current-product-qa-preview.mjs');
 const stage={page:1,committedPage:1,ready:true,imagesReady:true,updating:false,trace:['damaged-preview-omission-original-transcript','untrusted raw source']};
 const actual=projectProgressivePreviewStage(stage,7);
 assert.equal(actual.eligible,true);assert.equal(actual.provisionalEligible,false);assert.equal(actual.observationalOnly,true);assert.deepEqual(actual.adaptiveTrace.stages,['damaged-preview-omission-original-transcript']);
 for(const change of [{imagesReady:false},{ready:false},{updating:true},{committedPage:2},{committedPage:null}])assert.equal(projectProgressivePreviewStage({...stage,...change},7).eligible,false);
 assert.equal(projectProgressivePreviewStage({...stage,page:8},7),null);
 assert.equal(projectProgressivePreviewStage({...stage,trace:[{}]},7),null);
});

test('provisional current frame is observational hash only, never a completed preview',async()=>{
 const {projectProgressivePreviewStage,projectProvisionalPreview}=await import('./current-product-qa-preview.mjs');
 const stage={page:1,committedPage:1,ready:true,imagesReady:false,updating:false,nativeProofDeferred:true,trace:[]},p=projectProgressivePreviewStage(stage,7);
 assert.equal(p.provisionalEligible,true);assert.equal(p.eligible,false);assert.equal(projectProgressivePreviewStage({...stage,imagesReady:true},7).eligible,false);
 for(const change of [{updating:true},{nativeProofDeferred:false},{committedPage:2},{ready:false}])assert.equal(projectProgressivePreviewStage({...stage,...change},7).provisionalEligible,false);
 const edition='a'.repeat(64),frame={schema:'actual-current-provisional-preview-v1',edition,page:1,width:928,height:1200,route:'direct',originalSHA:'b'.repeat(64),targetSHA:'c'.repeat(64),current:true,imagesReady:false,nativeProofDeferred:true,observationalOnly:true,semanticAcceptance:'unknown',saveVerified:false,wholeDocumentSemanticAcceptance:false};
 assert.deepEqual(projectProvisionalPreview(frame,{edition,page:1}),frame);
 for(const change of [{current:false},{imageReady:true},{imagesReady:true},{nativeProofDeferred:false},{semanticAcceptance:'accepted'},{wholeDocumentSemanticAcceptance:true},{saveVerified:true},{targetSHA:'raw private payload'},{width:2000},{edition:'d'.repeat(64)}])assert.equal(projectProvisionalPreview({...frame,...change},{edition,page:1}),null);
});

test('ordinary adaptive frame binds exact current owner source and target, no group credit or aggregate page completion',async()=>{
 const {projectAdaptiveOwnerFrame,validateAdaptivePreviewPlacement}=await import('./current-product-qa-preview.mjs');
 const edition='e'.repeat(64),g={ordinal:4,sourceSha:'a'.repeat(64),targetSha:'b'.repeat(64),anchorSha:'c'.repeat(64),geometrySha:'d'.repeat(64),beforeRegionSha:'0'.repeat(64),afterRegionSha:'1'.repeat(64),changedPixels:5,sourceLines:5,targetLines:4,kind:'adaptive-owner-region',previewOnly:true,saveVerified:false},value={schema:'adaptive-owner-preview-placement-v1',edition,page:3,rows:[g]};
 const page={edition,page:3,frame:{schema:'actual-current-preview-canvas-v1',width:10,height:10,changedPixels:6,privateGenerationCurrent:true},rows:[{kind:'body',ordinal:5,sourceSHA:g.sourceSha,targetSHA:g.targetSha}]},doc={sourceSha:edition};
 assert.deepEqual(projectAdaptiveOwnerFrame(value,{w:10,h:10,edition,page:3}),value);assert.equal(validateAdaptivePreviewPlacement(value,doc,page),true);
 for(const bad of [{...value,page:4},{...value,rows:[g,g]},{...value,rows:[{...g,targetSha:g.sourceSha}]},{...value,rows:[{...g,saveVerified:true}]},{...value,rows:[{...g,anchorSha:'raw'}]}])assert.equal(validateAdaptivePreviewPlacement(bad,doc,page),false);
 for(const bad of [{...page,rows:[{...page.rows[0],targetSHA:'3'.repeat(64)}]},{...page,rows:[{...page.rows[0],ordinal:4}]},{...page,frame:{...page.frame,changedPixels:4}},{...page,frame:{...page.frame,adaptiveGroups:{groups:[{members:[4,5]}]}}},{...page,frame:{...page.frame,privateGenerationCurrent:false}}])assert.equal(validateAdaptivePreviewPlacement(value,doc,bad),false);
 assert.equal(validateAdaptivePreviewPlacement(undefined,doc,page),true);
});

test('passive OCR timing returns only bounded current page numeric observations, no source content or acceptance',async()=>{
 const {readOcrPipelineObservation}=await import('./current-product-qa-preview.mjs');
 const times=['scanAt','scanLastAt','sourceReadyAt','sourceReadyLastAt','recognizeAt','recognizeLastAt','recognizeDoneAt','consumeAt','consumeLastAt','consumeDoneAt','commitAt','previewAt','previewLastAt','previewDoneAt'];
 const numbers=['scanPasses','renderMs','cropRenderMs','recognizeCalls','recognizeCompleted','recognizeMs','ownerCheckMs','consumeMs','readingMs','commitMs','previewAttempts','previewMs'];
 const row=Object.assign({page:1},Object.fromEntries(times.map(k=>[k,null])),Object.fromEntries(numbers.map(k=>[k,0])),{scanAt:2,sourceReadyAt:20,recognizeCalls:2,recognizeCompleted:1,recognizeMs:7});
 const raw={timing:{schema:'ocr-pipeline-timing-v1',rows:[row]},lanes:1,work:{wholeImage:1,suspectCrop:0,imageCrop:1,other:0,completed:1},phases:[['crop-render',1,1,2,400,20],null]};
 const result=readOcrPipelineObservation({pages:7,raw});assert.equal(result.timing.rows[0].recognizeMs,7);assert.equal(result.phases[0][0],'crop-render');assert.equal(result.work.completed,1);assert.equal(result.lanes,1);assert.equal(result.cropReuseHits,null);assert.equal(readOcrPipelineObservation({pages:7,raw:{...raw,cropReuseHits:4}}).cropReuseHits,4);assert.equal(readOcrPipelineObservation({pages:7,raw:{...raw,cropReuseHits:'source'}}).cropReuseHits,null);
 for(const bad of [{...row,raw:'SECRET'}, {...row,page:8},{...row,recognizeDoneAt:'SECRET'},{...row,recognizeCompleted:3},{...row,previewMs:-1}]){
  assert.equal(readOcrPipelineObservation({pages:7,raw:{...raw,timing:{...raw.timing,rows:[bad]}}}).timing,null);
 }
 const unsafe=readOcrPipelineObservation({pages:7,raw:{...raw,phases:[['secret raw text',1,1,2,400,20],null],work:{...raw.work,source:'secret'}}});assert.equal(unsafe.work,null);assert.deepEqual(unsafe.phases,[null,null]);
});

test('pending selected page trace remains separate from previous page committed frame; unknown detail omitted',async()=>{
 const {projectSelectedPreviewAttempt}=await import('./current-product-qa-preview.mjs');
 const value={page:3,tracePage:3,committedPage:2,ready:true,imagesReady:true,updating:true,nativeProofDeferred:false,trace:['damaged-preview-visible','damaged-preview-visible-damaged-punctuation-held','damaged-preview-authored-actual-graph','untrusted-source-text']};
 const result=projectSelectedPreviewAttempt({page:3,pages:7,elapsedMs:120001,completed:false,value});
 assert.equal(result.completed,false);assert.equal(result.status,'observed');assert.equal(result.stage.committedPage,2);assert.equal(result.stage.eligible,false);assert.equal(result.saveVerified,false);assert.deepEqual(result.stage.adaptiveTrace.stages,['damaged-preview-visible','damaged-preview-visible-damaged-punctuation-held','damaged-preview-authored-actual-graph']);
 assert.equal(projectSelectedPreviewAttempt({page:3,pages:7,elapsedMs:120001,completed:true,value}),null);
 const oldTrace=projectSelectedPreviewAttempt({page:3,pages:7,elapsedMs:120001,completed:false,value:{...value,tracePage:2}});assert.equal(oldTrace.traceCurrent,false);assert.deepEqual(oldTrace.stage.adaptiveTrace.stages,[]);
 const stale=projectSelectedPreviewAttempt({page:3,pages:7,elapsedMs:120001,completed:false,value:{...value,page:2}});assert.equal(stale.status,'unavailable');assert.equal(stale.stage,null);
 const ready=projectSelectedPreviewAttempt({page:3,pages:7,elapsedMs:500,completed:true,value:{...value,committedPage:3,updating:false}});assert.equal(ready.stage.eligible,true);assert.equal(ready.observationalOnly,true);
});

test('current body-only actual frame is independently sampled but never satisfies full image-ready observation',async()=>{
 const edition='a'.repeat(64),rgba=Uint8ClampedArray.of(255,255,255,255),a={width:1,height:1,isConnected:true,getContext:()=>({getImageData:()=>({data:rgba.slice()})})},b={...a},proof={schema:'current-body-preview-frame-v1',edition,page:1,width:1,height:1,current:true,nativeBodyOnly:true,imagesReady:false},stage={dataset:{renderPath:'direct',nativeBodyOnly:'true',imagesReady:'false'},dispatchEvent(){this.dataset.bodyPreviewFrameObservation=JSON.stringify(proof);}};
 const old=globalThis.document;globalThis.document={getElementById:id=>({'pdf-compare-stage':stage,'pdf-compare-before':a,'pdf-compare-after':b}[id])};
 try{const received=await captureCurrentPreviewFrame({edition,page:1,bodyOnly:true});assert.ok(received);const result=decodePreviewPair(received);assert.equal(result.receipt.schema,'actual-current-body-preview-canvas-v1');assert.equal(result.receipt.imagesReady,false);assert.equal(result.receipt.saveVerified,false);assert.equal(await captureCurrentPreviewFrame({edition,page:1}),null);proof.imagesReady=true;assert.equal(await captureCurrentPreviewFrame({edition,page:1,bodyOnly:true}),null);proof.imagesReady=false;stage.dataset.nativeBodyOnly='false';assert.equal(await captureCurrentPreviewFrame({edition,page:1,bodyOnly:true}),null);}finally{globalThis.document=old;}
});

test('new exact glyph layer trace vocabulary is separately bounded and never arbitrary raw',()=>{assert.equal(PREVIEW_DAMAGE_LAYER_TRACE_VOCABULARY.length,34);assert.ok(validatePreviewAdaptiveTrace(projectPreviewAdaptiveTrace(PREVIEW_DAMAGE_LAYER_TRACE_VOCABULARY)));assert.equal(projectPreviewAdaptiveTrace(['damaged-preview-direct-canvas-layer-private']),null);});
test('closed host phase capture and retained body during distinct figure update are observational only',()=>{
 const event={page:2,ticket:3,phase:'ui-direct-export-start',at:1000};
 assert.deepEqual(projectNativeUiPreviewPhase(event,7),event);
 for(const bad of [{...event,phase:'arbitrary source'},{...event,page:8},{...event,ticket:0},{...event,at:-1},{...event,text:'not permitted'},Object.assign(Object.create(null),event)])assert.equal(projectNativeUiPreviewPhase(bad,7),null);
 assert.ok(NATIVE_UI_PREVIEW_PHASES.includes('ui-frame-mounted'));assert.ok(NATIVE_UI_PREVIEW_PHASES.includes('ui-completion-audit-end'));
 const value={page:2,committedPage:2,ready:true,imagesReady:false,updating:true,nativeBodyOnly:true,nativeProofDeferred:false,trace:[]};
 const result=projectProgressivePreviewStage(value,7);assert.equal(result.bodyOnlyEligible,true);assert.equal(result.eligible,false);assert.equal(result.observationalOnly,true);
 assert.equal(projectProgressivePreviewStage({...value,committedPage:1},7).bodyOnlyEligible,false);
 assert.equal(projectProgressivePreviewStage({...value,imagesReady:true},7).eligible,false);
 assert.equal(projectProgressivePreviewStage({...value,nativeProofDeferred:true},7).bodyOnlyEligible,false);
 for(const stage of ['damaged-preview-direct-canvas-layer-authored-opaque-color-held','damaged-preview-direct-canvas-layer-authored-white-edge-held','damaged-preview-direct-canvas-compositor-scope-overlap-ink','damaged-preview-direct-canvas-glyph-layer-independent-alpha-held'])assert.ok(projectPreviewAdaptiveTrace([stage]));
});

test('actual layout inner phases are bounded diagnostic only',()=>{const names=['ui-layout-enter', 'ui-layout-host-admitted', 'ui-layout-legacy-start', 'ui-layout-legacy-end', 'ui-layout-admission-end', 'ui-layout-compose-start', 'ui-layout-original-ready', 'ui-layout-ordinary-start', 'ui-layout-ordinary-end', 'ui-layout-adaptive-filter-pending-enter', 'ui-layout-adaptive-filter-pending-return', 'ui-layout-adaptive-filter-cover-enter', 'ui-layout-adaptive-filter-cover-return', 'ui-layout-damaged-prepare-start', 'ui-layout-damaged-prepare-end', 'ui-layout-damaged-merge-start', 'ui-layout-damaged-merge-end', 'ui-layout-compose-end','ui-layout-damage-intent-start','ui-layout-damage-intent-end','ui-layout-damage-source-start','ui-layout-damage-source-end','ui-layout-damage-omission-start','ui-layout-damage-omission-end','ui-layout-damage-carrier-start','ui-layout-damage-carrier-end','ui-layout-damage-style','ui-layout-damage-fit','ui-layout-damage-flow-original','ui-layout-damage-flow-clean','ui-layout-damage-flow-plan','ui-layout-damage-flow-current','ui-layout-damage-visible','ui-layout-damage-layer','ui-layout-damage-layer-current'];for(const phase of names){const e={page:2,ticket:1,phase,at:1000};assert.deepEqual(projectNativeUiPreviewPhase(e,7),e);}assert.equal(projectNativeUiPreviewPhase({page:2,ticket:1,phase:'ui-layout-untrusted',at:1000},7),null);});

test('exact retained merge rejection vocabulary remains closed and observational',()=>{assert.deepEqual(PREVIEW_DAMAGE_MERGE_TRACE_VOCABULARY,['merge-input-held', 'merge-current-held', 'merge-scope-held', 'merge-frame-held', 'merge-original-proof-held', 'merge-base-delta-held', 'merge-protected-delta-held', 'merge-empty-delta-held', 'merge-region-shape-held', 'merge-region-overlap-ink-held', 'merge-region-prior-held', 'merge-region-exterior-held', 'merge-region-current-held', 'merge-post-commit-held', 'merge-terminal-held', 'merge-exception-held'].map(s=>'damaged-preview-'+s));});


test('typed decode refusal names the first exact opaque transport failure without credit',()=>{
 const a=Buffer.from([255,255,255,255]),raw={w:1,h:1,route:'direct',originalSHA:sha(a),targetSHA:sha(a),original:a.toString('base64'),target:a.toString('base64')};
 const bad=Buffer.from([255,255,255,254]);
 for(const [input,expected] of [[{...raw,w:0},'frame-decode-geometry-held'],[{...raw,original:'!' },'frame-decode-original-base64-held'],[{...raw,targetSHA:'f'.repeat(64)},'frame-decode-target-sha-held'],[{...raw,target:bad.toString('base64'),targetSHA:sha(bad)},'frame-decode-target-alpha-held'],[{...raw,adaptive:{bogus:true}},'frame-decode-adaptive-held']]){let reason;assert.equal(decodePreviewPair(input,r=>reason=r),null);assert.equal(previewFrameRefusal(input,reason),expected);assert.ok(validatePreviewRefusal({frame:{schema:'actual-current-preview-held-v1',stage:expected},independentVisualRefusal:null}));}
 assert.ok(decodePreviewPair(raw));
});
test('early body-only observation retains exact current page, never image-complete or foreign credit',async()=>{
 const {projectBodyOnlyPreview}=await import('./current-product-qa-preview.mjs');
 const edition='a'.repeat(64),rgba=Uint8ClampedArray.of(255,255,255,255),a={width:1,height:1,isConnected:true,getContext:()=>({getImageData:()=>({data:rgba.slice()})})},b={...a},proof={schema:'current-body-preview-frame-v1',edition,page:1,width:1,height:1,current:true,nativeBodyOnly:true,imagesReady:false},stage={dataset:{renderPath:'direct',nativeBodyOnly:'true',imagesReady:'false',updating:'true'},dispatchEvent(){this.dataset.bodyPreviewFrameObservation=JSON.stringify(proof);}};
 const old=globalThis.document;globalThis.document={getElementById:id=>({'pdf-compare-stage':stage,'pdf-compare-before':a,'pdf-compare-after':b}[id])};
 try{const capture=await captureCurrentPreviewFrame({edition,page:1,bodyOnly:true,diagnostic:true}),expected={capture,edition,page:1,pages:2,elapsedMs:100};const result=projectBodyOnlyPreview(expected);assert.equal(result.frame.schema,'actual-current-body-preview-canvas-v1');assert.equal(result.frame.edition,edition);assert.equal(result.frame.imagesReady,false);assert.equal(result.semanticAcceptance,'unknown');assert.equal(result.wholeDocumentSemanticAcceptance,false);assert.equal(previewIndependentVisualObserved({frame:result.frame}),false);assert.equal(projectBodyOnlyPreview({...expected,page:2}).frame.stage,'frame-decode-body-identity-held');assert.equal(projectBodyOnlyPreview({...expected,edition:'b'.repeat(64)}).frame.stage,'frame-decode-body-identity-held');proof.current=false;const stale=await captureCurrentPreviewFrame({edition,page:1,bodyOnly:true,diagnostic:true});assert.equal(projectBodyOnlyPreview({...expected,capture:stale}).frame.stage,'frame-generation-held');}finally{globalThis.document=old;}
});

test('new passive body observer failure or deadline never replaces primary reading completion',async()=>{
 const {observeBodyOnlyPreviewBestEffort}=await import('./current-product-qa-preview.mjs');
 const primary={stage:'reading-ready',ready:true};
 const run=async(observe,deadline)=>({body:await observeBodyOnlyPreviewBestEffort({observe,deadline}),primary});
 for(const observe of [()=>{throw Error('not a primary failure');},async()=>{throw Error('navigation');}])assert.deepEqual(await run(observe,Date.now()+1000),{body:null,primary});
 let called=0;assert.deepEqual(await run(()=>{called++;return 'late';},Date.now()-1),{body:null,primary});assert.equal(called,0);
 let resolveLate;const start=Date.now(),pending=new Promise(r=>{resolveLate=r;});
 const result=await run(()=>{called++;return pending;},start+30);assert.deepEqual(result,{body:null,primary});assert.equal(called,1);
 resolveLate({frame:{schema:'untrusted-late'}});assert.equal(result.body,null);
 const observed={frame:{schema:'actual-current-body-preview-canvas-v1'}};assert.deepEqual(await run(async()=>observed,Date.now()+1000),{body:observed,primary});
});

test('typed native raster labels retain canonical and actual optical target without loosening ordinary owner schema',async()=>{
 const {projectAdaptiveOwnerFrame,validateAdaptivePreviewPlacement,decodePreviewPair}=await import('./current-product-qa-preview.mjs');
 const h=x=>sha(x),edition=h('edition'),source=h('native label'),target=h('canonical reading'),compact='46bfeddd02d4ef249aa6fc166b63995ffcfe3d7f65d7c55b2bad09bb50e6dc55';
 const row={ordinal:4,sourceSha:source,targetSha:target,anchorSha:h('anchor'),geometrySha:h('geometry'),beforeRegionSha:h('before'),afterRegionSha:h('after'),changedPixels:1,sourceLines:1,targetLines:1,kind:'adaptive-owner-region',previewOnly:true,saveVerified:false};
 const frame={schema:'adaptive-owner-preview-placement-v1',edition,page:6,rows:[row]},geo={w:1,h:1,edition,page:6},typed={...row,role:'reviewed-native-raster-label-v1',typedLabelRole:'wafer-workpiece-noun',displayTargetSha:compact,graphicGraphSHA:h('graph')};
 assert.ok(projectAdaptiveOwnerFrame(frame,geo));const good={...frame,rows:[typed]};assert.ok(projectAdaptiveOwnerFrame(good,geo));
 const a=Buffer.from([255,255,255,255]),b=Buffer.from([0,0,0,255]),wire={w:1,h:1,route:'direct',originalSHA:h(a),targetSHA:h(b),original:a.toString('base64'),target:b.toString('base64'),adaptive:good};assert.ok(decodePreviewPair(wire)?.receipt.adaptive);
 const p={page:6,edition,frame:{schema:'actual-current-preview-canvas-v1',privateGenerationCurrent:true,width:1,height:1,changedPixels:1},rows:[{kind:'body',ordinal:5,sourceSHA:source,targetSHA:target}]};assert.ok(validateAdaptivePreviewPlacement(good,{sourceSha:edition},p));assert.equal(validateAdaptivePreviewPlacement(good,{sourceSha:edition},{...p,rows:[{...p.rows[0],targetSHA:compact}]}),false);
 for(const x of [{...row,displayTargetSha:compact},{...typed,typedLabelRole:'unknown'},{...typed,typedLabelRole:'navigation-control-label'},{...typed,displayTargetSha:h('foreign')},{...typed,graphicGraphSHA:'bad'},{...typed,role:'other'},{...typed,extra:true}])assert.equal(projectAdaptiveOwnerFrame({...frame,rows:[x]},geo),null);
});

test('typed native raster role omission and carrier first-refusals are closed observational stage names',async()=>{
 const {PREVIEW_NATIVE_RASTER_LABEL_TRACE_VOCABULARY:v,projectPreviewAdaptiveTrace}=await import('./current-product-qa-preview.mjs');
 assert.equal(v.length,7);assert.ok(projectPreviewAdaptiveTrace(v));assert.equal(projectPreviewAdaptiveTrace(['adaptive-raster-label-foreign-held']),null);
});

test('exact reconstructed primary native proof closed first-stage vocabulary',async()=>{
 const {PREVIEW_PRIMARY_NATIVE_REPROOF_TRACE:v,projectPreviewAdaptiveTrace}=await import('./current-product-qa-preview.mjs');
 assert.equal(v.length,22);assert.ok(projectPreviewAdaptiveTrace(v));assert.equal(v.filter(t=>t.startsWith('ordinary-primary-authored-font-')).length,8);assert.equal(projectPreviewAdaptiveTrace(['ordinary-primary-authored-font-untrusted-held']),null);assert.ok(['scope','identity','quality','relation','terms','grammar','exception'].every(k=>v.includes('adaptive-primary-target-'+k+'-held')));assert.equal(projectPreviewAdaptiveTrace(['adaptive-cover-primary-untrusted-held']),null);
});


test('actual current frame observer accepts exact full closed stage vocabulary, rejects stale trace page and over-cap',async()=>{
 const edition='a'.repeat(64),data=Uint8ClampedArray.of(255,255,255,255),canvas=()=>({width:1,height:1,isConnected:true,getContext:()=>({getImageData:()=>({data:data.slice()})})}),a=canvas(),b=canvas();
 const proof={schema:'current-preview-frame-v1',edition,page:2,width:1,height:1,current:true},trusted='ordinary-primary-authored-font-resource-face-held';
 const stage={dataset:{renderPath:'direct',adaptivePreviewTracePage:'2',adaptivePreviewTrace:JSON.stringify([trusted,'untrusted arbitrary text'])},dispatchEvent(){this.dataset.previewFrameObservation=JSON.stringify(proof);}};
 const old=globalThis.document;globalThis.document={getElementById:id=>({'pdf-compare-stage':stage,'pdf-compare-before':a,'pdf-compare-after':b}[id])};
 try{
  const groups=[PREVIEW_DAMAGE_VISIBLE_TRACE_VOCABULARY,PREVIEW_DAMAGE_AUTHORED_TRACE_VOCABULARY,PREVIEW_DAMAGE_ADAPTIVE_FLOW_TRACE_VOCABULARY,PREVIEW_DAMAGE_LAYER_TRACE_VOCABULARY,PREVIEW_DAMAGE_MERGE_TRACE_VOCABULARY,PREVIEW_NATIVE_RASTER_LABEL_TRACE_VOCABULARY,PREVIEW_PRIMARY_NATIVE_REPROOF_TRACE];
  assert.deepEqual(groups.map(v=>v.length),[13,15,4,34,16,7,22]);
  assert.equal(PREVIEW_RETAINED_HEADING_TRACE_VOCABULARY.length,17);assert.deepEqual(PREVIEW_RETAINED_HEADING_TRACE_VOCABULARY,["ordinary-primary-heading-optical-plan-current", "ordinary-primary-heading-optical-plan-held", "ordinary-primary-heading-optical-native-plan-current", "ordinary-primary-heading-optical-native-plan-none-current", "ordinary-primary-heading-optical-native-plan-held", "ordinary-primary-heading-optical-vector-plan-current", "ordinary-primary-heading-optical-vector-plan-held", "adaptive-preview-retained-heading-optical-proof", "adaptive-preview-retained-heading-optical-current", "adaptive-preview-retained-heading-optical-held", "adaptive-preview-retained-heading-native-proof-current", "adaptive-preview-retained-heading-native-proof-held", "adaptive-preview-retained-heading-vector-proof-current", "adaptive-preview-retained-heading-vector-proof-held", "adaptive-target-fit-heading-nominal-upward-current", "adaptive-target-fit-heading-occupancy-held", "adaptive-target-fit-exact-occupancy-current"]);assert.ok(PREVIEW_RETAINED_HEADING_TRACE_VOCABULARY.every(s=>PREVIEW_ADAPTIVE_TRACE_VOCABULARY.includes(s)));assert.equal(PREVIEW_ADAPTIVE_TRACE_VOCABULARY.includes('adaptive-preview-retained-heading-private'),false);
  assert.deepEqual(PREVIEW_RETAINED_VECTOR_REFUSAL_TRACE_VOCABULARY,["adaptive-preview-retained-heading-vector-refusal-entry-held","adaptive-preview-retained-heading-vector-refusal-frame-held","adaptive-preview-retained-heading-vector-refusal-hash-current-held","adaptive-preview-retained-heading-vector-refusal-original-readback-held","adaptive-preview-retained-heading-vector-refusal-original-baseline-held","adaptive-preview-retained-heading-vector-refusal-original-path-held","adaptive-preview-retained-heading-vector-refusal-original-path-entry-held","adaptive-preview-retained-heading-vector-refusal-original-path-state-held","adaptive-preview-retained-heading-vector-refusal-original-path-unique-held","adaptive-preview-retained-heading-vector-refusal-original-path-current-held","adaptive-preview-retained-heading-vector-refusal-original-path-exception-held","adaptive-preview-retained-heading-vector-refusal-original-filter-held","adaptive-preview-retained-heading-vector-refusal-original-filter-list-held","adaptive-preview-retained-heading-vector-refusal-clean-readback-held","adaptive-preview-retained-heading-vector-refusal-clean-baseline-held","adaptive-preview-retained-heading-vector-refusal-clean-path-held","adaptive-preview-retained-heading-vector-refusal-clean-path-entry-held","adaptive-preview-retained-heading-vector-refusal-clean-path-state-held","adaptive-preview-retained-heading-vector-refusal-clean-path-unique-held","adaptive-preview-retained-heading-vector-refusal-clean-path-current-held","adaptive-preview-retained-heading-vector-refusal-clean-path-exception-held","adaptive-preview-retained-heading-vector-refusal-clean-filter-held","adaptive-preview-retained-heading-vector-refusal-clean-filter-list-held","adaptive-preview-retained-heading-vector-refusal-support-custody-held","adaptive-preview-retained-heading-vector-refusal-support-current-held","adaptive-preview-retained-heading-vector-refusal-support-opacity-held","adaptive-preview-retained-heading-vector-refusal-support-exterior-held","adaptive-preview-retained-heading-vector-refusal-support-protected-delta-held","adaptive-preview-retained-heading-vector-refusal-support-exception-held"]);assert.ok(PREVIEW_RETAINED_VECTOR_REFUSAL_TRACE_VOCABULARY.every(x=>PREVIEW_ADAPTIVE_TRACE_VOCABULARY.includes(x)));
  const args={edition,page:2,traceVocabulary:PREVIEW_ADAPTIVE_TRACE_VOCABULARY};
  const frame=await captureCurrentPreviewFrame(args);assert.deepEqual(frame.adaptiveTrace,[trusted]);assert.ok(decodePreviewPair(frame)?.receipt.privateGenerationCurrent);
  stage.dataset.adaptivePreviewTracePage='3';assert.equal((await captureCurrentPreviewFrame(args)).adaptiveTrace,undefined);
  stage.dataset.adaptivePreviewTracePage='2';
  const vectorHeld=PREVIEW_RETAINED_VECTOR_REFUSAL_TRACE_VOCABULARY[0];stage.dataset.adaptivePreviewTrace=JSON.stringify([trusted,vectorHeld,'adaptive-preview-retained-heading-vector-refusal-private']);assert.deepEqual((await captureCurrentPreviewFrame(args)).adaptiveTrace,[trusted,vectorHeld]);
  assert.deepEqual(PREVIEW_OPTICAL_GRAPH_REFUSAL_TRACE_VOCABULARY,["adaptive-preview-optical-graph-input-held","adaptive-preview-optical-graph-input-deadline","adaptive-preview-optical-graph-source-digest-held","adaptive-preview-optical-graph-source-digest-deadline","adaptive-preview-optical-graph-document-load-held","adaptive-preview-optical-graph-document-load-deadline","adaptive-preview-optical-graph-inventory-held","adaptive-preview-optical-graph-inventory-deadline","adaptive-preview-optical-graph-content-closure-held","adaptive-preview-optical-graph-content-closure-deadline","adaptive-preview-optical-graph-resource-closure-held","adaptive-preview-optical-graph-resource-closure-deadline","adaptive-preview-optical-graph-optical-closure-held","adaptive-preview-optical-graph-optical-closure-deadline","adaptive-preview-optical-graph-original-objects-held","adaptive-preview-optical-graph-original-objects-deadline","adaptive-preview-optical-graph-fresh-objects-held","adaptive-preview-optical-graph-fresh-objects-deadline","adaptive-preview-optical-graph-trailer-held","adaptive-preview-optical-graph-trailer-deadline","adaptive-preview-optical-graph-final-manifest-held","adaptive-preview-optical-graph-final-manifest-deadline"]);assert.equal(new Set(PREVIEW_OPTICAL_GRAPH_REFUSAL_TRACE_VOCABULARY).size,22);
  const opticalHeld=PREVIEW_OPTICAL_GRAPH_REFUSAL_TRACE_VOCABULARY[0];stage.dataset.adaptivePreviewTrace=JSON.stringify([trusted,opticalHeld,"adaptive-preview-optical-graph-private-held"]);assert.deepEqual((await captureCurrentPreviewFrame(args)).adaptiveTrace,[trusted,opticalHeld]);
  const direct=["adaptive-target-image-direct-render", "adaptive-target-image-direct-current", "adaptive-target-image-direct-fallback"];stage.dataset.adaptivePreviewTrace=JSON.stringify([...direct,"adaptive-target-image-direct-private"]);assert.deepEqual((await captureCurrentPreviewFrame(args)).adaptiveTrace,direct);
  stage.dataset.adaptivePreviewTrace=JSON.stringify(["adaptive-preview-retained-heading-vector-original-baseline-reused","adaptive-preview-retained-heading-vector-original-private"]);assert.deepEqual((await captureCurrentPreviewFrame(args)).adaptiveTrace,["adaptive-preview-retained-heading-vector-original-baseline-reused"]);
  const oversized=Array.from({length:643},()=>trusted);assert.equal((await captureCurrentPreviewFrame({...args,traceVocabulary:oversized})).adaptiveTrace,undefined);
  assert.equal((await captureCurrentPreviewFrame({...args,traceVocabulary:[...args.traceVocabulary,vectorHeld]})).adaptiveTrace,undefined);
  proof.current=false;assert.equal(await captureCurrentPreviewFrame(args),null);
 }finally{globalThis.document=old;}
});
