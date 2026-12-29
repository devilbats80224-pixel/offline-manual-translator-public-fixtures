// Source-free actual 13 current independent raster owners on the exact
// retained packed OCR package. Prior/current layout use the same generated
// source; every actual physical delta is proved, not a candidate count.
import assert from 'node:assert/strict';
import {readFile,stat} from 'node:fs/promises';
import {createReadStream} from 'node:fs';
import {createServer} from 'node:http';
import {once} from 'node:events';
import {createHash} from 'node:crypto';
import {build} from 'esbuild';
import {chromium} from '@playwright/test';
import {PDFDocument,StandardFonts} from 'pdf-lib';
import path from 'node:path';
const packagePath=process.argv[2];
assert.ok(packagePath&&process.argv.length===3);
const H=b=>createHash('sha256').update(b).digest('hex');
assert.equal(H(await readFile(packagePath)),'a29819748a8e82741d9887dc0aa9b90a66c51ae232969cec62dcd48eb8b14d01');
const prior=await readFile('test/current-graphic-budget-prior-layout.mjs','utf8');
const probe=`
 import {openLayout} from './src/layout.mjs';
 import {openOCR} from './src/ocr-engine.mjs';
 import {waitForPackedOCR} from './src/embedded-ocr-package.mjs';
 import {prepareGraphicDraftPreviewWithReason,bindGraphicDraftPreview,readGraphicDraftPreview,graphicDraftInwardHostFrame} from './src/graphic-draft-preview.mjs';
 globalThis.__currentGraphicBudgetProbe=async encoded=>{
  const bytes=Uint8Array.from(atob(encoded),x=>x.charCodeAt(0));await waitForPackedOCR();
  const doc=await openLayout(new File([bytes],'source-free-thirteen-independent-graphics.pdf',{type:'application/pdf'}),()=>{},{allowOcr:true,identify:true});let ocr;
  try{
   ocr=await openOCR();let labels=null;await doc.scanIllustrations((c,mode)=>ocr.recognize(c,mode),1,1,(_p,data)=>{labels=data.labels;},()=>false);
   const found=(labels?.filter(x=>/^DEGAS HEATER$/iu.test(x.text.trim()))??[]).sort((a,b)=>b.box?.[3]-a.box?.[3]||a.box?.[0]-b.box?.[0]);
   if(found.length!==13||found.some(x=>!Array.isArray(x.box)||!Array.isArray(x.figure)||x.kind!=='label'||x.readingOnly===true)||new Set(found.map(x=>JSON.stringify(x.figure))).size!==13)throw Error('actual independent OCR owner count '+JSON.stringify({count:found.length,labels:labels?.length??0,bound:found.filter(x=>Array.isArray(x.box)&&Array.isArray(x.figure)).length}));
   const section=doc.sections[0],sections=doc.sections,digest=doc.fileDigest,refs=labels.slice(),target='除氣加熱器';
   const current=()=>doc.sections===sections&&sections[0]===section&&doc.fileDigest===digest&&refs.length===labels.length&&refs.every((x,i)=>labels[i]===x)&&found.every(x=>labels.includes(x));
   const tokens=found.map((entry,ordinal)=>{const q=prepareGraphicDraftPreviewWithReason({entry,draft:{text:target},labels,ordinal,maintenance:false,current});if(!q.token)throw Error('actual private graphic draft held at '+ordinal+' '+q.reason);return q.token;});
   const notes={lines:found.map(x=>x.text),result:found.map(()=>target),unresolved:found.map(()=>false)};
   if(!bindGraphicDraftPreview(notes,tokens)||!readGraphicDraftPreview(notes)?.current())throw Error('actual thirteen bound graphic lease');
   const before=document.createElement('canvas'),after=document.createElement('canvas');
   const output=await doc.export([notes],[],1,[before,after],{nativeScopedPreview:true,nativeExplicitSave:false,nativeReviewedCurrent:current});
   if(!output?.direct||output.blob!==null||!current()||!readGraphicDraftPreview(notes)?.current())throw Error('actual direct Preview owner current');
   const boundary=output.layout.find(r=>r.kind==='graphic-preview-draft-boundary');
   if(boundary?.binding?.binding!=='bound'||boundary.binding.lease!=='current'||boundary.binding.ordinals.length!==13||boundary.attempts?.length!==13)throw Error('actual 13 owner attempts missing');
   const scale=Math.min(1.8,1200/Math.max(section.view.width,section.view.height)),viewport=section.view.clone({scale}),W=before.width,H=before.height;
   if(W!==Math.ceil(viewport.width)||H!==Math.ceil(viewport.height)||after.width!==W||after.height!==H)throw Error('actual matching preview dimensions');
   const regions=tokens.map(t=>graphicDraftInwardHostFrame(t.frame,t.box,viewport)?.pixel);
   const overlap=(a,b)=>a[0]<b[2]&&a[2]>b[0]&&a[1]<b[3]&&a[3]>b[1];
   if(regions.some((r,i)=>!r||r[0]<0||r[1]<0||r[2]>W||r[3]>H||regions.some((q,j)=>i!==j&&q&&overlap(r,q))))throw Error('independent exact host regions must not overlap');
   const a=before.getContext('2d',{willReadFrequently:true}).getImageData(0,0,W,H).data,b=after.getContext('2d',{willReadFrequently:true}).getImageData(0,0,W,H).data;
   // An actual same-phase control, not a predicted optical success:
   // compare paired left/right source ROI bytes and exact host displacement.
   const paired=[];
   for(let j=1;j<regions.length;j+=2){
    const p=regions[j-1],q=regions[j],delta=q.map((x,i)=>x-p[i]),rw=p[2]-p[0],rh=p[3]-p[1];
    if(delta.some((x,i)=>x!==(i%2?60:600)))throw Error('paired actual host ROI transform mismatch '+JSON.stringify({pair:j,delta}));
    let exact=true;for(let yy=0;yy<rh&&exact;yy++){const S=((p[1]+yy)*W+p[0])*4,T=((q[1]+yy)*W+q[0])*4;if(!a.subarray(S,S+rw*4).every((x,i)=>x===a[T+i]))exact=false;}
    if(!exact)throw Error('paired actual host ROI source bytes differ '+j);
    paired.push({left:j,right:j+1,dx:600,dy:60,pixels:rw*rh,equal:true});
   }
   const owners=regions.map((r,i)=>({ordinal:i+1,sourceInk:0,removed:0,added:0,changed:0,reason:null,mask:null,backdrop:null}));let exteriorChanged=0;
   for(let y=0;y<H;y++)for(let x=0;x<W;x++){const i=(y*W+x)*4,n=regions.findIndex(r=>x>=r[0]&&x<r[2]&&y>=r[1]&&y<r[3]),diff=[0,1,2,3].some(k=>a[i+k]!==b[i+k]);if(n<0){exteriorChanged+=Number(diff);continue;}const old=a[i]+a[i+1]+a[i+2]<510,now=b[i]+b[i+1]+b[i+2]<510,o=owners[n];o.sourceInk+=Number(old);o.removed+=Number(old&&!now);o.added+=Number(!old&&now);o.changed+=Number(diff);}
   for(const o of owners){const at=boundary.attempts.filter(x=>x.ordinal===o.ordinal);if(at.length!==1)throw Error('each current ordinal independent receipt');o.reason=at[0].reason;o.backdrop=at[0].backdrop??null;o.mask=at[0].sourceMask?.pixels??null;
    const placements=output.layout.filter(r=>r.state==='ocr-image-text-replaced'&&r.previewDraft===true&&r.source===found[o.ordinal-1].text&&r.translation===target&&Array.isArray(r.sourceBox)&&r.sourceBox.length===4&&r.sourceBox.every((v,k)=>v===tokens[o.ordinal-1].box[k]));
    if(o.reason==='placed'&&(placements.length!==1||placements[0].semanticApproved!==false||placements[0].saveVerified!==false||o.sourceInk<=0||o.removed<=0||o.added<=0||o.changed<=0))throw Error('independent owner pixel/receipt mismatch '+o.ordinal);
    if(o.reason!=='placed'&&(placements.length||o.changed!==0))throw Error('held owner pixels changed '+o.ordinal);
   }
   if(exteriorChanged!==0||!current()||!readGraphicDraftPreview(notes)?.current())throw Error('protected actual exterior or current lease drift');
   const hash=async b=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',b)),x=>x.toString(16).padStart(2,'0')).join('');
   // Mount the actual product generated pair, not a recreated screenshot.
   const pane=document.createElement('div');pane.style.display='flex';pane.append(before,after);document.body.replaceChildren(pane);
   return {width:W,height:H,beforeSHA:await hash(a),afterSHA:await hash(b),ownerCount:owners.length,paired,owners,exteriorChanged,actualMounted:true,lease:'current',saveVerified:false,semanticApproved:false};
  }finally{await ocr?.close();await doc.closeComparison?.();}
 };
 `;
const moduleFor=async old=>{const result=await build({stdin:{resolveDir:process.cwd(),contents:probe},bundle:true,write:false,format:'iife',platform:'browser',loader:{'.wasm':'binary'},define:{__LITE__:'false',__MOZILLA_ENGINE__:'true',__NATIVE_PDF_OPAQUE_REVIEW__:'true',__NATIVE_PDF_WORKER_VERSION__:'""',__ANCHOR_ENGINE__:'""','import.meta.url':'location.href'},target:'chrome138',legalComments:'none',...(old?{plugins:[{name:'exact-prior-layout',setup(b){b.onLoad({filter:/[/\\]src[/\\]layout\.mjs$/},()=>({contents:prior,loader:'js',resolveDir:path.resolve('src')}));}}]}:{})});assert.equal(result.outputFiles.length,1);return result.outputFiles[0].text;};
const size=(await stat(packagePath)).size,server=createServer((req,res)=>{if(req.method==='GET'&&req.url==='/'){res.writeHead(200,{'Content-Type':'text/html; charset=utf-8','Content-Length':size});createReadStream(packagePath).pipe(res);}else res.writeHead(404).end();});
let browser;
try{
 const listening=once(server,'listening');server.listen(0,'127.0.0.1');await listening;const url='http://127.0.0.1:'+server.address().port+'/';
 browser=await chromium.launch({headless:true,args:['--disable-background-networking','--disable-component-update','--disable-sync']});
 let generated=null;
 const run=async old=>{
  const context=await browser.newContext({serviceWorkers:'block',acceptDownloads:false});let outward=0,pageErrors=0;
  try{
   await context.route(/^https?:/u,r=>{const req=r.request();if(req.method()==='GET'&&req.url()===url&&req.isNavigationRequest())return r.continue();outward++;return r.abort();});
   await context.routeWebSocket('**/*',async ws=>{outward++;await ws.close()});
   const page=await context.newPage();page.on('pageerror',()=>pageErrors++);assert.ok((await page.goto(url,{timeout:90000})).ok());
   if(!generated){
    const images=await page.evaluate(()=>Array.from({length:13},(_,i)=>{const c=document.createElement('canvas');c.width=1000;c.height=180;const g=c.getContext('2d');g.fillStyle='white';g.fillRect(0,0,c.width,c.height);g.fillStyle='black';g.font='64px sans-serif';g.fillText('DEGAS HEATER',45,104);g.fillStyle='rgb('+String(240+i)+','+String(240+i)+','+String(240+i)+')';g.fillRect(990,170,2,2);return c.toDataURL('image/png').split(',')[1];}));
    const pdf=await PDFDocument.create(),font=await pdf.embedFont(StandardFonts.Helvetica),pg=pdf.addPage([760,720]);
    pg.drawText('Synthetic independent graphic labels',{x:30,y:700,size:10,font});pg.drawText('End of invented source page',{x:30,y:16,size:10,font});
    for(const [i,bmp] of images.entries()){const x=i<7?30:410,y=i<7?600-i*90:562-(i-7)*90,image=await pdf.embedPng(Buffer.from(bmp,'base64'));pg.drawImage(image,{x,y,width:340,height:61.2});}
    generated=Buffer.from(await pdf.save());
   }
   await page.addScriptTag({content:await moduleFor(old)});
   const result=await page.evaluate(b=>globalThis.__currentGraphicBudgetProbe(b),generated.toString('base64'));
   assert.equal(outward,0);assert.equal(pageErrors,0);assert.equal(result.ownerCount,13);assert.equal(result.actualMounted,true);assert.equal(result.exteriorChanged,0);assert.equal(result.paired.length,6);assert.ok(result.paired.every(x=>x.equal===true));
   return {...result,outward,pageErrors};
  }finally{await context.close();}
 };
 const old=await run(true),painted=old.owners.filter(o=>o.reason==='placed');
 console.log(JSON.stringify({schema:'graphic-current-owner-painted-budget-prior-v1',...old,syntheticSourceSHA:H(generated)}));
 assert.equal(painted.length,12,'prior must paint 12 independently current owners before known legacy cap');assert.equal(old.owners.filter(o=>o.reason==='budget-deferred').length,1,'prior actual 13th budget deferred');
 const current=await run(false);
 console.log(JSON.stringify({schema:'graphic-current-owner-painted-budget-current-v1',...current,syntheticSourceSHA:H(generated)}));
 assert.equal(current.beforeSHA,old.beforeSHA,'same actual original raster pixels');assert.equal(current.owners.filter(o=>o.reason==='placed').length,13,'every current private owner physically placed');assert.equal(current.owners.filter(o=>o.reason==='budget-deferred').length,0);
 assert.equal(current.saveVerified,false);assert.equal(current.semanticApproved,false);
}finally{await browser?.close();if(server.listening){const done=once(server,'close');server.close();server.closeAllConnections();await done;}}
