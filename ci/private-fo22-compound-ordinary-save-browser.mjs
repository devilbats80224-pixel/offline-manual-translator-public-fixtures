// Owner-private fixed public fixture acceptance. No publisher GET, no corpus
// rerun or synthetic Worker. All captured bytes stay in this test process.
import {createHash} from 'node:crypto';
import {readFile} from 'node:fs/promises';
import {createServer} from 'node:http';
import {once} from 'node:events';
import {fileURLToPath} from 'node:url';
import {chromium} from '@playwright/test';
import {getDocument,OPS} from 'pdfjs-dist/legacy/build/pdf.mjs';
import {createCanvas as canvas} from '@napi-rs/canvas';
import {readWorkspace} from '../src/workspace.mjs';
import {openAdvanced} from './open-advanced.mjs';
import {contextualReviewPack} from '../src/private-contextual-reviewed-batch.mjs';
import {fo22CompoundEdition} from '../src/native-fo22-compound-binding.mjs';
import {prepareDisplayBoundPageOmission} from '../src/pdf-native-scoped-omission.mjs';
import {verifyDisplayNativeProtectedPixels} from '../src/pdf-native-display-replacement.mjs';
const hash=b=>createHash('sha256').update(b).digest('hex'),same=(a,b)=>JSON.stringify(a)===JSON.stringify(b),flat=s=>s.replace(/\s+/gu,''),need=(v,m)=>{if(!v)throw Error(m);};
const scope=[146.7598,265.5155,274.6943,349.4376];
const sourceRows=['Fig 16: Amount of','residue left behind from','the use of Scotch-Brite™','in the past the','MiraSWABS® are able to','clean from holes in pump','l t'];
const scopes=[[146.76,338.4155,244.5962,349.4376],[146.7599,326.2954,267.6713,337.3175],[146.7599,314.115,272.2815,325.1371],[146.7599,301.9347,220.2126,312.9569],[146.7599,289.8145,269.2444,302.2226],[146.7598,277.6353,274.6943,288.6575],[153,265.5155,165.6433,276.5377]];
const targetRows=['圖 16：MiraSWABS®','能從泵板孔洞清除過去','使用 Scotch-Brite™ 所留下的','殘留物，清除量','如圖所示。'];
const open=data=>getDocument({data:new Uint8Array(data),standardFontDataUrl:fileURLToPath(new URL('../node_modules/pdfjs-dist/standard_fonts/',import.meta.url)),disableFontFace:true,isEvalSupported:false,useSystemFonts:false,useWorkerFetch:false,wasmUrl:fileURLToPath(new URL('../node_modules/pdfjs-dist/wasm/',import.meta.url))});
function createCanvas(w,h){const c=canvas(w,h);c.toBlob=f=>void c.encode('png').then(b=>f(new Blob([b],{type:'image/png'})));return c;}
async function native(data){
 const task=open(data);try{const pdf=await task.promise,p=await pdf.getPage(7),items=(await p.getTextContent()).items.filter(x=>x.str?.trim()).map(x=>[x.str,x.transform,x.width,x.height]);return {count:pdf.numPages,rotation:p.rotate,view:p.view,items};}finally{await task.destroy();}
}
function witness(){
 let armed=false,bad=false,ordinaryRequests=0,ordinaryReplies=0,requests=[],replies=[];
 const sha=x=>typeof x==='string'&&/^[a-f0-9]{64}$/u.test(x),nonce=x=>typeof x==='string'&&/^[a-f0-9]{32}$/u.test(x),post=Worker.prototype.postMessage;
 Worker.prototype.postMessage=function(m,...args){
  if(armed&&(m?.kind==='scoped-review'||m?.kind==='review')&&!m.scopedPage?.rows?.some(r=>r.kind==='fo22-compound'))ordinaryRequests++;
  if(armed&&m?.kind==='scoped-review'&&m.scopedPage?.rows?.some(r=>r.kind==='fo22-compound')){
   const r=m.scopedPage, x=r.rows[0];
   if(requests.length||!sha(m.version)||!sha(m.sourceSha)||!nonce(m.nonce)||r.pageNumber!==7||r.displayRotation!==0||r.rows.length!==1||x.members?.length!==2||x.members[0].rowIndex!==13||x.members[1].rowIndex!==14)bad=true;
   else requests.push({version:m.version,nonce:m.nonce,sourceSha:m.sourceSha});
  }
  return post.call(this,m,...args);
 };
 const descriptor=Object.getOwnPropertyDescriptor(MessagePort.prototype,'onmessage');
 Object.defineProperty(MessagePort.prototype,'onmessage',{...descriptor,set(listener){
  if(typeof listener!=='function')return descriptor.set.call(this,listener);
  return descriptor.set.call(this,event=>{
   const d=event.data,q=requests[0];
   if(armed&&['scoped-reviewed','reviewed'].includes(d?.kind)&&(!q||d.nonce!==q.nonce))ordinaryReplies++;
   if(armed&&q&&d?.kind==='scoped-reviewed'&&d.nonce===q.nonce){
    if(replies.length||d.version!==q.version||d.sourceSha!==q.sourceSha||d.pageNumber!==7||d.displayRotation!==0||!sha(d.finalSha)||!(d.bytes instanceof Uint8Array)||d.bytes.length<14||d.bytes.length>2*1024*1024||d.scopes?.length!==1||
      d.proofs?.length!==2||!d.proofs.every((v,i)=>v.scale===[1,1.5][i]&&['removed','written','finalDelta'].every(k=>v[k]?.length===1&&Number.isSafeInteger(v[k][0])&&v[k][0]>=20)))bad=true;
    else {
     const edge=d.compoundDiagnostic?.find(x=>x.phase==='edge'&&x.scale===1.5),fringe=d.compoundDiagnostic?.filter(x=>x.phase==='fringe'&&x.scale===1.5),valid=edge?.actualShows===111&&edge.expectedShows===111&&edge.selectedCount===11&&edge.argMismatch===0&&edge.invalidIndices===0&&edge.missingList===0&&edge.filteredVsClean===0&&edge.nonShowCallbacks===edge.callbackCount-111&&Array.isArray(fringe)&&fringe.length===2&&fringe[0].step==='owned'&&fringe[0].ownedFringe===2&&fringe[0].unownedExterior===0&&fringe[1].step==='final-proved'&&fringe[1].ownedFringe===2&&fringe[1].unownedExterior===0&&fringe[1].visibleExterior===0&&fringe[1].carrierDelta===0;
     if(!valid)bad=true;
     else replies.push({version:d.version,nonce:d.nonce,sourceSha:d.sourceSha,finalSha:d.finalSha,scopes:d.scopes,proofs:d.proofs,ownedFringe:2,bytes:d.bytes.slice()});
    }
   }
   return listener.call(this,event);
  });
 }});
 Object.defineProperty(window,'__compoundWitness',{value:Object.freeze({arm(){if(armed||requests.length||replies.length)bad=true;armed=true;},take(){armed=false;const out={bad,ordinaryRequests,ordinaryReplies,requests:requests.slice(),replies:replies.map(({bytes,...r})=>{let s='';for(let i=0;i<bytes.length;i+=16384)s+=String.fromCharCode(...bytes.subarray(i,i+16384));return {...r,base64:btoa(s)};})};requests=[];replies=[];bad=false;ordinaryRequests=ordinaryReplies=0;return out;}})});
}
async function raster(data,scale){const task=open(data);try{const doc=await task.promise,p=await doc.getPage(7),v=p.getViewport({scale}),w=Math.ceil(v.width),h=Math.ceil(v.height);need(w*h<=2_000_000,'raster bound');const c=createCanvas(w,h);try{await p.render({canvas:c,viewport:v,background:'white'}).promise;return {w,h,v,pixels:c.getContext('2d').getImageData(0,0,w,h).data};}finally{c.width=c.height=1;}}finally{await task.destroy();}}
function changed(a,b,foreground=false){need(a.w===b.w&&a.h===b.h,'raster geometry');const boxes=scopes.map(([l,bot,r,t])=>{const q=a.v.convertToViewportPoint(l,t),z=a.v.convertToViewportPoint(r,bot);return [Math.floor(q[0]),Math.floor(q[1]),Math.ceil(z[0]),Math.ceil(z[1])];}),counts=boxes.map(()=>0);let exterior=0,foreignInk=0;
 for(let i=0;i<a.pixels.length;i+=4){if(a.pixels[i]===b.pixels[i]&&a.pixels[i+1]===b.pixels[i+1]&&a.pixels[i+2]===b.pixels[i+2]&&a.pixels[i+3]===b.pixels[i+3])continue;const x=i/4%a.w,y=Math.floor(i/4/a.w),owners=boxes.flatMap(([l,t,r,v],j)=>x>=l&&x<r&&y>=t&&y<v?[j]:[]);if(!owners.length)exterior++;for(const j of owners)counts[j]++;if(foreground&&(a.pixels[i+3]!==255||Math.min(a.pixels[i],a.pixels[i+1],a.pixels[i+2])<244))foreignInk++;}
 return {counts,exterior,foreignInk};
}
let stage='fixed identity',server,browser;
try{
 need(process.argv.length===4,'fixed source and exact transport args');const input=await readFile(process.argv[2]),packBytes=await readFile(process.argv[3]),pack=JSON.parse(packBytes);
 need(hash(input)===fo22CompoundEdition,'source SHA');const recalc=await contextualReviewPack(pack.entries);
 need(recalc&&same(recalc,pack)&&pack.entries.length===2&&pack.entries.every(e=>e.association.edition===fo22CompoundEdition&&e.association.page===7&&e.association.version===3),'exact 2 member transport');
 const target=pack.entries.map(e=>e.translation),original=await native(input),inputNative=original.items;
 need(original.count===7&&original.rotation===0,'source pages');
 const own=item=>{const x=item[1][4],y=item[1][5];return x>=scope[0]-.02&&x<=scope[2]+.02&&y>=scope[1]-.02&&y<=scope[3]+.02;};
 const wanted=inputNative.filter(own);
 // The source transcript contains split glyph runs; actual Worker omission
 // receipt and independently reopened exact scoped source positions arbitrate.
 need(wanted.length===10&&flat(wanted.map(x=>x[0]).join(''))===flat(sourceRows.join('')),'source transcript anchor');
 stage='independent original omission proof';const omission=await prepareDisplayBoundPageOmission({source:new Uint8Array(input),sourceSha:fo22CompoundEdition,pageNumber:7,displayRotation:0,targets:sourceRows.map((original,i)=>({original,scope:scopes[i]})),open,OPS});
 need(omission&&omission.binding.operators===11&&omission.binding.changedStreams===1&&omission.binding.sha==='c3d49da09b3f8f313c5f8b0e477c85d2b7e9912130cf8d46c2b77a52bf76db1c','independent prior exact omission identity');
 const baseline=[];for(const scale of [1,1.5]){const src=await raster(input,scale),clean=await raster(omission.bytes,scale),removed=changed(src,clean);need(removed.exterior===0&&removed.counts.slice(0,6).every(n=>n>=20)&&removed.counts[6]>0,'independent seven source removals');baseline.push({scale,src,clean,removed});}
 const html=await readFile('dist/維修手冊_離線翻譯.html'),manifest=await readFile('dist/SHA256SUMS','utf8');need(manifest.includes(hash(html)+'  維修手冊_離線翻譯.html'),'exact built artifact');
 server=createServer((q,s)=>{if(q.method!=='GET'||q.url!=='/')return s.writeHead(404).end();s.writeHead(200,{'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-Store'}).end(html);});server.listen(0,'127.0.0.1');await once(server,'listening');const url='http://127.0.0.1:'+server.address().port+'/';
 browser=await chromium.launch();const context=await browser.newContext({acceptDownloads:true,serviceWorkers:'block',viewport:{width:1120,height:780}});let outbound=0;
 await context.route(/^https?:/u,r=>r.request().url()===url&&r.request().isNavigationRequest()?r.continue():(outbound++,r.abort()));await context.routeWebSocket('**/*',async s=>{outbound++;await s.close();});await context.addInitScript(witness);
 const p=await context.newPage();await p.goto(url);
 const configure=async()=>{await p.waitForFunction(()=>!document.getElementById('memory-import').disabled);const pane=p.locator('#reference-tools');if(!await pane.evaluate(d=>d.open))await pane.locator(':scope > summary').click();const adv=pane.locator('details').filter({has:p.locator('summary',{hasText:'進階：指定現場術語'})});if(!await adv.evaluate(d=>d.open))await adv.locator(':scope > summary').click();await p.locator('#profile').selectOption('fab');await (await openAdvanced(p,'public-auto')).uncheck();await (await openAdvanced(p,'repeat-enabled')).check();};
 stage='owner exact import';await configure();const dialog=p.waitForEvent('dialog').then(async d=>{need(d.message().includes(pack.batchSha.slice(0,12))&&d.message().includes('2 筆譯文'),'exact owner prompt');await d.accept();});await Promise.all([dialog,p.locator('#memory-import').setInputFiles({name:'reviewed-compound.json',mimeType:'application/json',buffer:packBytes})]);await p.waitForFunction(()=>document.getElementById('memory-status').textContent.includes('已新增 2 筆已審核本機譯文'));
 const ready=async()=>{for(const t of target)await p.locator('#results pre[data-side="translation"]').filter({hasText:t}).waitFor({timeout:300000});await p.waitForFunction(()=>document.getElementById('save')?.disabled===false,null,{timeout:300000});};
 const save=async(mode)=>{
  stage=mode+' ordinary Save';await p.evaluate(()=>window.__compoundWitness.arm());const [download]=await Promise.all([p.waitForEvent('download',{timeout:60000}),p.locator('#save').click()]);let output;try{output=await readFile(await download.path());}finally{await download.delete();}
  const w=await p.evaluate(()=>window.__compoundWitness.take());
  const caps=await p.evaluate(()=>({cores:navigator.hardwareConcurrency,memory:navigator.deviceMemory??null,fine:matchMedia('(pointer:fine)').matches,secure:isSecureContext,worker:typeof Worker==='function',offscreen:typeof OffscreenCanvas==='function',heapUsed:performance.memory?.usedJSHeapSize??null,heapLimit:performance.memory?.jsHeapSizeLimit??null}));
  let report=null;try{const control=await openAdvanced(p,'layout-report'),[file]=await Promise.all([p.waitForEvent('download',{timeout:5000}),control.click({timeout:5000})]);try{const raw=await readFile(await file.path());need(raw.length<2*1024*1024,'bounded layout report');const rows=JSON.parse(raw),d=rows.find(x=>x.kind==='native-scoped-boundary'),t=rows.find(x=>x.kind==='native-display-boundary'),code=x=>typeof x==='string'&&/^[a-z-]{1,80}$/u.test(x)?x:null;
    report={authorization:code(d?.compoundAuthorization),stage:code(d?.compoundStage),hostProof:code(d?.compoundHostStage),producer:d?.compoundProducer===true,lowCore:d?.compoundLowCore===true,priority:d?.compoundPriority?{legacyOrScoped:d.compoundPriority.legacyOrScoped===true,display:d.compoundPriority.display===true,legacyEligible:d.compoundPriority.legacyEligible===true,scopedEligible:Number.isSafeInteger(d.compoundPriority.scopedEligible)?d.compoundPriority.scopedEligible:null}:null,display:code(t?.stage),fallback:t?.fallback===true,host:code(t?.host?.stage)};
   }finally{await file.delete();}}catch{/* exact bounded route diagnostic remains unavailable */}
  console.log(JSON.stringify({stage:'ordinary compound dispatch diagnostic',mode,caps,requests:w.requests.length,replies:w.replies.length,ordinaryRequests:w.ordinaryRequests,ordinaryReplies:w.ordinaryReplies,malformed:w.bad,report}));
  need(!w.bad&&w.requests.length===1&&w.replies.length===1,'actual compound request/reply');
  need(report?.stage==='worker-verified'&&report.hostProof==='host-candidate-verified'&&report.fallback===false&&w.replies[0].ownedFringe===2,'ordinary host independently revalidated exact fringe and candidate');const r=w.replies[0],q=w.requests[0],worker=Buffer.from(r.base64,'base64'),version=await p.locator('script[data-native-pdf-worker]').getAttribute('data-native-pdf-worker');
  need(q.version===version&&r.nonce===q.nonce&&q.sourceSha===fo22CompoundEdition&&r.sourceSha===fo22CompoundEdition&&hash(worker)===r.finalSha&&same(r.scopes,[scope]),'actual compound worker identity');
  const [a,b]=await Promise.all([native(worker),native(output)]);need(a.count===original.count&&a.rotation===original.rotation&&same(a.view,original.view)&&same(a,b),'native final reopen exact actual worker transcript');
  const unchanged=inputNative.filter(x=>!own(x)),actualUnchanged=a.items.filter(x=>!own(x)),inside=a.items.filter(own);
  need(same(unchanged,actualUnchanged)&&same(inside.map(x=>flat(x[0])),targetRows.map(flat)),'exact source removal, searchable replacement and all nonselected native rows');
  const counts=[];for(const {scale,src,clean,removed} of baseline){const cand=await raster(worker,scale),delta=changed(src,cand),written=changed(clean,cand,true);need(delta.exterior===0&&delta.counts.slice(0,5).every(n=>n>=20)&&written.exterior===0&&written.foreignInk===0&&written.counts.slice(0,5).every(n=>n>=20)&&written.counts.slice(5).every(n=>n===0),'independent worker source/visible scopes');counts.push({scale,removed,written,final:delta});}
  need(await verifyDisplayNativeProtectedPixels({candidate:worker,output,pageNumber:7,scopes:[scope],open,createCanvas}),'actual downloaded protected scope and halo');
  need(outbound===0,'offline');console.log(JSON.stringify({stage,mode,sourceSha:fo22CompoundEdition,workerSha:r.finalSha,downloadSha:hash(output),pages:a.count,searchableSegments:inside.length,sourceScopes:7,visibleScopes:5,typedWorkerProof:r.proofs,independentCounts:counts,protectedHaloEqual:true,browserOwnedFringe:2,hostWholePageVerified:true,network:0}));
 };
 stage='fresh original chooser';await p.locator('#file').setInputFiles({name:'fixed-public-source.pdf',mimeType:'application/pdf',buffer:input});await ready();await save('fresh');
 stage='fresh actual workspace snapshot';const snapControl=await openAdvanced(p,'workspace-save');const [snap]=await Promise.all([p.waitForEvent('download',{timeout:15000}),snapControl.click()]);let workspace;try{workspace=await readFile(await snap.path());}finally{await snap.delete();}
 const snapshot=await readWorkspace(new Blob([workspace]));need(snapshot.jobs.length===1&&hash(Buffer.from(await snapshot.jobs[0].file.arrayBuffer()))===fo22CompoundEdition&&snapshot.jobs[0].sections.length===7&&[13,14].every((i,k)=>snapshot.jobs[0].sections[6].result[i]===target[k]&&snapshot.jobs[0].sections[6].semanticOnly?.[i]===true)&&snapshot.jobs[0].imageSections.every(x=>!Object.hasOwn(x,'verifiedWordmark')),'actual workspace original and reviewed readings without transient authority');
 console.log(JSON.stringify({stage:'actual workspace snapshot verified',sourceSha:fo22CompoundEdition,selectedRows:2,pages:7}));
 stage='same file cached chooser';await p.reload();await configure();await p.locator('#file').setInputFiles({name:'same-byte-source.pdf',mimeType:'application/pdf',buffer:input});await p.waitForFunction(()=>document.getElementById('status').textContent.includes('已沿用這份原檔'),null,{timeout:30000});await ready();await save('cache');
 stage='workspace restore chooser';await p.reload();await configure();await p.locator('#workspace-open').setInputFiles({name:'exact-source.paperflow',mimeType:'application/octet-stream',buffer:workspace});await ready();await save('restore');
 console.log(JSON.stringify({stage:'actual ordinary save exact compound',fresh:2,cache:2,restore:2,network:0,ownerDeviceImported:false}));
}catch(e){console.error(JSON.stringify({stage,expected:'actual exact fixed-source owner-approved compound worker and ordinary Save/readback',actual:'held',reason:e?.message?.match(/^[a-zA-Z0-9 /_-]{1,100}$/u)?.[0]??'bounded-stage-held'}));process.exitCode=1;}
finally{await browser?.close();server?.closeAllConnections();server?.close();}
