// One authenticated original per exact scope; ordinary normal UI only.
// Hash-only independent current-frame receipt, never Save or full-document claim.
import {createHash} from 'node:crypto';
import {readFile,writeFile,lstat,realpath} from 'node:fs/promises';
import {createServer} from 'node:http';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {captureCurrentPreviewFrame,decodePreviewPair,projectAdaptiveOwnerFrame,previewFrameRefusal,PREVIEW_ADAPTIVE_TRACE_VOCABULARY,readProgressivePreviewStage,projectProgressivePreviewStage} from './current-product-qa-preview.mjs';
import {domWitness} from './current-product-qa-dom-witness.mjs';
import {fixedPreviewRows} from './current-product-qa-shards.mjs';
import {bindUiPhase,cdpObserver} from './current-product-qa-lithius-phase-stream.mjs';
const H=x=>createHash('sha256').update(x).digest('hex');
const owner=(ordinal,sourceSHA,targetSHA,typedLabelRole=null,displayTargetSha=null)=>Object.freeze({ordinal,sourceSHA,targetSHA,typedLabelRole,displayTargetSha});
const pages=xs=>Object.freeze(xs.map(([page,owners])=>Object.freeze({page,owners:Object.freeze(owners)})));
export const selectedNativeTargets=Object.freeze({
 2:Object.freeze({id:'tel-lithius-pm',edition:'1e08aa896827a0c5a06e2613b4bb6e219e44bd714dcf86987429a4cc84d64122',pages:17,selected:pages([
 [2,[owner(3,'bf149f31ec6999a227d4d9adc2da3fbd87bebe82e9f96afca7a5d7d95f997c3b','a3580854ce1410afb8f8afdd74b2467ab390434e44caa84f3fefc2101e467ee9')]],
 [3,[owner(3,'a2b9c05328618bc53cf85d326b7f2bb249bb63c293a603c67d0b4c94a648f592','84a687e703eeca2123ce6b0ee2f76e4b23f41e84d0fbccde910b694624644c0a')]]])}),
 5:Object.freeze({id:'kla-arizona-p15',edition:'762f9b40602d95fa60be69bd7094c1480b1be0c69bebaa07485eb61db71a16d3',pages:8,selected:pages([
 [6,[owner(4,'d2a6f40d71362d37e2a5e24ca9eaa374bebcb546f554f6e1bb355afd32e10992','f379c00cd7443a2e33b950b167d480a837a5ed9bd4d89aab30cfdea4be212cb3','short-label','f379c00cd7443a2e33b950b167d480a837a5ed9bd4d89aab30cfdea4be212cb3'),owner(5,'6d031af10da7a25e554bb21247f28f0e6cef77f1471175199e7fcc571964dc3d','a5b0013d97f9c1f3a56d7ffea0f73c546eb8b3223563e145cde408c135351f09','navigation-control-label','a5b0013d97f9c1f3a56d7ffea0f73c546eb8b3223563e145cde408c135351f09'),owner(10,'6f0c59cbcd4fafe958d5c52fe199d19f2ce9ffcb36d0a8c6878767361bbec0dc','ca4fb4cd711d13813097c730225678ce00434510fc4481dc309df0317927a410','wafer-workpiece-noun','46bfeddd02d4ef249aa6fc166b63995ffcfe3d7f65d7c55b2bad09bb50e6dc55')]]])})
});
export function projectSelectedNativeOwners({target,selected,dom,pair,bodyOnly=false}={}){
 try{
  if(!Object.values(selectedNativeTargets).includes(target)||!target.selected.includes(selected))return null;
  const p=dom?.body?.[selected.page],frame=pair?.receipt;
  if(!p||!frame||frame.privateGenerationCurrent!==true||frame.route!=='direct'||(bodyOnly?frame.schema!=='actual-current-body-preview-canvas-v1'||frame.nativeBodyOnly!==true||frame.imagesReady!==false||frame.edition!==target.edition||frame.page!==selected.page:frame.schema!=='actual-current-preview-canvas-v1'))return null;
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
// TEL Lithius-only bounded proof: independently verify raw actual frames
// and owner regions in memory above. Persist only selected preexisting source
// and target identities, current/physical state, bounded counts and closed
// phase names. Never persist any derived frame/region/geometry/graph hash.
const lithiusStages=value=>Array.isArray(value?.stages)?value.stages.filter(x=>typeof x==='string'&&PREVIEW_ADAPTIVE_TRACE_VOCABULARY.includes(x)&&!x.startsWith('asp-')).slice(0,48):[];
export function projectLithiusDiagnosticResult(result,selected){
 const target=selectedNativeTargets[2],expected=selected?.owners?.[0],owner=result?.owners?.[0];
 if(!target.selected.includes(selected)||result?.page!==selected.page||result.edition!==target.edition||result.owners?.length!==1||!expected||owner?.ordinal!==expected.ordinal||owner.sourceSHA!==expected.sourceSHA||owner.targetSHA!==expected.targetSHA)return null;
 const body=owner.body===true,physical=owner.physical===true&&body&&result.physicalAcceptance==='verified-selected-owners',changed=Number.isSafeInteger(owner.changedPixels)&&owner.changedPixels>0&&owner.changedPixels<=1440000?owner.changedPixels:0;
 return {page:selected.page,current:true,bodyOnly:result.bodyOnly===true,owners:[{ordinal:expected.ordinal,sourceSHA:expected.sourceSHA,targetSHA:expected.targetSHA,body,physical:physical&&changed>0,changedPixels:physical?changed:0}],adaptiveTrace:{stages:lithiusStages(result.adaptiveTrace),scope:'page-only-not-owner-attributed'},physicalAcceptance:physical&&changed>0?'verified-selected-owners':'held',saveVerified:false,wholeDocumentSemanticAcceptance:false};
}
export function projectLithiusDiagnosticStage(last,selected){
 if(!selectedNativeTargets[2].selected.includes(selected)||last?.page!==selected.page)return null;
 return {page:selected.page,current:last.committedPage===selected.page&&last.ready===true&&last.updating===false,ready:last.ready===true,imagesReady:last.imagesReady===true,updating:last.updating===true,adaptiveTrace:{stages:lithiusStages(last.adaptiveTrace),scope:'page-only-not-owner-attributed'}};
}
// Current mounted frame is authoritative for placement; this extra
// passive stage must not borrow a trace from a different selected page.
export function projectSelectedNativePassiveStage(value,selected,pages){
 if(!value||value.page!==selected?.page)return null;
 return projectProgressivePreviewStage(value.tracePage===selected.page?value:{...value,trace:[]},pages);
}
if(process.argv[1]&&path.resolve(process.argv[1])===fileURLToPath(import.meta.url)){
 const root=process.env.PRIVATE_FIXTURE_ROOT,output=process.env.REVIEWED_NATIVE_TARGET_PROOF_PATH,packageSHA=process.env.PUBLIC_BATCH_PACKAGE_SHA,shard=Number(process.env.PUBLIC_BATCH_SHARD),target=selectedNativeTargets[shard],need=(v,s)=>{if(!v)throw Error(s);};
 let server,browser,ctx,page,observer,stage='identity',outward=0,errors=0,start=Date.now(),selectedPages=[];const pageResults=[];
 const materialStream=process.env.PUBLIC_BATCH_TEL_LITHIUS_P2_MATERIAL_STREAM==='1',phase=name=>{stage=name;if(materialStream)process.send?.({kind:'host',phase:name});};phase('identity');
 try{
  need(target&&process.env.PUBLIC_BATCH_PREVIEW_ONLY==='1'&&(process.env.PUBLIC_BATCH_PREVIEW_TARGET==='reviewed-native-two-editions'||process.env.PUBLIC_BATCH_PREVIEW_TARGET==='reviewed-native-lithius-only'&&shard===2)&&path.isAbsolute(root??'')&&path.isAbsolute(output??'')&&/^[a-f0-9]{64}$/u.test(packageSHA??''),'closed inputs');
  const p2Replay=process.env.PUBLIC_BATCH_TEL_LITHIUS_P2_REPLAY==='1',p2Only=process.env.PUBLIC_BATCH_TEL_LITHIUS_P2_ONLY==='1';
  need(!(p2Replay&&p2Only)&&(process.env.PUBLIC_BATCH_TEL_LITHIUS_P2_MATERIAL_STREAM!=='1'||p2Only&&!p2Replay&&shard===2),'exclusive TEL Lithius selected p2 mode');
  if(p2Only)need(shard===2&&process.env.PUBLIC_BATCH_PREVIEW_TARGET==='reviewed-native-lithius-only','exact TEL Lithius fresh p2 scope');
  if(p2Replay)need(shard===2&&process.env.PUBLIC_BATCH_PREVIEW_TARGET==='reviewed-native-lithius-only'&&packageSHA==='f92965d751284ba21073ff5494ba8f982796310a4835954e58fa6cbb209e11a5','exact TEL Lithius p2 replay scope');
  selectedPages=(p2Replay||p2Only)?target.selected.filter(p=>p.page===2):target.selected;
  need(selectedPages.length===((p2Replay||p2Only)?1:target.selected.length),'exact selected pages');
  const manifest=await readFile(path.join(root,'manifest.json')),rows=fixedPreviewRows(JSON.parse(manifest),shard,process.env.PUBLIC_BATCH_PREVIEW_TARGET),sourcePath=path.join(await realpath(path.join(root,'fixtures')),target.id+'.pdf'),st=await lstat(sourcePath);
  need(H(manifest)==='18712042fed9d8f5d6cf903f365b2892f6be934f14910747b55de0e0e0e498a5'&&rows.length===1&&rows[0].id===target.id&&rows[0].sha256===target.edition&&st.isFile()&&!st.isSymbolicLink()&&await realpath(sourcePath)===sourcePath&&st.size===rows[0].bytes,'exact fixture source');
  const source=await readFile(sourcePath),html=await readFile('dist/維修手冊_離線翻譯.html');need(H(source)===target.edition&&H(html)===packageSHA,'exact bytes');
  server=createServer((q,r)=>{if(q.method==='GET'&&q.url==='/'){r.writeHead(200,{'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-store'});r.end(html);}else r.writeHead(404).end();});await new Promise(r=>server.listen(0,'127.0.0.1',r));const url='http://127.0.0.1:'+server.address().port+'/';
  phase('browser');const {chromium}=await import('@playwright/test');browser=await chromium.launch({headless:true,args:['--disable-background-networking'],timeout:20000});ctx=await browser.newContext({serviceWorkers:'block',viewport:{width:1120,height:780}});await ctx.route(/^https?:/u,r=>{if(r.request().url()===url&&r.request().method()==='GET')return r.continue();outward++;return r.abort();});await ctx.routeWebSocket('**/*',async s=>{outward++;await s.close();});if(materialStream)await bindUiPhase(ctx,()=>page,m=>process.send?.(m));page=await ctx.newPage();page.on('pageerror',()=>errors++);
  phase('original-upload');await page.goto(url,{waitUntil:'load',timeout:45000});if(materialStream)observer=await cdpObserver(ctx,page,m=>process.send?.(m),()=>{});
  for(const id of ['public-auto','public-sentence-enable','auto-start','page-step'])if(await page.locator('#'+id).count())await page.locator('#'+id).evaluate(e=>{e.checked=false;e.dispatchEvent(new Event('change'));});
  await page.locator('#file').setInputFiles({name:'Public-publisher-fixture.pdf',mimeType:'application/pdf',buffer:source});await page.waitForFunction(()=>document.getElementById('go')?.disabled===false,null,{timeout:30000});start=Date.now();phase('start-action');await page.locator('#go').click();
  for(const selected of selectedPages){
   const n=selected.page;let first=null,result=null,refusal=null,selectedAt=null;
   try{
    phase('selected-body-current');await page.waitForFunction(n=>[...document.querySelectorAll('#results > section')].some(e=>e.querySelector('h3')?.textContent==='PDF 第 '+n+' 頁'),n,{timeout:120000});
    phase('normal-preview-open');observer?.arm();if(!await page.locator('#pdf-compare').isVisible())await page.locator('#pdf-compare-open').click({timeout:15000});const select=page.locator('#pdf-compare-page');
    phase('selected-page-option');await page.waitForFunction(n=>{const s=document.getElementById('pdf-compare-page'),o=Array.from(s?.options??[]).find(x=>x.value===String(n));return !!o&&!o.disabled&&!s.disabled&&!s.closest('#pdf-compare')?.hidden;},n,{timeout:15000});
    phase('selected-page-action');if(await select.inputValue()!==String(n))await select.selectOption(String(n),{timeout:15000});selectedAt=Date.now();if(materialStream){need(await select.inputValue()===String(n),'exact observed selected page');observer.confirmSelected();}const deadline=selectedAt+120000;
    const capture=async()=>{let why;const bodyOnly=await page.locator('#pdf-compare-stage').evaluate(e=>e.dataset.nativeBodyOnly==='true'&&e.dataset.imagesReady==='false'),captured=await page.evaluate(captureCurrentPreviewFrame,{edition:target.edition,page:n,bodyOnly,diagnostic:true,traceVocabulary:PREVIEW_ADAPTIVE_TRACE_VOCABULARY}),pair=decodePreviewPair(captured,r=>why=r);if(!pair){refusal=previewFrameRefusal(captured,why);return null;}const dom=await page.evaluate(domWitness);return projectSelectedNativeOwners({target,selected,dom,pair,bodyOnly});};
    phase('selected-page-first-useful');await page.waitForFunction(n=>{const s=document.getElementById('pdf-compare-stage')?.dataset;return s?.page===String(n)&&s.ready==='true'&&(s.nativeBodyOnly==='true'&&s.imagesReady==='false'||s.imagesReady==='true'&&s.updating!=='true'&&s.nativeBodyOnly!=='true');},n,{timeout:Math.max(1,deadline-Date.now())});
    phase('selected-page-frame');first=await capture();result=first;
    if(first?.bodyOnly&&first.physicalAcceptance!=='verified-selected-owners'&&Date.now()<deadline){
     phase('selected-page-full-upgrade');await page.waitForFunction(n=>{const s=document.getElementById('pdf-compare-stage')?.dataset;return s?.page===String(n)&&s.ready==='true'&&s.imagesReady==='true'&&s.updating!=='true'&&s.nativeBodyOnly!=='true';},n,{timeout:Math.max(1,deadline-Date.now())});
     phase('selected-page-frame');result=await capture();
    }
    if(result?.physicalAcceptance==='verified-selected-owners')phase('selected-page-proved');
   }catch(e){refusal=refusal??(e?.name==='TimeoutError'?'bounded-stage-timeout':'selected-stage-held');}
   let last=null,timer;try{last=projectSelectedNativePassiveStage(await Promise.race([page.evaluate(readProgressivePreviewStage).catch(()=>null),new Promise(resolve=>timer=setTimeout(()=>resolve(null),1000))]),selected,target.pages);}catch{}finally{clearTimeout(timer);}
   const privateLithius=process.env.PUBLIC_BATCH_PREVIEW_TARGET==='reviewed-native-lithius-only';
   pageResults.push({page:n,stage,refusal,elapsedMs:Date.now()-start,selectedElapsedMs:selectedAt===null?null:Date.now()-selectedAt,firstBodyOnly:first?.bodyOnly?(privateLithius?projectLithiusDiagnosticResult(first,selected):first):null,result:privateLithius?projectLithiusDiagnosticResult(result,selected):result,last:privateLithius?projectLithiusDiagnosticStage(last,selected):last});
  }
 }catch(e){pageResults.push({stage,refusal:e?.name==='TimeoutError'?'bounded-stage-timeout':'setup-held'});}
 finally{
  if(materialStream)process.send?.({kind:'host',phase:'cleanup'});
  let modelRequests=null;try{if(page){const v=await page.evaluate(()=>globalThis.__publisherInferenceWitness?.()??[]);modelRequests=Array.isArray(v)?v.reduce((n,r)=>n+(Number.isSafeInteger(r.requests)?r.requests:0),0):null;}}catch{}
  await ctx?.close();await browser?.close();if(server)await new Promise(r=>server.close(r));const complete=!!target&&pageResults.length===selectedPages.length&&pageResults.every(p=>p.result?.physicalAcceptance==='verified-selected-owners')&&outward===0&&errors===0;
  const report={schema:'actual-current-two-edition-selected-native-preview-v1',edition:target?.edition??null,id:target?.id??null,packageSHA,selectedPages:selectedPages.map(p=>p.page),pageResults,outward,errors,modelRequests,elapsedMs:Date.now()-start,physicalAcceptance:complete?'verified-selected-owners':'held',saveVerified:false,wholeDocumentSemanticAcceptance:false};
  if(output){await writeFile(output,JSON.stringify(report),{flag:'wx'});console.log(JSON.stringify(report));}if(!complete)process.exitCode=1;
 }
}
