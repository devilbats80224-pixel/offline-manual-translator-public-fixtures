// Actual retained current package, invented full-size PDF only.
// CDP profile stays in memory. Emit strictly closed numeric timing categories;
// never emit nodes, stacks, URLs, page text, pixels, raw model inputs or PDFs.
import assert from 'node:assert/strict';
import {PDFDocument,StandardFonts,rgb} from 'pdf-lib';
import {createCanvas} from '@napi-rs/canvas';
import {chromium} from '@playwright/test';
import {pathToFileURL} from 'node:url';
import {resolve} from 'node:path';
let source;
let browser,context,session,started=false,outward=0,pageErrors=0,workersOpened=0,workersClosed=0;
const phaseNames=['ui-direct-export-start','ui-layout-enter','ui-layout-original-ready','ui-layout-source-plane-cache-current','ui-layout-source-plane-cache-held','ui-layout-source-plane-white-current','ui-layout-source-plane-clean-current','ui-layout-graphic-owner-reused','ui-layout-ordinary-start','ui-layout-ordinary-end','ui-layout-compose-end','ui-direct-export-end','ui-frame-mounted','ui-first-paint'];
const categories=Object.freeze({
 'canvas-readback':['getImageData','putImageData','drawImage'],
 'source-custody':['getPageProof','getTextFreeProof','copyReviewedFixedBytes','equalReviewedFixedBytes','equalFixedByteViews','equalReviewedFixedClampedBytes','createPreviewSourcePlaneCache','digest'],
 'graphic-owner':['replaceFlatOcrLabel','runProtectedImageOwner','beginProtectedOwnerCanvas','proveOwnedGraphicMaskPair','proveOwnedGraphicMaskForPreview','proveOwnedTightGraphicMask','variedGraphicMask','composeOwnedTightGraphicTarget','fitTightGraphicTarget','verifyProtectedOwners','scopedDirectCanvasWitness'],
 'source-current':['nativePaintGeneration','nativeSourceGraph','renderUnitRevision','readPublicPrimaryBodyReading','readReviewedContextualNative','capturePageGeneration','captureNativeSingletonRenderState','latch'],
 'current-named':['current','pendingCurrent','sameInput','fixed','state','live'],
 'serialization':['stringify','JSON.stringify','parse'],
 'pdf-render':['CanvasGraphics','executeOperatorList','InternalRenderTask','paintImageXObject','paintInlineImageXObject','paintFormXObjectBegin','paintImageMaskXObject','showText','_next'],
 'idle':['(idle)'],'garbage-collector':['(garbage collector)'],'program':['(program)']
});
const categoryNames=[...Object.keys(categories),'other'];
const byName=new Map(Object.entries(categories).flatMap(([k,values])=>values.map(v=>[v,k])));
function summarize(profile,offset,intervals){
 const nodes=new Map((profile.nodes??[]).map(n=>[n.id,n])),parents=new Map();
 for(const n of nodes.values())for(const id of n.children??[])parents.set(id,n.id);
 const bucketFor=id=>{let key=id;for(let k=0;key!==undefined&&k<60;k++){const node=nodes.get(key);if(!node)break;const c=byName.get(node.callFrame?.functionName);if(c)return c;key=parents.get(key);}return 'other';};
 const out=intervals.map(r=>({...r,wallMs:Math.round(r.end-r.start),sampledMs:0,buckets:Object.fromEntries(categoryNames.map(k=>[k,0]))}));
 let at=profile.startTime/1000-offset;
 for(let i=0;i<(profile.samples??[]).length;i++){
  const dt=(profile.timeDeltas?.[i]??0)/1000;if(!Number.isFinite(dt)||dt<0)continue;const end=at+dt,cat=bucketFor(profile.samples[i]);
  for(const r of out){const portion=Math.max(0,Math.min(end,r.end)-Math.max(at,r.start));r.sampledMs+=portion;r.buckets[cat]+=portion;}at=end;
 }
 return out.map(r=>({ticket:r.ticket,region:r.region,wallMs:r.wallMs,sampledMs:Math.round(r.sampledMs),buckets:Object.fromEntries(Object.entries(r.buckets).map(([k,v])=>[k,Math.round(v)]))}));
}
try{
 browser=await chromium.launch({headless:true,args:['--disable-background-networking']});context=await browser.newContext({serviceWorkers:'block',acceptDownloads:false});await context.route(/^https?:/u,r=>{outward++;return r.abort()});await context.routeWebSocket('**/*',async ws=>{outward++;await ws.close()});
 await context.addInitScript(names=>{
  Object.defineProperty(globalThis,'__observeLocalModelRequests',{value:true,configurable:true});globalThis.syntheticClosedPhases=[];globalThis.syntheticClosedFigure=null;
  document.addEventListener('paperflow-preview-ui-phase',e=>{try{const q=e.detail,s=document.getElementById('pdf-compare-stage');if(e.target!==s||q?.page!==1||!names.includes(q.phase)||!Number.isSafeInteger(q.ticket)||q.ticket<1||!Number.isSafeInteger(q.at)||q.at<0||globalThis.syntheticClosedPhases.length>=96)return;globalThis.syntheticClosedPhases.push({ticket:q.ticket,phase:q.phase,at:q.at});}catch{}},true);
  document.addEventListener('paperflow-figure-pipeline-observation',e=>{try{const q=e.detail,p=document.getElementById('progress'),rows=q?.timing?.rows;if(e.target!==p||!Array.isArray(rows))return;const row=rows.find(r=>r?.page===1),keys=['recognizeCalls','recognizeMs','sourceReadyAt','consumeAt','consumeDoneAt','readingMs','dedupedLabelCount','dedupedWordCount'];if(!row||keys.some(k=>row[k]!==null&&(!Number.isSafeInteger(row[k])||row[k]<0||row[k]>600000)))return;globalThis.syntheticClosedFigure=Object.fromEntries(keys.map(k=>[k,row[k]]));}catch{}},true);
 },phaseNames);
 const page=await context.newPage();page.on('pageerror',()=>pageErrors++);page.on('worker',w=>{workersOpened++;w.on('close',()=>workersClosed++);});
 await page.goto(pathToFileURL(resolve('dist/維修手冊_離線翻譯.html')).href,{timeout:60000});
 // Exact previously mounted/OCR-proved synthetic input from 22124375:
 // same Chromium raster pixels, same page dimensions/text/image geometry.
 const bmp=await page.evaluate(()=>{const c=document.createElement('canvas');c.width=1000;c.height=180;const g=c.getContext('2d');g.fillStyle='white';g.fillRect(0,0,c.width,c.height);g.fillStyle='black';g.font='64px sans-serif';g.fillText('DEGAS HEATER',45,104);return c.toDataURL('image/png').split(',')[1];});
 const pdf=await PDFDocument.create(),font=await pdf.embedFont(StandardFonts.Helvetica),image=await pdf.embedPng(Buffer.from(bmp,'base64')),pg=pdf.addPage([500,360]);
 pg.drawText('Through-Glass Via',{x:50,y:340,size:10,font});pg.drawText('Flexible Copper Clad Laminate',{x:50,y:322,size:10,font});pg.drawText('Coil',{x:50,y:300,size:18,font});pg.drawText('Vacuum pressure gauge',{x:50,y:263,size:11,font});pg.drawText('Stylus XY Position',{x:50,y:267,size:12,font});pg.drawText('Concentrate on scrubbing only the top portion of chamber walls (the areas above heater)',{x:50,y:230,size:9,font});pg.drawText('Pull the ScrubPAD across the UltraSOLV Sponge in one direction to remove residue from the pad.',{x:50,y:202,size:8,font});pg.drawText('Plasma etch endpoint monitoring',{x:50,y:181,size:10,font});pg.drawText('Polishing pad conditioning',{x:50,y:36,size:10,font});pg.drawImage(image,{x:45,y:100,width:410,height:74});
 source=Buffer.from(await pdf.save());
 await page.locator('#public-auto').evaluate(x=>{x.checked=false;x.dispatchEvent(new Event('change'));});const sentence=page.locator('#public-sentence-enable');if(await sentence.count())await sentence.evaluate(x=>{x.checked=false;x.dispatchEvent(new Event('change'));});
 session=await context.newCDPSession(page);await session.send('Performance.enable');await session.send('Profiler.enable');await session.send('Profiler.setSamplingInterval',{interval:1000});
 const before=await page.evaluate(()=>performance.now()),metric=await session.send('Performance.getMetrics'),after=await page.evaluate(()=>performance.now()),monotonic=metric.metrics.find(x=>x.name==='Timestamp')?.value;
 const offset=monotonic*1000-(before+after)/2;assert.ok(Number.isFinite(offset)&&after-before>=0&&after-before<1000);
 await session.send('Profiler.start');started=true;
 await page.locator('#file').setInputFiles({name:'known-synthetic-raster-graphic-profile.pdf',mimeType:'application/pdf',buffer:source});
 const deadline=Date.now()+150000;let state=null;while(Date.now()<deadline){
  state=await page.evaluate(()=>{const q=document.getElementById('pdf-compare-stage'),v=window.__readLocalModelBatchObservation?.();let graphic=null;try{const d=JSON.parse(q?.dataset.graphicDraftPhysical??'null'),a=d?.attempts;if(d?.observationalOnly===true&&['bound','held'].includes(d.binding)&&['current','not-current'].includes(d.lease)&&Array.isArray(a)&&a.length<=24&&Array.isArray(d.ordinals)&&d.ordinals.length<=24){graphic={binding:d.binding,lease:d.lease,owners:d.ordinals.length,attempts:a.length,placed:a.filter(r=>r?.reason==='placed').length,measuredMasks:a.filter(r=>r?.reason==='placed'&&Number.isSafeInteger(r.sourceMask?.pixels)&&r.sourceMask.pixels>0&&r.sourceMask.pixels<=350000).length};}}catch{}return {graphic,ready:q?.dataset.ready==='true',imagesReady:q?.dataset.imagesReady==='true',updating:q?.dataset.updating==='true',nativeProofDeferred:q?.dataset.nativeProofDeferred==='true',page:Number(q?.dataset.page)||null,phases:globalThis.syntheticClosedPhases,figure:globalThis.syntheticClosedFigure,vector:v?.schema==='local-model-vector-transport-v1'&&['batchSends','batchMembers','maxBatchMembers'].every(k=>Number.isSafeInteger(v[k])&&v[k]>=0&&v[k]<=10000)?{batchSends:v.batchSends,batchMembers:v.batchMembers,maxBatchMembers:v.maxBatchMembers}:null};});
  if(state.ready&&state.imagesReady&&!state.updating&&!state.nativeProofDeferred&&state.page===1)break;await page.waitForTimeout(400);
 }
 const {profile}=await session.send('Profiler.stop');started=false;
 const phase=state?.phases??[],tickets=[...new Set(phase.map(x=>x.ticket))],intervals=[];
 for(const ticket of tickets){const own=phase.filter(x=>x.ticket===ticket),at=k=>own.find(x=>x.phase===k)?.at;for(const [region,a,b]of [['direct-export','ui-direct-export-start','ui-direct-export-end'],['original-to-ordinary','ui-layout-original-ready','ui-layout-ordinary-start'],['white-to-ordinary','ui-layout-source-plane-white-current','ui-layout-ordinary-start'],['ordinary','ui-layout-ordinary-start','ui-layout-ordinary-end']]){const start=at(a),end=at(b);if(Number.isSafeInteger(start)&&Number.isSafeInteger(end)&&end>=start)intervals.push({ticket,region,start,end});}}
 const partition=summarize(profile,offset,intervals);
 console.log(JSON.stringify({schema:'source-free-current-packed-preordinary-profile-v1',source:'known-ocr-bound-synthetic-only',nativeRows:9,rasterLabels:1,clockUncertaintyMs:Math.round(after-before),state:{ready:state.ready,imagesReady:state.imagesReady,updating:state.updating,nativeProofDeferred:state.nativeProofDeferred,page:state.page},phases:phase,figure:state.figure,vector:state.vector,graphic:state.graphic,partition,workersOpened,workersClosed,outward,pageErrors,saveVerified:false,originals:0}));
 assert.equal(outward,0);assert.ok(state?.figure?.recognizeCalls>0&&state.figure.dedupedLabelCount>0&&state.graphic?.binding==='bound'&&state.graphic.lease==='current'&&state.graphic.attempts>0,'actual known synthetic current OCR graphic owner must enter physical attempt');assert.ok(partition.some(r=>r.region==='ordinary'&&r.wallMs>0&&r.sampledMs>0),'actual ordinary Preview route must have aligned CPU samples');
}finally{if(started)await session?.send('Profiler.stop').catch(()=>{});await session?.detach().catch(()=>{});await context?.close();await browser?.close();}
