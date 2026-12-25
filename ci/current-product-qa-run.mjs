import {readFile,writeFile,mkdir,appendFile,lstat,realpath} from 'node:fs/promises';
import {spawnSync} from 'node:child_process';
import {createServer} from 'node:http';
import {once} from 'node:events';
import path from 'node:path';
import {chromium} from '@playwright/test';
import {getDocument,VerbosityLevel,OPS} from 'pdfjs-dist/legacy/build/pdf.mjs';
import {sha} from './private-fixture-output-observation.mjs';
import {fixedShards,SHARDS} from './current-product-qa-shards.mjs';
import {planSourceGraphics,observeGraphicRegions,observeGraphicGroupContextFields,projectGraphicObservation} from './current-product-qa-graphics.mjs';
import {projectCurrentPageQA} from './current-product-qa-project.mjs';
import {observePrivatePage,parsePpm,ocrLines,visibleResiduals,viewportPixelBox} from './private-fixture-output-observation.mjs';
import {installPublisherInferenceWitness} from './publisher-inference-witness.mjs';
import {publisherDomWitness} from './publisher-stage-witness.mjs';
import {ordinarySaveDownload} from './current-product-qa-save-action.mjs';
const need=x=>{if(!x)throw Error('served output guard');};
const hex=x=>/^[a-f0-9]{64}$/u.test(x??'');
const shard=Number(process.env.PUBLIC_BATCH_SHARD),run=process.env.GITHUB_RUN_ID,attempt=process.env.GITHUB_RUN_ATTEMPT;
const fixtureRoot=process.env.PRIVATE_FIXTURE_ROOT;need(path.isAbsolute(fixtureRoot??''));
const manifestBytes=await readFile(path.join(fixtureRoot,'manifest.json')),manifest=JSON.parse(manifestBytes);
need(sha(manifestBytes)==='18712042fed9d8f5d6cf903f365b2892f6be934f14910747b55de0e0e0e498a5'&&manifest.manifestSHA==='c541d06f9f639a0164397b11d2cb610c4b4939c925ad427cfaa6b44715c65168');
const groups=fixedShards(manifest),byId=new Map(manifest.rows.map(x=>[x.id,x]));need(Number.isInteger(shard)&&shard>=0&&shard<SHARDS);
const selected=groups[shard].rows;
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
function visualOcr(ppm,frame,timeout=25000){
 const r=spawnSync('tesseract',['stdin','stdout','-l','eng','--psm','11','tsv'],{input:ppm,maxBuffer:2*1024*1024,timeout,windowsHide:true});
 need(r.status===0&&r.stdout?.length);return ocrLines(r.stdout.toString('utf8'),frame);
}
const packageSha=process.env.PUBLIC_BATCH_PACKAGE_SHA;
need(hex(packageSha)&&Number.isInteger(shard)&&shard>=0&&shard<SHARDS&&/^\d+$/u.test(run??'')&&/^\d+$/u.test(attempt??'')&&path.isAbsolute(process.env.RUNNER_TEMP??'')&&path.isAbsolute(process.env.GITHUB_OUTPUT??''));
const directory=path.join(process.env.RUNNER_TEMP,`served-51-${run}-${attempt}-${shard}`);await mkdir(directory,{mode:0o700});
const html=await readFile('dist/維修手冊_離線翻譯.html');need(sha(html)===packageSha);
async function inspect(input,{sourceGraph=false}={}){
 const task=getDocument({data:new Uint8Array(input),isEvalSupported:false,disableFontFace:true,useSystemFonts:false,verbosity:VerbosityLevel.ERRORS});
 try{
  const pdf=await task.promise,pages=[];
  need(pdf.numPages<=120);
  for(let p=1;p<=pdf.numPages;p++){
   const page=await pdf.getPage(p);
   try{
    const t=await page.getTextContent(),viewport=page.getViewport({scale:2});need(t.items.length<=20000);
    let graphicPlan=null;
    if(sourceGraph)try{
     const list=await page.getOperatorList(),annotations=await page.getAnnotations({intent:'display'});
     graphicPlan=planSourceGraphics(list,OPS,viewport,annotations.length);
    }catch{} // Explicit unknown source graphic inventory; no false exemption.
    pages.push({graphicPlan,geometry:JSON.stringify([page.view,page.rotate]),rasterSize:[viewport.width,viewport.height],items:t.items.filter(i=>typeof i.str==='string'&&i.str.trim()).map(i=>{const x=i.transform[4],y=i.transform[5],w=i.width,h=i.height,pixelBox=viewportPixelBox(viewport,x,y,w,h);return {text:i.str,x,y,w,h,pixelBox,upright:Math.abs(i.transform[1])<.02&&Math.abs(i.transform[2])<.02&&i.transform[0]>0&&i.transform[3]>0};})});
   }finally{page.cleanup();}
  }
  return pages;
 }finally{await task.destroy();}
}
function heldGraphic(plan){try{return plan===null?null:projectGraphicObservation({...plan,regions:observeGraphicRegions(plan,null,null,visualOcr,visibleResiduals),...observeGraphicGroupContextFields(plan,null)});}catch{return null;}}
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
 for(const row of selected){
  let context,stage='exact-fixed-fixture',sourcePages=[],body={},ocr={},layout=[],outPages=[],outputSha=null,observation=null,outward=0,inputBytes=null,outputBytes=null,failureReason=null,progressSnapshots=[];
  try{
   const bytes=inputBytes=await readFixture(row);stage='independent-native-source';sourcePages=await inspect(bytes,{sourceGraph:true});need(sourcePages.length===row.pages);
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
     progressSnapshots.push({elapsedMs:sample.elapsedMs,textPages:sample.textPages,textEmitted:sample.textEmitted,imagePages:sample.imagePages,imageScanned:sample.imageScanned,imageTranslated:sample.imageTranslated,saveReady:ready,error:shown.error===true});
     console.log(JSON.stringify({id:row.id,stage:'reading-progress',...progressSnapshots.at(-1)}));
     if(ready)break;
     if(shown.error)throw Error('actual application reported error');
    }
   }finally{observation=await page.evaluate(domWitness);({body,ocr}=observation);}
   stage='ordinary-save';const download=await ordinarySaveDownload(page,detail=>console.log(JSON.stringify({id:row.id,stage:'ordinary-save-diagnostic',...detail})));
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
   const p=sourcePages[i],out=outPages[i];let visual={status:'not-observed',rows:[]},visualSourceLines=[];
   const inArgs={page:i+1,sourceSha:row.sha256,body:body[i+1],ocr:ocr[i+1],native:p.items,output:out?.items??null,layout,samePageGeometry:p.geometry===out?.geometry};
   try{
   const preliminary=await observePrivatePage(inArgs);
   // No blanket independent OCR retry. Only pages with an actual OCR source
   // lane, absent native text, definite residual or explicitly unplaced output.
   // All other independent visual coverage remains unknown.
   const c=preliminary.counts,needsVisual=p.graphicPlan===null||p.graphicPlan.needsGraphicScan||!!ocr[i+1]||p.items.length===0||c.definiteTextUntranslated>0||c.unboundIdenticalEnglish>0||c.actualUnplacedReport>0||c.originalNativeStillSearchable>0;
   let sourceFrame=null,targetFrame=null;
   if(inputBytes&&outputBytes&&needsVisual){
    try{
     const a=raster(inputBytes,i+1);need(Math.abs(a.frame.width-p.rasterSize[0])<=1&&Math.abs(a.frame.height-p.rasterSize[1])<=1);
     sourceFrame=a.frame;visualSourceLines=visualOcr(a.ppm,a.frame);
     const overlapping=q=>p.items.some(it=>{const b=it.pixelBox,l=Math.max(q.box[0],b[0]),t=Math.max(q.box[1],b[1]),r=Math.min(q.box[2],b[2]),bt=Math.min(q.box[3],b[3]);return r>l&&bt>t;});
     const nativeOverlapVisual=visualSourceLines.filter(overlapping).length;
     if(outputBytes&&outPages.length===row.pages&&p.geometry===outPages[i].geometry){
      const b=raster(outputBytes,i+1);targetFrame=b.frame;const targetLines=visualOcr(b.ppm,b.frame);
      visual={...visibleResiduals({sourceFrame:a.frame,targetFrame:b.frame,sourceLines:visualSourceLines,targetLines}),nativeOverlapVisual,visualOnlySourceCandidates:visualSourceLines.length-nativeOverlapVisual};
     }else visual={status:'output-geometry-or-output-unavailable',rows:[],sourceVisualLines:visualSourceLines.length,nativeOverlapVisual,visualOnlySourceCandidates:visualSourceLines.length-nativeOverlapVisual};
    }catch{visual={status:'independent-ocr-or-raster-held',rows:[]};}
   }
   const graphicObservation=p.graphicPlan===null?null:{...p.graphicPlan,regions:observeGraphicRegions(p.graphicPlan,sourceFrame,targetFrame,visualOcr,visibleResiduals,{edition:row.sha256,page:i+1,sourceNativeSHA:sha(JSON.stringify(p.items)),sourceGeometrySHA:sha(p.geometry),outputSHA:outputSha}),...observeGraphicGroupContextFields(p.graphicPlan,sourceFrame)};
   const observer=needsVisual&&visual.status!=='not-observed'?await observePrivatePage({...inArgs,visualSourceLines,visible:visual}):preliminary;
   pages.push(projectCurrentPageQA({document:row.id,page:i+1,edition:row.sha256,packageSHA:packageSha,outputSHA:outputSha,sourceNative:p.items,outputNative:out?.items??null,sourceNativeSHA:sha(JSON.stringify(p.items)),sourceGeometrySHA:sha(p.geometry),outputNativeSHA:out?sha(JSON.stringify(out.items)):null,outputGeometrySHA:out?sha(out.geometry):null,graphicObservation,body:body[i+1],ocr:ocr[i+1],layout,observation:observer}));
   }catch{pages.push({schema:'actual-current-page-qa-held-v1',document:row.id,page:i+1,edition:row.sha256,packageSHA:packageSha,outputSHA:outputSha,sourceNativeSHA:sha(JSON.stringify(p.items)),sourceGeometrySHA:sha(p.geometry),stage:'independent-page-observation-refused',sourceGraphicObservation:heldGraphic(p.graphicPlan),sourceRegionAcceptance:'unknown',semanticAcceptance:'unknown',visualAcceptance:'unknown'});}

  }
  const successful=stage==='observed'&&outward===0&&pages.length===row.pages&&pages.every(p=>p.schema==='actual-current-page-qa-projection-v1'&&p.bodyPaired&&p.observedPairIdentityComplete&&p.outputGeometrySHA===p.sourceGeometrySHA);
  const modelRequests=observation?.inference?.reduce((n,r)=>n+(Number.isSafeInteger(r.requests)?r.requests:0),0)??null;
  const receipt={id:row.id,sourceSha:row.sha256,packageSha,pages:row.pages,stage,failureReason,successful,outputSha,resultSha:outputSha&&pages.length?sha(JSON.stringify([row.sha256,packageSha,outputSha,pages])):null,
   memoryHits:observation?.memoryHits??null,procedureHits:observation?.procedureHits??null,reviewedPack:observation?.reviewedPack??'unknown',modelRequests,pagesObserved:pages,outward,progressSnapshots};
  receipts.push(receipt);
  const summary={};for(const p of pages)for(const [k,v] of Object.entries(p.counts??{}))summary[k]=(summary[k]??0)+v;
  console.log(JSON.stringify({id:row.id,stage,failureReason,successful,pagesObserved:pages.length,expectedPages:row.pages,outward,memoryHits:receipt.memoryHits,procedureHits:receipt.procedureHits,modelRequests,visibleResiduals:pages.reduce((n,p)=>n+(p.visibleResiduals?.length??0),0),...summary}));

 }
}finally{await browser?.close();if(server.listening)await new Promise(r=>server.close(r));}
const content=JSON.stringify({schema:4,run,attempt,shard,packageSha,manifestSha:sha(manifestBytes),publicCommit:process.env.PUBLIC_COMMIT,fixtureCheckoutSHA:process.env.FIXTURE_CHECKOUT_SHA,prHeadSHA:process.env.PR_HEAD_SHA??'',prBaseSHA:process.env.PR_BASE_SHA??'',receipts}),output=path.join(directory,'receipt.json');
await writeFile(output,content,{flag:'wx',mode:0o600});const check=await readFile(output);need(sha(check)===sha(content));
await writeFile(path.join(directory,'receipt.sha256'),sha(check)+'\n',{flag:'wx',mode:0o600});
await appendFile(process.env.GITHUB_OUTPUT,`receipt_ready=true\nreceipt_path=${directory}\n`);
if(receipts.some(r=>!r.successful))process.exitCode=1;
