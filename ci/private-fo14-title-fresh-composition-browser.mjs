// One private same-product chooser-only diagnostic. No Save/paint/model
// force/override, no raw source/translation/status/worker payload logs.
import {createHash} from 'node:crypto';import {readFile} from 'node:fs/promises';import {createServer} from 'node:http';import {once} from 'node:events';
import {chromium} from '@playwright/test';import {openAdvanced} from './open-advanced.mjs';import {contextualReviewPack} from '../src/private-contextual-reviewed-batch.mjs';import {fo14TitleEdition,fo14TitleHighCoreCapacity} from '../src/native-fo14-title-serial-gate.mjs';
const sha=b=>createHash('sha256').update(b).digest('hex'),same=(a,b)=>JSON.stringify(a)===JSON.stringify(b),need=(v,m)=>{if(!v)throw Error(m);};
function chooserModelWitness(){
 const post=Worker.prototype.postMessage,term=Worker.prototype.terminate,owners=new WeakMap(),counts={prepare:0,translate:0,replies:0,errors:0,terminated:0,pending:0,titleRequests:0};
 const inc=k=>{counts[k]=Math.min(10000,counts[k]+1);};
 Worker.prototype.postMessage=function(m,...args){
  if(['fo14-title-batch','fo14-title-serial'].includes(m?.kind))inc('titleRequests');
  if(Number.isSafeInteger(m?.id)&&((m.type==='prepare'&&Array.isArray(m.resources))||(m.type==='translate'&&typeof m.text==='string'))){
   let ids=owners.get(this);if(!ids){ids=new Set();owners.set(this,ids);this.addEventListener('message',({data:r})=>{if(r?.type==='result'&&ids.delete(r.id)){inc('replies');counts.pending=Math.max(0,counts.pending-1);if(typeof r.error==='string')inc('errors');}});}
   if(ids.size<10000&&!ids.has(m.id)){ids.add(m.id);inc(m.type);inc('pending');}
  }
  return post.call(this,m,...args);
 };
 Worker.prototype.terminate=function(...args){const ids=owners.get(this);if(ids){inc('terminated');counts.pending=Math.max(0,counts.pending-ids.size);ids.clear();}return term.apply(this,args);};
 Object.defineProperty(window,'__fo14ChooserModelCounts',{value:()=>({...counts})});
}
function chooserDom({targets,firstTarget}){
 const el=id=>document.getElementById(id),bounded=n=>Number.isSafeInteger(n)&&n>=0&&n<=10000?n:null;
 const count=(id,prop)=>bounded(el(id)?.[prop]),numeric=k=>{const s=el('progress')?.dataset?.[k];return typeof s==='string'&&/^(?:0|[1-9]\d{0,4})$/u.test(s)?bounded(Number(s)):null;};
 const norm=s=>String(s??'').normalize('NFC').replace(/\s/gu,''),cards=[...document.querySelectorAll('#results > section')],translations=[...document.querySelectorAll('#results pre[data-side="translation"]')];
 const contains=(p,w)=>norm(p?.textContent).includes(norm(w));
 const matched=targets.filter(({page,target})=>contains(cards[page-1]?.querySelector('[data-side="translation"]'),target)).length;
 const first=translations.filter(p=>contains(p,firstTarget)),firstVisible=first.some(p=>!!p.getClientRects().length&&getComputedStyle(p).visibility!=='hidden');
 const state=el('status'),text=state?.textContent??'',bad=state?.dataset.bad==='true';
 const status=bad?text.includes('圖片辨識未完成')?'image-error':text.includes('翻譯未完成')?'translation-error':text.includes('本機翻譯無法啟用')?'engine-error':'other-error':text.includes('正在本機檢查 PDF')||text.startsWith('讀取 ')?'source-reading':text.includes('正在等本檔案內嵌')||text.includes('正在讀本檔案內嵌')?'engine-loading':text.includes('翻譯第 ')?'text-running':text.includes('離線辨識圖片')||text.includes('正在處理圖片')?'image-running':text.includes('已處理文字層')||text.includes('文字層已處理')?'text-finished':text.includes('已辨識 ')?'image-finished':text.includes('已沿用這份原檔')?'exact-cache':text.includes('讀到 ')?'source-ready':text.includes('已啟用')?'engine-ready':'other';
 const rawPhase=state?.dataset.enginePhase,enginePhase=['waiting-for-package','module-import','runtime-module-ready','reopened-worker','inference-retry'].includes(rawPhase)?rawPhase:/^(?:asset|unpacked)-[a-z0-9.-]{1,55}$/u.test(rawPhase??'')?'asset':'other';
 const imageStages=['source-open','page-open','render','whole-image','suspect-crop','image-crop','wordmark','ready','band-cleanup'];
 const ocr=[0,1].flatMap(lane=>{const x=el('progress')?.dataset?.['ocrPhase'+lane];if(typeof x!=='string'||x.length>110)return [];try{const r=JSON.parse(x);if(!Array.isArray(r)||r.length!==6)return [];const [stage,page,crop,total,pixels,start]=r;if(!imageStages.includes(stage)||!Number.isInteger(page)||page<1||page>8||!Number.isInteger(crop)||crop<0||crop>16||!Number.isInteger(total)||total<crop||total>16||!Number.isInteger(pixels)||pixels<0||pixels>4900000||!Number.isInteger(start)||start<0||start>performance.now())return [];return [{lane,stage,page,crop,total,pixels,ageMs:Math.min(600000,Math.floor(performance.now()-start))}];}catch{return [];}});
 const job=document.querySelector('#queue .doc-tab[aria-pressed=true]')?.dataset;
 return {status,bad,enginePhase,textEmitted:count('progress','value'),textPages:count('progress','max'),cards:bounded(cards.length),translatedPre:bounded(translations.length),matched,firstMatches:bounded(first.length),firstVisible,canSave:el('save')?.disabled===false,canStart:el('go')?.disabled===false,running:el('stop')?.disabled===false,sourceFileEnabled:el('file')?.disabled===false,imageEmitted:count('ocr-progress','value'),imagePages:count('ocr-progress','max'),imageCards:bounded(document.querySelectorAll('#ocr-results > section').length),imageVisible:el('ocr-progress-row')?.hidden===false,ocr,memoryHits:numeric('memoryHits'),procedureHits:numeric('procedureHits'),autoMemoryHits:numeric('autoMemoryHits'),ocrLanes:numeric('ocrLanes'),job:['ready','pending'].includes(job?.stage)?job.stage:'other',reviewedPack:['text','partial','miss'].includes(job?.reviewedPackCheck)?job.reviewedPackCheck:'unknown',model:window.__fo14ChooserModelCounts?.()??null};
}
let stage='exact source',server,browser;
try{
 const input=await readFile(process.argv[2]),packBytes=await readFile(process.argv[3]),pack=JSON.parse(packBytes);need(sha(input)===fo14TitleEdition&&pack.entries?.length===8&&same(await contextualReviewPack(pack.entries),pack),'fixed source and exact 8 member pack');
 const html=await readFile('dist/維修手冊_離線翻譯.html'),manifest=await readFile('dist/SHA256SUMS','utf8');need(manifest.includes(sha(html)+'  維修手冊_離線翻譯.html'),'actual full build');
 server=createServer((q,s)=>{if(q.method!=='GET'||q.url!=='/')return s.writeHead(404).end();s.writeHead(200,{'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-Store'}).end(html);});server.listen(0,'127.0.0.1');await once(server,'listening');const url='http://127.0.0.1:'+server.address().port+'/';
 browser=await chromium.launch();const context=await browser.newContext({acceptDownloads:true,serviceWorkers:'block',viewport:{width:1120,height:780}});let outbound=0;
 await context.route(/^https?:/u,r=>r.request().url()===url&&r.request().isNavigationRequest()?r.continue():(outbound++,r.abort()));await context.routeWebSocket('**/*',async s=>{outbound++;await s.close();});await context.addInitScript(chooserModelWitness);
 const p=await context.newPage();await p.goto(url);
 const caps=await p.evaluate(()=>({cores:navigator.hardwareConcurrency,memory:navigator.deviceMemory??null,fine:matchMedia('(pointer:fine)').matches,mobile:navigator.userAgentData?.mobile===true||/Android|iPad|iPhone|Mobile/iu.test(navigator.userAgent),heapUsed:performance.memory?.usedJSHeapSize??null,heapLimit:performance.memory?.jsHeapSizeLimit??null,secure:isSecureContext,worker:typeof Worker==='function',offscreen:typeof OffscreenCanvas==='function'}));
 console.log(JSON.stringify({stage:'actual high-core profile',caps}));stage='actual high-core profile';need(caps.secure&&caps.worker&&caps.offscreen&&fo14TitleHighCoreCapacity(caps),'actual high-core capacity not emulated');
 const configure=async()=>{await p.waitForFunction(()=>!document.getElementById('memory-import').disabled);const pane=p.locator('#reference-tools');if(!await pane.evaluate(d=>d.open))await pane.locator(':scope > summary').click();const adv=pane.locator('details').filter({has:p.locator('summary',{hasText:'進階：指定現場術語'})});if(!await adv.evaluate(d=>d.open))await adv.locator(':scope > summary').click();await p.locator('#profile').selectOption('fab');await (await openAdvanced(p,'public-auto')).uncheck();await (await openAdvanced(p,'repeat-enabled')).check();};
 stage='owner import';await configure();const dialog=p.waitForEvent('dialog').then(async d=>{need(d.message().includes(pack.batchSha.slice(0,12))&&d.message().includes('8 筆譯文'),'exact owner prompt');await d.accept();});await Promise.all([dialog,p.locator('#memory-import').setInputFiles({name:'approved-title.json',mimeType:'application/json',buffer:packBytes})]);await p.waitForFunction(()=>document.getElementById('memory-status').textContent.includes('已新增 8 筆已審核本機譯文'));

 const targets=pack.entries.map(e=>({page:e.association.page,target:e.translation})),firstTarget=pack.entries[0].translation;
 const snap=async phase=>{const d=await p.evaluate(chooserDom,{targets,firstTarget});console.log(JSON.stringify({stage:'actual chooser typed snapshot',phase,elapsedMs:Date.now()-started,...d,outbound}));return d;};
 let started=Date.now();stage='fresh chooser file selection';await p.locator('#file').setInputFiles({name:'fixed-public-source.pdf',mimeType:'application/pdf',buffer:input});
 for(const [label,ok] of [['first-target-visible',d=>d.firstVisible],['save-enabled',d=>d.canSave]]){
  stage='fresh chooser '+label;const at=Date.now();let d;
  do{d=await snap(label);if(ok(d))break;if(d.bad)break;const remain=300000-(Date.now()-at);if(remain<=0)break;await p.waitForTimeout(Math.min(15000,remain));}while(true);
  need(ok(d),'actual chooser '+label+' held');
 }
 const final=await snap('chooser-ready');need(final.matched===8&&final.model?.titleRequests===0&&final.canSave&&outbound===0,'exact eight body readings and Save ready; no Save dispatched');
 console.log(JSON.stringify({stage:'exact normal chooser ready only',sameSource:true,selectedRows:final.matched,saveReady:true,saveRequests:0,outbound}));
}catch(e){console.error(JSON.stringify({stage,expected:'actual same-source normal chooser readiness only',actual:'held',reason:e?.message?.match(/^[a-zA-Z0-9 /_-]{1,100}$/u)?.[0]??'bounded-stage-held'}));process.exitCode=1;}finally{await browser?.close();server?.closeAllConnections();server?.close();}
