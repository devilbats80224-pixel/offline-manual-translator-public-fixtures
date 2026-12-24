// Exact current Worker ordered eight-page session only, no full app/model/body.
import {readFile,writeFile,rename} from 'node:fs/promises';import {resolve,dirname} from 'node:path';import {createHash} from 'node:crypto';import {createServer} from 'node:http';import {once} from 'node:events';import {chromium} from '@playwright/test';
import {admitContextualReviewPack} from '../src/private-contextual-reviewed-batch.mjs';import {exactFo14TitleEntries,fo14TitleEdition,fo14TitleHighCoreCapacity} from '../src/native-fo14-title-serial-gate.mjs';
const sha=b=>createHash('sha256').update(b).digest('hex'),need=(v,s)=>{if(!v)throw Error(s);};
// Separate typed checkpoint is persisted before assertions/runner teardown.
// No browser source, PDF, text, stack or receipt body is written.
const stageNames=new Set('seal-source-shape seal-source-digest seal-original-object-closure seal-pdf-open seal-page-source seal-page-digest-held seal-context-slot seal-context-held seal-pdf-close seal-deadline seal-ready seal-exception closure-source-identity-held closure-pdf-load closure-page-count-held closure-object-table closure-object-root-held closure-page-source closure-page-source-held closure-original-proved closure-exception page-original-native page-raw-probe page-native-omission page-native-omission-proved page-foreground page-searchable-carrier page-prior-object-closure page-independent-source-raster page-independent-omission-raster page-independent-visible-raster page-independent-final-raster page-exact-native-proved full-original-closure original-rendered-glyph-transcript raw-slot-probe probe-original-object-closure probe-rendered-transcript numeric-title-omission omission-original-object-closure omission-rendered-transcript native-title-omission-proved batch-page-foreground batch-visible-save batch-page-carrier batch-final-save batch-final-object-closure batch-final-native-proved host-reproof-start host-reproof-complete host-reproof-held'.split(' '));
const stopNames=new Set('operation-aborted worker-error worker-message-error port-message-error overall-deadline message-dispatch-held authority-held unexpected-reply seal-deadline phase-deadline whole-seal-deadline complete contract-held'.split(' '));
const progressNames=new Set(['seal-ready','phase-proved','page-proved','whole-proved']);
const events=[];let checkpointPath=null,checkpointQueue=Promise.resolve();
function typedEvent(x){
 if(!x||!['stage','progress','stop','initial','result','held'].includes(x.kind)||!Number.isSafeInteger(x.page)||x.page<0||x.page>8||!Number.isSafeInteger(x.ms)||x.ms<0||x.ms>120000)return null;
 const names=x.kind==='stage'?stageNames:x.kind==='stop'?stopNames:x.kind==='progress'?progressNames:null;
 return {kind:x.kind,page:x.page,ms:x.ms,...(names?{name:names.has(x.name)?x.name:'other'}:{}),...(['progress','stop'].includes(x.kind)?{phase:['source-seal','source-native','probe','omission','visible-first','visible-last','carrier-first','carrier-last','raster','seal'].includes(x.phase)?x.phase:'other'}:{})};
}
function checkpoint(x){
 const event=typedEvent(x);if(!checkpointPath||!event||events.length>=300)return Promise.resolve();
 events.push(event);
 const bytes=Buffer.from(JSON.stringify({schema:1,repo:1509056338,run:process.env.GITHUB_RUN_ID,attempt:process.env.GITHUB_RUN_ATTEMPT,sourceSha:fo14TitleEdition,patchedTree:'9f6a154dbe9e11e6e7f9cb2cbe6e5d77783a4f1a',events})+'\n');
 if(bytes.length>32768)throw Error('typed checkpoint cap');
 checkpointQueue=checkpointQueue.then(async()=>{const tmp=checkpointPath+'.next';await writeFile(tmp,bytes,{flag:'wx',mode:0o600});await rename(tmp,checkpointPath);});
 return checkpointQueue;
}
let server,browser,stage='exact owner identity';
try{
 need(process.env.GITHUB_REPOSITORY==='devilbats80224-pixel/offline-manual-translator-public-fixtures'&&process.env.PRIVATE_REPO==='true'&&process.env.PRIVATE_REPO_ID==='1509056338','exact private owner');
 const temp=resolve(process.env.RUNNER_TEMP??'');checkpointPath=resolve(process.env.FO14_TYPED_CHECKPOINT??'');
 need(dirname(checkpointPath)===temp&&/^fo14-typed-[0-9]+-[0-9]+\.json$/u.test(checkpointPath.split('/').at(-1))&&/^[0-9]+$/u.test(process.env.GITHUB_RUN_ID??'')&&/^[0-9]+$/u.test(process.env.GITHUB_RUN_ATTEMPT??''),'exclusive private checkpoint route');
 await writeFile(checkpointPath,'',{flag:'wx',mode:0o600});await checkpoint({kind:'initial',page:0,ms:0});
 const source=await readFile('../fixtures/foamtec-14.pdf'),raw=await readFile('../ci/owner-reviewed-fo14-title-pack-8.json');need(sha(source)===fo14TitleEdition&&source.length===14780934&&sha(raw)==='54629a27166564ddcd0ccb137017c08a54d4ff40354db5f981632adf3c3b9bf2','fixed source and pack8');
 const entries=exactFo14TitleEntries(await admitContextualReviewPack({raw:raw.toString('utf8'),existing:[],confirm:x=>x.count===8&&x.newCount===8}));need(entries?.length===8,'exact approved entries');
 stage='actual product native Worker bundle';const buildSource=await readFile('build.mjs','utf8'),start=buildSource.indexOf('const nativeWorkerFiles='),end=buildSource.indexOf('const out=await build(',start);need(start>=0&&end>start&&buildSource.slice(start,end).includes("entryPoints:['src/pdf-native-worker.mjs']"),'exact Worker build prelude');
 const code=`import {build} from '${import.meta.resolve('esbuild')}';import {readFile,writeFile,rename} from 'node:fs/promises';import {resolve,dirname} from 'node:path';import {createHash} from 'node:crypto';const nativeWorkerBuild=true,nativeOpaqueReview=true;\n${buildSource.slice(start,end)}\nexport {nativeWorkerVersion,nativePdfWorker};`;
 const {nativeWorkerVersion:version,nativePdfWorker}=await import('data:text/javascript;base64,'+Buffer.from(code).toString('base64')),script=nativePdfWorker.outputFiles[0].text;
 need(script.length>100&&script.length<=8*1024*1024&&/^[a-f0-9]{64}$/u.test(version),'bounded actual Worker bundle');
 stage='actual independent main host bundle';const {build}=await import('esbuild'),host=await build({stdin:{resolveDir:process.cwd(),sourcefile:'exact-fo14-ordered-host.mjs',contents:`import {requestFo14TitleBatch} from './src/native-fo14-title-batch-protocol.mjs';
 import {verifyFo14TitleSerialHost} from './src/native-fo14-title-replacement.mjs';
 import * as pdfjs from 'pdfjs-dist/legacy/build/pdf.mjs';import {WorkerMessageHandler} from 'pdfjs-dist/legacy/build/pdf.worker.mjs';import {pipePDF} from './src/layout.mjs';
 globalThis.pdfjsWorker={WorkerMessageHandler};globalThis.__exactTitleRequest=requestFo14TitleBatch;
 globalThis.__exactTitleHost=({source,candidate,finalSha,proofs,signal,isCurrent})=>verifyFo14TitleSerialHost({source,candidate,finalSha,proofs,signal,isCurrent,batch:true,open:data=>pdfjs.getDocument({...pipePDF(),disableFontFace:true,data}),OPS:pdfjs.OPS,createCanvas:(w,h)=>{const c=new OffscreenCanvas(w,h);c.toBlob=(fn,type)=>{void c.convertToBlob({type}).then(fn,()=>fn(null));};return c;}});
 `},bundle:true,write:false,minify:true,format:'iife',platform:'browser',loader:{'.wasm':'binary'},define:{'import.meta.url':'location.href'},target:'chrome138'});
 const hostScript=host.outputFiles[0].text;

 stage='real highcore browser source seal';server=createServer((q,r)=>{if(q.url!=='/')return r.writeHead(404).end();r.setHeader('Content-Type','text/html');r.end('<!doctype html><title>Exact private source seal</title>');});server.listen(0,'127.0.0.1');await once(server,'listening');const url='http://127.0.0.1:'+server.address().port+'/';
 browser=await chromium.launch();const context=await browser.newContext({serviceWorkers:'block',viewport:{width:1120,height:780}});let outbound=0;await context.route(/^https?:/u,r=>r.request().url()===url&&r.request().isNavigationRequest()?r.continue():(outbound++,r.abort()));await context.routeWebSocket('**/*',async s=>{outbound++;await s.close();});
 const page=await context.newPage();await page.goto(url);await page.addScriptTag({content:hostScript});
 const caps=await page.evaluate(()=>({cores:navigator.hardwareConcurrency,memory:navigator.deviceMemory??null,fine:matchMedia('(pointer:fine)').matches,mobile:navigator.userAgentData?.mobile===true||/Android|iPad|iPhone|Mobile/iu.test(navigator.userAgent),heapUsed:performance.memory?.usedJSHeapSize??null,heapLimit:performance.memory?.jsHeapSizeLimit??null,secure:isSecureContext,worker:typeof Worker==='function',offscreen:typeof OffscreenCanvas==='function'}));
 need(caps.secure&&caps.worker&&caps.offscreen&&fo14TitleHighCoreCapacity(caps),'real highcore capacity not emulated');
 await page.exposeBinding("__fo14TypedCheckpoint",(_source,event)=>checkpoint(event));
 const result=await page.evaluate(async({source64,entries,version,script,edition})=>{
  const emit=e=>void globalThis.__fo14TypedCheckpoint(e).catch(()=>{});
  const source=Uint8Array.from(atob(source64),c=>c.charCodeAt(0)),started=performance.now(),stages=[],progress=[],wire=[];let stop=null,terminated=0,bad=false,actualNonce=null;
  const validStage=r=>typeof r?.stage==='string'&&/^[a-z-]{1,60}$/u.test(r.stage)&&Number.isInteger(r.page)&&r.page>=0&&r.page<=8&&Number.isInteger(r.elapsedMs)&&r.elapsedMs>=0&&r.elapsedMs<=81000;
  const schedule=[['source-native',0],['probe',0],['omission',0],['visible-first',0],['visible-last',0],['carrier-first',0],['carrier-last',0],...Array.from({length:8},(_,i)=>['raster',i+1])];
  const descriptor=Object.getOwnPropertyDescriptor(MessagePort.prototype,'onmessage');
  Object.defineProperty(MessagePort.prototype,'onmessage',{...descriptor,set(listener){return descriptor.set.call(this,typeof listener==='function'?function(e){const r=e.data;if(r?.nonce===actualNonce&&r.version===version){if(r.kind==='fo14-batch-proved'){const want=schedule[wire.length];if(!want||Object.hasOwn(r,'bytes')||r.step!==wire.length||r.phase!==want[0]||r.page!==want[1])bad=true;else wire.push({page:r.page,phase:r.phase,partialBytesExposed:false});}if(r.kind==='fo14-batch-complete'&&(r.page!==8||r.step!==15||r.phase!=='seal'||wire.length!==15))bad=true;}return listener.call(this,e);}:listener);}});
  const capacity=()=>({cores:navigator.hardwareConcurrency,memory:navigator.deviceMemory??null,fine:matchMedia('(pointer:fine)').matches,mobile:navigator.userAgentData?.mobile===true||/Android|iPad|iPhone|Mobile/iu.test(navigator.userAgent),heapUsed:performance.memory?.usedJSHeapSize??null,heapLimit:performance.memory?.jsHeapSizeLimit??null});
  const signal=new AbortController().signal;
  const r=await globalThis.__exactTitleRequest({source,entries,version,signal,capacity,isCurrent:()=>document.visibilityState==='visible',onStop:x=>{if(/^[a-z-]{1,60}$/u.test(x?.reason)&&Number.isInteger(x.page)&&x.page>=0&&x.page<=8&&Number.isInteger(x.elapsedMs)){stop=x;emit({kind:'stop',page:x.page,ms:x.elapsedMs,name:x.reason,phase:x.phase});}},onProgress:x=>{if(['seal-ready','phase-proved','page-proved','whole-proved'].includes(x?.kind)&&Number.isInteger(x.page)&&Number.isInteger(x.ms)&&progress.length<35){progress.push(x);emit({kind:'progress',page:x.page,ms:x.ms,name:x.kind,phase:x.phase});}},startWorker(){
   const url=URL.createObjectURL(new Blob([script],{type:'text/javascript'})),w=new Worker(url);
   w.addEventListener('message',({data:x})=>{if(x?.kind==='fo14-title-batch-stage'&&x.version===version&&x.nonce===actualNonce&&validStage(x)&&stages.length<128){stages.push({stage:x.stage,page:x.page,elapsedMs:x.elapsedMs});emit({kind:'stage',page:x.page,ms:x.elapsedMs,name:x.stage});}});
   return {postMessage(m,t){actualNonce=m.nonce;w.postMessage(m,t);},terminate(){terminated++;w.terminate();URL.revokeObjectURL(url);},set onerror(fn){w.onerror=fn;},set onmessageerror(fn){w.onmessageerror=fn;}};
  }});
  const elapsedMs=Math.round(performance.now()-started),hex=x=>typeof x==='string'&&/^[a-f0-9]{64}$/u.test(x),digest=r?Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',r.bytes)),x=>x.toString(16).padStart(2,'0')).join(''):null;
  const proofs=r?.proofs?.map(p=>({page:p.page,sourceSha:p.sourceSha,omissionSha:p.omissionSha,visibleSha:p.visibleSha,finalSha:p.finalSha,nativeSHA:p.nativeSHA,scopes:p.scopes,changes:p.changes}));
  if(r&&digest===r.finalSha&&terminated===1&&!bad){
   // Keep the exact worker-complete candidate inside this one diagnostic
   // page. The caller gets only typed proof metadata, never PDF bytes.
   globalThis.__fo14BatchHostProof=async()=>{
    delete globalThis.__fo14BatchHostProof;const hostStart=performance.now();emit({kind:'stage',page:0,ms:0,name:'host-reproof-start'});
    const scopes=await globalThis.__exactTitleHost({source,candidate:r.bytes,finalSha:r.finalSha,proofs:r.proofs,signal,isCurrent:()=>document.visibilityState==='visible'});
    const hostElapsedMs=Math.round(performance.now()-hostStart),hostScopeCount=Array.isArray(scopes)?scopes.reduce((n,p)=>n+(p.scopes?.length??0),0):0;
    const hostVerified=Array.isArray(scopes)&&scopes.length===8&&scopes.every((p,i)=>p.page===i+1&&JSON.stringify(p.scopes)===JSON.stringify(r.proofs[i].scopes))&&hostScopeCount===16;
    emit({kind:'stage',page:8,ms:Math.min(120000,hostElapsedMs),name:hostVerified?'host-reproof-complete':'host-reproof-held'});return {hostVerified,hostElapsedMs,hostScopeCount};
   };
  }
  return {kind:r?'complete':'held',elapsedMs,progress,stop,stages,wire,terminated,bad,finalSha:digest,finalMatches:!!r&&digest===r.finalSha&&hex(r.closureSha),closureSha:r?.closureSha??null,artifacts:r?.artifacts??[],proofs:proofs??[]};
 },{source64:source.toString('base64'),entries,version,script,edition:fo14TitleEdition});
 await checkpoint({kind:'result',page:result.progress?.filter(r=>r.kind==='phase-proved'&&r.phase==='raster').length??0,ms:result.elapsedMs});await checkpointQueue;
 need(outbound===0,'offline');console.log(JSON.stringify({stage:'actual exact title Worker batched eight-page diagnostic',sourceSha:fo14TitleEdition,version,workerBundleSHA:sha(script),caps,...result,outbound,ordinarySaveVerified:false,pagesAdvanced:result.progress?.filter(r=>r.kind==='phase-proved'&&r.phase==='raster').length??0,modelCalls:0}));
 const schedule=[['source-native',0],['probe',0],['omission',0],['visible-first',0],['visible-last',0],['carrier-first',0],['carrier-last',0],...Array.from({length:8},(_,i)=>['raster',i+1])];
 need(result.kind==='complete'&&result.finalMatches&&result.elapsedMs<=81000&&result.terminated===1&&!result.bad&&result.stop?.reason==='complete'&&result.progress.length===17&&result.progress[0].kind==='seal-ready'&&result.progress[0].ms<=9000&&result.progress.at(-1).kind==='whole-proved'&&result.progress.at(-1).ms<=9000&&result.progress.filter(r=>r.kind==='phase-proved').length===15&&result.progress.filter(r=>r.kind==='phase-proved').every((r,i)=>r.phase===schedule[i][0]&&r.page===schedule[i][1]&&r.ms<=9000)&&result.wire.length===15&&result.wire.every((r,i)=>r.phase===schedule[i][0]&&r.page===schedule[i][1]&&!r.partialBytesExposed)&&result.artifacts.length===15&&result.proofs.length===8,'actual batched eight-page Worker complete without partial bytes within hard deadlines');
 for(const [i,p] of result.proofs.entries())need(p.page===i+1&&p.sourceSha===fo14TitleEdition&&p.omissionSha===result.artifacts[2]&&p.visibleSha===result.artifacts[4]&&p.finalSha===result.finalSha&&p.finalSha===result.artifacts[6]&&p.scopes.length===2&&p.changes.length===2&&p.changes.every((v,j)=>v.scale===[1,1.5][j]&&v.carrierDelta===0&&[v.removed,v.written,v.finalDelta].every(z=>z.exterior===0&&z.overlap===0&&z.foreignInk===0&&z.counts.length===2&&z.counts.every(n=>Number.isSafeInteger(n)&&n>=20))),'exact actual per-page scopes and both-scale deltas');
 stage='independent actual main-host original candidate complete reproof';
 const hostResult=await page.evaluate(()=>globalThis.__fo14BatchHostProof?.());await checkpointQueue;
 need(outbound===0,'offline independent host');console.log(JSON.stringify({stage,...hostResult,outbound,ordinarySaveVerified:false}));
 need(hostResult?.hostVerified&&hostResult.hostScopeCount===16,'independent actual main-host original candidate complete reproof');

}catch(e){try{await checkpoint({kind:'held',page:0,ms:0});await checkpointQueue;}catch{}console.error(JSON.stringify({stage,actual:'held',reason:stage==='actual independent main host bundle'?'main-host-bundle-compile-held':e?.message?.match(/^[a-zA-Z0-9 /_-]{1,100}$/u)?.[0]??'typed-stage-held'}));process.exitCode=1;}finally{await browser?.close();server?.closeAllConnections();server?.close();}
