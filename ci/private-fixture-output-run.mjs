import {readFile,writeFile,mkdir,appendFile,lstat,realpath} from 'node:fs/promises';
import {spawnSync} from 'node:child_process';
import {createServer} from 'node:http';
import {once} from 'node:events';
import path from 'node:path';
import {chromium} from '@playwright/test';
import {getDocument,VerbosityLevel} from 'pdfjs-dist/legacy/build/pdf.mjs';
import {sha,validateRegistry} from './public-51-batch-gate.mjs';
import {observePrivatePage,parsePpm,ocrLines,visibleResiduals,viewportPixelBox} from './private-fixture-output-observation.mjs';
import {validateHeldSelection} from './private-fixture-selection.mjs';
import {installPublisherInferenceWitness} from './publisher-inference-witness.mjs';
import {publisherDomWitness} from './publisher-stage-witness.mjs';
const need=x=>{if(!x)throw Error('served output guard');};
const hex=x=>/^[a-f0-9]{64}$/u.test(x??'');
const registryBytes=await readFile(new URL('./public-51-source-pins.json',import.meta.url));need(sha(registryBytes)==='b9560266fb93ded5d13f1c5c4d8deedf44a7e56a77ddcae2169ea5ff6a3d6a80');
const rows=validateRegistry(JSON.parse(registryBytes)),shard=Number(process.env.PUBLIC_BATCH_SHARD),run=process.env.GITHUB_RUN_ID,attempt=process.env.GITHUB_RUN_ATTEMPT;
const fixtureRoot=process.env.PRIVATE_FIXTURE_ROOT;need(path.isAbsolute(fixtureRoot??''));
const manifestBytes=await readFile(path.join(fixtureRoot,'manifest.json')),manifest=JSON.parse(manifestBytes);
need(sha(manifestBytes)==='18712042fed9d8f5d6cf903f365b2892f6be934f14910747b55de0e0e0e498a5'&&manifest.schema===1&&manifest.manifestSHA==='c541d06f9f639a0164397b11d2cb610c4b4939c925ad427cfaa6b44715c65168'&&Array.isArray(manifest.rows)&&manifest.rows.length===51);
const byId=new Map(manifest.rows.map(x=>[x.id,x]));need(byId.size===51&&rows.every(x=>{const y=byId.get(x.id);return y&&x.sourceUrl===y.sourceUrl&&x.sha256===y.sha256&&x.pages===y.pages&&Number.isSafeInteger(y.bytes)&&y.bytes>0&&y.bytes<=24*1024*1024;}));
const selection=JSON.parse(await readFile(path.join(fixtureRoot,'ci','output-selection.json'),'utf8'));
need(selection.schema===1&&selection.packageSha===process.env.PUBLIC_BATCH_PACKAGE_SHA&&Array.isArray(selection.ids)&&selection.ids.length>0&&selection.ids.length<=51&&new Set(selection.ids).size===selection.ids.length&&selection.ids.every(id=>byId.has(id)));
const prior=JSON.parse(await readFile(path.join(fixtureRoot,'ci','prior-served-output-proof.json'),'utf8'));
const scope=validateHeldSelection(rows,selection,prior,process.env.PUBLIC_BATCH_PACKAGE_SHA);
need(scope.previousObserved===36&&scope.previousObservedPages===274&&scope.selected.length===15&&scope.selected.reduce((n,r)=>n+r.pages,0)===110);
const retry=JSON.parse(await readFile(path.join(fixtureRoot,'ci','private-output-retry-pins.json'),'utf8'));
need(retry.pendingId==='tel-lithius-pm'&&retry.run==='51406780446'&&retry.head==='bab2d80c26274f66a42ce6d5b820df95a5df4e7c'&&retry.packageSha===process.env.PUBLIC_BATCH_PACKAGE_SHA&&retry.manifestSha===sha(manifestBytes)&&retry.priorOrdinaryOutputs===14&&retry.priorVisualPages===93&&new Set(retry.completedIds).size===14&&scope.selected.every(x=>x.id===retry.pendingId||retry.completedIds.includes(x.id)));
const selected=scope.selected.filter(x=>x.id===retry.pendingId);need(selected.length===1&&selected[0].pages===17&&shard===0);
const retryProof={priorRun:retry.run,priorHead:retry.head,packageSha:retry.packageSha,sourceSha:selected[0].sha256,selectedId:'tel-lithius-pm',selectedPages:17,retainedPreviousPrivateOrdinaryOutputs:14,retainedPreviousPrivateVisualPages:93,priorBodyPages:17,priorOcrPages:11,priorModelRequests:69};
const canonical=Object.fromEntries(Object.entries(retryProof).sort(([a],[b])=>a<b?-1:a>b?1:0)),retryProofSha=sha(JSON.stringify(canonical));
need(retryProofSha===process.env.PRIVATE_RETRY_PROOF_SHA);
const root=await realpath(path.join(fixtureRoot,'fixtures'));
async function readFixture(row){
 const expected=byId.get(row.id),p=path.join(root,row.id+'.pdf'),st=await lstat(p);
 need(st.isFile()&&!st.isSymbolicLink()&&st.size===expected.bytes&&await realpath(p)===p);
 const bytes=await readFile(p);need(bytes.length===expected.bytes&&sha(bytes)===row.sha256&&bytes.subarray(0,5).toString()==='%PDF-');return bytes;
}
function raster(bytes,page){
 const r=spawnSync('pdftoppm',['-f',String(page),'-l',String(page),'-r','144','-cropbox','-singlefile','-'],{input:bytes,maxBuffer:50*1024*1024,timeout:20000,windowsHide:true});
 need(r.status===0&&r.stdout?.length);return {frame:parsePpm(r.stdout),ppm:r.stdout};
}
function visualOcr(ppm,frame){
 const r=spawnSync('tesseract',['stdin','stdout','-l','eng','--psm','11','tsv'],{input:ppm,maxBuffer:2*1024*1024,timeout:25000,windowsHide:true});
 need(r.status===0&&r.stdout?.length);return ocrLines(r.stdout.toString('utf8'),frame);
}
const packageSha=process.env.PUBLIC_BATCH_PACKAGE_SHA;
need(hex(packageSha)&&Number.isInteger(shard)&&shard>=0&&shard<8&&/^\d+$/u.test(run??'')&&/^\d+$/u.test(attempt??'')&&path.isAbsolute(process.env.RUNNER_TEMP??'')&&path.isAbsolute(process.env.GITHUB_OUTPUT??''));
const directory=path.join(process.env.RUNNER_TEMP,`served-51-${run}-${attempt}-${shard}`);await mkdir(directory,{mode:0o700});
const html=await readFile('dist/維修手冊_離線翻譯.html');need(sha(html)===packageSha);
async function inspect(input){
 const task=getDocument({data:new Uint8Array(input),isEvalSupported:false,disableFontFace:true,useSystemFonts:false,verbosity:VerbosityLevel.ERRORS});
 try{
  const pdf=await task.promise,pages=[];
  need(pdf.numPages<=120);
  for(let p=1;p<=pdf.numPages;p++){
   const page=await pdf.getPage(p);
   try{
    const t=await page.getTextContent(),viewport=page.getViewport({scale:2});need(t.items.length<=20000);
    pages.push({geometry:JSON.stringify([page.view,page.rotate]),rasterSize:[viewport.width,viewport.height],items:t.items.filter(i=>typeof i.str==='string'&&i.str.trim()).map(i=>{const x=i.transform[4],y=i.transform[5],w=i.width,h=i.height,pixelBox=viewportPixelBox(viewport,x,y,w,h);return {text:i.str,x,y,w,h,pixelBox,upright:Math.abs(i.transform[1])<.02&&Math.abs(i.transform[2])<.02&&i.transform[0]>0&&i.transform[3]>0};})});
   }finally{page.cleanup();}
  }
  return pages;
 }finally{await task.destroy();}
}
function domWitness(){
 const result={body:{},ocr:{}};
 for(const [id,key] of [['results','body'],['ocr-results','ocr']]){
  for(const card of document.querySelectorAll('#'+id+' > section')){
   const title=card.querySelector('h3')?.textContent??'',m=title.match(/^PDF 第 (\d+) 頁(?:$| · 圖片辨識)/u);
   if(!m)continue;
   const p=Number(m[1]);if(p<1||p>120||Object.hasOwn(result[key],p))throw Error('duplicate page card');
   const s=card.querySelector('[data-side="source"]')?.textContent,t=card.querySelector('[data-side="translation"]')?.textContent;
   if(typeof s==='string'&&typeof t==='string'&&s.length<=1_000_000&&t.length<=1_000_000)result[key][p]={source:s.split('\n'),target:t.split('\n')};
  }
 }
 const bounded=v=>Number.isSafeInteger(Number(v))&&Number(v)>=0&&Number(v)<=100000?Number(v):null;
 const progress=document.getElementById('progress'),queue=document.querySelector('#queue .doc-tab[aria-pressed=true]')?.dataset;
 result.memoryHits=bounded(progress?.dataset.memoryHits);result.procedureHits=bounded(progress?.dataset.procedureHits);
 result.reviewedPack=['text','partial','miss','atlas'].includes(queue?.reviewedPackCheck)?queue.reviewedPackCheck:'unknown';
 result.inference=globalThis.__publisherInferenceWitness?.()??[];
 return result;
}
const receipts=[];
const server=createServer((q,s)=>{if(q.method!=='GET'||q.url!=='/')return s.writeHead(404).end();s.writeHead(200,{'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-store'}).end(html);});
let browser;
try{
 server.listen(0,'127.0.0.1');await once(server,'listening');const url='http://127.0.0.1:'+server.address().port+'/';
 browser=await chromium.launch();
 for(const row of selected.filter((_,i)=>i%8===shard)){
  let context,stage='exact-private-fixture',sourcePages=[],body={},ocr={},layout=[],outPages=[],outputSha=null,observation=null,outward=0,inputBytes=null,outputBytes=null,failureReason=null,progressSnapshots=[];
  try{
   const bytes=inputBytes=await readFixture(row);stage='independent-native-source';sourcePages=await inspect(bytes);need(sourcePages.length===row.pages);
   stage='ordinary-package';context=await browser.newContext({acceptDownloads:true,serviceWorkers:'block',viewport:{width:1120,height:780}});
   await context.route(/^https?:/u,r=>{const req=r.request();return req.method()==='GET'&&req.url()===url&&req.isNavigationRequest()?r.continue():(outward++,r.abort());});
   await context.routeWebSocket('**/*',async socket=>{outward++;await socket.close();});
   await context.addInitScript(installPublisherInferenceWitness);
   const page=await context.newPage();const response=await page.goto(url,{waitUntil:'domcontentloaded',timeout:45000});need(response?.ok()&&page.url()===url);
   await page.locator('#public-auto').evaluate(e=>{e.checked=false;e.dispatchEvent(new Event('change'));});
   stage='ordinary-upload';await page.locator('#file').setInputFiles({name:'Public-publisher-fixture.pdf',mimeType:'application/pdf',buffer:bytes});
   stage='reading-ready';
   // One ordinary fresh installation per source. The shipped exact
   // reviewed corpus/partial result path remains active; no seed injection
   // or explicit repeated inference for accepted source rows.
   try{
    // External observation only: product worker/native Save/OCR timeouts
    // unchanged. Keep the single actual browser alive across snapshots.
    const began=Date.now(),deadline=began+300000;
    for(;;){
     const remaining=deadline-Date.now();
     if(remaining<=0){const e=new Error('bounded reading readiness');e.name='TimeoutError';throw e;}
     let ready=false;
     try{await page.waitForFunction(()=>document.getElementById('save')?.disabled===false,null,{timeout:Math.min(15000,remaining)});ready=true;}
     catch(e){if(e?.name!=='TimeoutError')throw e;}
     const shown=await page.evaluate(publisherDomWitness,{pageNumber:1,targets:[]});
     const inference=await page.evaluate(()=>globalThis.__publisherInferenceWitness?.()??[]);
     const sample={elapsedMs:Date.now()-began,textPages:shown.textPages,textEmitted:shown.textEmitted,imagePages:shown.imagePages,imageScanned:shown.imageScanned,imageTranslated:shown.imageTranslated,imageProducer:shown.imageProducer,inference,saveReady:ready,error:shown.error};
     progressSnapshots.push(sample);console.log(JSON.stringify({id:row.id,stage:'reading-progress',...sample}));
     if(ready)break;
     if(shown.error)throw Error('actual application reported error');
    }
   }finally{observation=await page.evaluate(domWitness);({body,ocr}=observation);}
   stage='ordinary-save';const [download]=await Promise.all([page.waitForEvent('download',{timeout:60000}),page.locator('#save').click({timeout:10000})]);
   let out;try{out=await readFile(await download.path());need(out.length>0&&out.length<=96*1024*1024);}finally{await download.delete();}
   stage='independent-reopen';outputBytes=out;outputSha=sha(out);outPages=await inspect(out);need(outPages.length===row.pages&&outward===0);
   stage='layout-report';const more=page.locator('#result-more'),feature=page.locator('#layout-download-option');
   try{
    if(await feature.getAttribute('hidden')===null){
     if(await more.getAttribute('open')===null)await more.locator('summary').click({timeout:4000});
     const [f]=await Promise.all([page.waitForEvent('download',{timeout:4000}),page.locator('#layout-report').click({timeout:4000})]);
     try{const raw=await readFile(await f.path());if(raw.length<=2*1024*1024){const report=JSON.parse(raw);layout=Array.isArray(report)?report:[];}}finally{await f.delete();}
    }
   }catch{} // Missing report remains unknown, never visual acceptance.
   stage='observed';
  }catch(error){failureReason=error?.name==='TimeoutError'?'bounded-stage-timeout':error instanceof TypeError?'stage-type-error':error instanceof RangeError?'stage-range-error':'stage-refused';}finally{await context?.close().catch(()=>{});}
  const pages=[];
  if(sourcePages.length===row.pages)for(let i=0;i<sourcePages.length;i++){
   const p=sourcePages[i];let visual={status:'not-observed',rows:[]},visualSourceLines=[];
   if(inputBytes){
    try{
     const a=raster(inputBytes,i+1);need(Math.abs(a.frame.width-p.rasterSize[0])<=1&&Math.abs(a.frame.height-p.rasterSize[1])<=1);
     visualSourceLines=visualOcr(a.ppm,a.frame);
     const overlapping=q=>p.items.some(it=>{const b=it.pixelBox,l=Math.max(q.box[0],b[0]),t=Math.max(q.box[1],b[1]),r=Math.min(q.box[2],b[2]),bt=Math.min(q.box[3],b[3]);return r>l&&bt>t;});
     const nativeOverlapVisual=visualSourceLines.filter(overlapping).length;
     if(outputBytes&&outPages.length===row.pages&&p.geometry===outPages[i].geometry){
      const b=raster(outputBytes,i+1),targetLines=visualOcr(b.ppm,b.frame);
      visual={...visibleResiduals({sourceFrame:a.frame,targetFrame:b.frame,sourceLines:visualSourceLines,targetLines}),nativeOverlapVisual,visualOnlySourceCandidates:visualSourceLines.length-nativeOverlapVisual};
     }else visual={status:'output-geometry-or-output-unavailable',rows:[],sourceVisualLines:visualSourceLines.length,nativeOverlapVisual,visualOnlySourceCandidates:visualSourceLines.length-nativeOverlapVisual};
    }catch{visual={status:'independent-ocr-or-raster-held',rows:[]};}
   }
   pages.push(await observePrivatePage({page:i+1,sourceSha:row.sha256,body:body[i+1],ocr:ocr[i+1],native:p.items,output:outPages[i]?.items??null,layout,samePageGeometry:p.geometry===outPages[i]?.geometry,visualSourceLines,visible:visual}));
  }
  const successful=stage==='observed'&&outward===0&&pages.length===row.pages&&pages.every(p=>p.bodyPaired);
  const modelRequests=observation?.inference?.reduce((n,r)=>n+(Number.isSafeInteger(r.requests)?r.requests:0),0)??null;
  const receipt={id:row.id,sourceSha:row.sha256,packageSha,pages:row.pages,stage,failureReason,successful,outputSha,resultSha:outputSha&&pages.length?sha(JSON.stringify([row.sha256,packageSha,outputSha,pages])):null,
   memoryHits:observation?.memoryHits??null,procedureHits:observation?.procedureHits??null,reviewedPack:observation?.reviewedPack??'unknown',modelRequests,pagesObserved:pages,outward,progressSnapshots};
  receipts.push(receipt);
  const summary={};for(const p of pages)for(const [k,v] of Object.entries(p.counts))summary[k]=(summary[k]??0)+v;
  console.log(JSON.stringify({id:row.id,stage,failureReason,successful,pagesObserved:pages.length,expectedPages:row.pages,outward,memoryHits:receipt.memoryHits,procedureHits:receipt.procedureHits,modelRequests,visibleResiduals:pages.reduce((n,p)=>n+p.visible.rows.length,0),...summary}));

 }
}finally{await browser?.close();if(server.listening)await new Promise(r=>server.close(r));}
const content=JSON.stringify({schema:3,run,attempt,shard,packageSha,manifestSha:sha(manifestBytes),retryProofSha,previousPrivateRun:retry.run,receipts}),output=path.join(directory,'receipt.json');
await writeFile(output,content,{flag:'wx',mode:0o600});const check=await readFile(output);need(sha(check)===sha(content));
await writeFile(path.join(directory,'receipt.sha256'),sha(check)+'\n',{flag:'wx',mode:0o600});
await appendFile(process.env.GITHUB_OUTPUT,`receipt_ready=true\nreceipt_path=${directory}\n`);
if(receipts.some(r=>!r.successful))process.exitCode=1;
