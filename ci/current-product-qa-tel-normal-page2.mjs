// Bounded normal packaged ordinary UI: select only page 2 once, use the
// genuine mounted private frame and independent Node RGB/target reproof.
// No source/translation/pixel payload is persisted; no export or full claim.
import {createHash} from 'node:crypto';
import {readFile,writeFile} from 'node:fs/promises';
import {createServer} from 'node:http';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {chromium} from '@playwright/test';
import {captureCurrentPreviewFrame,decodePreviewPair,PREVIEW_ADAPTIVE_TRACE_VOCABULARY,readProgressivePreviewStage,projectProgressivePreviewStage,NATIVE_UI_PREVIEW_PHASES,projectNativeUiPreviewPhase,projectNativeUiOmissionPhaseBatch} from './current-product-qa-preview.mjs';
import {domWitness,collectNativeSplitMainWitness} from './current-product-qa-dom-witness.mjs';
const H=x=>createHash('sha256').update(x).digest('hex'),edition='74e5101041acbe79c79ffbb571f20b04756fec4f42e5b6223520d47c49321e03';
export const exactOwners=Object.freeze([
 [4,'4cdbc095f6f7ce1a44c499887492ec51ed6cd150dfc789547ab5852441a854d2','c9763d6c8502656cf4728a607db45180e82e45a93d4cafc4b8f812dab64db244','4db1cf3c482cbfbf1102f08d182503b27470645461eb49d816fbc0405bd793e5','9588901bc487847d79d3598233e562ee5277c1227f8dcad71fed58071b0ec7c7',8840],
 [5,'0ed5e26323f1cc083a120bbcf710833b0c6a172e65034c5fcbf9309b6c872a51','1e151c655d545a712e78c0e734fc5ca0447e1bc36b53aad60212232af2eb30fa','1f5ef659d3de1c4729bd089e1d450c43c36ec6a6dbf30d3cb8ee981703ef3bad','724cb2d688bf45930d6070e6990523345b7c862c5bf875d8aa2a9df2cc307bc4',12078],
 [8,'5443415ba4063c7a8986dd7900fe1f3deada39d7cb6a2994716ca443e1b9875b','38ffeb1276ff9072a74ffdfbe3bb4e076f3d9a8208e0121edcfcc32e7687ea02','6ce5ce1cc219de91225ef7c9599939ccd005875ce968762e54053be4a771fc38','92e236eb5d16d465c9d703b98787edf4ba26c205fc02600eda7bc0d8939d7c68',14465]
].map(Object.freeze));
export function projectTelNormalPage2({dom,pair,bodyOnly=false}={}){
 try{const page=dom?.body?.[2],split=collectNativeSplitMainWitness(dom),frame=pair?.receipt,groups=frame?.damagedGroups?.groups??[];
  if(!page||!split||!Array.isArray(groups)||(bodyOnly===true?(frame.schema!=='actual-current-body-preview-canvas-v1'||frame.nativeBodyOnly!==true||frame.imagesReady!==false):frame.schema!=='actual-current-preview-canvas-v1')||frame.privateGenerationCurrent!==true||frame.route!=='direct'||frame.damagedGroups?.edition!==edition||frame.damagedGroups?.page!==2)return null;
  const owners=exactOwners.map(([ordinal,sourceSHA,targetSHA,before,after,changed])=>{
   const marker=split.filter(g=>g.kind==='reviewed-damaged-logical-reading'&&g.members?.length===1&&g.members[0].page===2&&g.members[0].ordinal===ordinal+1&&g.members[0].originalSourceSHA===sourceSHA&&g.targetSHA===targetSHA),source=page.source?.[ordinal],target=page.projection?.results?.[ordinal],body=typeof source==='string'&&typeof target==='string'&&H(source)===sourceSHA&&H(target)===targetSHA&&marker.length===1,paint=groups.filter(g=>g.ordinal===ordinal&&g.sourceSHA===sourceSHA&&g.targetSHA===targetSHA);
   const physical=body&&paint.length===1&&paint[0].changedPixels>0;
   return {ordinal,sourceSHA,targetSHA,body,physical,samePreviouslyProvedRegion:physical&&paint[0].beforeRegionSha===before&&paint[0].afterRegionSha===after&&paint[0].changedPixels===changed,changedPixels:physical?paint[0].changedPixels:0};
  });
  const all=owners.every(g=>g.body&&g.physical),sameRegion=all&&owners.every(g=>g.samePreviouslyProvedRegion);
  return {schema:bodyOnly===true?'actual-tel-normal-page2-body-first-v1':'actual-tel-normal-page2-selected-v1',...(bodyOnly===true?{nativeBodyOnly:true,imagesReady:false}:{}),page:2,edition,route:frame.route,width:frame.width,height:frame.height,originalSHA:frame.originalSHA,targetSHA:frame.targetSHA,owners,physicalAcceptance:all?'verified-selected-owners':'held',samePreviouslyProvedRegion:sameRegion,saveVerified:false,wholeDocumentSemanticAcceptance:false};
 }catch{return null;}
}
if(process.argv[1]&&path.resolve(process.argv[1])===fileURLToPath(import.meta.url)){
 const root=process.env.PRIVATE_FIXTURE_ROOT,output=process.env.TEL_NORMAL_PAGE2_PROOF_PATH,packageSHA=process.env.PUBLIC_BATCH_PACKAGE_SHA,need=(v,s)=>{if(!v)throw Error(s);};let server,browser,ctx,page,stage='identity',result=null,outward=0,errors=0,start=Date.now(),selectedAt=null;const selectionProgress={},uiPhases=[],phaseKeys=new Set(),phaseCounts=new Map();
 try{
  need(path.isAbsolute(root??'')&&path.isAbsolute(output??'')&&/^[a-f0-9]{64}$/u.test(packageSHA??''),'closed inputs');
  const manifest=await readFile(path.join(root,'manifest.json')),source=await readFile(path.join(root,'fixtures','tel-oxs-appnote.pdf')),html=await readFile('dist/維修手冊_離線翻譯.html');need(H(manifest)==='18712042fed9d8f5d6cf903f365b2892f6be934f14910747b55de0e0e0e498a5'&&H(source)===edition&&H(html)===packageSHA,'exact bytes');
  server=createServer((q,r)=>{if(q.method==='GET'&&q.url==='/'){r.writeHead(200,{'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-store'});r.end(html);}else r.writeHead(404).end();});await new Promise(r=>server.listen(0,'127.0.0.1',r));const url='http://127.0.0.1:'+server.address().port+'/';
  stage='browser';browser=await chromium.launch({headless:true,args:['--disable-background-networking'],timeout:20000});ctx=await browser.newContext({serviceWorkers:'block',viewport:{width:390,height:844},deviceScaleFactor:2,isMobile:true,hasTouch:true});await ctx.route(/^https?:/u,r=>{if(r.request().url()===url)return r.continue();outward++;return r.abort();});await ctx.routeWebSocket('**/*',async s=>{outward++;await s.close();});page=await ctx.newPage();page.on('pageerror',()=>errors++);
  // Listen before source upload, retain finite closed events in the Node
  // host rather than depending on a terminal evaluate in a busy tab.
  page.on('console',message=>{try{
   const prefix='PAPERFLOW_NATIVE_UI_PHASE:',batchPrefix='PAPERFLOW_NATIVE_UI_OMISSION_PHASES:',text=message.text();if(message.type()!=='debug')return;
   const events=text.startsWith(batchPrefix)&&text.length<=2048?projectNativeUiOmissionPhaseBatch(JSON.parse(text.slice(batchPrefix.length)),7):text.startsWith(prefix)&&text.length<=256?[projectNativeUiPreviewPhase(JSON.parse(text.slice(prefix.length)),7)]:null;
   if(!events)return;for(const event of events){if(!event)continue;
    const k=event.page+':'+event.ticket+':'+event.phase,seen=phaseCounts.get(event.page)??0;
    if(phaseKeys.has(k)||seen>=74)continue;const receivedMs=Date.now()-start;if(!Number.isSafeInteger(receivedMs)||receivedMs<0||receivedMs>3600000)continue;
    phaseKeys.add(k);phaseCounts.set(event.page,seen+1);uiPhases.push({...event,receivedMs});
   }
  }catch{/* no unrelated console payload */}});
  await page.addInitScript(phases=>{document.addEventListener('paperflow-preview-ui-phase',e=>{try{
   const d=e.detail,s=document.getElementById('pdf-compare-stage');
   if(e.target!==s||!d||Object.keys(d).sort().join('|')!=='at|page|phase|ticket'||!phases.includes(d.phase)||![d.page,d.ticket,d.at].every(Number.isSafeInteger)||d.page<1||d.page>7||d.ticket<1||d.at<0)return;
   console.debug('PAPERFLOW_NATIVE_UI_PHASE:'+JSON.stringify({page:d.page,ticket:d.ticket,phase:d.phase,at:d.at}));
  }catch{}},true);document.addEventListener('paperflow-preview-ui-omission-phases',e=>{try{
   const d=e.detail,s=document.getElementById('pdf-compare-stage');if(e.target!==s||!d||Object.keys(d).sort().join('|')!=='page|phases|ticket'||!Number.isSafeInteger(d.page)||!Number.isSafeInteger(d.ticket)||d.page<1||d.page>7||d.ticket<1||!Array.isArray(d.phases)||!d.phases.length||d.phases.length>10||d.phases.some(r=>!r||Object.keys(r).sort().join('|')!=='at|phase'||!phases.includes(r.phase)||!r.phase.startsWith('ui-layout-damage-omission-')||!Number.isSafeInteger(r.at)||r.at<0))return;
   console.debug('PAPERFLOW_NATIVE_UI_OMISSION_PHASES:'+JSON.stringify({page:d.page,ticket:d.ticket,phases:d.phases.map(r=>({phase:r.phase,at:r.at}))}));
  }catch{}},true);},NATIVE_UI_PREVIEW_PHASES);

  stage='original-upload';await page.goto(url,{waitUntil:'load',timeout:45000});
  for(const id of ['public-auto','public-sentence-enable','auto-start','page-step'])if(await page.locator('#'+id).count())await page.locator('#'+id).evaluate(e=>{e.checked=false;e.dispatchEvent(new Event('change'));});
  await page.locator('#file').setInputFiles({name:'Public-publisher-fixture.pdf',mimeType:'application/pdf',buffer:source});await page.waitForFunction(()=>document.getElementById('go')?.disabled===false,null,{timeout:30000});start=Date.now();await page.locator('#go').click();
  stage='selected-body-current';await page.waitForFunction(()=>[...document.querySelectorAll('#results > section')].some(e=>/^PDF 第 2 頁$/u.test(e.querySelector('h3')?.textContent??'')),null,{timeout:120000});
  stage='normal-preview-open';if(!await page.locator('#pdf-compare').isVisible())await page.locator('#pdf-compare-open').click({timeout:15000});
  const select=page.locator('#pdf-compare-page');
  stage='actual-page2-option-present';await page.waitForFunction(()=>Array.from(document.querySelector('#pdf-compare-page')?.options??[]).some(o=>o.value==='2'),null,{timeout:15000});selectionProgress.optionPresentAt=Date.now()-start;
  stage='actual-page2-option-enabled';await page.waitForFunction(()=>{const s=document.getElementById('pdf-compare-page'),o=Array.from(s?.options??[]).find(x=>x.value==='2');return !!o&&!o.disabled&&!s.disabled&&!s.closest('#pdf-compare')?.hidden;},null,{timeout:15000});selectionProgress.optionEnabledAt=Date.now()-start;
  stage='actual-page2-input-value';const alreadySelected=await select.inputValue()==='2';selectionProgress.inputReadAt=Date.now()-start;selectionProgress.alreadySelected=alreadySelected;
  stage='actual-page2-selection-action';selectionProgress.inputIntentAt=Date.now()-start;if(!alreadySelected)await select.selectOption('2',{timeout:15000});selectedAt=Date.now();selectionProgress.actionReturnedAt=selectedAt-start;
  stage='actual-page2-first-useful-ready';await page.waitForFunction(()=>{const s=document.getElementById('pdf-compare-stage')?.dataset;return s?.page==='2'&&s.ready==='true'&&(s.nativeBodyOnly==='true'&&s.imagesReady==='false'||s.imagesReady==='true'&&s.updating!=='true'&&s.nativeBodyOnly!=='true');},null,{timeout:120000});
  stage='actual-page2-frame';const bodyOnly=await page.locator('#pdf-compare-stage').evaluate(e=>e.dataset.nativeBodyOnly==='true'&&e.dataset.imagesReady==='false');
  const captured=await page.evaluate(captureCurrentPreviewFrame,{edition,page:2,bodyOnly,diagnostic:true,traceVocabulary:PREVIEW_ADAPTIVE_TRACE_VOCABULARY}),pair=decodePreviewPair(captured),dom=await page.evaluate(domWitness);
  result=projectTelNormalPage2({dom,pair,bodyOnly});need(result,'private current frame or projection held');
  const modelRequests=Array.isArray(dom.inference)?dom.inference.reduce((n,r)=>n+(Number.isSafeInteger(r.requests)?r.requests:0),0):null;
  result={...result,stage:'actual-page2-observed',packageSHA,elapsedMs:Date.now()-start,selectedElapsedMs:Date.now()-selectedAt,modelRequests,outward,errors,uiPhases,selectionProgress};need(outward===0&&errors===0&&result.physicalAcceptance==='verified-selected-owners','selected physical held');
 }catch(e){let observed=null,timer;try{if(page)observed=projectProgressivePreviewStage(await Promise.race([page.evaluate(readProgressivePreviewStage).catch(()=>null),new Promise(resolve=>timer=setTimeout(()=>resolve(null),1000))]),7);}catch{}finally{clearTimeout(timer);}if(!result)result={schema:'actual-tel-normal-page2-selected-v1',edition,page:2,packageSHA,stage,status:'held',lastCurrentStage:observed,uiPhases,selectionProgress,failureClass:e?.name==='TimeoutError'?'timeout':e?.name==='Error'?'error':'other',elapsedMs:Date.now()-start,selectedElapsedMs:selectedAt===null?null:Date.now()-selectedAt,outward,errors,saveVerified:false,wholeDocumentSemanticAcceptance:false};process.exitCode=1;}
 finally{await ctx?.close();await browser?.close();if(server)await new Promise(r=>server.close(r));if(output&&result){await writeFile(output,JSON.stringify(result),{flag:'wx'});console.log(JSON.stringify(result));}}
}
