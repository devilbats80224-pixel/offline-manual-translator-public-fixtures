import assert from 'node:assert/strict';
import {readFile,writeFile,stat,mkdir} from 'node:fs/promises';
import {createReadStream} from 'node:fs';
import {createServer} from 'node:http';
import {once} from 'node:events';
import {createHash} from 'node:crypto';
import {build} from 'esbuild';
import {chromium} from '@playwright/test';
import {PDFDocument,StandardFonts} from 'pdf-lib';
const packagePath=process.argv[2],output=process.argv[3];
assert.ok(packagePath&&output);
const H=b=>createHash('sha256').update(b).digest('hex');
assert.equal(H(await readFile(packagePath)),'7f701a89e0bdc6437d7c8d2cb611617e29e464637147e96e981870753cbce2ef');
const module=await build({stdin:{resolveDir:process.cwd(),contents:`

 import {openLayout} from './src/layout.mjs';
 import {openOCR} from './src/ocr-engine.mjs';
 import {waitForPackedOCR} from './src/embedded-ocr-package.mjs';
 import {prepareGraphicDraftPreviewWithReason,bindGraphicDraftPreview,readGraphicDraftPreview,graphicDraftInwardHostFrame} from './src/graphic-draft-preview.mjs';
 globalThis.__currentSyntheticSourceProbe=async encoded=>{
  const bytes=Uint8Array.from(atob(encoded),x=>x.charCodeAt(0));await waitForPackedOCR();
  const doc=await openLayout(new File([bytes],'fresh-computer-private-marker.pdf',{type:'application/pdf'}),()=>{},{allowOcr:true,identify:true});let ocr;const canvases=[];
  try{
   ocr=await openOCR();let labels=null;await doc.scanIllustrations((c,mode)=>ocr.recognize(c,mode),1,1,(_p,data)=>{labels=data.labels;},()=>false);
   const found=labels?.filter(x=>/^DEGAS HEATER$/iu.test(x.text.trim()))??[];if(found.length!==1)throw Error('actual current OCR exact graphic owner');
   const entry=found[0],sections=doc.sections,section=sections[0],digest=doc.fileDigest,refs=labels.slice();
   const current=()=>doc.sections===sections&&sections[0]===section&&doc.fileDigest===digest&&refs.length===labels.length&&refs.every((x,i)=>labels[i]===x)&&labels.includes(entry);
   // The exact approved glossary label is already independently known; no
   // translation model or unrelated body changes are needed for this visual
   // test of the actual original-position graphic owner transaction.
   const draft=prepareGraphicDraftPreviewWithReason({entry,draft:{text:'除氣加熱器'},labels,ordinal:0,maintenance:false,current});
   if(!draft.token)throw Error('actual current graphic draft '+draft.reason);
   const token=draft.token,note={lines:[entry.text],result:['除氣加熱器'],unresolved:[false]};
   if(!bindGraphicDraftPreview(note,[token])||!readGraphicDraftPreview(note)?.current())throw Error('actual current graphic lease');
   const make=()=>document.createElement('canvas');canvases.push(make(),make());
   const output=await doc.export([note],[],1,canvases,{nativeScopedPreview:true,nativeExplicitSave:false,nativeReviewedCurrent:current});
   if(!output?.direct||output.blob!==null||!current()||!readGraphicDraftPreview(note)?.current())throw Error('actual direct Preview current');
   const placement=output.layout.find(r=>r.state==='ocr-image-text-replaced'&&r.previewDraft===true&&r.source===entry.text&&r.translation==='除氣加熱器');
   const boundary=output.layout.find(r=>r.kind==='graphic-preview-draft-boundary');
   if(!placement||placement.semanticApproved!==false||placement.saveVerified!==false||boundary?.binding?.binding!=='bound'||boundary.binding.lease!=='current'||boundary.attempts?.length!==1||boundary.attempts[0].reason!=='placed')throw Error('actual mounted graphic not replaced '+JSON.stringify(boundary??null));
   const [before,after]=canvases,w=before.width,h=before.height;
   if(w!==900||h!==648||after.width!==w||after.height!==h)throw Error('same actual source page dimensions');
   const viewport=section.view.clone({scale:1.8}),tight=graphicDraftInwardHostFrame(token.frame,token.box,viewport);
   if(!tight||tight.pixel.join(',')!=='115,376,480,415')throw Error('same actual exact source region '+JSON.stringify(tight?.pixel));
   const a=before.getContext('2d',{willReadFrequently:true}).getImageData(0,0,w,h).data,b=after.getContext('2d',{willReadFrequently:true}).getImageData(0,0,w,h).data;
   const [l,t,r,z]=tight.pixel;let changed=0,removed=0,added=0,sourceInk=0,targetInk=0,exteriorChanged=0;
   for(let y=0;y<h;y++)for(let x=0;x<w;x++){const i=(y*w+x)*4,inside=x>=l&&x<r&&y>=t&&y<z,diff=[0,1,2,3].some(k=>a[i+k]!==b[i+k]);
    if(diff){changed++;if(!inside)exteriorChanged++;}
    if(inside){const old=a[i]+a[i+1]+a[i+2]<510,now=b[i]+b[i+1]+b[i+2]<510;sourceInk+=Number(old);targetInk+=Number(now);removed+=Number(old&&!now);added+=Number(!old&&now);}
   }
   if(sourceInk!==4085||removed<=0||added<=0||changed<=0||exteriorChanged!==0)throw Error('actual full mounted replacement mismatch '+JSON.stringify({sourceInk,targetInk,removed,added,changed,exteriorChanged}));
   // Mount the actual product-generated full source and target canvases;
   // no screenshot recreation from text or independent drawn substitute.
   const pane=document.createElement('div');pane.id='actual-mounted-graphic-result';pane.style.cssText='display:flex;gap:16px;background:#fff;align-items:flex-start';
   for(const [c,caption] of [[before,'原圖'],[after,'圖字原位翻譯']]){const col=document.createElement('div'),label=document.createElement('div');label.textContent=caption;label.style.cssText='font:18px sans-serif;color:#243040;padding:6px';col.append(label,c);pane.append(col);}
   document.body.replaceChildren(pane);before.id='pdf-compare-before';after.id='pdf-compare-after';
   const pair=Object.assign(document.createElement('canvas'),{width:w*2+28,height:h+38}),g=pair.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,pair.width,pair.height);g.fillStyle='#20252b';g.font='18px "Noto Sans CJK TC",sans-serif';g.fillText('原圖',4,22);g.fillText('圖字原位翻譯',w+24,22);g.drawImage(before,4,30);g.drawImage(after,w+24,30);
   return {sourceInk,targetInk,removed,added,changed,exteriorChanged,width:w,height:h,sourceMask:placement.sourceMaskPixels,actualMounted:true,lease:'current',saveVerified:false,semanticApproved:false,before:before.toDataURL('image/png'),after:after.toDataURL('image/png'),comparison:pair.toDataURL('image/png')};
  }finally{await ocr?.close();await doc.closeComparison?.();}
 };
 `},bundle:true,write:false,format:'iife',platform:'browser',loader:{'.wasm':'binary'},define:{__LITE__:'false',__MOZILLA_ENGINE__:'true',__NATIVE_PDF_OPAQUE_REVIEW__:'true',__NATIVE_PDF_WORKER_VERSION__:'""',__ANCHOR_ENGINE__:'""','import.meta.url':'location.href'},target:'chrome138',legalComments:'none'});
assert.equal(module.outputFiles.length,1);
const size=(await stat(packagePath)).size,server=createServer((req,res)=>{if(req.method==='GET'&&req.url==='/'){res.writeHead(200,{'Content-Type':'text/html; charset=utf-8','Content-Length':size});createReadStream(packagePath).pipe(res);}else res.writeHead(404).end();});
let browser;try{
 const listening=once(server,'listening');server.listen(0,'127.0.0.1');await listening;const url='http://127.0.0.1:'+server.address().port+'/';
 browser=await chromium.launch({headless:true,args:['--disable-background-networking','--disable-component-update','--disable-sync']});const context=await browser.newContext({serviceWorkers:'block'});
 const outward=[];await context.route(/^https?:/u,r=>{const req=r.request();if(req.method()==='GET'&&req.url()===url&&req.isNavigationRequest())return r.continue();outward.push(new URL(req.url()).origin);return r.abort();});
 const page=await context.newPage();assert.ok((await page.goto(url,{timeout:90000})).ok());
 const bmp=await page.evaluate(()=>{const c=document.createElement('canvas');c.width=1000;c.height=180;const g=c.getContext('2d');g.fillStyle='white';g.fillRect(0,0,c.width,c.height);g.fillStyle='black';g.font='64px sans-serif';g.fillText('DEGAS HEATER',45,104);return c.toDataURL('image/png').split(',')[1];});
 const pdf=await PDFDocument.create(),font=await pdf.embedFont(StandardFonts.Helvetica),image=await pdf.embedPng(Buffer.from(bmp,'base64')),pg=pdf.addPage([500,360]);
 pg.drawText('Through-Glass Via',{x:50,y:340,size:10,font});pg.drawText('Flexible Copper Clad Laminate',{x:50,y:322,size:10,font});pg.drawText('Coil',{x:50,y:300,size:18,font});pg.drawText('Vacuum pressure gauge',{x:50,y:263,size:11,font});pg.drawText('Stylus XY Position',{x:50,y:267,size:12,font});pg.drawText('Concentrate on scrubbing only the top portion of chamber walls (the areas above heater)',{x:50,y:230,size:9,font});pg.drawText('Pull the ScrubPAD across the UltraSOLV Sponge in one direction to remove residue from the pad.',{x:50,y:202,size:8,font});pg.drawText('Plasma etch endpoint monitoring',{x:50,y:181,size:10,font});pg.drawText('Polishing pad conditioning',{x:50,y:36,size:10,font});pg.drawImage(image,{x:45,y:100,width:410,height:74});
 const input=await pdf.save();await page.addScriptTag({content:module.outputFiles[0].text});

 const result=await page.evaluate(b=>globalThis.__currentSyntheticSourceProbe(b),Buffer.from(input).toString('base64'));
 assert.deepEqual(outward,[]);assert.equal(result.actualMounted,true);assert.equal(result.exteriorChanged,0);assert.equal(result.sourceInk,4085);
 await mkdir(output,{recursive:false});const hashes={};
 for(const key of ['before','after','comparison']){const p=Buffer.from(result[key].split(',')[1],'base64');assert.equal(p.subarray(1,4).toString(),'PNG');await writeFile(output+'/'+key+'.png',p,{flag:'wx'});hashes[key]=H(p);delete result[key];}
 await writeFile(output+'/receipt.json',JSON.stringify({...result,hashes})+'\n',{flag:'wx'});
 console.log(JSON.stringify({actualMountedSyntheticGraphic:result,hashes}));
}finally{await browser?.close();if(server.listening){const done=once(server,'close');server.close();server.closeAllConnections();await done;}}
