import {strict as assert} from 'node:assert';import {createServer} from 'node:http';import {readFile} from 'node:fs/promises';import {once} from 'node:events';import {createHash} from 'node:crypto';import {chromium} from '@playwright/test';import {localFullSopBundle} from '../scripts/stage-pages.mjs';import {installPublisherInferenceWitness} from './publisher-inference-witness.mjs';
const source=await readFile('../fixtures/novel-wsu-cee200.pdf'),sha=b=>createHash('sha256').update(b).digest('hex');
assert.equal(source.length,214944);assert.equal(sha(source),'33394eb525789f904f3a31a84da64577f03bd0775cf01f4b080026a3ca3efe0a');
const packed=await readFile('dist/維修手冊_離線翻譯.html');assert.equal(sha(packed),'7efad8aee862a6701271dfdebb52c9972325dc5df9cbe9eda919952087877da0');
const child=Buffer.from(localFullSopBundle(packed.toString('utf8'))),parentPath='/sop-browser/',childPath='/offline-manual-translator/sop-full.html?sopPageFocus=1';
const server=createServer((q,r)=>{const b=q.method!=='GET'?null:q.url===parentPath?'<!doctype html><html><body></body></html>':q.url===childPath?child:null;if(!b)return r.writeHead(404).end();r.writeHead(200,{'content-type':'text/html; charset=utf-8','cache-control':'no-store'}).end(b);});
let browser,ctx;let outward=0;
try{
 server.listen(0,'127.0.0.1');await once(server,'listening');const url='http://127.0.0.1:'+server.address().port;
 browser=await chromium.launch();ctx=await browser.newContext({serviceWorkers:'block',viewport:{width:1120,height:780}});
 await ctx.route(/^https?:/u,r=>r.request().method()==='GET'&&[url+parentPath,url+childPath].includes(r.request().url())&&r.request().isNavigationRequest()?r.continue():(outward++,r.abort()));await ctx.routeWebSocket('**/*',async s=>{outward++;await s.close();});
 await ctx.addInitScript(installPublisherInferenceWitness);
 // All observations remain passive. No raw document or worker argument is emitted.
 await ctx.addInitScript(()=>{
  if(!location.pathname.startsWith('/offline-manual-translator/'))return;
  const allowed=['MARIAN_INPUT_TOKEN_LIMIT','MARIAN_OUTPUT_TOKEN_LIMIT','MARIAN_TARGET_TOKEN_CONFLICT','MARIAN_MODEL_CONTRACT'],wire={errors:0,first:null};
  const Native=globalThis.Worker;
  globalThis.Worker=class extends Native{constructor(uri,opts){super(uri,opts);if(opts?.name==='offline-translation'||opts?.name==='offline-translation-aux')this.addEventListener('message',({data})=>{if(data?.type==='result'&&data.error){wire.errors++;if(wire.first===null)wire.first=allowed.includes(data.errorCode)?data.errorCode:'unclassified-worker-error';}});}};
  let first=null;const rules=[['原始段落來源或用語已變更','authored-owner-current'],['備援譯文來源或詞庫已變動','fallback-current'],['譯文關聯來源或詞庫已變動','association-current'],['完整段落成員已變更','complete-owner-member-current'],['查證資料在翻譯中更新','revision-current'],['原始標籤來源或用語已變更','label-source-current'],['原始字形','glyph-source-current'],['已核對句庫','reviewed-memory-current'],['已核對譯文','reviewed-target-current'],['原始整組文字','reconstructed-current'],['原始頁面或用語','page-source-current'],['圖片辨識未完成','image-stage'],['本機翻譯無法啟用','engine-init'],['本機第二引擎不可用','secondary-engine'],['memory access out of bounds','engine-memory'],['wasm','engine-wasm'],['unreachable','engine-unreachable'],['not defined','reference-error'],['Cannot read properties','type-error']];
  const observe=()=>{const s=document.getElementById('status');if(first||s?.dataset.bad!=='true')return;const value=s.textContent??'';first={reason:rules.find(([x])=>value.includes(x))?.[1]??'unknown-error',text:value};};
  const start=()=>{const s=document.getElementById('status');if(s){new MutationObserver(observe).observe(s,{attributes:true,childList:true,subtree:true,characterData:true});observe();}};
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start,{once:true});else start();
  Object.defineProperty(globalThis,'__focusClosedState',{value:async()=>{observe();const m=globalThis.__readLocalModelRequests?.(),model={};for(const k of ['workerRequests','nativeAlternateRequests','localFallbackRequests','duplicateInputRequests','sameSourceContextDuplicates','unboundSourceRequests'])if(Number.isSafeInteger(m?.[k])&&m[k]>=0)model[k]=m[k];const statusSHA=first?Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(first.text))),b=>b.toString(16).padStart(2,'0')).join(''):null;
   const failures=globalThis.__readLocalBodyFailureRows?.(),ownerFailures=Array.isArray(failures?.rows)?failures.rows.filter(r=>r.page===2).length:null;
   return {firstStatus:first?.reason??null,statusSHA,worker:globalThis.__publisherInferenceWitness?.()??[],model,wire:{...wire},ownerFailures};}});
 });
 const page=await ctx.newPage(),errors=[];
 page.on('pageerror',e=>{if(errors.length<8)errors.push({name:e.name==='TypeError'?'type':e.name==='ReferenceError'?'reference':e.name==='RangeError'?'range':'other',sha:sha(String(e.message))});});
 assert.ok((await page.goto(url+parentPath,{waitUntil:'domcontentloaded'})).ok());
 const start=Date.now();
 await page.evaluate(({encoded,path})=>{const stages=['reading','text','figures','render','preview','unavailable'],id='0123456789abcdef0123456789abcdef';let sent=false;window.focusTrace=[];window.focusResult=null;
  addEventListener('message',e=>{const f=document.querySelector('iframe');if(sent||e.origin!==location.origin||e.source!==f?.contentWindow||e.data?.type!=='sop:full-ready:v1'||e.data.pageFocus!=='whole-page-focus:v1')return;sent=true;const {port1,port2}=new MessageChannel();window.focusPort=port1;port1.onmessage=({data})=>{if(data?.type!=='sop:page-focus:v1'||data.id!==id||data.page!==2||!stages.includes(data.phase))return;if(window.focusTrace.length<12)window.focusTrace.push(data.phase);if(data.phase==='preview'||data.phase==='unavailable'){window.focusResult={phase:data.phase,page:2,incomplete:data.incomplete===true,pngBytes:data.blob instanceof Blob&&data.blob.type==='image/png'?data.blob.size:0};port1.close();}};port1.start();const file=new File([Uint8Array.from(atob(encoded),c=>c.charCodeAt(0))],'Public-publisher-fixture.pdf',{type:'application/pdf'});
   f.contentWindow.postMessage({type:'sop:full-open:v1',mode:'page-focus',nonce:e.data.nonce,id,file,page:2},location.origin,[port2]);});
  const f=document.createElement('iframe');f.src=path;f.title='selected page2 diagnostic';f.style.cssText='width:100%;height:700px';document.body.append(f);
 },{encoded:source.toString('base64'),path:childPath});
 let bounded=false;try{await page.waitForFunction(()=>window.focusResult!==null,null,{timeout:180000});}catch(e){if(e?.name!=='TimeoutError')throw e;bounded=true;}
 const parent=await page.evaluate(()=>({trace:window.focusTrace,result:window.focusResult})),frame=page.frames().find(f=>f.url()===url+childPath);
 const state=frame?await frame.evaluate(()=>globalThis.__focusClosedState?.()??null):null;
 console.log(JSON.stringify({schema:'mozilla-exact-wsu-page2-focus-diagnostic-v1',sourceSHA:sha(source),page:2,elapsedMs:Date.now()-start,ordinaryPage1StateReproduced:false,page1Inference:false,wholeDocumentAcceptance:false,saveVerified:false,bounded,trace:parent.trace,result:parent.result,state,outward,pageErrors:errors}));
 assert.equal(outward,0);assert.ok(!bounded&&parent.trace.includes('text')&&parent.trace.includes('figures')&&state?.firstStatus===null,'actual page2 text phase held');
 // This is independent selected page2 text/figure diagnostic only, never whole-document approval.
}finally{await ctx?.close().catch(()=>{});await browser?.close().catch(()=>{});await new Promise(ok=>server.close(ok));}
