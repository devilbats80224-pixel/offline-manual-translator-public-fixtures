// Exact fixed source ordinary high-resource Save; no artificial hardware
// overrides, no private content logs or raw artifacts, no public deployment.
import {createHash} from 'node:crypto';import {readFile} from 'node:fs/promises';import {createServer} from 'node:http';import {once} from 'node:events';import {fileURLToPath} from 'node:url';
import {chromium} from '@playwright/test';import {getDocument} from 'pdfjs-dist/legacy/build/pdf.mjs';import {createCanvas as canvas} from '@napi-rs/canvas';import {openAdvanced} from './open-advanced.mjs';
import {contextualReviewPack} from '../src/private-contextual-reviewed-batch.mjs';import {fo14TitleEdition,fo14TitleHighCoreCapacity} from '../src/native-fo14-title-serial-gate.mjs';import {fo14TitleSourcePins as sourcePins} from '../src/native-fo14-title-source-pins.mjs';
import {readWorkspace} from '../src/workspace.mjs';
import {fo14TitleSemanticPins} from '../src/native-fo14-title-semantic-pins.mjs';
import {verifyDisplayNativeProtectedPixels} from '../src/pdf-native-display-replacement.mjs';
const sha=b=>createHash('sha256').update(b).digest('hex'),same=(a,b)=>JSON.stringify(a)===JSON.stringify(b),flat=x=>x.replace(/\s+/gu,''),need=(v,m)=>{if(!v)throw Error(m);};
const target=['真空腔室預防保養（PM）','程序應用說明'];
const batchSchedule=[['source-native',0],['probe',0],['omission',0],['visible-first',0],['visible-last',0],['carrier-first',0],['carrier-last',0],...Array.from({length:8},(_,i)=>['raster',i+1]),['seal',8]];
const open=data=>getDocument({data:new Uint8Array(data),standardFontDataUrl:fileURLToPath(new URL('../node_modules/pdfjs-dist/standard_fonts/',import.meta.url)),disableFontFace:true,isEvalSupported:false,useSystemFonts:false,useWorkerFetch:false,wasmUrl:fileURLToPath(new URL('../node_modules/pdfjs-dist/wasm/',import.meta.url))});
function createCanvas(w,h){const c=canvas(w,h);c.toBlob=f=>void c.encode('png').then(b=>f(new Blob([b],{type:'image/png'})));return c;}
function witness(){
 let armed=false,bad=false,req=[],pages=[],intermediate=[],sealStages=[],ready=null,held=null,final=null,started=0,terminated=0;
 const schedule=[['source-native',0],['probe',0],['omission',0],['visible-first',0],['visible-last',0],['carrier-first',0],['carrier-last',0],...Array.from({length:8},(_,i)=>['raster',i+1]),['seal',8]];
 const wp=Worker.prototype.postMessage,pp=MessagePort.prototype.postMessage,term=Worker.prototype.terminate,workers=new WeakSet(),ports=new WeakSet();
 const hex=x=>typeof x==='string'&&/^[a-f0-9]{64}$/u.test(x),nonce=x=>typeof x==='string'&&/^[a-f0-9]{32}$/u.test(x);
 Worker.prototype.postMessage=function(m,...args){
  if(armed&&m?.kind==='fo14-title-serial')bad=true;
  if(armed&&m?.kind==='fo14-title-batch'){if(req.length||!hex(m.version)||!hex(m.sourceSha)||!nonce(m.nonce)||m.source?.length!==14780934||m.entries?.length!==8||!(m.replyPort instanceof MessagePort))bad=true;
   else{req.push({version:m.version,nonce:m.nonce,sourceSha:m.sourceSha,sourceBytes:m.source.length});workers.add(this);started=performance.now();
    this.addEventListener('message',({data:r})=>{if(armed&&r?.kind==='fo14-title-batch-stage'&&r.version===m.version&&r.nonce===m.nonce&&typeof r.stage==='string'&&/^[a-z-]{1,60}$/u.test(r.stage)&&Number.isInteger(r.page)&&r.page>=0&&r.page<=8&&Number.isSafeInteger(r.elapsedMs)&&r.elapsedMs>=0&&r.elapsedMs<=81000&&sealStages.length<128)sealStages.push({stage:r.stage,page:r.page,elapsedMs:r.elapsedMs});});}}
  return wp.call(this,m,...args);
 };
 Worker.prototype.terminate=function(...args){if(armed&&workers.has(this))terminated++;return term.apply(this,args);};
 MessagePort.prototype.postMessage=function(m,...args){if(armed&&req.length&&m?.nonce===req[0].nonce&&Object.hasOwn(m,'page')){
  const i=pages.length,want=schedule[i];
  if(!want||Object.keys(m).sort().join()!=='nonce,page,phase,priorSha,step,version'||m.step!==i||m.phase!==want[0]||m.page!==want[1]||m.version!==req[0].version||!hex(m.priorSha))bad=true;
  else{if(i===0)ports.add(this);else if(!ports.has(this))bad=true;pages.push({step:i,page:m.page,phase:m.phase,priorSha:m.priorSha,ms:performance.now()-started});}
 }return pp.call(this,m,...args);};
 const d=Object.getOwnPropertyDescriptor(MessagePort.prototype,'onmessage');Object.defineProperty(MessagePort.prototype,'onmessage',{...d,set(listener){return d.set.call(this,typeof listener==='function'?function(e){const m=e.data,q=req[0];if(armed&&q&&m?.nonce===q.nonce){
  if(m.kind==='fo14-batch-ready'){if(ready||m.version!==q.version||m.sourceSha!==q.sourceSha||Object.keys(m).sort().join()!=='kind,nonce,sourceSha,version')bad=true;else ready={ms:performance.now()-started};}
  if(m.kind==='fo14-batch-held'){if(typeof m.stage==='string'&&/^[a-z-]{1,60}$/u.test(m.stage)&&Number.isInteger(m.page)&&m.page>=0&&m.page<=8&&Number.isSafeInteger(m.elapsedMs)&&m.elapsedMs>=0&&m.elapsedMs<=81000)held={stage:m.stage,page:m.page,elapsedMs:m.elapsedMs};}
  if(m.kind==='fo14-batch-proved'){
   const i=intermediate.length,want=schedule[i];
   if(i>=15||!want||m.step!==i||m.page!==want[1]||m.phase!==want[0]||Object.hasOwn(m,'bytes')||!hex(m.artifactSha)||!hex(m.phaseSha)||!hex(m.priorSha))bad=true;
   else intermediate.push({step:i,page:m.page,phase:m.phase,priorSha:m.priorSha,phaseSha:m.phaseSha,artifactSha:m.artifactSha,ms:performance.now()-started});
  }
  if(m.kind==='fo14-batch-complete'){if(final||m.page!==8||m.step!==15||m.phase!=='seal'||intermediate.length!==15||!(m.bytes instanceof Uint8Array)||m.bytes.length>17*1024*1024||m.proofs?.length!==8||!hex(m.finalSha)||!hex(m.closureSha)||!hex(m.priorSha))bad=true;else final={version:m.version,nonce:m.nonce,sha:m.finalSha,closureSha:m.closureSha,priorSha:m.priorSha,proofs:structuredClone(m.proofs),bytes:m.bytes.slice(),ms:performance.now()-started};}
 }return listener.call(this,e);}:listener);}});
 Object.defineProperty(window,'__titleWitness',{value:Object.freeze({arm(){if(armed||req.length||final)bad=true;armed=true;},take(){armed=false;let captured=null;if(final){const {bytes,...rest}=final;let s='';for(let i=0;i<bytes.length;i+=16384)s+=String.fromCharCode(...bytes.subarray(i,i+16384));captured={...rest,base64:btoa(s)};}const result={bad,req,pages,intermediate,sealStages,ready,held,final:captured,terminated};bad=false;req=[];pages=[];intermediate=[];sealStages=[];ready=null;held=null;final=null;terminated=0;return result;}})});
}
async function native(data){const task=open(data);try{const pdf=await task.promise,result=[];for(let i=1;i<=pdf.numPages;i++){const p=await pdf.getPage(i);try{result.push({page:i,view:p.view,rotation:p.rotate,items:(await p.getTextContent()).items.filter(x=>x.str?.trim()).map(x=>[x.str,x.transform,x.width,x.height])});}finally{p.cleanup();}}return result;}finally{await task.destroy();}}
async function raster(data,num,scale){const task=open(data);try{const pdf=await task.promise,p=await pdf.getPage(num),v=p.getViewport({scale}),w=Math.ceil(v.width),h=Math.ceil(v.height),c=createCanvas(w,h);need(w*h<=2_000_000,'raster bound');try{await p.render({canvas:c,viewport:v,background:'white'}).promise;return {w,h,v,pixels:c.getContext('2d').getImageData(0,0,w,h).data};}finally{c.width=c.height=1;}}finally{await task.destroy();}}
function delta(a,b,scopes){need(a.w===b.w&&a.h===b.h,'raster geometry');const boxes=scopes.map(([l,bot,r,t])=>{const q=a.v.convertToViewportPoint(l,t),z=a.v.convertToViewportPoint(r,bot);return [Math.floor(q[0]),Math.floor(q[1]),Math.ceil(z[0]),Math.ceil(z[1])];}),counts=boxes.map(()=>0);let exterior=0,overlap=0;
 for(let i=0;i<a.pixels.length;i+=4){if([0,1,2,3].every(k=>a.pixels[i+k]===b.pixels[i+k]))continue;const x=i/4%a.w,y=Math.floor(i/4/a.w),owners=boxes.flatMap(([l,t,r,v],j)=>x>=l&&x<r&&y>=t&&y<v?[j]:[]);if(!owners.length)exterior++;if(owners.length>1)overlap++;for(const j of owners)counts[j]++;}return {counts,exterior,overlap};
}
let stage='exact source',server,browser;
try{
 const input=await readFile(process.argv[2]),packBytes=await readFile(process.argv[3]),pack=JSON.parse(packBytes);need(sha(input)===fo14TitleEdition&&pack.entries?.length===8&&same(await contextualReviewPack(pack.entries),pack),'fixed source and exact 8 member pack');
 const original=await native(input);need(original.length===8,'source pages');const html=await readFile('dist/維修手冊_離線翻譯.html'),manifest=await readFile('dist/SHA256SUMS','utf8');need(manifest.includes(sha(html)+'  維修手冊_離線翻譯.html'),'actual full build');
 server=createServer((q,s)=>{if(q.method!=='GET'||q.url!=='/')return s.writeHead(404).end();s.writeHead(200,{'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-Store'}).end(html);});server.listen(0,'127.0.0.1');await once(server,'listening');const url='http://127.0.0.1:'+server.address().port+'/';
 browser=await chromium.launch();const context=await browser.newContext({acceptDownloads:true,serviceWorkers:'block',viewport:{width:1120,height:780}});let outbound=0;
 await context.route(/^https?:/u,r=>r.request().url()===url&&r.request().isNavigationRequest()?r.continue():(outbound++,r.abort()));await context.routeWebSocket('**/*',async s=>{outbound++;await s.close();});await context.addInitScript(witness);
 const p=await context.newPage();await p.goto(url);
 const caps=await p.evaluate(()=>({cores:navigator.hardwareConcurrency,memory:navigator.deviceMemory??null,fine:matchMedia('(pointer:fine)').matches,mobile:navigator.userAgentData?.mobile===true||/Android|iPad|iPhone|Mobile/iu.test(navigator.userAgent),heapUsed:performance.memory?.usedJSHeapSize??null,heapLimit:performance.memory?.jsHeapSizeLimit??null,secure:isSecureContext,worker:typeof Worker==='function',offscreen:typeof OffscreenCanvas==='function'}));
 console.log(JSON.stringify({stage:'actual high-core profile',caps}));stage='actual high-core profile';need(caps.secure&&caps.worker&&caps.offscreen&&fo14TitleHighCoreCapacity(caps),'actual high-core capacity not emulated');
 const configure=async()=>{await p.waitForFunction(()=>!document.getElementById('memory-import').disabled);const pane=p.locator('#reference-tools');if(!await pane.evaluate(d=>d.open))await pane.locator(':scope > summary').click();const adv=pane.locator('details').filter({has:p.locator('summary',{hasText:'進階：指定現場術語'})});if(!await adv.evaluate(d=>d.open))await adv.locator(':scope > summary').click();await p.locator('#profile').selectOption('fab');await (await openAdvanced(p,'public-auto')).uncheck();await (await openAdvanced(p,'repeat-enabled')).check();};
 stage='owner import';await configure();const dialog=p.waitForEvent('dialog').then(async d=>{need(d.message().includes(pack.batchSha.slice(0,12))&&d.message().includes('8 筆譯文'),'exact owner prompt');await d.accept();});await Promise.all([dialog,p.locator('#memory-import').setInputFiles({name:'approved-title.json',mimeType:'application/json',buffer:packBytes})]);await p.waitForFunction(()=>document.getElementById('memory-status').textContent.includes('已新增 8 筆已審核本機譯文'));
 const ready=async()=>{await p.locator('#results pre[data-side="translation"]').filter({hasText:pack.entries[0].translation}).first().waitFor({timeout:300000});await p.waitForFunction(()=>document.getElementById('save')?.disabled===false,null,{timeout:300000});};
 const save=async mode=>{
  stage=mode+' actual ordinary Save';const saveAt=Date.now();await p.evaluate(()=>window.__titleWitness.arm());const [download]=await Promise.all([p.waitForEvent('download',{timeout:150000}),p.locator('#save').click()]);let output;try{output=await readFile(await download.path());}finally{await download.delete();}const saveElapsedMs=Date.now()-saveAt;
  const w=await p.evaluate(()=>window.__titleWitness.take());let code=null,stop=null,progress=[],composition=null,fallback=null,route=null;try{const control=await openAdvanced(p,'layout-report'),[file]=await Promise.all([p.waitForEvent('download',{timeout:5000}),control.click({timeout:5000})]);try{const raw=await readFile(await file.path());need(raw.length<2*1024*1024,'layout report bounded');const row=JSON.parse(raw).find(x=>x.kind==='native-scoped-boundary');code=/^[a-z-]{1,60}$/u.test(row?.titleSerialStage)?row.titleSerialStage:null;route=['batch','serial'].includes(row?.titleSerialMode)?row.titleSerialMode:null;
  const phases=['source-seal','source-native','probe','omission','visible-first','visible-last','carrier-first','carrier-last','raster','seal'],reasons=['operation-aborted','worker-error','worker-message-error','port-message-error','overall-deadline','message-dispatch-held','authority-held','unexpected-reply','seal-deadline','phase-deadline','whole-seal-deadline','complete','contract-held'];
  const final=row?.titleSerialFinal;const finalStages=['protected-scope-held','protected-stamp-overlap','owner-revision-held','composition-save','host-reopen','host-native-transcript-drift','host-protected-pixels','host-reproof-verified','host-reproof-exception','composition-exception','composition-held','verified'];if(final&&finalStages.includes(final.stage)&&Number.isSafeInteger(final.page)&&final.page>=0&&final.page<=8)composition={stage:final.stage,page:final.page};fallback=typeof row?.titleSerialFallback==='boolean'?row.titleSerialFallback:null;
  const q=row?.titleSerialWorkerStop;if(q&&reasons.includes(q.reason)&&phases.includes(q.phase)&&Number.isSafeInteger(q.page)&&q.page>=0&&q.page<=8&&Number.isSafeInteger(q.elapsedMs)&&q.elapsedMs>=0&&q.elapsedMs<=81000)stop={reason:q.reason,page:q.page,phase:q.phase,elapsedMs:q.elapsedMs};
  if(Array.isArray(row?.titleSerialProgress)&&row.titleSerialProgress.length<=17)progress=row.titleSerialProgress.filter(q=>['seal-ready','phase-proved','page-proved','whole-proved'].includes(q?.kind)&&phases.includes(q.phase)&&Number.isSafeInteger(q.page)&&q.page>=0&&q.page<=8&&Number.isSafeInteger(q.ms)&&q.ms>=0&&q.ms<=81000).map(q=>({kind:q.kind,page:q.page,phase:q.phase,ms:q.ms}));}finally{await file.delete();}}catch{}
  console.log(JSON.stringify({stage:'actual title ordinary dispatch',mode,route,saveElapsedMs,requests:w.req.length,ready:w.ready?{ms:Math.round(w.ready.ms)}:null,held:w.held,sealStages:w.sealStages,pages:w.pages.length,intermediate:w.intermediate.length,final:!!w.final,terminated:w.terminated,malformed:w.bad,host:code,stop,progress,composition,fallback}));
  need(!w.bad&&w.req.length===1&&w.ready&&w.ready.ms<=9000&&!w.held&&w.pages.length===16&&w.intermediate.length===15&&w.final&&w.terminated===1&&code==='verified'&&route==='batch'&&stop?.reason==='complete'&&progress.length===17&&progress.filter(x=>x.kind==='phase-proved').length===15,'one actual ordered Worker and independent host verified');
  const q=w.req[0],r=w.final,worker=Buffer.from(r.base64,'base64');need(q.sourceSha===fo14TitleEdition&&r.nonce===q.nonce&&r.version===q.version&&q.version===await p.locator('script[data-native-pdf-worker]').getAttribute('data-native-pdf-worker')&&sha(worker)===r.sha&&r.ms<=81000,'same actual source and packaged output final identity');
  let prior=fo14TitleEdition;const pageTiming=[],artifacts=[];
  for(const [i,h] of w.intermediate.entries()){
   const request=w.pages[i],want=batchSchedule[i];
   need(request.step===i&&h.step===i&&request.phase===want[0]&&h.phase===want[0]&&request.page===want[1]&&h.page===want[1]&&request.priorSha===prior&&h.priorSha===prior&&h.phaseSha===sha(JSON.stringify([q.nonce,q.version,i,h.phase,h.page,prior,h.artifactSha]))&&h.ms-request.ms<=9000,'exact batch ordered phase and hard phase deadline');
   const pr=progress[i+1];need(pr.kind==='phase-proved'&&pr.phase===h.phase&&pr.page===h.page&&pr.ms<=9000,'actual product phase timing');
   artifacts.push(h.artifactSha);prior=h.phaseSha;pageTiming.push({phase:h.phase,page:h.page,ms:Math.round(h.ms-request.ms)});
  }
  need(new Set(artifacts).size===15&&r.sha===artifacts[6]&&r.proofs.every((proof,i)=>proof.page===i+1&&proof.sourceSha===fo14TitleEdition&&proof.omissionSha===artifacts[2]&&proof.visibleSha===artifacts[4]&&proof.finalSha===r.sha&&sha(JSON.stringify(proof))===artifacts[7+i]),'exact per-page source/omission/visible/final proof');
  const seal=w.pages[15];need(seal.step===15&&seal.page===8&&seal.phase==='seal'&&seal.priorSha===prior&&r.priorSha===prior&&r.ms-seal.ms<=9000&&progress.at(-1).kind==='whole-proved'&&progress.at(-1).ms<=9000,'final whole seal within hard phase deadline');
  const a=await native(worker),b=await native(output);
  if(!same(a,b)){
   const details=[];for(let i=0;i<Math.max(a.length,b.length);i++){const x=a[i],y=b[i];if(same(x,y))continue;
    const j=x&&y?Array.from({length:Math.max(x.items.length,y.items.length)},(_,k)=>k).find(k=>!same(x.items[k],y.items[k])):null,u=x?.items[j],v=y?.items[j];
    details.push({page:i+1,workerCount:x?.items.length??null,downloadCount:y?.items.length??null,viewEqual:!!x&&!!y&&same(x.view,y.view),rotationEqual:!!x&&!!y&&x.rotation===y.rotation,firstIndex:j??null,textHashWorker:u?sha(u[0]):null,textHashDownload:v?sha(v[0]):null,positionEqual:!!u&&!!v&&same(u.slice(1),v.slice(1)),downloadMatchesOriginal:!!y&&same(y,original[i])});
   }
   console.log(JSON.stringify({stage:'actual title native download difference',workerSha:r.sha,downloadSha:sha(output),workerPages:a.length,downloadPages:b.length,composition,fallback,details}));
  }
  need(a.length===8&&same(a,b)&&composition?.stage==='verified'&&fallback===false,'download whole native transcript and actual final composition verified');const proofCounts=[];
  for(const [i,d] of sourcePins.sourcePages.entries()){
   const before=original[i],after=a[i],proof=r.proofs[i],removed=d.nativeItems.titleAndSubtitle.slice(0,2).map(t=>t.index),remain=before.items.filter((_,j)=>!removed.includes(j));let at=0,added=[];
   for(const item of after.items){if(at<remain.length&&same(item,remain[at]))at++;else added.push(item);}
   need(at===remain.length&&same(added.map(x=>flat(x[0])),target.map(flat))&&proof.scopes.length===2&&sha(JSON.stringify(after.items))===proof.nativeSHA,'all exact nonselected native and two carriers');
   const counts=[];for(const scale of [1,1.5]){const a=await raster(input,i+1,scale),b=await raster(worker,i+1,scale),z=delta(a,b,proof.scopes);need(z.exterior===0&&z.overlap===0&&z.counts.every(n=>n>=20),'all original exterior and both visible scope minima');counts.push({scale,...z});}
   need(await verifyDisplayNativeProtectedPixels({candidate:worker,output,pageNumber:i+1,scopes:proof.scopes,open,createCanvas}),'download exact protected two scopes and halo');proofCounts.push({page:i+1,counts});
  }
  need(outbound===0,'offline');console.log(JSON.stringify({stage:'actual ordinary title Save verified',mode,route,saveElapsedMs,sourceSha:fo14TitleEdition,workerSha:r.sha,downloadSha:sha(output),closureSha:r.closureSha,pages:8,nativeScopes:16,elapsedMs:Math.round(r.ms),pageTiming,wholeSealMs:Math.round(r.ms-seal.ms),independentCounts:proofCounts,network:0,ownerDeviceImported:false}));
 };
 stage='fresh chooser';await p.locator('#file').setInputFiles({name:'fixed-public-source.pdf',mimeType:'application/pdf',buffer:input});await ready();await save('fresh');
 console.log(JSON.stringify({stage:'actual ordinary fresh-only Fo14 exact proof',fresh:8,cache:0,restore:0,physicalScopesPerRoute:16,network:0,ownerDeviceImported:false}));

}catch(e){console.error(JSON.stringify({stage,expected:'actual fixed independent eight-page title ordinary highcore Save proof',actual:'held',reason:e?.message?.match(/^[a-zA-Z0-9 /_-]{1,100}$/u)?.[0]??'bounded-stage-held'}));process.exitCode=1;}
finally{await browser?.close();server?.closeAllConnections();server?.close();}
