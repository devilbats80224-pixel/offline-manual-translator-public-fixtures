// One authenticated original per exact scope; ordinary normal UI only.
// Hash-only independent current-frame receipt, never Save or full-document claim.
import {createHash} from 'node:crypto';
import {readFile,writeFile,lstat,realpath} from 'node:fs/promises';
import {createServer} from 'node:http';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {captureCurrentPreviewFrame,decodePreviewPair,projectAdaptiveOwnerFrame,readRotatedNativeFrame,ROTATED_DIRECT_TRACE,previewFrameRefusal,PREVIEW_ADAPTIVE_TRACE_VOCABULARY,KLA_SELECTED_CARRIER_TRACE,readProgressivePreviewStage,projectProgressivePreviewStage} from './current-product-qa-preview.mjs';
import {domWitness} from './current-product-qa-dom-witness.mjs';
import {fixedPreviewRows} from './current-product-qa-shards.mjs';
const H=x=>createHash('sha256').update(x).digest('hex');
const owner=(ordinal,sourceSHA,targetSHA,typedLabelRole=null,displayTargetSha=null)=>Object.freeze({ordinal,sourceSHA,targetSHA,typedLabelRole,displayTargetSha});
const pages=xs=>Object.freeze(xs.map(([page,owners])=>Object.freeze({page,owners:Object.freeze(owners)})));
export const selectedNativeTargets=Object.freeze({
 2:Object.freeze({id:'tel-lithius-pm',edition:'1e08aa896827a0c5a06e2613b4bb6e219e44bd714dcf86987429a4cc84d64122',pages:17,selected:pages([
 [2,[owner(3,'bf149f31ec6999a227d4d9adc2da3fbd87bebe82e9f96afca7a5d7d95f997c3b','a3580854ce1410afb8f8afdd74b2467ab390434e44caa84f3fefc2101e467ee9')]],
 [3,[owner(3,'a2b9c05328618bc53cf85d326b7f2bb249bb63c293a603c67d0b4c94a648f592','84a687e703eeca2123ce6b0ee2f76e4b23f41e84d0fbccde910b694624644c0a')]]])}),
 6:Object.freeze({id:'foamtec-04',edition:'d321224692b53902043c190366a761ac219177a4acf0c178db9c4462c36efc9c',pages:11,rotated:true,selected:pages([[3,[owner(3,'a24e10fde71a121ae709d6d866e36dfce91ce464e196f718721d848cbd56d24d','cdfd0b34e4918648910bd74bb862cf6076871cdf7fb6c6571a8a5bda78e9b942')]]])}),
 5:Object.freeze({id:'kla-arizona-p15',edition:'762f9b40602d95fa60be69bd7094c1480b1be0c69bebaa07485eb61db71a16d3',pages:8,selected:pages([
 [6,[owner(4,'d2a6f40d71362d37e2a5e24ca9eaa374bebcb546f554f6e1bb355afd32e10992','f379c00cd7443a2e33b950b167d480a837a5ed9bd4d89aab30cfdea4be212cb3','short-label','f379c00cd7443a2e33b950b167d480a837a5ed9bd4d89aab30cfdea4be212cb3'),owner(5,'6d031af10da7a25e554bb21247f28f0e6cef77f1471175199e7fcc571964dc3d','a5b0013d97f9c1f3a56d7ffea0f73c546eb8b3223563e145cde408c135351f09','navigation-control-label','a5b0013d97f9c1f3a56d7ffea0f73c546eb8b3223563e145cde408c135351f09'),owner(10,'6f0c59cbcd4fafe958d5c52fe199d19f2ce9ffcb36d0a8c6878767361bbec0dc','ca4fb4cd711d13813097c730225678ce00434510fc4481dc309df0317927a410','wafer-workpiece-noun','46bfeddd02d4ef249aa6fc166b63995ffcfe3d7f65d7c55b2bad09bb50e6dc55')]]])})
});
export const singleKlaNativeTarget=Object.freeze({...selectedNativeTargets[5],selected:pages([[6,[selectedNativeTargets[5].selected[0].owners[0]]]])});
export function projectSelectedNativeOwners({target,selected,dom,pair,bodyOnly=false}={}){
 try{
  if(!(target===singleKlaNativeTarget||Object.values(selectedNativeTargets).includes(target))||!target.selected.includes(selected))return null;
  const p=dom?.body?.[selected.page],frame=pair?.receipt;
  if(!p||!frame||frame.privateGenerationCurrent!==true||!target.rotated&&frame.route!=='direct'||(bodyOnly?frame.schema!=='actual-current-body-preview-canvas-v1'||frame.nativeBodyOnly!==true||frame.imagesReady!==false||frame.edition!==target.edition||frame.page!==selected.page:frame.schema!=='actual-current-preview-canvas-v1'))return null;
  if(target.rotated){
   const proof=!bodyOnly&&frame.route==='direct'?readRotatedNativeFrame(frame.rotated,{edition:target.edition,page:selected.page}):null;
   const owners=selected.owners.map(({ordinal,sourceSHA,targetSHA})=>{const source=p.source?.[ordinal],reading=p.projection?.results?.[ordinal]??p.target?.[ordinal],body=typeof source==='string'&&typeof reading==='string'&&H(source)===sourceSHA&&H(reading)===targetSHA;
    const row=proof?.rows.find(r=>r.ordinal===ordinal&&r.sourceSha===sourceSHA&&r.targetSha===targetSHA&&r.changedPixels>0),physical=!!row&&body;
    return {ordinal,sourceSHA,targetSHA,body,physical,changedPixels:physical?row.changedPixels:0};});
   return {page:selected.page,edition:target.edition,route:frame.route,bodyOnly,owners,exteriorPreserved:proof?.exteriorPreserved===true,adaptiveTrace:(frame.adaptiveTrace?.stages??[]).filter(s=>ROTATED_DIRECT_TRACE.includes(s)),physicalAcceptance:owners.every(r=>r.body&&r.physical)?'verified-selected-owners':'held',saveVerified:false,wholeDocumentSemanticAcceptance:false};
  }
  const a=frame.adaptive,exact=projectAdaptiveOwnerFrame(a,{w:frame.width,h:frame.height,edition:target.edition,page:selected.page}),rows=exact&&exact.rows.reduce((n,r)=>n+r.changedPixels,0)<=frame.changedPixels?exact.rows:[],owners=selected.owners.map(expected=>{
   const {ordinal,sourceSHA,targetSHA,typedLabelRole,displayTargetSha}=expected,source=p.source?.[ordinal],reading=p.projection?.results?.[ordinal]??p.target?.[ordinal];
   const body=typeof source==='string'&&typeof reading==='string'&&H(source)===sourceSHA&&H(reading)===targetSHA;
   const found=rows.filter(r=>r.ordinal===ordinal&&r.sourceSha===sourceSHA&&r.targetSha===targetSHA&&r.changedPixels>0&&(displayTargetSha===null?r.role===undefined:r.role==='reviewed-native-raster-label-v1'&&r.typedLabelRole===typedLabelRole&&r.displayTargetSha===displayTargetSha));
   const paint=body&&found.length===1?found[0]:null;
   return {...expected,body,physical:!!paint,...(paint?{beforeRegionSha:paint.beforeRegionSha,afterRegionSha:paint.afterRegionSha,geometrySha:paint.geometrySha,anchorSha:paint.anchorSha,changedPixels:paint.changedPixels,...(paint.role?{graphicGraphSHA:paint.graphicGraphSHA}: {})}:{changedPixels:0})};
  });
  return {page:selected.page,edition:target.edition,route:frame.route,bodyOnly,width:frame.width,height:frame.height,originalSHA:frame.originalSHA,targetFrameSHA:frame.targetSHA,owners,changedPixels:frame.changedPixels,adaptiveTrace:frame.adaptiveTrace??null,physicalAcceptance:owners.every(r=>r.body&&r.physical)?'verified-selected-owners':'held',saveVerified:false,wholeDocumentSemanticAcceptance:false};
 }catch{return null;}
}
// KLA diagnostic: independently verify actual raw frames and native region in
// memory as above, then persist only the selected owner identity and closed
// observational stage names. Never publish frame, region, anchor, graphic
// graph or geometry digests, dimensions, or any other same-page owner.
const klaStages=value=>Array.isArray(value?.stages)?value.stages.filter(x=>PREVIEW_ADAPTIVE_TRACE_VOCABULARY.includes(x)&&!KLA_SELECTED_CARRIER_TRACE.includes(x)).slice(0,48):[];
const klaCarrierReason=value=>{const selected=Array.isArray(value?.stages)?value.stages.filter(x=>KLA_SELECTED_CARRIER_TRACE.includes(x)):[];return selected.length===1?{reason:selected[0].slice('native-raster-label-owner-4-'.length),count:1}:{reason:null,count:0};};
export function projectKlaDiagnosticResult(result){
 const expected=singleKlaNativeTarget.selected[0].owners[0],owner=result?.owners?.[0];
 if(result?.page!==6||result.edition!==singleKlaNativeTarget.edition||result.owners?.length!==1||owner?.ordinal!==expected.ordinal||owner.sourceSHA!==expected.sourceSHA||owner.targetSHA!==expected.targetSHA)return null;
 return {page:6,current:true,bodyOnly:result.bodyOnly===true,owners:[{...expected,body:owner.body===true,physical:owner.physical===true,changedPixels:Number.isSafeInteger(owner.changedPixels)&&owner.changedPixels>=0?owner.changedPixels:0}],adaptiveTrace:{stages:klaStages(result.adaptiveTrace),scope:'page-only-not-owner-attributed'},selectedCarrierRefusal:owner.body===true&&owner.physical===false?klaCarrierReason(result.adaptiveTrace):{reason:null,count:0},physicalAcceptance:result.physicalAcceptance==='verified-selected-owners'&&owner.body===true&&owner.physical===true?'verified-selected-owners':'held'};
}
export function projectKlaDiagnosticStage(last,tracePage){
 if(last?.page!==6)return null;
 return {page:6,current:last.committedPage===6&&last.ready===true&&last.updating===false,ready:last.ready===true,imagesReady:last.imagesReady===true,updating:last.updating===true,adaptiveTrace:{stages:tracePage===6?klaStages(last.adaptiveTrace):[],scope:'page-only-not-owner-attributed'},selectedCarrierRefusal:tracePage===6&&last.committedPage===6&&last.ready===true&&last.updating===false?klaCarrierReason(last.adaptiveTrace):{reason:null,count:0}};
}
// Preserve the existing one-second passive progress observation bound.
// A closed or stalled browser cannot hide the already acquired main result.
export async function boundedPassiveRotatedStage(read){
 let timer;
 try{return await Promise.race([Promise.resolve().then(read).catch(()=>null),new Promise(resolve=>timer=setTimeout(()=>resolve(null),1000))]);}
 catch{return null;}finally{clearTimeout(timer);}
}
if(process.argv[1]&&path.resolve(process.argv[1])===fileURLToPath(import.meta.url)){
 const root=process.env.PRIVATE_FIXTURE_ROOT,output=process.env.REVIEWED_NATIVE_TARGET_PROOF_PATH,packageSHA=process.env.PUBLIC_BATCH_PACKAGE_SHA,shard=Number(process.env.PUBLIC_BATCH_SHARD),target=process.env.PUBLIC_BATCH_PREVIEW_TARGET==='reviewed-native-kla-resource-owner'&&shard===5?singleKlaNativeTarget:selectedNativeTargets[shard],need=(v,s)=>{if(!v)throw Error(s);};
 let server,browser,ctx,page,stage='identity',outward=0,errors=0,start=Date.now();const pageResults=[];
 try{
  need(target&&process.env.PUBLIC_BATCH_PREVIEW_ONLY==='1'&&(process.env.PUBLIC_BATCH_PREVIEW_TARGET==='reviewed-native-two-editions'||process.env.PUBLIC_BATCH_PREVIEW_TARGET==='reviewed-native-lithius-only'&&shard===2||process.env.PUBLIC_BATCH_PREVIEW_TARGET==='reviewed-native-foamtec-04-rotation'&&shard===6||process.env.PUBLIC_BATCH_PREVIEW_TARGET==='reviewed-native-kla-resource-owner'&&shard===5)&&path.isAbsolute(root??'')&&path.isAbsolute(output??'')&&/^[a-f0-9]{64}$/u.test(packageSHA??''),'closed inputs');
  const manifest=await readFile(path.join(root,'manifest.json')),rows=fixedPreviewRows(JSON.parse(manifest),shard,process.env.PUBLIC_BATCH_PREVIEW_TARGET),sourcePath=path.join(await realpath(path.join(root,'fixtures')),target.id+'.pdf'),st=await lstat(sourcePath);
  need(H(manifest)==='18712042fed9d8f5d6cf903f365b2892f6be934f14910747b55de0e0e0e498a5'&&rows.length===1&&rows[0].id===target.id&&rows[0].sha256===target.edition&&st.isFile()&&!st.isSymbolicLink()&&await realpath(sourcePath)===sourcePath&&st.size===rows[0].bytes,'exact fixture source');
  const source=await readFile(sourcePath),html=await readFile('dist/維修手冊_離線翻譯.html');need(H(source)===target.edition&&H(html)===packageSHA,'exact bytes');
  server=createServer((q,r)=>{if(q.method==='GET'&&q.url==='/'){r.writeHead(200,{'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-store'});r.end(html);}else r.writeHead(404).end();});await new Promise(r=>server.listen(0,'127.0.0.1',r));const url='http://127.0.0.1:'+server.address().port+'/';
  stage='browser';const {chromium}=await import('@playwright/test');browser=await chromium.launch({headless:true,args:['--disable-background-networking'],timeout:20000});ctx=await browser.newContext({serviceWorkers:'block',viewport:{width:1120,height:780}});await ctx.route(/^https?:/u,r=>{if(r.request().url()===url&&r.request().method()==='GET')return r.continue();outward++;return r.abort();});await ctx.routeWebSocket('**/*',async s=>{outward++;await s.close();});page=await ctx.newPage();page.on('pageerror',()=>errors++);
  await page.addInitScript(()=>Object.defineProperty(globalThis,'__observeLocalModelRequests',{value:true,configurable:false,writable:false}));
  stage='original-upload';await page.goto(url,{waitUntil:'load',timeout:45000});
  for(const id of ['public-auto','public-sentence-enable','auto-start','page-step'])if(await page.locator('#'+id).count())await page.locator('#'+id).evaluate(e=>{e.checked=false;e.dispatchEvent(new Event('change'));});
  await page.locator('#file').setInputFiles({name:'Public-publisher-fixture.pdf',mimeType:'application/pdf',buffer:source});await page.waitForFunction(()=>document.getElementById('go')?.disabled===false,null,{timeout:30000});start=Date.now();await page.locator('#go').click();
  for(const selected of target.selected){
   const n=selected.page;let first=null,result=null,refusal=null,selectedAt=null;
   try{
    stage='selected-body-current';await page.waitForFunction(n=>[...document.querySelectorAll('#results > section')].some(e=>e.querySelector('h3')?.textContent==='PDF 第 '+n+' 頁'),n,{timeout:120000});
    stage='normal-preview-open';if(!await page.locator('#pdf-compare').isVisible())await page.locator('#pdf-compare-open').click({timeout:15000});const select=page.locator('#pdf-compare-page');
    stage='selected-page-option';await page.waitForFunction(n=>{const s=document.getElementById('pdf-compare-page'),o=Array.from(s?.options??[]).find(x=>x.value===String(n));return !!o&&!o.disabled&&!s.disabled&&!s.closest('#pdf-compare')?.hidden;},n,{timeout:15000});
    stage='selected-page-action';if(await select.inputValue()!==String(n))await select.selectOption(String(n),{timeout:15000});selectedAt=Date.now();const deadline=selectedAt+120000;
    const capture=async()=>{let why;const bodyOnly=await page.locator('#pdf-compare-stage').evaluate(e=>e.dataset.nativeBodyOnly==='true'&&e.dataset.imagesReady==='false'),captured=await page.evaluate(captureCurrentPreviewFrame,{edition:target.edition,page:n,bodyOnly,diagnostic:true,traceVocabulary:PREVIEW_ADAPTIVE_TRACE_VOCABULARY}),pair=decodePreviewPair(captured,r=>why=r);if(!pair){refusal=previewFrameRefusal(captured,why);return null;}const dom=await page.evaluate(domWitness);return projectSelectedNativeOwners({target,selected,dom,pair,bodyOnly});};
    stage='selected-page-first-useful';await page.waitForFunction(n=>{const s=document.getElementById('pdf-compare-stage')?.dataset;return s?.page===String(n)&&s.ready==='true'&&(s.nativeBodyOnly==='true'&&s.imagesReady==='false'||s.imagesReady==='true'&&s.updating!=='true'&&s.nativeBodyOnly!=='true');},n,{timeout:Math.max(1,deadline-Date.now())});
    stage='selected-page-frame';first=await capture();result=first;
    if(first?.bodyOnly&&first.physicalAcceptance!=='verified-selected-owners'&&Date.now()<deadline){
     stage='selected-page-full-upgrade';await page.waitForFunction(n=>{const s=document.getElementById('pdf-compare-stage')?.dataset;return s?.page===String(n)&&s.ready==='true'&&s.imagesReady==='true'&&s.updating!=='true'&&s.nativeBodyOnly!=='true';},n,{timeout:Math.max(1,deadline-Date.now())});
     stage='selected-page-frame';result=await capture();
    }
    if(result?.physicalAcceptance==='verified-selected-owners')stage='selected-page-proved';
   }catch(e){refusal=refusal??(e?.name==='TimeoutError'?'bounded-stage-timeout':'selected-stage-held');}
   let last=null,timer,tracePage=null;try{if(target.rotated)last=await boundedPassiveRotatedStage(()=>page.evaluate(({page,vocabulary})=>{const d=document.getElementById('pdf-compare-stage')?.dataset;if(d?.page!==String(page)||d.adaptivePreviewTracePage!==String(page))return null;try{const trace=JSON.parse(d.adaptivePreviewTrace??'[]');return Array.isArray(trace)?trace.filter(s=>vocabulary.includes(s)).slice(0,48):null;}catch{return null;}},{page:n,vocabulary:ROTATED_DIRECT_TRACE}));else{const raw=await Promise.race([page.evaluate(readProgressivePreviewStage).catch(()=>null),new Promise(resolve=>timer=setTimeout(()=>resolve(null),1000))]);tracePage=raw?.tracePage??null;last=projectProgressivePreviewStage(raw,target.pages);}}catch{}finally{clearTimeout(timer);}
   pageResults.push({page:n,stage,refusal,elapsedMs:Date.now()-start,selectedElapsedMs:selectedAt===null?null:Date.now()-selectedAt,firstBodyOnly:first?.bodyOnly?(target===singleKlaNativeTarget?projectKlaDiagnosticResult(first):first):null,result:target===singleKlaNativeTarget?projectKlaDiagnosticResult(result):result,last:target===singleKlaNativeTarget?projectKlaDiagnosticStage(last,tracePage):last});
  }
 }catch(e){pageResults.push({stage,refusal:e?.name==='TimeoutError'?'bounded-stage-timeout':'setup-held'});}
 finally{
  let modelRequests=null;try{if(page){const v=await page.evaluate(()=>{if(globalThis.__observeLocalModelRequests!==true||typeof globalThis.__readLocalModelRequests!=='function')return null;const r=globalThis.__readLocalModelRequests();return [r?.workerRequests,r?.nativeAlternateRequests,r?.localFallbackRequests];});modelRequests=projectActualLocalModelCount(v);}}catch{}
  await ctx?.close();await browser?.close();if(server)await new Promise(r=>server.close(r));const complete=!!target&&pageResults.length===target.selected.length&&pageResults.every(p=>p.result?.physicalAcceptance==='verified-selected-owners')&&outward===0&&errors===0;
  const report={schema:target?.rotated?'actual-current-rotated-selected-native-preview-v1':'actual-current-two-edition-selected-native-preview-v1',edition:target?.edition??null,id:target?.id??null,packageSHA,selectedPages:target?.selected.map(p=>p.page)??[],pageResults,outward,errors,modelRequests,elapsedMs:Date.now()-start,physicalAcceptance:complete?'verified-selected-owners':'held',saveVerified:false,wholeDocumentSemanticAcceptance:false};
  if(output){await writeFile(output,JSON.stringify(report),{flag:'wx'});console.log(JSON.stringify(report));}if(!complete)process.exitCode=1;
 }
}

// Exact current observer only. Missing/invalid observation is not evidence of zero requests.
export function projectActualLocalModelCount(v){if(!Array.isArray(v)||v.length!==3||!v.every(n=>Number.isSafeInteger(n)&&n>=0))return null;const total=v.reduce((n,x)=>n+x,0);return Number.isSafeInteger(total)?total:null;}
