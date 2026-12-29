// One actual ordinary full-document upload per canonical fixture, 12 fixed shards.
// Output has no PDF, raster, source text, translated text, model requests or URLs.
import assert from 'node:assert/strict';
import {readFile,writeFile,mkdir,rename} from 'node:fs/promises';
import path from 'node:path';
import {createHash} from 'node:crypto';
import {createServer} from 'node:http';
import {once} from 'node:events';
import {spawnSync} from 'node:child_process';
import {chromium} from '@playwright/test';
import {getDocument,OPS,VerbosityLevel} from 'pdfjs-dist/legacy/build/pdf.mjs';
import {createCanvas,loadImage} from '@napi-rs/canvas';
import {rasterBounds} from '../src/pdf-image-bounds.mjs';
import {installPublisherInferenceWitness} from './publisher-inference-witness.mjs';
import {fixedShards} from './current-product-qa-shards.mjs';
import {projectRequiredChamberTerminology} from '../src/required-chamber-terminology.mjs';
const H=b=>createHash('sha256').update(b).digest('hex');
const root=process.env.PRIVATE_FIXTURE_ROOT,shard=Number(process.env.PUBLIC_BATCH_SHARD),out=process.env.BATCH_OUTPUT,expected=process.env.PUBLIC_BATCH_PACKAGE_SHA;
assert.ok(path.isAbsolute(root)&&path.isAbsolute(out)&&Number.isInteger(shard)&&shard>=0&&shard<12&&/^[a-f0-9]{64}$/.test(expected));
const manifest=JSON.parse(await readFile(path.join(root,'manifest.json'),'utf8')),rows=fixedShards(manifest)[shard].rows;
const html=await readFile('dist/維修手冊_離線翻譯.html');assert.equal(H(html),expected);
const seeds=JSON.parse(await readFile('src/reviewed-public-contextual-seed.json')).rows,backs=JSON.parse(await readFile('src/verified-contextual-backfill.json')).rows;
const server=createServer((q,r)=>q.method==='GET'&&q.url==='/index.html'?r.writeHead(200,{'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-store'}).end(html):r.writeHead(404).end());
const allowedString=s=>typeof s==='string'&&/^[a-z0-9-]{1,100}$/.test(s)?s:'unknown';
const aggregate=(values,key)=>{const out={};for(const r of values){const t=allowedString(r[key]);out[t]=(out[t]??0)+1;}return out;};
const delay=ms=>new Promise(r=>setTimeout(r,ms));
const reports=[];let smokeWritten=false;
const langs=spawnSync('tesseract',['--list-langs'],{encoding:'utf8',timeout:1000});const independentOcrLang=langs.status===0&&/\bchi_tra\b/.test(langs.stdout)?'chi_tra+eng':null;
async function sourcePlans(bytes,row){
 const task=getDocument({data:new Uint8Array(bytes),disableFontFace:true,useSystemFonts:false,verbosity:VerbosityLevel.ERRORS});
 try{const d=await task.promise;assert.equal(d.numPages,row.pages);const result=[];
 for(let page=1;page<=d.numPages;page++){const p=await d.getPage(page),base=p.getViewport({scale:1}),vp=p.getViewport({scale:Math.min(1.8,1200/Math.max(base.width,base.height))});
 const rects=rasterBounds(await p.getOperatorList(),OPS).map(q=>{const a=[[q[0],q[1]],[q[0],q[3]],[q[2],q[1]],[q[2],q[3]]].map(x=>vp.convertToViewportPoint(...x));return [Math.floor(Math.min(...a.map(v=>v[0]))),Math.floor(Math.min(...a.map(v=>v[1]))),Math.ceil(Math.max(...a.map(v=>v[0]))),Math.ceil(Math.max(...a.map(v=>v[1])))];});result.push({w:Math.ceil(vp.width),h:Math.ceil(vp.height),rects});p.cleanup();}
 return result;}finally{await task.destroy();}
}
async function frameSnapshot(page,p,row,plan){
 const raw=await page.evaluate(async ({p,edition})=>{const e=document.getElementById('pdf-compare-stage'),a=document.getElementById('pdf-compare-before'),b=document.getElementById('pdf-compare-after');
  const read=k=>{try{return JSON.parse(e.dataset[k]??'null');}catch{return null;}};
  e.dispatchEvent(new Event('paperflow-preview-frame-observe'));
  const proof=read('previewFrameObservation')??read('bodyPreviewFrameObservation'),completion=read('currentNativePageCompletion');
  if(e.dataset.page!==String(p)||e.dataset.ready!=='true'||e.dataset.updating==='true'||!a?.width||a.width!==b?.width||a.height!==b.height)return null;
  const digest=async c=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',c.getContext('2d').getImageData(0,0,c.width,c.height).data)),x=>x.toString(16).padStart(2,'0')).join('');
  const sourceSHA=await digest(a),targetSHA=await digest(b);
  return {sourceSHA,targetSHA,w:a.width,h:a.height,before:a.toDataURL('image/png').split(',')[1],after:b.toDataURL('image/png').split(',')[1],current:proof?.current===true&&proof?.page===p&&proof?.edition===edition,imagesReady:e.dataset.imagesReady==='true',deferred:e.dataset.nativeProofDeferred==='true',bodyOnly:e.dataset.nativeBodyOnly==='true',route:e.dataset.renderPath??null,completion:completion?.edition===edition&&completion?.page===p?{state:completion.state,groups:(completion.groups??[]).map(g=>({state:g.state,readingState:g.readingState,associationState:g.associationState,placementState:g.placementState,nextAction:g.nextAction}))}:null};
 },{p,edition:row.sha256});
 if(!raw)return {state:'no-current-canvas'};
 const c1=createCanvas(raw.w,raw.h),c2=createCanvas(raw.w,raw.h);let independent=false,changed=0,imagePixels=0,imageChanged=0;
 try{
 c1.getContext('2d').drawImage(await loadImage(Buffer.from(raw.before,'base64')),0,0);c2.getContext('2d').drawImage(await loadImage(Buffer.from(raw.after,'base64')),0,0);
 const a=new Uint8Array(c1.getContext('2d').getImageData(0,0,raw.w,raw.h).data),b=new Uint8Array(c2.getContext('2d').getImageData(0,0,raw.w,raw.h).data),sameGeometry=plan.w===raw.w&&plan.h===raw.h;
 independent=H(a)===raw.sourceSHA&&H(b)===raw.targetSHA;
 for(let k=0;k<a.length;k+=4){const x=k/4%raw.w,y=Math.floor(k/4/raw.w),d=a[k]!==b[k]||a[k+1]!==b[k+1]||a[k+2]!==b[k+2]||a[k+3]!==b[k+3];if(d)changed++;if(sameGeometry&&plan.rects.some(q=>x>=q[0]&&x<q[2]&&y>=q[1]&&y<q[3])){imagePixels++;if(d)imageChanged++;}}
 // Independent visible OCR is a measurement, never semantic approval.
 const visual=independentOcrLang?spawnSync('tesseract',['stdin','stdout','-l',independentOcrLang,'--psm','11'],{input:Buffer.from(raw.after,'base64'),encoding:'utf8',timeout:15000,maxBuffer:1048576}):{status:null};
 const text=visual.status===0?visual.stdout:'',terms={chamber:(text.match(/\bChamber\b/gi)??[]).length,wafer:(text.match(/\bWafer\b/gi)??[]).length,cassette:(text.match(/\bCassette\b/gi)??[]).length};
 const groups=raw.completion?.groups??[];
 return {state:raw.current&&independent&&raw.imagesReady?'observed-current':'frame-proof-held',current:raw.current,independent,sameGeometry,w:raw.w,h:raw.h,sourceSHA:raw.sourceSHA,targetSHA:raw.targetSHA,changed,imagePixels,imageChanged,graphicRegions:plan.rects.length,imagesReady:raw.imagesReady,deferred:raw.deferred,bodyOnly:raw.bodyOnly,route:allowedString(raw.route),completion:allowedString(raw.completion?.state),ownerStates:aggregate(groups,'state'),readingStates:aggregate(groups,'readingState'),associationStates:aggregate(groups,'associationState'),placementStates:aggregate(groups,'placementState'),nextActions:aggregate(groups,'nextAction'),visualOcr:{language:independentOcrLang,ok:visual.status===0,han:visual.status===0?(text.match(/\p{Script=Han}/gu)??[]).length:null,terms:visual.status===0?terms:null}};
 }finally{c1.width=c1.height=c2.width=c2.height=1;}
}
let browser;
try{
 server.listen(0,'127.0.0.1');await once(server,'listening');const url='http://127.0.0.1:'+server.address().port+'/index.html';
 browser=await chromium.launch({headless:true,args:['--disable-background-networking','--disable-default-apps','--disable-sync','--no-first-run']});
 for(const row of rows){
  const record={id:row.id,edition:row.sha256,expectedPages:row.pages,pages:[],firstFailure:null,externalRequests:0,downloads:0,pageErrors:0};reports.push(record);let c,p,stage='source-exact',poll=false,pollTask,workerWindow=null;
  const start=Date.now();
  try{
   const bytes=await readFile(path.join(root,'fixtures',row.id+'.pdf'));assert.equal(bytes.length,row.bytes);assert.equal(H(bytes),row.sha256);const plans=await sourcePlans(bytes,row);
   stage='load';c=await browser.newContext({acceptDownloads:false,serviceWorkers:'block',viewport:{width:1440,height:1000}});
   await c.route(/^https?:/u,r=>{const q=r.request();return q.method()==='GET'&&q.url()===url&&q.isNavigationRequest()?r.continue():(record.externalRequests++,r.abort());});await c.routeWebSocket('**/*',async s=>{record.externalRequests++;await s.close();});
   await c.addInitScript(()=>{for(const k of ['paperflow.private-corrections.v1','paperflow.private-learning.v1','paperflow.document-history.v1','paperflow.private-repeat.v1','paperflow.public-sentence-translation.v1','paperflow.folder-backup-drafts'])localStorage.setItem(k+'.enabled','off');});
   await c.addInitScript(installPublisherInferenceWitness);p=await c.newPage();p.on('pageerror',()=>record.pageErrors++);p.on('download',()=>record.downloads++);
   const loadAt=Date.now();assert.ok((await p.goto(url,{waitUntil:'domcontentloaded',timeout:60000})).ok());record.packageLoadMs=Date.now()-loadAt;
   const flags=await p.evaluate(()=>{for(const id of ['auto-start','public-auto','public-sentence-enable','page-step']){const e=document.getElementById(id);if(e?.checked){e.checked=false;e.dispatchEvent(new Event('change'));}}return Object.fromEntries(['memory-enabled','history-enabled','repeat-enabled','learning-collect','auto-start','public-auto','public-sentence-enable','page-step'].map(id=>[id,document.getElementById(id)?.checked]));});
   assert.ok(Object.values(flags).every(x=>x===false));
   const stores=()=>p.evaluate(async()=>({vetted:(await indexedDB.databases()).filter(x=>/vetted-memory/.test(x.name)).length,memoryKeys:Object.keys(localStorage).filter(k=>/corrections|automatic-memory|vetted|learning/i.test(k)&&!k.endsWith('.enabled')).length}));
   record.initialStores=await stores();
   stage='upload';const up=Date.now();await p.locator('#file').setInputFiles({name:row.id+'.pdf',mimeType:'application/pdf',buffer:bytes});await p.waitForFunction(()=>!document.getElementById('go')?.disabled&&document.querySelectorAll('#results > section').length===0,null,{timeout:120000});record.uploadMs=Date.now()-up;
   stage='whole-document-body';let bodyAt=Date.now();poll=true;workerWindow={firstObservedRequestMs:null,lastObservedReplyMs:null,requests:0,replies:0};
   pollTask=(async()=>{while(poll){try{const x=await p.evaluate(()=>globalThis.__publisherInferenceWitness?.()??[]),requests=x.reduce((n,v)=>n+(v.requests??0),0),replies=x.reduce((n,v)=>n+(v.replies??0),0),elapsed=Date.now()-bodyAt;if(requests>workerWindow.requests&&workerWindow.firstObservedRequestMs===null)workerWindow.firstObservedRequestMs=elapsed;if(replies>workerWindow.replies)workerWindow.lastObservedReplyMs=elapsed;workerWindow.requests=requests;workerWindow.replies=replies;}catch{}await delay(250);}})();
   await p.locator('#go').click({timeout:15000});
   try{
    await p.waitForFunction(()=>document.querySelectorAll('#results > section').length>0,null,{timeout:300000});record.firstBodyMs=Date.now()-bodyAt;
    if(!smokeWritten&&process.env.BATCH_SMOKE_MARKER){await writeFile(process.env.BATCH_SMOKE_MARKER+'.tmp',JSON.stringify({schema:'exact-ordinary-first-body-smoke-v1',id:row.id,sourceSHA:row.sha256,packageSHA:expected,firstBodyMs:record.firstBodyMs,modelOrApprovedBodyStarted:true,externalRequests:record.externalRequests,downloads:record.downloads})+'\n',{flag:'wx',mode:0o600});await rename(process.env.BATCH_SMOKE_MARKER+'.tmp',process.env.BATCH_SMOKE_MARKER);smokeWritten=true;}
    await p.waitForFunction(n=>document.querySelectorAll('#results > section').length===n&&!document.getElementById('go')?.disabled,row.pages,{timeout:Math.max(1,300000-(Date.now()-bodyAt))});record.bodyTerminalMs=Date.now()-bodyAt;
   }catch(e){if(e?.name!=='TimeoutError')throw e;record.firstFailure='whole-document-body-deadline';}
   poll=false;await pollTask;record.workerWindow=workerWindow;
   const readyPages=await p.evaluate(()=>[...document.querySelectorAll('#results > section')].map(c=>Number(c.querySelector('h3')?.textContent?.match(/^PDF 第 (\d+) 頁$/)?.[1])).filter(Number.isSafeInteger));record.bodyReadyPages=readyPages.length;
   if(!readyPages.length)continue;
   record.model=await p.evaluate(()=>({transport:globalThis.__publisherInferenceWitness?.()??[],model:globalThis.__readLocalModelRequests?.()??null,batch:globalThis.__readLocalModelBatchObservation?.()??null,eligibility:globalThis.__readReviewedPairEligibility?.()??null}));
   stage='preview-open';await p.locator('#pdf-compare-open').click({timeout:15000});const select=p.locator('#pdf-compare-page');
   for(let n=1;n<=row.pages;n++){
    const info={page:n,firstFailure:null};record.pages.push(info);if(!readyPages.includes(n)){info.firstFailure='body-page-not-ready';continue;}const at=Date.now();
    try{
     const raw=await p.evaluate(n=>{const card=[...document.querySelectorAll('#results > section')].find(x=>x.querySelector('h3')?.textContent==='PDF 第 '+n+' 頁'),s=card?.querySelector(':scope > pre[data-side=source]'),t=card?.querySelector(':scope > pre[data-side=translation]');return {source:s?.textContent?.split('\n')??[],target:t?.textContent?.split('\n')??[]};},n);
     const known=[...seeds.filter(r=>r.edition===row.sha256&&r.page===n).map(r=>[r.unitSha,r.targetSha,r.translation]),...backs.filter(r=>r.edition===row.sha256&&r.page===n).map(r=>[r.sourceSHA,r.targetSHA,r.translation])],seen=new Map();
     for(const [sourceSHA,targetSHA,translation] of known){const a=seen.get(sourceSHA)??[];a.push({targetSHA,translation});seen.set(sourceSHA,a);}
     let matchedSources=0,exactKnownTargets=0,projectedKnownTargets=0;
     for(let i=0;i<raw.source.length;i++){const hit=seen.get(H(raw.source[i]));if(hit){matchedSources++;if(typeof raw.target[i]==='string'){const actual=H(raw.target[i]);if(hit.some(v=>v.targetSHA===actual))exactKnownTargets++;else if(hit.some(v=>{const t=projectRequiredChamberTerminology(raw.source[i],v.translation);return t!==v.translation&&H(t)===actual;}))projectedKnownTargets++;}}}
     info.body={sourceRows:raw.source.length,targetRows:raw.target.length,aligned:raw.source.length===raw.target.length,changed:raw.source.filter((s,i)=>typeof raw.target[i]==='string'&&s!==raw.target[i]).length,hanRows:raw.target.filter(s=>/\p{Script=Han}/u.test(s)).length,matchedKnownSourceHashes:matchedSources,exactKnownTargetHashes:exactKnownTargets,projectedKnownTargetHashes:projectedKnownTargets,terms:{chamber:raw.target.filter(s=>/\bChamber\b/i.test(s)).length,wafer:raw.target.filter(s=>/\bWafer\b/i.test(s)).length,cassette:raw.target.filter(s=>/\bCassette\b/i.test(s)).length}};
     if(await select.inputValue()!==String(n))await select.selectOption(String(n),{timeout:15000});
     await p.waitForFunction(n=>{const e=document.getElementById('pdf-compare-stage');return e?.dataset.page===String(n)&&e.dataset.ready==='true';},n,{timeout:75000});info.previewFirstMs=Date.now()-at;
     try{await p.waitForFunction(n=>{const e=document.getElementById('pdf-compare-stage');if(e?.dataset.page!==String(n)||e.dataset.ready!=='true'||e.dataset.updating==='true'||e.dataset.imagesReady!=='true')return false;e.dispatchEvent(new Event('paperflow-preview-frame-observe'));return !!(e.dataset.bodyPreviewFrameObservation||e.dataset.previewFrameObservation);},n,{timeout:75000,polling:250});}catch(e){if(e.name!=='TimeoutError')throw e;}
     info.frame=await frameSnapshot(p,n,row,plans[n-1]);if(info.frame.state!=='observed-current')info.firstFailure=info.frame.state;
    }catch(e){info.firstFailure=e?.name==='TimeoutError'?'preview-deadline':'preview-observation-failed';}
    info.previewObserveMs=Date.now()-at;
    console.log(JSON.stringify({id:row.id,page:n,firstFailure:info.firstFailure,previewFirstMs:info.previewFirstMs??null,previewObserveMs:info.previewObserveMs,frame:info.frame?.state??null}));
   }
   record.finalStores=await stores();if(record.finalStores.vetted||record.finalStores.memoryKeys||record.externalRequests||record.downloads||record.pageErrors)record.firstFailure??='custody-or-app-error';
  }catch(e){record.firstFailure??=stage+'-'+(e?.name==='TimeoutError'?'deadline':'failed');}
  finally{poll=false;await c?.close().catch(()=>{});await pollTask?.catch(()=>{});record.totalMs=Date.now()-start;console.log(JSON.stringify({id:row.id,firstFailure:record.firstFailure,expectedPages:row.pages,observedPages:record.pages.length,bodyTerminalMs:record.bodyTerminalMs??null,totalMs:record.totalMs}));}
 }
}finally{await browser?.close().catch(()=>{});await new Promise(r=>server.close(r));await mkdir(path.dirname(out),{recursive:true});await writeFile(out,JSON.stringify({schema:'ordinary-fixed51-preview-observation-v1',shard,packageSHA:expected,saveVerified:false,semanticAcceptance:false,reports})+'\n',{flag:'wx',mode:0o600});}
