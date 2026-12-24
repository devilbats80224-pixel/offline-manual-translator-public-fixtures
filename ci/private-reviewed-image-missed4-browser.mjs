import {readFile,writeFile,mkdtemp,appendFile} from 'node:fs/promises';import {createHash} from 'node:crypto';import {gzipSync} from 'node:zlib';import {createServer} from 'node:http';import {once} from 'node:events';import {join,resolve} from 'node:path';import {build} from 'esbuild';import {chromium} from '@playwright/test';import assert from 'node:assert/strict';
const h=b=>createHash('sha256').update(b).digest('hex'),root=resolve(process.env.PRIVATE_FIXTURE_ROOT??'');
const assets={'frontend.js':'000c27d9cd0def655f77b36c72a389c0ab13793aa31cb4d7aab56d09c0afbc7e','worker.js':'576b7df7e3393e137e51849357c9adb53fe7ac1bb69bfa06cf3d61520f182c6d','core.js':'eef5f8b2f8e20e150680b20adaec4a60babafee3adbe8a94583c81fee46e8680','eng.gz':'45b4cb346724ac1774f1c36f42f182b887bcdb28ebe63e6fff90ac41f3fcff91','NOTICE.txt':'7920cb52664c4cd1496c4fe4976efc60d957fd2e8286d14140a0b67bdb824713'};
let stage='identity',server,browser;try{
 assert.equal(process.env.GITHUB_REPOSITORY,'devilbats80224-pixel/offline-manual-translator-public-fixtures');assert.equal(process.env.PRIVATE_REPO,'true');assert.equal(process.env.PRIVATE_REPO_ID,'1509056338');
 const ab=await readFile(join(root,'ci','reviewed-image-missed4-source-anchor.json')),pb=await readFile(join(root,'ci','reviewed-image-missed4-source.patch')),mb=await readFile(join(root,'manifest.json'));assert.equal(h(ab),'dcb3c1d220834c0e7698ea89333484118ba037bf35686d15aa74ccc08e031865');assert.equal(h(pb),'cf18db14525689d07c76671b09dd7aad75f1be9fde416375658cef6085318ed6');assert.equal(h(mb),'18712042fed9d8f5d6cf903f365b2892f6be934f14910747b55de0e0e0e498a5');
 const anchor=JSON.parse(ab),manifest=JSON.parse(mb);assert.equal(anchor.rows.length,4);assert.equal(new Set(anchor.rows.map(r=>r.doc+':'+r.page)).size,3);assert(anchor.rows.every(r=>h(r.source)===r.sourceSHA&&h(r.target)===r.targetSHA&&r.priorMiss.disposition==='missed-current-accepted-ocr'&&!r.priorMiss.acceptedSpatial.length));
 const codePins={'layout.mjs':'e87f71582f98f12d0b19b3698ee7293d2dcb80ca0e55a7ed9a2e7a1833b60a72','app.mjs':'caf68667fde336251788f20ad6747c620eeb67b85abcc32f58f38ffce1942f3c','workspace.mjs':'cd97f91f80f5d534cb51bd19786a35b5ea461f356f91ea22823efeb9963bdb15','reviewed-missed-image-source.mjs':'5d8190c9a4b88a454fa127895e65582c001e0aeb888c584b4c4e775629c7bafc','reviewed-foamtec-wiper-image-source.mjs':'c2e06b0a81512f9957ee5e20e8c78a8cb4851f4433316845ce45c3bf02ff4862'};
 for(const [f,pin]of Object.entries(codePins))assert.equal(h(await readFile(resolve('src',f))),pin);
 const fixtures=new Map();for(const n of new Set(anchor.rows.map(r=>r.doc))){const b=await readFile(join(root,'fixtures',n+'.pdf')),f=manifest.rows.find(x=>x.id===n);assert.equal(h(b),f.sha256);assert.equal(b.length,f.bytes);assert(anchor.rows.filter(x=>x.doc===n).every(x=>x.edition===f.sha256));fixtures.set(n,b);}
 stage='actual-product-source-bundle';const guard=s=>s.replace(/<\/script/giu,'<\\/script'),script=await readFile(resolve('src/app.mjs'),'utf8');
 // Only owner test harness appends hooks; production code remains the exact patch.
 // Hooks call actual application addOne/workspace-open and scanImageRange,
 // never model inference or PDF output.
 const hook=`
 window.__ownerReadImageRepair=async function(expected,mode){
  const j=current??jobs[0],page=expected[0].page,span=sopFocusPageSpan(page,j.doc.sections.length);
  if(!j?.doc||j.doc.fileDigest!==expected[0].edition||span?.start+1!==page||span.stop!==page)throw Error('exact source page');
  if((mode==='sop')!==fullSopOffline)throw Error('wrong application mode');
  let observed,scans=0;
  await withDocumentOCR(j,new AbortController().signal,async scope=>scanImageRange(j,span.start+1,span.stop,(p,data)=>{if(p!==page||observed)throw Error('unexpected page');observed=data;scans++;},()=>false,scope));
  if(scans!==1||observed?.reviewedSourceComplete!==true)throw Error('actual source capture held');
  const bound=observed.labels.flatMap(x=>{const target=readBoundMissedImageSource(x);return target===null?[]:[{source:x.text,target,sourceReadingOwner:x.sourceReadingOwner,sourceReadingBox:x.sourceReadingBox,readingOnly:x.readingOnly,confidence:x.confidence,paintBox:!!x.box||!!x.figure}];});
  if(bound.length!==expected.length)throw Error('bound source count');
  for(const e of expected){const x=bound.find(q=>q.source===e.source);if(!x||x.target!==e.target||x.sourceReadingOwner!==e.rgbaSHA||JSON.stringify(x.sourceReadingBox)!==JSON.stringify(e.sourceReadingBox)||!x.readingOnly||x.confidence!==0||x.paintBox)throw Error('source-only reading proof');}
  // Run the real app translation/section writer using the actual captured
  // bound source rows only. Other OCR text is not replayed or model-scanned.
  // The complete source capture above remains independently verified.
  const scoped={...observed,labels:observed.labels.filter(x=>readBoundMissedImageSource(x)!==null),rejected:{},wordmark:null};
  const stub=(p)=>({label:'PDF 第 '+p+' 頁 · 圖片辨識待校（0 段）',lines:[noConfirmedImageText],result:['既有頁（保留）'],review:true,caution:false,imageReview:{images:0,labels:0,uncertain:0,untranslated:0}});
  j.imageGlossary=activeGlossary(j);j.imageSections=mode==='ordinary'?Array.from({length:page-1},(_,i)=>stub(i+1)):[];
  $('page-step').checked=true;
  let consumed=0;const prefetch={take:async p=>{if(p!==page||consumed++)throw Error('unexpected focused source');return scoped;},close:async()=>{}};
  const focus=await translateImages(j,prefetch,mode==='sop'?{focusPage:page}:{});
  const appSection=mode==='sop'?focus:j.imageSections[page-1];
  if(consumed!==1||!appSection||j.missedImageSourcePending?.size)throw Error('product source section held');
  for(const e of expected){const i=appSection.lines.indexOf(e.source),r=appSection.imageSourceReadings?.find(x=>x.i===i);if(i<0||appSection.result[i]!==e.target||appSection.semanticOnly?.[i]!==true||r?.owner!==e.rgbaSHA||JSON.stringify(r.box)!==JSON.stringify(e.sourceReadingBox)||appSection.labelBoxes?.some(x=>x.i===i))throw Error('product source-only row held');}
  let workspace=null,oldSections=null;
  if(mode==='ordinary'){
   // Old snapshot regression fixture: actual original file, real unrelated
   // OCR source retained with a distinct user-draft marker; affected exact
   // rows are absent as proved by the prior current OCR artifacts.
   const local=j.doc.sections[page-1].units.map(u=>u.text),terms=termsFor(j,activeGlossary(j)),draft='既有測試草稿（保留）';
   const prior=observed.labels.find(x=>readBoundMissedImageSource(x)===null&&!sourceConflictFor(x.text,j.docConsumables,terms)&&refreshApprovedDomainReading(x.text,draft,local)===draft);
   const section=(p)=>({label:'PDF 第 '+p+' 頁 · 圖片辨識待校（0 段）',lines:[noConfirmedImageText],result:['既有第 '+p+' 頁圖文狀態（保留）'],review:true,caution:false,imageReview:{images:0,labels:0,uncertain:0,untranslated:0}});
   oldSections=j.doc.sections.map((_,i)=>section(i+1));
   if(prior){oldSections[page-1]={label:'PDF 第 '+page+' 頁 · 圖片辨識待校（1 段）',lines:[prior.text],result:[draft],review:true,caution:false,imageReview:{images:observed.imageCount,labels:1,uncertain:0,untranslated:0},...(prior.box&&prior.figure?{labelBoxes:[{i:0,box:prior.box,figure:prior.figure}]}:{})};}
   else oldSections[page-1].imageReview.images=observed.imageCount;
   const a=await makeWorkspace([{file:j.file,sections:[],glossary:'',imageSections:oldSections,imageGlossary:activeGlossary(j),repairs:[]}],document.getElementById('terms').value,lastPreset);
   const b=new Uint8Array(await a.arrayBuffer());let raw='';for(let i=0;i<b.length;i+=8192)raw+=String.fromCharCode(...b.subarray(i,i+8192));workspace=btoa(raw);
  }
  return {bound,scans,mode,productSectionApplied:true,productSectionScopedBoundRowsOnly:true,workspace,oldSections,edition:j.doc.fileDigest,providerSession:!!session,paintAccepted:0};
 };
 window.__ownerReadRestored=async function(expected,oldSections){
  const j=current??jobs[0],p=expected[0].page;if(!j?.doc||j.doc.fileDigest!==expected[0].edition||j.imageSections.length!==oldSections.length||j.missedImageSourcePending?.size)throw Error('saved affected revalidation held');
  const old=oldSections[p-1],now=j.imageSections[p-1];for(let i=0;i<oldSections.length;i++)if(i!==p-1&&JSON.stringify(j.imageSections[i])!==JSON.stringify(oldSections[i]))throw Error('unaffected page changed');
  for(const r of expected){const hits=now.lines.flatMap((s,i)=>s===r.source?[i]:[]);if(hits.length!==1||now.result[hits[0]]!==r.target||now.semanticOnly?.[hits[0]]!==true||!now.imageSourceReadings?.some(x=>x.i===hits[0]&&x.owner===r.rgbaSHA&&JSON.stringify(x.box)===JSON.stringify(r.sourceReadingBox))||now.labelBoxes?.some(x=>x.i===hits[0]))throw Error('saved source not corrected');}
  if(old.imageReview.labels){if(now.lines[0]!==old.lines[0]||now.result[0]!==old.result[0]||JSON.stringify(now.labelBoxes)!==JSON.stringify(old.labelBoxes))throw Error('existing saved reading changed');}
  const prior=JSON.stringify(now),again=await revalidateMissedImageSavedSection(j,p,now);if(JSON.stringify(again)!==prior)throw Error('repeat not idempotent');
  return {savedSourceRevalidated:true,unaffectedPages:oldSections.length-1,oldDraftPreserved:!!old.imageReview.labels,repeatIdempotent:true,providerSession:!!session,paintAccepted:0};
 };
 `;
 const b=await build({stdin:{contents:script+'\n'+hook,resolveDir:resolve('src'),sourcefile:'app-owner-source-test.mjs'},bundle:true,write:false,minify:true,format:'iife',platform:'browser',loader:{'.wasm':'binary'},define:{__LITE__:'false','import.meta.url':'location.href'},target:'chrome138',legalComments:'inline'});let shell=await readFile(resolve('src/shell.html'),'utf8');shell=shell.replace('@@REPEAT_BUILD@@',h(b.outputFiles[0].contents)).replace('@@REPEAT_LEGACY@@','owner-source-test').replace('@@APP@@',()=>guard(b.outputFiles[0].text));
 let embedded='';for(const [name,pin]of Object.entries(assets)){const data=await readFile(resolve('model-cache/ocr/'+name));assert.equal(h(data),pin);if(name==='frontend.js')embedded+='<script>'+guard(data.toString('utf8'))+'</script>';else embedded+='<script type="application/octet-stream" data-ocr="'+name+'">'+(name==='eng.gz'?data:gzipSync(data,{level:9})).toString('base64')+'</script>';}
 shell=shell.replace('@@ASSETS@@',()=>embedded);const sop=shell.replace('<html lang="zh-Hant">','<html lang="zh-Hant" data-sop-full-bridge="v1">');
 server=createServer((req,res)=>{if(req.url==='/'||req.url==='/sop'){res.setHeader('content-type','text/html');res.end(req.url==='/sop'?sop:shell);}else{res.statusCode=404;res.end();}});server.listen(0,'127.0.0.1');await once(server,'listening');const origin='http://127.0.0.1:'+server.address().port;
 browser=await chromium.launch({headless:true,args:['--disable-background-networking','--disable-component-update']});const results=[];
 const open=async(mode)=>{const context=await browser.newContext({acceptDownloads:true,viewport:{width:1200,height:800}});let remote=0;await context.route('**/*',route=>{const u=route.request().url();if(u.startsWith(origin+'/')||u.startsWith('blob:')||u.startsWith('data:'))return route.continue();remote++;return route.abort();});const page=await context.newPage();await page.goto(origin+(mode==='sop'?'/sop':'/'),{timeout:60000});await page.waitForFunction(()=>typeof window.__ownerReadImageRepair==='function');return {context,page,remote:()=>remote};};
 for(const [doc,bytes]of fixtures){const expected=anchor.rows.filter(r=>r.doc===doc);
  stage='actual-ordinary-source';const o=await open('ordinary');let fresh;try{
   await o.page.locator('#auto-start').evaluate(el=>el.checked=false);await o.page.locator('#file').setInputFiles({name:doc+'.pdf',mimeType:'application/pdf',buffer:bytes});await o.page.waitForFunction(()=>document.getElementById('status').textContent.includes('讀到')||document.getElementById('status').dataset.bad==='true',null,{timeout:60000});
   fresh=await o.page.evaluate(expected=>window.__ownerReadImageRepair(expected,'ordinary'),expected);assert.equal(fresh.scans,1);assert(fresh.productSectionApplied&&fresh.productSectionScopedBoundRowsOnly);assert.equal(fresh.providerSession,false);assert.equal(o.remote(),0);assert.equal(fresh.bound.length,expected.length);assert(fresh.workspace&&fresh.oldSections);
  }finally{await o.context.close();}
  stage='actual-saved-reopen';const saved=await open('ordinary');let restored;try{await saved.page.locator('#workspace-open').setInputFiles({name:'owner-old-image-source.paperflow',mimeType:'application/octet-stream',buffer:Buffer.from(fresh.workspace,'base64')});await saved.page.waitForFunction(()=>document.getElementById('status').textContent.includes('已讀回')||document.getElementById('status').dataset.bad==='true',null,{timeout:60000});
   restored=await saved.page.evaluate(({expected,oldSections})=>window.__ownerReadRestored(expected,oldSections),{expected,oldSections:fresh.oldSections});assert(restored.savedSourceRevalidated&&restored.repeatIdempotent);assert.equal(restored.providerSession,false);assert.equal(saved.remote(),0);
  }finally{await saved.context.close();}
  stage='actual-sop-source-focus';const s=await open('sop');let sopResult;try{
   await s.page.locator('#auto-start').evaluate(el=>el.checked=false);await s.page.locator('#file').setInputFiles({name:doc+'.pdf',mimeType:'application/pdf',buffer:bytes});await s.page.waitForFunction(()=>document.getElementById('status').textContent.includes('讀到')||document.getElementById('status').dataset.bad==='true',null,{timeout:60000});
   sopResult=await s.page.evaluate(expected=>window.__ownerReadImageRepair(expected,'sop'),expected);assert.equal(sopResult.scans,1);assert(sopResult.productSectionApplied&&sopResult.productSectionScopedBoundRowsOnly);assert.equal(sopResult.providerSession,false);assert.equal(s.remote(),0);assert.deepEqual(sopResult.bound,fresh.bound);
  }finally{await s.context.close();}
  results.push({document:doc,page:expected[0].page,sourceCount:expected.length,fresh: fresh.bound,savedReopen:restored,sopFocusedSource: true,actualAppProductSectionApplied:true,productSectionScopedBoundRowsOnly:true,actualAppSourceBundle:true,actualSopParentHandshake:false,providerCalls:0,networkEscapes:0,paintAccepted:0});
 }
 const proof={schema:'owner-reviewed-image-missed4-actual-package-source-proof-v1',anchorSHA:h(ab),patchSHA:h(pb),newSourceRows:4,sourceOnly:true,providerCalls:0,newTransport:0,visualAccepted:0,results};const folder=await mkdtemp(join(process.env.RUNNER_TEMP,'image-missed4-source-')),f=join(folder,'image-missed4-actual-package-source-proof.json');await writeFile(f,JSON.stringify(proof)+'\n',{mode:0o600});if(process.env.GITHUB_OUTPUT)await appendFile(process.env.GITHUB_OUTPUT,'receipt_ready=true\nreceipt_path='+f+'\n');console.log(JSON.stringify({stage:'exact-source-verified',rows:4,affectedPages:3,fresh:true,savedReopen:true,sopFocusedSource:true,providerCalls:0,paintAccepted:0}));
}catch{console.error(JSON.stringify({stage,expected:'exact affected original source rows through fresh ordinary app, saved reopen and SOP focus source',actual:'held'}));process.exitCode=1;}finally{await browser?.close().catch(()=>{});if(server)await new Promise(resolve=>server.close(resolve));}
