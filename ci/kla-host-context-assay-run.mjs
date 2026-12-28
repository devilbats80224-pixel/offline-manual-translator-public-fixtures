// Exact isolated normal UI to actual mixed native base; no new target or committed Preview.
import {readFile,writeFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {createServer} from 'node:http';
import {chromium} from '@playwright/test';
const H=b=>createHash('sha256').update(b).digest('hex');
const reasons=new Set(['mixed-prior-held','host-frame-held','selected-source-held','retained-original-held','host-drift-held','host-geometry-held','host-context-held','source-alpha-held','original-alpha-held','after-alpha-held','host-source-byte-mismatch','same-host-source-current']);
const keys=['schema','reason','mixedCurrent','priorCurrent','selectedSourceCurrent','retainedOriginalCurrent','sameGeometry','sourceOpaque','originalOpaque','afterOpaque','samePixels','beforeSrgb','afterSrgb','beforeAlphaEnabled','beforeAlphaDisabled','afterAlphaEnabled','afterAlphaDisabled','sourceOnly','selectedTargetPaint','previewMounted','saveVerified'];
const closed=r=>!!r&&Object.keys(r).length===keys.length&&keys.every(k=>Object.hasOwn(r,k))&&keys.slice(2).every(k=>typeof r[k]==='boolean')&&r.schema==='selected-native-mixed-host-context-v1'&&reasons.has(r.reason)&&r.sourceOnly===true&&r.selectedTargetPaint===false&&r.previewMounted===false&&r.saveVerified===false;
const source=await readFile('../fixtures/kla-arizona-p15.pdf'),html=await readFile('dist/維修手冊_離線翻譯.html');
if(source.length!==689892||H(source)!=='762f9b40602d95fa60be69bd7094c1480b1be0c69bebaa07485eb61db71a16d3')throw Error('exact selected source held');
let server,browser,ctx,page,outward=0,errors=0,result=null,stage='setup-held',fence=false,ocr=false,mounted=false,modelRequests=false;
try{
 server=createServer((q,r)=>{if(q.method==='GET'&&q.url==='/'){r.writeHead(200,{'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-store'});r.end(html);}else if(q.method==='GET'&&q.url==='/favicon.ico')r.writeHead(204).end();else{outward++;r.writeHead(404).end();}});
 await new Promise(r=>server.listen(0,'127.0.0.1',r));const url='http://127.0.0.1:'+server.address().port+'/';
 browser=await chromium.launch({headless:true,args:['--disable-background-networking'],timeout:20000});ctx=await browser.newContext({serviceWorkers:'block',viewport:{width:1120,height:780}});
 await ctx.route(/^https?:/u,r=>{const u=r.request().url();if((u===url||u===url+'favicon.ico')&&r.request().method()==='GET')return r.continue();outward++;return r.abort();});
 await ctx.routeWebSocket('**/*',async s=>{outward++;await s.close();});page=await ctx.newPage();page.on('pageerror',()=>errors++);
 await page.addInitScript(()=>{const send=Worker.prototype.postMessage;Object.defineProperty(Worker.prototype,'postMessage',{configurable:true,writable:true,value:function(message,...rest){if(message?.type==='prepare'||message?.type==='translate'){globalThis.__klaHostAssayModelAttempt=true;throw Error('source-only assay model fence held');}return Reflect.apply(send,this,[message,...rest]);}});});
 stage='normal-body-held';await page.goto(url,{waitUntil:'load',timeout:45000});
 for(const id of ['public-auto','public-sentence-enable','auto-start','page-step'])if(await page.locator('#'+id).count())await page.locator('#'+id).evaluate(e=>{e.checked=false;e.dispatchEvent(new Event('change'));});
 await page.locator('#file').setInputFiles({name:'Public-publisher-fixture.pdf',mimeType:'application/pdf',buffer:source});await page.waitForFunction(()=>document.getElementById('go')?.disabled===false,null,{timeout:30000});await page.locator('#go').click();
 await page.waitForFunction(()=>[...document.querySelectorAll('#results > section')].some(e=>e.querySelector('h3')?.textContent==='PDF 第 6 頁'),null,{timeout:120000});
 stage='normal-selected-held';if(!await page.locator('#pdf-compare').isVisible())await page.locator('#pdf-compare-open').click({timeout:15000});
 const select=page.locator('#pdf-compare-page');await page.waitForFunction(()=>{const s=document.getElementById('pdf-compare-page'),o=Array.from(s?.options??[]).find(x=>x.value==='6');return !!o&&!o.disabled&&!s.disabled&&!s.closest('#pdf-compare')?.hidden;},null,{timeout:30000});
 if(await select.inputValue()!=='6')await select.selectOption('6',{timeout:15000});
 stage='mixed-prior-held';await page.waitForFunction(()=>!!globalThis.__klaMixedHostResult||globalThis.__klaHostAssayRenderHeld===true||globalThis.__klaHostAssayOcrAttempt===true||globalThis.__klaHostAssayModelAttempt===true,null,{timeout:120000});
}catch{/* closed reason only */}
finally{
 if(page)try{const r=await page.evaluate(()=>({result:globalThis.__klaMixedHostResult??null,fence:globalThis.__klaHostAssayRenderHeld===true,ocr:globalThis.__klaHostAssayOcrAttempt===true,mounted:document.getElementById('pdf-compare-stage')?.dataset.ready==='true',modelRequests:globalThis.__klaHostAssayModelAttempt===true||(globalThis.__publisherInferenceWitness?.()??[]).some(x=>Number.isSafeInteger(x.requests)&&x.requests>0)}));result=closed(r.result)?r.result:null;fence=r.fence===true;ocr=r.ocr===true;mounted=r.mounted===true;modelRequests=r.modelRequests===true;}catch{}
 await ctx?.close();await browser?.close();if(server)await new Promise(r=>server.close(r));
 const safe=!!result&&result.mixedCurrent&&result.priorCurrent&&result.selectedSourceCurrent&&result.retainedOriginalCurrent&&result.reason!=='host-drift-held'&&!outward&&!errors&&!fence&&!ocr&&!mounted&&!modelRequests;
 const receipt={schema:'selected-native-host-context-assay-v1',admission:safe?'actual-bound-source-differential':stage,sourceOnly:true,previewMounted:mounted,selectedTargetPaint:false,saveVerified:false,networkDenied:outward===0,errorsAbsent:errors===0,renderFenceCurrent:!fence,ocrAbsent:!ocr,modelAbsent:!modelRequests,result:safe?result:null,firstRefusal:!safe&&result?.mixedCurrent&&result?.priorCurrent&&!outward&&!errors&&!fence&&!ocr&&!mounted&&!modelRequests?result.reason:null};
 await writeFile('kla-host-context-reason.json',JSON.stringify(receipt),{flag:'wx'});console.log(JSON.stringify(receipt));if(!safe)process.exitCode=1;
}
