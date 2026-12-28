// Actual ordinary UI, fictional source only. Same prior retained model package.
import {strict as assert} from 'node:assert';import {createServer} from 'node:http';import {createReadStream} from 'node:fs';import {once} from 'node:events';import {createHash} from 'node:crypto';import {chromium} from '@playwright/test';import {PDFDocument,StandardFonts} from 'pdf-lib';
const server=createServer((q,r)=>{if(q.method!=='GET'||q.url!=='/')return r.writeHead(404).end();r.writeHead(200,{'content-type':'text/html; charset=utf-8','cache-control':'no-store'});createReadStream('dist/維修手冊_離線翻譯.html').pipe(r);});
let browser,ctx;let outward=0;
try{
 server.listen(0,'127.0.0.1');await once(server,'listening');const url='http://127.0.0.1:'+server.address().port+'/';
 browser=await chromium.launch();ctx=await browser.newContext({serviceWorkers:'block',viewport:{width:1120,height:780}});
 await ctx.route(/^https?:/u,r=>r.request().method()==='GET'&&r.request().url()===url&&r.request().isNavigationRequest()?r.continue():(outward++,r.abort()));
 await ctx.routeWebSocket('**/*',async s=>{outward++;await s.close();});
 await ctx.addInitScript(()=>Object.defineProperty(globalThis,'__observeLocalModelRequests',{value:true,configurable:false}));
 const page=await ctx.newPage(),errors=[];
 page.on('pageerror',e=>errors.push({type:e.name==='TypeError'?'type':e.name==='ReferenceError'?'reference':e.name==='RangeError'?'range':'other',sha:createHash('sha256').update(String(e.message)).digest('hex')}));
 assert.ok((await page.goto(url,{waitUntil:'domcontentloaded',timeout:60000})).ok());
 await page.locator('#public-auto').evaluate(e=>{e.checked=false;e.dispatchEvent(new Event('change'));});
 const img=await page.evaluate(()=>{const c=document.createElement('canvas');c.width=800;c.height=130;const g=c.getContext('2d');g.fillStyle='white';g.fillRect(0,0,c.width,c.height);g.fillStyle='black';g.font='45px sans-serif';g.fillText('FILTER INLET',35,85);return c.toDataURL('image/png').split(',')[1];});
 const pdf=await PDFDocument.create(),font=await pdf.embedFont(StandardFonts.Helvetica),image=await pdf.embedPng(Buffer.from(img,'base64'));
 const nouns=['protective cover','valve stem','filter housing','pump shaft','bearing plate','mounting surface','pressure gauge','motor housing','drain tube','inlet fitting','outlet flange','seal ring','control switch','supply cable','display panel','alignment mark','clamp lever','drive shaft','base plate','retaining clip'];
 for(let p=1;p<=2;p++){const g=pdf.addPage([612,792]);g.drawText('Fictional equipment inspection section '+p,{x:42,y:758,size:15,font});
  for(let i=0;i<nouns.length;i++){const n=i+1+(p-1)*nouns.length;g.drawText(n+'. Inspect the '+nouns[i]+' for '+(p===1?'visible wear before recording the result.':'damage before closing the assembly.'),{x:42,y:730-i*21,size:10,font});}
  const para=p===1?['Before replacing the motor, verify that the supply','is disconnected and the pressure is below 12 kPa.','Record the measured value and inspect the mounting','surface for signs of wear before installing the new','assembly. Keep the protective cover closed while','recording the result.']:['Do not open the valve until the pressure is below','8 kPa. Record the temperature at 25 degrees C and','inspect the filter for cracks. If the display shows','error E-17, stop the pump and keep the cover closed.'];
  para.forEach((v,i)=>g.drawText(v,{x:42,y:285-i*13,size:11,font}));g.drawImage(image,{x:42,y:57,width:400,height:65});}
 const buf=Buffer.from(await pdf.save()),sha=createHash('sha256').update(buf).digest('hex');
 const read=()=>page.evaluate(edition=>{const s=document.getElementById('status'),p=document.getElementById('progress'),c=document.getElementById('count'),raw=s?.textContent??'',bad=s?.dataset.bad==='true';
  const rules=[['原始段落來源或用語已變更','authored-owner-current'],['備援譯文來源或詞庫已變動','fallback-current'],['譯文關聯來源或詞庫已變動','association-current'],['完整段落成員已變更','complete-owner-member-current'],['查證資料在翻譯中更新','revision-current'],['原始標籤來源或用語已變更','label-source-current'],['原始字形','glyph-source-current'],['已核對句庫','reviewed-memory-current'],['已核對譯文','reviewed-target-current'],['原始整組文字','reconstructed-current'],['原始頁面或用語','page-source-current'],['圖片辨識未完成','image-stage'],['本機翻譯無法啟用','engine-init'],['本機第二引擎不可用','secondary-engine'],['wasm','engine-wasm'],['memory access out of bounds','engine-memory'],['unreachable','engine-unreachable'],['not defined','reference-error'],['Cannot read properties','type-error']];
  let terminal=false;try{terminal=JSON.parse(p?.dataset.associationBatchTerminal??'null')?.edition===edition;}catch{}
  const model=globalThis.__readLocalModelRequests?.(),m={};for(const k of ['workerRequests','nativeAlternateRequests','localFallbackRequests','duplicateInputRequests','sameSourceContextDuplicates','unboundSourceRequests'])if(Number.isSafeInteger(model?.[k])&&model[k]>=0)m[k]=model[k];
  const source=document.querySelectorAll('#results > section').length,images=document.querySelectorAll('#ocr-results > section').length;
  return {bad,reason:bad?(rules.find(([text])=>raw.includes(text))?.[1]??'unknown-error'):null,bodySections:source,imageSections:images,terminal,model:m,rawStatus:bad?raw:''};
 },sha);
 const start=Date.now();await page.locator('#file').setInputFiles({name:'source-free-two-page-equipment.pdf',mimeType:'application/pdf',buffer:buf});
 let n,first;
 while(Date.now()-start<180000){n=await read();if(n.bad||n.terminal)break;await new Promise(ok=>setTimeout(ok,1000));}
 if(n?.bad)first={...n,statusSHA:createHash('sha256').update(n.rawStatus).digest('hex')};else first={...n};
 delete first.rawStatus;
 console.log(JSON.stringify({schema:'mozilla-source-free-two-page-lifecycle-v1',sourcePages:2,elapsedMs:Date.now()-start,...first,outward,pageErrors:errors.slice(0,4)}));
 assert.equal(outward,0);assert.ok(n&&!n.bad&&n.terminal&&n.bodySections===2,'actual source-free ordinary two-page lifecycle held');
}finally{await ctx?.close().catch(()=>{});await browser?.close().catch(()=>{});await new Promise(ok=>server.close(ok));}
