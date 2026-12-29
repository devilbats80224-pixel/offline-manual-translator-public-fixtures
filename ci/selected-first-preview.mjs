import assert from 'node:assert/strict';
import {readFile,writeFile,mkdir} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {execFileSync} from 'node:child_process';
import {PDFDocument,StandardFonts} from 'pdf-lib';
import {chromium} from '@playwright/test';
import {pathToFileURL} from 'node:url';
import {readApprovedDomainRelation} from '../src/approved-domain-relations.mjs';
const H=x=>createHash('sha256').update(x).digest('hex'),oldSha='4718791a848c0b7907e8d3e4f63ab8613493f405',base=process.env.RUNNER_TEMP+'/selected-first-retained';
const html=await readFile(base+'/維修手冊_離線翻譯.html','utf8'),meta=JSON.parse(await readFile(base+'/package.json','utf8'));
assert.equal(meta.source,oldSha);assert.equal(meta.tree,'6121f2d377197024bf02b9c4059c5ec1014b19c7');assert.equal(meta.run,'52413942260');assert.equal(meta.attempt,'1');
assert.equal(Buffer.byteLength(html),76429541);assert.equal(H(html),'a29819748a8e82741d9887dc0aa9b90a66c51ae232969cec62dcd48eb8b14d01');
const sidecar=await readFile(base+'/sop-contextual-session-v1.mjs');assert.equal(sidecar.length,76814);assert.equal(H(sidecar),'2a6533452b7423ffb991eba19b73caf51d0dbd643449eacc63b2166530350aa1');
const app=await readFile('src/app.mjs','utf8'),old=execFileSync('git',['show',oldSha+':src/app.mjs'],{maxBuffer:2**20}).toString(),buildSrc=await readFile('build.mjs','utf8'),cut=buildSrc.indexOf('const nativePdfWorker=nativeWorkerBuild?'),begin=buildSrc.indexOf('const out=await build(',cut),end=buildSrc.indexOf('const translationWorker=',begin);
assert.ok(cut>0&&begin>cut&&end>begin);
const appBuild=buildSrc.slice(begin,end);assert.match(appBuild,/entryPoints:\['src\/app\.mjs'\]/u);
const unique=(a,b)=>{assert.equal(a.split(b).length,2);return a;};
const seam='async function preparePageRelations(index){';for(const s of [old,app])unique(s,seam);
const instrument=s=>s.replace(seam,seam+'\n await globalThis.__qaRelationHold(index);\n');
const plugin="plugins.unshift({name:'qa-exact-app-entry',setup(api){api.onLoad({filter:/\\/src\\/app\\.mjs$/},async args=>({contents:await readFile(process.env.QA_APP_INPUT,'utf8'),loader:'js',resolveDir:path.dirname(args.path)}));}});\n";
const suffix="if(out.outputFiles.length!==1)throw Error('exact app bundle closure'); await writeFile(process.env.QA_APP_OUTPUT,out.outputFiles[0].text.replace(/<\\/script/giu,'<\\\\/script'),{flag:'wx'});\n";
await writeFile('.qa-selected-first-bundle.mjs',buildSrc.slice(0,cut)+plugin+appBuild+suffix,{flag:'wx'});
const work=process.env.RUNNER_TEMP+'/selected-first-work';await mkdir(work);
async function bundle(name,source){const input=work+'/'+name+'.mjs',output=work+'/'+name+'.bundle';await writeFile(input,source,{flag:'wx'});execFileSync(process.execPath,['.qa-selected-first-bundle.mjs','--mozilla-candidate'],{env:{...process.env,QA_APP_INPUT:input,QA_APP_OUTPUT:output},stdio:'inherit'});return readFile(output,'utf8');}
const exact=await bundle('old-exact',old);unique(html,exact);
for(const [name,source] of [['old',old],['new',app]]){const b=await bundle(name,instrument(source)),h=html.replace(exact,()=>b);assert.equal(h.replace(b,()=>exact),html);const dir=work+'/'+name;await mkdir(dir);await writeFile(dir+'/preview.html',h,{flag:'wx'});await writeFile(dir+'/sop-contextual-session-v1.mjs',sidecar,{flag:'wx'});}
const known=['Users must have cleanroom access.','Remove the top cover from the RPS unit.'],targets=['使用者必須具有無塵室進入權限。','拆下 RPS 裝置的上蓋。'];for(let i=0;i<known.length;i++)assert.equal(readApprovedDomainRelation(known[i],[known[i]],{}),targets[i]);
async function makePdf(rows){const p=await PDFDocument.create(),f=await p.embedFont(StandardFonts.Helvetica);for(const row of rows){const g=p.addPage([500,300]);g.drawText(row,{x:35,y:200,size:13,font:f});}return Buffer.from(await p.save());}
const source=await makePdf(known),unknown=await makePdf(['A fictional turbine report mentions a cobalt island.',known[1]]);
const browser=await chromium.launch({headless:true,args:['--disable-background-networking']});
const wait=(page,fn,ms=20000)=>page.waitForFunction(fn,null,{timeout:ms});
async function scenario(variant,input,unknownCase=false){
 const context=await browser.newContext({serviceWorkers:'block',acceptDownloads:false});let outward=0,errors=0;
 await context.route(/^https?:/u,r=>{outward++;return r.abort()});await context.routeWebSocket('**/*',async ws=>{outward++;await ws.close()});
 await context.addInitScript(()=>{
  globalThis.__observeLocalModelRequests=true;
  let release,held=new Promise(r=>release=r);const events=[],messages=[];let readyAt=0,firstPixels=0;
  const original=Worker.prototype.postMessage;Worker.prototype.postMessage=function(message,...args){const kind=message?.type??message?.kind??message?.action;if(typeof kind==='string'&&kind.length<60)messages.push(kind);return Reflect.apply(original,this,[message,...args]);};
  const observe=()=>{const s=document.getElementById('pdf-compare-stage'),a=document.getElementById('pdf-compare-before'),b=document.getElementById('pdf-compare-after');if(s?.dataset.ready!=='true'||Number(s.dataset.page)!==1||!a?.width||a.width!==b?.width||a.height!==b?.height)return;try{const x=a.getContext('2d').getImageData(0,0,a.width,a.height).data,y=b.getContext('2d').getImageData(0,0,b.width,b.height).data;let count=0;for(let n=0;n<x.length;n+=4)if(x[n]!==y[n]||x[n+1]!==y[n+1]||x[n+2]!==y[n+2]||x[n+3]!==y[n+3])count++;if(count&&!readyAt){readyAt=performance.now();firstPixels=count;}}catch{}};
  document.addEventListener('paperflow-preview-ui-phase',e=>{if(e.detail?.phase==='ui-frame-mounted')observe()},true);
  globalThis.__qaRelationHold=async index=>{events.push({index,phase:'enter',at:performance.now()});if(index===1)await held;events.push({index,phase:'release',at:performance.now()});};globalThis.__qaRelease=release;
  globalThis.__qaRead=()=>{observe();const o=globalThis.__readLocalModelRequests?.(),requests=o?{worker:o.workerRequests,native:o.nativeAlternateRequests,localFallback:o.localFallbackRequests}:null;return {requests,events:events.slice(),messages:messages.slice(),firstPixels,readyAt,progress:document.getElementById('progress')?.value??0,max:document.getElementById('progress')?.max??0,saveDisabled:document.getElementById('save')?.disabled===true,reading:document.getElementById('progress')?.dataset.procedureHits??'',result:[...document.querySelectorAll('#results pre[data-side="translation"]')].map(e=>e.textContent).join('\n')};};
 });
 const page=await context.newPage();page.on('pageerror',()=>errors++);
 try{
  await page.goto(pathToFileURL(work+'/'+variant+'/preview.html').href,{timeout:60000});
  await page.locator('#public-auto').evaluate(x=>{x.checked=false;x.dispatchEvent(new Event('change'));});const control=page.locator('#public-sentence-enable');if(await control.count())await control.evaluate(x=>{x.checked=false;x.dispatchEvent(new Event('change'));});
  const start=await page.evaluate(()=>performance.now());await page.locator('#file').setInputFiles({name:'fictional-selected-first-test.pdf',mimeType:'application/pdf',buffer:input});
  await wait(page,()=>globalThis.__qaRead().events.some(x=>x.index===1&&x.phase==='enter'),45000);
  if(variant==='new'&&!unknownCase)await wait(page,()=>globalThis.__qaRead().firstPixels>0,30000);else await page.waitForTimeout(1200);
  const held=await page.evaluate(()=>globalThis.__qaRead());const noFresh=x=>{if(x.requests!==null)assert.deepEqual(x.requests,{worker:0,native:0,localFallback:0});assert.equal(x.messages.some(t=>/^translate/iu.test(t)),false);};noFresh(held);assert.equal(held.events.filter(x=>x.index===1&&x.phase==='enter').length,1);assert.equal(held.events.some(x=>x.index===1&&x.phase==='release'),false);assert.equal(held.saveDisabled,true);assert.equal(held.messages.some(x=>/^translate/iu.test(x)),false,'no model before whole lookup');
  if(unknownCase){assert.equal(held.progress,0);assert.equal(held.firstPixels,0);await page.locator('#stop').click();await page.evaluate(()=>globalThis.__qaRelease());await page.waitForTimeout(1000);const ended=await page.evaluate(()=>globalThis.__qaRead());noFresh(ended);assert.equal(ended.progress,0);assert.equal(ended.firstPixels,0);assert.equal(ended.saveDisabled,true);assert.equal(ended.messages.some(x=>/^translate/iu.test(x)),false);assert.equal(outward,0);assert.equal(errors,0);return {variant,unknownCase:true,heldProgress:held.progress,heldPixels:held.firstPixels,cancelledProgress:ended.progress,heldRequests:held.requests,cancelledRequests:ended.requests,workerTransport:0};}
  assert.equal(held.progress,variant==='old'?0:1);if(variant==='old')assert.equal(held.firstPixels,0);else{assert.ok(held.firstPixels>0);assert.ok(held.result.includes(targets[0]));}
  await page.evaluate(()=>globalThis.__qaRelease());await wait(page,()=>{const s=globalThis.__qaRead();return s.progress===2&&s.max===2&&s.firstPixels>0},45000);
  const final=await page.evaluate(()=>globalThis.__qaRead());noFresh(final);assert.ok(targets.every(x=>final.result.includes(x)));assert.equal(final.events.filter(x=>x.index===0&&x.phase==='enter').length,1);assert.equal(final.events.filter(x=>x.index===1&&x.phase==='enter').length,1);assert.equal(final.messages.some(x=>/^translate/iu.test(x)),false);assert.equal(outward,0);assert.equal(errors,0);
  const frames=[];for(const number of [1,2]){const select=page.locator('#pdf-compare-page');if(Number(await select.inputValue())!==number)await select.selectOption(String(number));await page.waitForFunction(n=>{const q=document.getElementById('pdf-compare-stage');return q?.dataset.ready==='true'&&Number(q.dataset.page)===n&&q.dataset.updating!=='true'&&q.dataset.nativeProofDeferred!=='true'&&q.dataset.imagesReady==='true'},number,{timeout:45000});const frame=await page.evaluate(async()=>{const a=document.getElementById('pdf-compare-before'),b=document.getElementById('pdf-compare-after'),x=a.getContext('2d').getImageData(0,0,a.width,a.height).data,y=b.getContext('2d').getImageData(0,0,b.width,b.height).data;let changed=0;for(let i=0;i<x.length;i+=4)if([0,1,2,3].some(k=>x[i+k]!==y[i+k]))changed++;const hash=async v=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',v)),p=>p.toString(16).padStart(2,'0')).join('');return {width:a.width,height:a.height,changed,source:await hash(x),target:await hash(y)};});assert.ok(frame.changed>0);frames.push(frame);}
  return {variant,heldProgress:held.progress,heldPixels:held.firstPixels,firstUsefulMs:Math.round(final.readyAt-start),laterHoldAtMs:Math.round(held.events.find(x=>x.index===1&&x.phase==='enter').at-start),wholeResultSHA:H(final.result),frames,procedureHits:final.reading,heldRequests:held.requests,finalRequests:final.requests,workerTransport:0};
 }finally{await context.close();}
}
try{const a=await scenario('old',source),b=await scenario('new',source),c=await scenario('new',unknown,true);assert.deepEqual(a.frames,b.frames);assert.equal(a.wholeResultSHA,b.wholeResultSHA);console.log(JSON.stringify({schema:'selected-first-verified-preview-v1',a,b,c,originals:0,saveVerified:false}));}finally{await browser.close();}
