import {createHash} from 'node:crypto';
import {createServer} from 'node:http';
import {once} from 'node:events';
import {readFile} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import {chromium} from '@playwright/test';
import {openAdvanced} from './open-advanced.mjs';
import {publisherDomWitness} from './publisher-stage-witness.mjs';
import {createCanvas as canvas} from '@napi-rs/canvas';
import {getDocument,OPS} from 'pdfjs-dist/legacy/build/pdf.mjs';
import {publisherSourcePdf,publicAcquisitionFailure} from './publisher-source.mjs';
import {prepareDisplayNativePageReplacement,verifyDisplayNativeProtectedPixels} from '../src/pdf-native-display-replacement.mjs';
import {readFo04CaptionContext,fo04PublicEdition as digest} from '../src/publisher-fo04-caption-context.mjs';
const hash=b=>createHash('sha256').update(b).digest('hex'),norm=s=>s.normalize('NFC').replace(/\s/gu,'');
const sourcePath='2022/10/amat-centura-5200-etch-chamber-slides.pdf';
const fixedSourcePath=process.argv.length===4&&process.argv[2]==='--fixed-public-pdf'?process.argv[3]:null;
const pages=[
 {p:4,source:['cleaning','half of','chamber.'],target:['清潔','半個','Chamber。']},
 {p:7,source:['Slit valve','area before','wet clean.'],target:['狹縫閥','區域（','濕式清潔前）']},
 {p:10,source:['Total','amount of','waste','entire','chamber','clean.'],target:['廢棄物','總','量','整個','Chamber','的清潔作業']},
];
const cases=pages.flatMap(g=>g.source.map((source,i)=>({p:g.p,source,target:g.target[i],exempt:!/[\p{Script=Han}]/u.test(g.target[i])})));
const open=data=>getDocument({data,standardFontDataUrl:fileURLToPath(new URL('../node_modules/pdfjs-dist/standard_fonts/',import.meta.url)),disableFontFace:true,useSystemFonts:true,isEvalSupported:false});
function createCanvas(w,h){const c=canvas(w,h);c.toBlob=f=>void c.encode('png').then(b=>f(new Blob([b],{type:'image/png'})));return c;}
class FixedProofFailure extends Error{}
const require=(v,message)=>{if(!v)throw new FixedProofFailure(message);};
async function read(bytes,p){const task=open(new Uint8Array(bytes));try{const doc=await task.promise,page=await doc.getPage(p);return {count:doc.numPages,rotation:page.rotate,view:page.view,viewport:page.getViewport({scale:1}),items:(await page.getTextContent()).items.filter(x=>x.str?.trim())};}finally{await task.destroy();}}
function checkNative(old,next,c){
 require(old.count===11&&next.count===11&&old.rotation===next.rotation&&JSON.stringify(old.view)===JSON.stringify(next.view),'page geometry');
 const src=old.items.filter(x=>norm(x.str)===norm(c.source));require(src.length===1,'unique source identity');
 const near=next.items.filter(x=>Math.hypot(x.transform[4]-src[0].transform[4],x.transform[5]-src[0].transform[5])<.2);
 if(c.exempt){require(near.some(x=>norm(x.str).toLowerCase()===norm(c.source).toLowerCase()||norm(x.str)===norm(c.target)),'protected Chamber source retained');return;}
 const current=near.find(x=>norm(x.str)===norm(c.target));
 require(current&&!near.some(x=>norm(x.str)===norm(c.source)),'native translated target or original removal');
 const direction=(item,v)=>{const t=item.transform,s=v.convertToViewportPoint(t[4],t[5]),e=v.convertToViewportPoint(t[4]+t[0],t[5]+t[1]);return [e[0]-s[0],e[1]-s[1]];};
 const a=direction(src[0],old.viewport),b=direction(current,next.viewport);
 require(a[0]*b[0]+a[1]*b[1]>0&&Math.abs(a[0]*b[1]-a[1]*b[0])<.1,'directed native reading');
}
// Test-only passive witness: no changed message, no synthetic reply and no
// delayed original listener. Observe only scoped Save requests/replies for
// this exact fixed public document while Save is armed.
function observeActualSaveChannel(){
 const request=[],reply=[];let armed=false,bad=false;
 const pages=[4,7,10],counts=[2,3,5],hash=x=>typeof x==='string'&&/^[a-f0-9]{64}$/u.test(x);
 const nonce=x=>typeof x==='string'&&/^[a-f0-9]{32}$/u.test(x);
 const originalPost=Worker.prototype.postMessage;
 Worker.prototype.postMessage=function(message,...rest){
  if(armed&&message?.kind==='scoped-review'){
   try{const i=request.length,p=message.scopedPage,bytes=message.source;
    if(i>=3||p?.pageNumber!==pages[i]||p.displayRotation!==90||p.rows?.length!==counts[i]||!hash(message.version)||!nonce(message.nonce)||!hash(message.sourceSha)||
       !(bytes instanceof Uint8Array)||bytes.length>2*1024*1024)bad=true;
    else request.push({page:p.pageNumber,rotation:p.displayRotation,rows:p.rows.length,version:message.version,nonce:message.nonce,sourceSha:message.sourceSha});
   }catch{bad=true;}
  }
  return originalPost.call(this,message,...rest);
 };
 const descriptor=Object.getOwnPropertyDescriptor(MessagePort.prototype,'onmessage');
 Object.defineProperty(MessagePort.prototype,'onmessage',{...descriptor,set(listener){
  if(typeof listener!=='function')return descriptor.set.call(this,listener);
  return descriptor.set.call(this,event=>{
   if(armed&&event.data?.kind==='scoped-reviewed'){
    try{const d=event.data,i=reply.length,req=request[i],n=counts[i];
     if(i>=3||!req||d.pageNumber!==req.page||d.displayRotation!==req.rotation||d.version!==req.version||d.nonce!==req.nonce||d.sourceSha!==req.sourceSha||
       !hash(d.finalSha)||!(d.bytes instanceof Uint8Array)||d.bytes.length<14||d.bytes.length>2*1024*1024||d.scopes?.length!==n||
       !d.scopes.every(s=>Array.isArray(s)&&s.length===4&&s.every(Number.isFinite))||d.proofs?.length!==2||
       !d.proofs.every((q,j)=>q.scale===[1,1.5][j]&&['removed','written','finalDelta'].every(k=>Array.isArray(q[k])&&q[k].length===n&&q[k].every(v=>Number.isSafeInteger(v)&&v>=20&&v<=2_000_000))))bad=true;
     else reply.push({page:d.pageNumber,rotation:d.displayRotation,version:d.version,nonce:d.nonce,sourceSha:d.sourceSha,finalSha:d.finalSha,scopes:d.scopes.map(s=>s.slice()),proofs:d.proofs.map(q=>({scale:q.scale,removed:q.removed.slice(),written:q.written.slice(),finalDelta:q.finalDelta.slice()})),bytes:d.bytes.slice()});
    }catch{bad=true;}
   }
   return listener.call(this,event);
  });
 }});
 Object.defineProperty(window,'__fixedSaveWitness',{value:Object.freeze({
  arm(){if(armed||request.length||reply.length)bad=true;armed=true;},
  take(){armed=false;const encode=b=>{let str='';for(let i=0;i<b.length;i+=16384)str+=String.fromCharCode(...b.subarray(i,i+16384));return btoa(str);};
   const result={bad,request:request.slice(),reply:reply.map(({bytes,...r})=>({...r,base64:encode(bytes)}))};reply.length=request.length=0;return result;}
 })});
}
async function exactRaster(bytes,p,scale){
 const task=open(new Uint8Array(bytes));try{const d=await task.promise,page=await d.getPage(p),v=page.getViewport({scale}),w=Math.ceil(v.width),h=Math.ceil(v.height);
  require(w>0&&h>0&&w*h<=2_000_000,'bounded independent frame');const c=createCanvas(w,h);
  try{await page.render({canvas:c,viewport:v,background:'white'}).promise;return {w,h,pixels:c.getContext('2d').getImageData(0,0,w,h).data,v};}
  finally{c.width=c.height=1;}
 }finally{await task.destroy();}
}
function exactPixelCounts(a,b,scopes){
 require(a.w===b.w&&a.h===b.h&&a.pixels.length===b.pixels.length,'independent frame dimensions');
 const boxes=scopes.map(([l,bot,r,t])=>{const points=[[l,bot],[l,t],[r,bot],[r,t]].map(x=>a.v.convertToViewportPoint(...x));return [Math.floor(Math.min(...points.map(x=>x[0]))),Math.floor(Math.min(...points.map(x=>x[1]))),Math.ceil(Math.max(...points.map(x=>x[0]))),Math.ceil(Math.max(...points.map(x=>x[1])))];});
 const inside=boxes.map(()=>0);let outside=0,halo=0,overlap=0;
 for(let y=0;y<a.h;y++)for(let x=0;x<a.w;x++){
  const k=(y*a.w+x)*4;if(a.pixels[k]===b.pixels[k]&&a.pixels[k+1]===b.pixels[k+1]&&a.pixels[k+2]===b.pixels[k+2]&&a.pixels[k+3]===b.pixels[k+3])continue;
  let owner=-1,n=0,near=false;
  for(const [i,[l,t,r,bot]]of boxes.entries()){if(x>=l&&x<r&&y>=t&&y<bot){owner=i;n++;}else if(x>=l-1&&x<r+1&&y>=t-1&&y<bot+1)near=true;}
  if(n===1)inside[owner]++;else if(n>1)overlap++;else{outside++;if(near)halo++;}
 }
 return {inside,outside,halo,overlap};
}
let server,browser,stage='official public source',pageNumber=0;
try{
 require(process.argv.length===2||fixedSourcePath!==null,'exact fixed source argument');
 const input=fixedSourcePath?await readFile(fixedSourcePath):await publisherSourcePdf(sourcePath,digest);
 require(hash(input)===digest,'exact immutable public source SHA');
 // Batched chain proof: current bytes change after page 4, but later page
 // source must still be cryptographically bound to immutable original edition.
 stage='native page chain and independent interior/exterior pixels';
 let chain=new Uint8Array(input),previousProof;const directScopes=new Map(),signal=new AbortController().signal;
 for(const p of pages.map(g=>g.p)){
  pageNumber=p;const group=cases.filter(c=>c.p===p),baseline=await read(chain,p),lines=baseline.items.map(i=>i.str);
  const targets=group.filter(c=>!c.exempt).map(c=>{
   require(readFo04CaptionContext(c.source,lines,{documentDigest:digest,sourcePage:p})===c.target,'exact approved source group');
   const found=baseline.items.filter(x=>norm(x.str)===norm(c.source));require(found.length===1,'unique source row');const item=found[0];
   return {original:item.str.trim(),localized:c.target,box:{x:item.transform[4],y:item.transform[5],w:item.width,h:item.height}};
  });
  let phase,diagnostic;const chainSHA=hash(chain);
  const proof=await prepareDisplayNativePageReplacement({source:chain,sourceSha:chainSHA,pageNumber:p,displayRotation:baseline.rotation,targets,open,OPS,createCanvas,signal,publicCaptionEdition:digest,...(chainSHA!==digest?{publicCaptionOriginal:new Uint8Array(input),publicCaptionPrior:previousProof}:{}),onStage:x=>{phase=x;},onDiagnostic:v=>{diagnostic=v;}});
  require(proof,'first failed native stage '+phase+(diagnostic?' row '+diagnostic.rowIndex+' '+diagnostic.reason:''));
  require(proof.binding.changes.every(q=>[q.removed,q.written,q.finalDelta].every(xs=>xs.length===targets.length&&xs.every(n=>n>=20))),'independent pixel proof');
  const next=await read(proof.bytes,p);for(const c of group)checkNative(baseline,next,c);
  chain=proof.bytes;previousProof=proof;directScopes.set(p,proof.binding.scopes);console.log(JSON.stringify({stage:'native visible proof',page:p,rows:targets.length,protected:group.length-targets.length,scales:proof.binding.changes.map(q=>q.scale),result:'pass'}));
 }
 stage='actual candidate package';pageNumber=0;
 const file='維修手冊_離線翻譯.html',data=await readFile('dist/'+file),manifest=await readFile('dist/SHA256SUMS','utf8');
 require(manifest.includes(hash(data)+'  '+file),'candidate package manifest');
 server=createServer((q,s)=>{if(q.method!=='GET'||q.url!=='/')return s.writeHead(404).end();s.writeHead(200,{'content-type':'text/html; charset=utf-8','cache-control':'no-store'}).end(data);});
 server.listen(0,'127.0.0.1');await once(server,'listening');const url='http://127.0.0.1:'+server.address().port+'/';
 browser=await chromium.launch();const context=await browser.newContext({acceptDownloads:true,serviceWorkers:'block',viewport:{width:1120,height:780}});
 let outward=0;await context.route(/^https?:/u,r=>r.request().url()===url&&r.request().isNavigationRequest()?r.continue():(outward++,r.abort()));
 await context.routeWebSocket('**/*',async socket=>{outward++;await socket.close();});
 await context.addInitScript(observeActualSaveChannel);
 const page=await context.newPage();let pageErrors=0;page.on('pageerror',()=>{pageErrors=Math.min(100,pageErrors+1);});await page.goto(url,{waitUntil:'domcontentloaded',timeout:45000});
 require(await page.locator('script[data-native-pdf-worker]').count()===1,'worker bundle');
 stage='ordinary local file chooser';await page.locator('#public-auto').evaluate(e=>{e.checked=false;e.dispatchEvent(new Event('change'));});await page.locator('#file').setInputFiles({name:'Public-publisher-fixture.pdf',mimeType:'application/pdf',buffer:input});
 stage='ordinary file readiness';const readyStarted=Date.now();let lastSample=null,lastAdvance=0,deadline=125000;
 const observe=async reason=>{
  let timer;
  try{const witness=await Promise.race([page.evaluate(publisherDomWitness,{pageNumber:4,targets:[]}),new Promise((_,reject)=>{timer=setTimeout(()=>reject(new FixedProofFailure('readiness witness unavailable')),3000);})]);
   const elapsedMs=Date.now()-readyStarted;
   const grew=(key)=>Number.isSafeInteger(lastSample?.[key])&&Number.isSafeInteger(witness[key])&&witness[key]>lastSample[key];
   const advanced=['textEmitted','imageScanned','imageTranslated','imagePrefetched'].some(grew)||witness.imageProducer.some(now=>lastSample?.imageProducer?.some(old=>old.lane===now.lane&&(now.page>old.page||now.page===old.page&&now.crop>old.crop)));
   if(advanced)lastAdvance=elapsedMs;
   lastSample=witness;
   console.log(JSON.stringify({stage:'ordinary file readiness evidence',reason,elapsedMs,pageErrors,advanced,lastAdvance,...witness}));
   return witness;
  }catch{console.log(JSON.stringify({stage:'ordinary file readiness evidence',reason,elapsedMs:Date.now()-readyStarted,pageErrors,available:false}));return null;}
  finally{clearTimeout(timer);}
 };
 await observe('start');
 for(;;){
  const remaining=deadline-(Date.now()-readyStarted);
  if(remaining>0){
   try{await page.waitForFunction(()=>document.getElementById('save')?.disabled===false,null,{timeout:Math.min(20000,remaining)});const ready=await observe('ready');if(deadline===300000&&(pageErrors>0||!ready||ready.error||!ready.canSave))throw new FixedProofFailure('Save readiness continuation ended with error or missing ready witness');break;}
   catch(error){if(error instanceof FixedProofFailure)throw error;if(error?.name!=='TimeoutError')throw new FixedProofFailure('Save readiness observer failed');}
  }
  const snapshot=await observe('progress'),elapsed=Date.now()-readyStarted;
  if(deadline===300000&&(pageErrors>0||snapshot?.error||elapsed-lastAdvance>40000||snapshot&&!snapshot.running&&!snapshot.previewUpdating&&!snapshot.canSave))
   throw new FixedProofFailure('Save readiness continuation stalled or errored after original checkpoint');
  if(elapsed<deadline)continue;
  // Preserve the original 125-second checkpoint. Only observed forward
  // progress, no page error/status error, and actual work still underway
  // justify waiting in this same browser session. No product timeout changes.
  const progressing=!!snapshot&&lastAdvance>0&&elapsed-lastAdvance<=40000&&pageErrors===0&&!snapshot.error&&(snapshot.running||snapshot.previewUpdating);
  if(deadline===125000&&progressing){console.log(JSON.stringify({stage:'ordinary file readiness checkpoint',originalMs:125000,elapsedMs:elapsed,lastAdvance,continued:true,maximumMs:300000}));deadline=300000;continue;}
  throw new FixedProofFailure(deadline===125000?'Save readiness 125-second observer expired without active forward progress':'Save readiness maximum 300-second observer expired');
 }
 const caps=await page.evaluate(()=>({cores:navigator.hardwareConcurrency,memory:navigator.deviceMemory??null,fine:matchMedia('(pointer:fine)').matches,heapUsed:performance.memory?.usedJSHeapSize??null,heapLimit:performance.memory?.jsHeapSizeLimit??null}));
 console.log(JSON.stringify({stage:'actual ordinary Save capacity',caps}));
 stage='ordinary Save';await page.evaluate(()=>window.__fixedSaveWitness.arm());const [download]=await Promise.all([page.waitForEvent('download',{timeout:50000}),page.locator('#save').click({timeout:10000})]);
 let output;try{output=await readFile(await download.path());}finally{await download.delete();}
 require(hash(output)!==digest&&outward===0,'distinct offline output');
 stage='actual worker candidate custody';const captured=await page.evaluate(()=>window.__fixedSaveWitness.take());
 require(!captured.bad&&captured.request.length===3&&captured.reply.length===3,'actual exact three worker messages');
 const version=await page.locator('script[data-native-pdf-worker]').getAttribute('data-native-pdf-worker');
 let prior=digest,actualWorker;const nonces=new Set(),actualScopes=new Map();
 for(const [i,r]of captured.reply.entries()){
  const q=captured.request[i],p=pages[i].p,expected=directScopes.get(p),bytes=Buffer.from(r.base64,'base64');
  require(q.page===p&&r.page===p&&q.rotation===90&&r.rotation===90&&q.version===version&&r.version===version&&q.nonce===r.nonce&&!nonces.has(r.nonce)&&q.sourceSha===prior&&r.sourceSha===prior&&hash(bytes)===r.finalSha&&r.finalSha!==prior&&JSON.stringify(r.scopes)===JSON.stringify(expected),'actual exact worker source/nonce/geometry/bytes');
  nonces.add(r.nonce);prior=r.finalSha;actualWorker=bytes;actualScopes.set(p,r.scopes);
 }
 console.log(JSON.stringify({stage,workerPages:captured.reply.map(r=>r.page),workerFinalSha:prior,downloadSha:hash(output),sourceSha:digest,nonceCount:nonces.size}));

 stage='ordinary Save native receipt';const button=await openAdvanced(page,'layout-report'),[reportFile]=await Promise.all([page.waitForEvent('download',{timeout:4000}),button.click({timeout:4000})]);
 try{const raw=await readFile(await reportFile.path());require(raw.length<2*1024*1024,'bounded layout receipt');const report=JSON.parse(raw),rows=Array.isArray(report)?report:report.layout;require(Array.isArray(rows),'layout receipt rows');
  const trace=rows.find(x=>x.kind==='native-display-boundary'),code=x=>typeof x==='string'&&/^[a-z-]{1,64}$/u.test(x)?x:undefined,small=x=>Number.isSafeInteger(x)&&x>=0&&x<=2000?x:undefined;
  console.log(JSON.stringify({stage,planner:code(trace?.stage),provedPages:small(trace?.provedPages),unresolved:small(trace?.unresolved),fallback:trace?.fallback===true,host:code(trace?.host?.stage),pages:trace?.pages?.slice(0,12).map(r=>({page:small(r.page),candidates:small(r.candidates),matched:small(r.matched),verified:small(r.verified),stage:code(r.stage),workerStage:code(r.workerStage)}))??[]}));
  require(trace?.fallback!==true&&trace?.host?.stage==='host-reproof-verified'&&pages.every(g=>trace?.pages?.some(r=>r.page===g.p&&r.stage==='worker-verified'&&r.verified===cases.filter(c=>c.p===g.p&&!c.exempt).length)),'actual all three source worker and host native proofs');
 }finally{await reportFile.delete();}
 stage='ordinary Save independent reopen';for(const p of pages.map(g=>g.p)){
  pageNumber=p;stage='ordinary Save independent native reopen';const old=await read(input,p),worker=await read(actualWorker,p),next=await read(output,p);for(const c of cases.filter(c=>c.p===p)){checkNative(old,worker,c);checkNative(old,next,c);}
  stage='independent actual worker and downloaded protected pixels';
  const scopes=actualScopes.get(p);
  for(const scale of [1,1.5]){
   const originalRaster=await exactRaster(input,p,scale),directRaster=await exactRaster(chain,p,scale),workerRaster=await exactRaster(actualWorker,p,scale),downloadRaster=await exactRaster(output,p,scale);
   const originalToWorker=exactPixelCounts(originalRaster,workerRaster,scopes),directToWorker=exactPixelCounts(directRaster,workerRaster,scopes),workerToDownload=exactPixelCounts(workerRaster,downloadRaster,scopes);
   console.log(JSON.stringify({stage,page:p,scale,originalToWorker,directToWorker,workerToDownload}));
   require(originalToWorker.inside.every(n=>n>=20)&&originalToWorker.outside===0&&originalToWorker.overlap===0&&originalToWorker.halo===0,'independent actual worker source omission/visible target and zero exterior/halo');
   require(directToWorker.outside===0&&directToWorker.overlap===0&&directToWorker.halo===0,'independent direct versus actual worker variation confined to owned interior');
   require(workerToDownload.inside.every(n=>n===0)&&workerToDownload.halo===0&&workerToDownload.overlap===0,'same actual worker output protected pixels and halo exact');
  }
  require(await verifyDisplayNativeProtectedPixels({candidate:actualWorker,output,pageNumber:p,scopes,open,createCanvas}),'actual downloaded protected source/target/neighbor pixels exact same worker output');
  console.log(JSON.stringify({stage,page:p,rows:cases.filter(c=>c.p===p&&!c.exempt).length,protected:cases.filter(c=>c.p===p&&c.exempt).length,result:'pass'}));
 }
 await context.close();
}catch(error){console.error(JSON.stringify({stage,page:pageNumber,expected:'exact source edition, all caption groups, unchanged neighboring pixels and ordinary Save native reopen',actual:fixedSourcePath!==null&&!(error instanceof FixedProofFailure)?'unexpected fixed-source package validation exception':publicAcquisitionFailure(error)??String(error.message).slice(0,140)}));process.exitCode=1;}
finally{await browser?.close();if(server)await new Promise(resolve=>server.close(resolve));}
