import assert from 'node:assert/strict';
import {readFile,writeFile,mkdir} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {build} from 'esbuild';
import {chromium} from '@playwright/test';
import {PDFDocument} from 'pdf-lib';
const sourcePath=process.argv[2],out=process.argv[3],H=b=>createHash('sha256').update(b).digest('hex');
const raw=await readFile(sourcePath);assert.equal(H(raw),'a174b6ea57c7b32c5dad2ec020ef205b31b28cb90a4533a452d1c157fa5ffef7');
const receipt=JSON.parse(raw);assert.equal(receipt.schema,'current-synthetic-raster-component-v1');assert.equal(receipt.planes.host.sourceInk,4085);assert.equal(receipt.planes.high.variedReason,'connected-foreign');assert.equal(receipt.planes.host.varied,true);
for(const [name,expected] of [['high','f5d11856210de7564ff9634997bcf203615ba12b3c4608c11c86c1870f8b7d1b'],['host','ca40745abcea6b3ab9ecf4184909d3d9b98dada11a9a59c35f37d109d55c38ef']]){
 const p=receipt.planes[name],rgba=Buffer.from(p.rgba,'base64');assert.equal(rgba.length,p.width*p.height*4);assert.equal(H(rgba),expected);
}
const code=await build({stdin:{resolveDir:process.cwd(),contents:`
 import {pdfjs} from './src/read.mjs';
 import {WorkerMessageHandler} from 'pdfjs-dist/legacy/build/pdf.worker.mjs';
 import {graphicDraftInwardHostFrame} from './src/graphic-draft-preview.mjs';
 import {proveOwnedGraphicMaskForPreview,proveOwnedGraphicMaskPair,composeOwnedTightGraphicTarget} from './src/ocr-flat-label-layout.mjs';
 globalThis.pdfjsWorker={WorkerMessageHandler};
 const bytes=s=>new Uint8ClampedArray(Uint8Array.from(atob(s),x=>x.charCodeAt(0)));
 const fail=m=>{throw Error(m);};
 globalThis.__actualRetainedRasterPair=async({receipt,blank})=>{
  const task=pdfjs.getDocument({data:Uint8Array.from(atob(blank),x=>x.charCodeAt(0)),isEvalSupported:false,useSystemFonts:true});
  const doc=await task.promise,p=await doc.getPage(1);
  try{
   const highView=p.getViewport({scale:2.7}),hostView=p.getViewport({scale:1.8}),box=receipt.box,rect=receipt.rect;
   const sx=(box[2]-box[0])/rect.w,sy=(box[3]-box[1])/rect.h;
   const words=receipt.sourceWordRects.map(rr=>[box[0]+(rr[0]-rect.x)*sx,box[3]-(rr[3]-rect.y)*sy,box[0]+(rr[2]-rect.x)*sx,box[3]-(rr[1]-rect.y)*sy].map((v,i)=>i<2?Math.max(box[i],v):Math.min(box[i],v)));
   const tight=graphicDraftInwardHostFrame(receipt.frame,box,hostView);if(!tight)fail('actual source frame');
   const asPlane=(name,view)=>{const r=receipt.planes[name];return {args:{pixels:bytes(r.rgba),width:r.width,height:r.height,frame:r.frame.slice(),source:r.source.slice(),words:r.words.map(q=>q.slice())},origin:r.halo.slice(0,2),view};};
   const high=asPlane('high',highView),host=asPlane('host',hostView),originalHigh=high.args.pixels.slice(),originalHost=host.args.pixels.slice();
   const current=()=>originalHigh.every((v,i)=>v===high.args.pixels[i])&&originalHost.every((v,i)=>v===host.args.pixels[i]);
   const args={high,host,sourceBox:box,wordBoxes:words,frameBox:tight.rect,current};
   const oldHigh=proveOwnedGraphicMaskForPreview(high.args),oldHost=proveOwnedGraphicMaskForPreview(host.args);
   if(oldHigh.value||oldHigh.refusal!=='connected-foreign'||!oldHost.value)fail('actual old source failure not reproduced');
   const next=proveOwnedGraphicMaskPair(args);
   if(!next?.host.value||!next?.high.value)fail('actual paired source proof '+(next?.high?.refusal??'pair-current')+' high '+JSON.stringify(high.args.frame)+' host '+JSON.stringify(host.args.frame)+' tight '+JSON.stringify(tight.pixel));
   const make=(w,h)=>Object.assign(document.createElement('canvas'),{width:w,height:h});
   const composed=composeOwnedTightGraphicTarget({host:next.host.value,translation:receipt.targetText,createCanvas:make,current});
   if(!composed||composed.lines.join('')!==receipt.targetText)fail('actual fitted Chinese target');
   const v=next.host.value,frame=host.args.frame,w=host.args.width,h=host.args.height,after=originalHost.slice();
   for(let y=0;y<v.h;y++){const dest=((frame[1]+y)*w+frame[0])*4;after.set(composed.pixels.subarray(y*v.w*4,(y+1)*v.w*4),dest);}
   let removed=0,added=0,changed=0,foreignChanged=0,sourceDark=0,targetDark=0;
   for(let y=0;y<h;y++)for(let x=0;x<w;x++){
    const i=(y*w+x)*4,inside=x>=frame[0]&&x<frame[2]&&y>=frame[1]&&y<frame[3],j=inside?(y-frame[1])*v.w+x-frame[0]:-1;
    const was=originalHost[i]+originalHost[i+1]+originalHost[i+2]<510,now=after[i]+after[i+1]+after[i+2]<510;
    sourceDark+=Number(was);targetDark+=Number(now);removed+=Number(was&&!now);added+=Number(!was&&now);
    if([0,1,2,3].some(k=>originalHost[i+k]!==after[i+k])){changed++;if(!inside||!v.available[j])foreignChanged++;}
   }
   if(!changed||!removed||!added||foreignChanged||!current())fail('actual retained crop pixels not correctly replaced');
   const injectedHigh=asPlane('high',highView);
   // Actual original high crossing is at the right edge of a recognized
   // glyph. A distinct extending strongly inked object in the measured
   // source gap has no corresponding host ink; it must remain held.
   for(let x=246;x<=255;x++)injectedHigh.args.pixels.set([0,0,0,255],(40*injectedHigh.args.width+x)*4);
   const negative=proveOwnedGraphicMaskPair({...args,high:injectedHigh,current:()=>true});
   if(negative?.high.value||negative?.high.refusal!=='connected-foreign')fail('actual strong foreign extension accepted');
   const injectedHost=asPlane('host',hostView);injectedHost.args.pixels.set([0,0,0,255],(36*injectedHost.args.width+364)*4);
   const negativeHost=proveOwnedGraphicMaskPair({...args,host:injectedHost,current:()=>true});
   if(negativeHost?.host.value)fail('actual independent host strong foreign accepted');
   const canvas=(pixels)=>{const c=make(w,h);c.getContext('2d').putImageData(new ImageData(pixels,w,h),0,0);return c;};
   const beforeCanvas=canvas(originalHost),afterCanvas=canvas(after);
   const pair=make(w*2+28,h+38),g=pair.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,pair.width,pair.height);g.fillStyle='#20252b';g.font='14px sans-serif';g.fillText('Original',4,17);g.fillText('Translated',w+24,17);g.drawImage(beforeCanvas,4,25);g.drawImage(afterCanvas,w+24,25);
   document.body.append(pair);
   return {sourceDark,targetDark,removed,added,changed,foreignChanged,sourceMaskPixels:v.count,actualTargetInk:composed.targetInk,high:'independent-host-projected-source',host:'actual-source-mask',foreignNegative:true,hostNegative:true,before:beforeCanvas.toDataURL('image/png'),after:afterCanvas.toDataURL('image/png'),comparison:pair.toDataURL('image/png')};
  }finally{await task.destroy();}
 };
 `},bundle:true,write:false,format:'iife',platform:'browser',loader:{'.wasm':'binary'},define:{'import.meta.url':'location.href',__LITE__:'false'},target:'chrome138',legalComments:'none'});
assert.equal(code.outputFiles.length,1);
const blank=await PDFDocument.create();blank.addPage([500,360]);const blankBytes=await blank.save();
const browser=await chromium.launch({headless:true,args:['--disable-background-networking','--disable-component-update','--disable-sync']});
try{
 const context=await browser.newContext({serviceWorkers:'block'}),outward=[];await context.route(/^https?:/u,r=>{outward.push(new URL(r.request().url()).origin);return r.abort();});
 const page=await context.newPage();await page.setContent('<!doctype html><html><body></body></html>');await page.addScriptTag({content:code.outputFiles[0].text});
 const result=await page.evaluate(x=>globalThis.__actualRetainedRasterPair(x),{receipt,blank:Buffer.from(blankBytes).toString('base64')});
 assert.deepEqual(outward,[]);assert.ok(result.removed>0&&result.added>0&&result.changed>0&&result.foreignChanged===0&&result.foreignNegative&&result.hostNegative);
 await mkdir(out,{recursive:false});const hashes={};for(const k of ['before','after','comparison']){const b=Buffer.from(result[k].split(',')[1],'base64');assert.equal(b.subarray(1,4).toString(),'PNG');await writeFile(out+'/'+k+'.png',b,{flag:'wx'});hashes[k]=H(b);delete result[k];}
 await writeFile(out+'/receipt.json',JSON.stringify({...result,hashes,sourceReceiptSHA:H(raw),semanticApproved:false,saveVerified:false})+'\n',{flag:'wx'});
 console.log(JSON.stringify({actualRetainedRasterPair:result,hashes,sourceReceiptSHA:H(raw)}));
}finally{await browser.close();}
