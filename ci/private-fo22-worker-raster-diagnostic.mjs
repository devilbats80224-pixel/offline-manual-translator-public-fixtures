// Exact actual Browser Worker diagnostic only; no app/body inference.
import {readFile} from 'node:fs/promises';import {createHash} from 'node:crypto';import {createServer} from 'node:http';import {once} from 'node:events';
import {chromium} from '@playwright/test';
import {admitContextualReviewPack} from '../src/private-contextual-reviewed-batch.mjs';
import {boundedScopedSaveWorkerRequest} from '../src/pdf-native-worker-boundary.mjs';
const sha=b=>createHash('sha256').update(b).digest('hex'),need=(v,s)=>{if(!v)throw Error(s);};
let server,browser,stage='exact-private-identity';
try{
 need(process.env.GITHUB_REPOSITORY==='devilbats80224-pixel/offline-manual-translator-public-fixtures'&&process.env.PRIVATE_REPO==='true'&&process.env.PRIVATE_REPO_ID==='1509056338','private-owner');
 const source=await readFile('../fixtures/foamtec-22.pdf'),pack=await readFile('../ci/owner-reviewed-fo22-compound-pack-2.json');
 const sourceSha='f0d40bf22a3232151c25116b5c7320b775e0e84d4df0f60b9272a90547036c04';need(sha(source)===sourceSha&&sha(pack)==='2236183aabb5e53b0afafd73802be45fb421f86d07198152360bda0c17f29b26','exact source and two reviewed entries');
 const approved=await admitContextualReviewPack({raw:pack.toString('utf8'),existing:[],confirm:v=>v.count===2&&v.newCount===2});need(approved?.length===2,'exact approved fixture');
 stage='exact product Worker build prelude';
 // Execute the actual pinned build.mjs native Worker block, not a parallel
 // hand-copied recipe. No translation engine/model/full HTML is built.
 const buildSource=await readFile('build.mjs','utf8'),start=buildSource.indexOf('const nativeWorkerFiles='),end=buildSource.indexOf('const out=await build(',start);
 need(start>=0&&end>start&&buildSource.slice(start,end).includes("entryPoints:['src/pdf-native-worker.mjs']"),'fixed native worker block');
 const code=`import {build} from '${import.meta.resolve('esbuild')}';import {readFile} from 'node:fs/promises';import {createHash} from 'node:crypto';const nativeWorkerBuild=true,nativeOpaqueReview=true;\n${buildSource.slice(start,end)}\nexport {nativeWorkerVersion,nativePdfWorker};`;
 const {nativeWorkerVersion:version,nativePdfWorker}=await import('data:text/javascript;base64,'+Buffer.from(code).toString('base64'));
 const script=nativePdfWorker.outputFiles[0].text.replace(/<\/script/giu,'<\\/script');
 const {build}=await import('esbuild');
 const host=await build({stdin:{resolveDir:process.cwd(),sourcefile:'exact-host-only.mjs',contents:`
 import * as pdfjs from 'pdfjs-dist/legacy/build/pdf.mjs';
 import {WorkerMessageHandler} from 'pdfjs-dist/legacy/build/pdf.worker.mjs';
 import {pipePDF} from './src/layout.mjs';
 import {verifyFo22CompoundHost} from './src/native-fo22-compound-replacement.mjs';
 globalThis.pdfjsWorker={WorkerMessageHandler};
 globalThis.__fo22ExactHost=({source,sourceSha,rows,candidate,finalSha,signal,onStage,onDiagnostic})=>verifyFo22CompoundHost({source,sourceSha,pageNumber:7,displayRotation:0,rows,candidate,finalSha,
  open:data=>pdfjs.getDocument({...pipePDF(),disableFontFace:true,data}),OPS:pdfjs.OPS,createCanvas:(w,h)=>{const c=new OffscreenCanvas(w,h);c.toBlob=(fn,type)=>{void c.convertToBlob({type}).then(fn,()=>fn(null));};return c;},signal,onStage,onDiagnostic});
 `},bundle:true,write:false,minify:true,format:'iife',platform:'browser',loader:{'.wasm':'binary'},define:{'import.meta.url':'location.href'},target:'chrome138'});
 const hostScript=host.outputFiles[0].text;

 need(script.length>100&&script.length<=8*1024*1024&&/^[a-f0-9]{64}$/u.test(version),'bounded exact worker bundle');
 const members=approved.map((entry,i)=>({rowIndex:13+i,original:entry.source,localized:entry.translation,current:entry.translation,entry}));
 const wire=boundedScopedSaveWorkerRequest({source:new Uint8Array(source),sourceSha,scopedPage:{pageNumber:7,view:[0,0,612,792],displayRotation:0,rows:[{kind:'fo22-compound',rowIndex:13,members}]}},version);need(wire,'exact worker wire');
 stage='isolated real browser Worker';server=createServer((q,r)=>{if(q.url!=='/')return r.writeHead(404).end();r.setHeader('Content-Type','text/html');r.end('<!doctype html><title>Exact private Worker scope</title>');});server.listen(0,'127.0.0.1');await once(server,'listening');const url='http://127.0.0.1:'+server.address().port+'/';
 browser=await chromium.launch();const context=await browser.newContext({serviceWorkers:'block'});let outbound=0;await context.route(/^https?:/u,r=>r.request().url()===url&&r.request().isNavigationRequest()?r.continue():(outbound++,r.abort()));await context.routeWebSocket('**/*',async s=>{outbound++;await s.close();});
 const page=await context.newPage();await page.goto(url);await page.addScriptTag({content:hostScript});
 const result=await page.evaluate(async({script,version,source64,wire})=>{
  const b=atob(source64),source=Uint8Array.from(b,c=>c.charCodeAt(0)),nonce=Array.from(crypto.getRandomValues(new Uint8Array(16)),v=>v.toString(16).padStart(2,'0')).join('');
  const original=source.slice(),started=performance.now(),workerURL=URL.createObjectURL(new Blob([script],{type:'text/javascript'})),worker=new Worker(workerURL),channel=new MessageChannel();
  const caps={cores:navigator.hardwareConcurrency,memory:navigator.deviceMemory??null,heapUsed:performance.memory?.usedJSHeapSize??null,heapLimit:performance.memory?.jsHeapSizeLimit??null};
  return await new Promise(resolve=>{
   let done=false,workerStopped=false,timer;
   const stopWorker=()=>{if(workerStopped)return;workerStopped=true;channel.port1.close();worker.terminate();URL.revokeObjectURL(workerURL);};
   const finish=value=>{if(done)return;done=true;clearTimeout(timer);stopWorker();resolve({caps,elapsedMs:Math.round(performance.now()-started),...value});};
   const small=v=>Number.isSafeInteger(v)&&v>=0&&v<=2_000_000;
   const diag=list=>Array.isArray(list)&&list.length<=24?list.flatMap(r=>{
    if(!['original','clean','visible','final','removal','edge','row-only','fringe','host-source-proof','host-candidate'].includes(r?.phase)||![0,1,1.5].includes(r.scale)||!['open','native-items','viewport','canvas','render','readback','complete','delta','ownership','owned','final-proved'].includes(r.step))return [];
    const q={phase:r.phase,scale:r.scale,step:r.step};if(small(r.ms))q.ms=r.ms;if(small(r.width)&&r.width<=4096)q.width=r.width;if(small(r.height)&&r.height<=4096)q.height=r.height;
    if(['document-unavailable','canvas-factory','image-canvas','font-loader','typeerror','invalidstateerror','formaterror','unknownerrorexception','rangeerror','renderingcancelledexception','other'].includes(r.error))q.error=r.error;
    if(r.counts?.length===7&&r.counts.every(small)&&small(r.exterior)&&small(r.changed)){q.counts=r.counts;q.exterior=r.exterior;q.changed=r.changed;}
    if(r.phase==='edge'){
     const rgba=a=>Array.isArray(a)&&a.length===4&&a.every(v=>Number.isInteger(v)&&v>=0&&v<=255);
     q.selectedHashMatch=r.selectedHashMatch===true;q.filteredEqualClean=r.filteredEqualClean===true;
     for(const k of ['selectedCount','filteredVsClean','callbackCount','actualShows','expectedShows','argMismatch','missingList','invalidIndices','nonShowCallbacks'])if(small(r[k]))q[k]=r[k];
     if(Array.isArray(r.nonShowKinds)&&r.nonShowKinds.length<=128&&r.nonShowKinds.every(v=>Array.isArray(v)&&v.length===2&&Number.isSafeInteger(v[0])&&v[0]>=0&&v[0]<1024&&small(v[1])))q.nonShowKinds=r.nonShowKinds;
     q.edges=Array.isArray(r.edges)&&r.edges.length<=8?r.edges.flatMap(e=>{if(!small(e.x)||!small(e.y)||e.x>4096||e.y>4096||!Array.isArray(e.nearest)||e.nearest.length!==1||!Number.isInteger(e.nearest[0])||e.nearest[0]<0||e.nearest[0]>6||!small(e.distance)||!rgba(e.before)||!rgba(e.after))return [];return [{x:e.x,y:e.y,nearest:e.nearest,distance:e.distance,before:e.before,after:e.after,...(rgba(e.filtered)?{filtered:e.filtered,rowMatchesClean:e.rowMatchesClean===true,rowSelectedCount:small(e.rowSelectedCount)?e.rowSelectedCount:null}:{}),...(rgba(e.rowOnly)?{rowOnly:e.rowOnly,rowOnlyMatchesClean:e.rowOnlyMatchesClean===true}:{})}];}):[];
     if(Array.isArray(r.rowOnlyScales)&&r.rowOnlyScales.length===2)q.rowOnlyScales=r.rowOnlyScales.flatMap(v=>[1,1.5].includes(v.scale)&&v.operators===3&&v.changedStreams===1&&v.counts?.length===7&&v.counts.every(small)&&['exterior','changed','mismatch','missing'].every(k=>small(v[k]))?[{scale:v.scale,operators:3,changedStreams:1,counts:v.counts,exterior:v.exterior,changed:v.changed,mismatch:v.mismatch,missing:v.missing,edgeExact:v.edgeExact===true,nativeSourceProof:v.nativeSourceProof===true}]:[]);
    }
    if(r.phase==='fringe')for(const k of ['ownedFringe','unownedExterior','visibleExterior','carrierDelta'])if(small(r[k]))q[k]=r[k];
    return [q];
   }):[];
   timer=setTimeout(()=>finish({kind:'timeout'}),9000);
   worker.onerror=()=>finish({kind:'worker-error'});worker.onmessageerror=()=>finish({kind:'worker-messageerror'});channel.port1.onmessageerror=()=>finish({kind:'port-messageerror'});
   channel.port1.onmessage=async({data:d})=>{
    if(d?.version!==version||d.nonce!==nonce||d.sourceSha!==wire.sourceSha||d.pageNumber!==7)return finish({kind:'unbound-reply'});
    if(d.kind==='scoped-no-op')return finish({kind:d.kind,stage:typeof d.stage==='string'&&/^[a-z-]{1,80}$/u.test(d.stage)?d.stage:'unknown-stage',diagnostic:diag(d.compoundDiagnostic)});
    if(d.kind!=='scoped-reviewed'||!(d.bytes instanceof Uint8Array)||typeof d.finalSha!=='string')return finish({kind:'unexpected-reply'});
    const digest=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',d.bytes)),v=>v.toString(16).padStart(2,'0')).join('');
    const workerElapsedMs=Math.round(performance.now()-started);clearTimeout(timer);stopWorker();
    const hostStages=[],hostRows=[];let hostVerified=false,hostMs=0;
    const hostStart=performance.now();
    const hostController=new AbortController();let hostTimer;
    try{hostVerified=await Promise.race([globalThis.__fo22ExactHost({source:original,sourceSha:wire.sourceSha,rows:wire.scopedPage.rows,candidate:d.bytes.slice(),finalSha:d.finalSha,signal:hostController.signal,onStage:s=>{if(hostStages.length<32&&typeof s==='string'&&/^[a-z-]{1,100}$/u.test(s))hostStages.push(s);},onDiagnostic:r=>{if(hostRows.length<24)hostRows.push(r);}}),new Promise(resolve=>{hostTimer=setTimeout(()=>{hostStages.push('host-diagnostic-timeout');hostController.abort();resolve(false);},15000);})]);}catch{}finally{clearTimeout(hostTimer);hostController.abort();}
    hostMs=Math.round(performance.now()-hostStart);const compare=hostRows.find(r=>r.phase==='host-compare');
    const hostComparison=compare?{nativeEqual:compare.nativeEqual===true,scales:Array.isArray(compare.scales)&&compare.scales.length===2?compare.scales.map(v=>({scale:[1,1.5].includes(v.scale)?v.scale:null,shapeEqual:v.shapeEqual===true,changed:small(v.changed)?v.changed:null})):[]}:null;
    finish({kind:d.kind,elapsedMs:workerElapsedMs,hostVerified,hostMs,hostStages,hostDiagnostic:diag(hostRows),hostComparison,finalSha:digest,hashMatches:digest===d.finalSha,scopeCount:d.scopes?.length,diagnostic:diag(d.compoundDiagnostic),proofs:Array.isArray(d.proofs)&&d.proofs.length===2?d.proofs.map(v=>({scale:[1,1.5].includes(v.scale)?v.scale:null,removed:Array.isArray(v.removed)&&v.removed.every(small)?v.removed.slice(0,1):[],written:Array.isArray(v.written)&&v.written.every(small)?v.written.slice(0,1):[],finalDelta:Array.isArray(v.finalDelta)&&v.finalDelta.every(small)?v.finalDelta.slice(0,1):[]})):[]});
   };
   worker.postMessage({...wire,source,kind:'scoped-review',nonce,replyPort:channel.port2},[source.buffer,channel.port2]);
  });
 },{script,version,source64:source.toString('base64'),wire:{...wire,source:undefined}});
 need(outbound===0,'offline worker');console.log(JSON.stringify({diagnostic:'actual exact browser worker raster diagnostic',version,workerBundleSHA:sha(script),...result,outbound,ordinarySaveVerified:false,modelCalls:0}));
 need(result.kind==='scoped-reviewed'&&result.hashMatches===true&&result.scopeCount===1&&result.elapsedMs<=9000&&result.proofs?.length===2&&result.proofs.every((q,i)=>q.scale===[1,1.5][i]&&['removed','written','finalDelta'].every(k=>q[k]?.length===1&&Number.isInteger(q[k][0])&&q[k][0]>=20)),'actual scoped Worker green');
 const fringe=result.diagnostic?.filter(r=>r.phase==='fringe');need(fringe?.length===2&&fringe[0].step==='owned'&&fringe[1].step==='final-proved'&&fringe.every(r=>r.scale===1.5&&r.ownedFringe===2&&r.unownedExterior===0)&&fringe[1].visibleExterior===0&&fringe[1].carrierDelta===0,'actual exact source-owned two fringe forward proof');
 need(typeof result.hostVerified==='boolean'&&result.hostStages?.length>0&&result.hostMs<=15000,'actual host typed diagnostic completed');
 // Diagnostic scope only: a held host remains a hold and never grants Save.
 const hostEdge=result.hostDiagnostic?.find(x=>x.phase==='edge'),hostFringe=result.hostDiagnostic?.filter(x=>x.phase==='fringe');
 need(hostEdge?.actualShows===111&&hostEdge.expectedShows===111&&hostEdge.selectedCount===11&&hostEdge.argMismatch===0&&hostEdge.invalidIndices===0&&hostEdge.missingList===0&&hostEdge.filteredVsClean===0&&hostEdge.nonShowCallbacks===hostEdge.callbackCount-111&&hostFringe?.length===2&&hostFringe.every(x=>x.ownedFringe===2&&x.unownedExterior===0)&&hostFringe[1].visibleExterior===0&&hostFringe[1].carrierDelta===0,'actual host independently rederived exact source two ownership');
 need(result.hostVerified===true&&result.hostComparison?.nativeEqual===true&&result.hostComparison.scales.length===2&&result.hostComparison.scales.every((x,i)=>x.scale===[1,1.5][i]&&x.shapeEqual===true&&x.changed===0),'actual independent host full native/pixels reproof');
}catch(e){console.error(JSON.stringify({stage,actual:'held',reason:e?.message?.match(/^[a-zA-Z0-9 /_-]{1,100}$/u)?.[0]??'typed-stage-held'}));process.exitCode=1;}
finally{await browser?.close();server?.closeAllConnections();server?.close();}
