// One isolated source-only diagnostic bundle; changes only the disposable runner checkout and never publishes it.
import {readFile,writeFile,copyFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
const H=b=>createHash('sha256').update(b).digest('hex');
const patch=async(path,hash,edits)=>{let text=await readFile(path,'utf8');if(H(text)!==hash)throw Error('instrumented exact input held');for(const [from,to] of edits){if(text.split(from).length!==2)throw Error('instrumented anchor held');text=text.replace(from,to);}await writeFile(path,text);};
await copyFile('../ci/kla-host-context-assay-browser.mjs','src/kla-host-context-assay-browser.mjs');
await patch('src/layout.mjs','c776c80b09cd8129d1ee703f622a11c782deca17818d3e482ba0ecc857d28363',[
 ["import {prepareRotatedNativeDirectPreview}","import {observeExactMixedHost} from './kla-host-context-assay-browser.mjs';\nimport {prepareRotatedNativeDirectPreview}"],
 ["async export(ocrNotes=[],repairs=[],previewPage=null,directCanvases=null,artworkControl={}){","async export(ocrNotes=[],repairs=[],previewPage=null,directCanvases=null,artworkControl={}){\n if(previewPage!==6||!Array.isArray(directCanvases)||typeof artworkControl.uiCheckpoint!=='function'||globalThis.__klaMixedHostResult)return null;"],
 ["const acceptedAdaptive=[];","const assayRow=adaptiveCover.rows.find(row=>row.ordinal===4&&row.reviewedRasterLabel);\n if(assayRow&&!normalPreviewPending&&!damageRetainedEligible&&(accepted?!!seedPlacement:canvasNativeRows.length>0&&!!scopedDirect)&&nativeRegion.placements.length){\n await observeExactMixedHost({doc:sourceOwnerDocument,section:s,row:assayRow,source:new Uint8Array(documentBuffer.slice(0)),before:directCanvases[0],after:directCanvases[1],viewport:canvasViewport,mixed:true,priorPlacements:nativeRegion.placements,priorCurrent:()=>accepted?!!seedPlacement&&retainedPreviewProtectedCurrent():verifyProtectedOwners(),current:()=>pendingCurrent()&&!artwork.stopped()&&adaptiveCover.current()===true,open:(data,extra={})=>pdfjs.getDocument({...pipePDF(),...extra,data}),OPS:pdfjs.OPS,createCanvas:(w,h)=>Object.assign(document.createElement('canvas'),{width:w,height:h}),signal:artworkControl.signal});}\n return null;\n const acceptedAdaptive=[];"],
 // Before any retained damaged/new label candidate. The actual selected KLA prior base must be ordinary native.
 ["if(direct&&damageRetainedEligible&&s.p===damagedIntent.page","if(direct&&damageRetainedEligible&&s.p===damagedIntent.page)return null;\n if(direct&&damageRetainedEligible&&s.p===damagedIntent.page"]
]);
await patch('src/app.mjs','671b4e1a51bd02c03d6aa21949b36327315994186de64b4b5af19b80706f368a',[
 ["const uiCurrent=()=>ticket===compareTicket&&compareJob===j&&current===j,uiPhase=phase=>{","if(p!==6||globalThis.__klaMixedHostResult)return;\n const uiCurrent=()=>ticket===compareTicket&&compareJob===j&&current===j,uiPhase=phase=>{"],
 ["const retain=(preserveVisible||background)&&stage.dataset.ready==='true'","if(bodyOnly||!imagesReady)return;\n const retain=(preserveVisible||background)&&stage.dataset.ready==='true'"],
 ["uiPhase('ui-direct-return');observeAdaptive(","if(frame?.canvases)for(const c of frame.canvases)if(c)c.width=c.height=1;\n return;\n uiPhase('ui-direct-return');observeAdaptive("],
 ["const onNativeNormalReviewReady=()=>{normalReviewReady=true;if(activeNativeUiRenderTicket!==ticket&&typeof refreshPdfPreviewProgress==='function'&&ticket===compareTicket&&compareJob===j)refreshPdfPreviewProgress(j);};","const assayRetry=()=>{if(globalThis.__klaMixedHostResult||globalThis.__klaHostAssayRetried||activeNativeUiRenderTicket===ticket||!uiCurrent()||p!==6||Number($('pdf-compare-page').value)!==p)return;globalThis.__klaHostAssayRetried=true;queueMicrotask(()=>{if(!globalThis.__klaMixedHostResult&&uiCurrent()&&Number($('pdf-compare-page').value)===p)void renderComparisonPage({explicitSelection:true});});};\n const onNativeNormalReviewReady=()=>{normalReviewReady=true;assayRetry();};"],
 ["if(normalReviewReady&&compareJob===j)refreshPdfPreviewProgress(j);","if(normalReviewReady&&compareJob===j)assayRetry();"],
 ["const usePrefetch=!__LITE__&&j&&j.doc?.hasEnglish!==false","const usePrefetch=false&&!__LITE__&&j&&j.doc?.hasEnglish!==false"],
 ["async function translateImages(j,prefetch=null,{focusPage=0,focusBody=null}={}){","async function translateImages(j,prefetch=null,{focusPage=0,focusBody=null}={}){\n globalThis.__klaHostAssayOcrAttempt=true;return;"]
]);
await patch('node_modules/pdfjs-dist/legacy/build/pdf.mjs','2792b7c390ad6d5f4245d326b70deebbc990fa4bcac691412f6df886abb9e867',[
 ['operationsFilter = null\n  }) {\n    this._stats?.time("Overall");','operationsFilter = null\n  }) {\n    if(this.pageNumber!==6||((globalThis.__klaHostAssayRenderCount=(globalThis.__klaHostAssayRenderCount??0)+1)>48)){globalThis.__klaHostAssayRenderHeld=true;throw Error("selected source render fence held");}\n    this._stats?.time("Overall");']
]);

// Prevent an unexpected local model request from executing, not merely observing it later.
await patch('src/engine-worker.mjs','d300d597a5bae330aec71b64e569da59ffccd46749bec9bb462d30515b8e737d',[
 [" try{\n  if(data.type==='prepare'){"," try{\n  if(data.type==='prepare'||data.type==='translate')throw Error('source-only assay model fence held');\n  if(data.type==='prepare'){"]
]);
