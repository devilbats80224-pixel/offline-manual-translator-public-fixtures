import assert from 'node:assert/strict';
import {readFile,writeFile,stat} from 'node:fs/promises';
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
 import {openLayout,pipePDF} from './src/layout.mjs';
 import {pdfjs} from './src/read.mjs';
 import {openOCR} from './src/ocr-engine.mjs';
 import {waitForPackedOCR} from './src/embedded-ocr-package.mjs';
 import {prepareGraphicDraftPreviewWithReason,graphicDraftInwardHostFrame} from './src/graphic-draft-preview.mjs';
 import {proveOwnedTightGraphicMask,proveOwnedVariedGraphicMask} from './src/ocr-flat-label-layout.mjs';
 const b64=a=>{let s='';for(let i=0;i<a.length;i+=16384)s+=String.fromCharCode(...a.subarray(i,i+16384));return btoa(s);};
 const coords=(view,q)=>{const a=view.convertToViewportPoint(q[0],q[3]),z=view.convertToViewportPoint(q[2],q[1]);return [Math.floor(a[0]),Math.floor(a[1]),Math.ceil(z[0]),Math.ceil(z[1])];};
 const inside=(r,x,y)=>x>=r[0]&&y>=r[1]&&x<r[2]&&y<r[3];
 // Independent closed location census of the exact existing contrast and
 // connected-component predicate. No acceptance, mutation or target paint.
 function crossing({pixels,width,height,frame,source,words}){
  const [l,t,r,b]=frame,w=r-l,h=b-t,n=w*h,original=new Uint8ClampedArray(n*4),lum=new Uint16Array(n),insideOwner=new Uint8Array(n),free=[],freePixels=[],channels=[[],[],[]];
  const luminance=(a,i)=>Math.round((54*a[i]+183*a[i+1]+19*a[i+2])/256),offset=(x,y)=>(y*width+x)*4;
  for(let y=t;y<b;y++)for(let x=l;x<r;x++){const i=offset(x,y),j=(y-t)*w+x-l;original.set(pixels.subarray(i,i+4),j*4);lum[j]=luminance(pixels,i);insideOwner[j]=inside(source,x,y)?1:0;if(!insideOwner[j]){free.push(lum[j]);freePixels.push(j);for(let c=0;c<3;c++)channels[c].push(pixels[i+c]);}}
  if(!free.length&&words.length)for(let j=0;j<n;j++){const x=l+j%w,y=t+Math.floor(j/w);if(words.some(q=>inside(q,x,y)))continue;free.push(lum[j]);freePixels.push(j);for(let c=0;c<3;c++)channels[c].push(original[j*4+c]);}
  const quantile=(a,p)=>{const s=a.slice().sort((x,y)=>x-y);return s[Math.floor((s.length-1)*p)];};
  const background=channels.map(a=>quantile(a,.5)),freeFloor=quantile(free,.025),freeShoulder=quantile(free,.1);
  const wordOwner=j=>words.some(q=>inside(q,l+j%w,t+Math.floor(j/w)));
  let darkest=-1;for(let j=0;j<n;j++)if(insideOwner[j]&&wordOwner(j)&&(darkest<0||lum[j]<lum[darkest]))darkest=j;
  if(darkest<0||lum[darkest]>=freeFloor)return null;
  const ink=Array.from(original.subarray(darkest*4,darkest*4+3)),direction=ink.map((v,c)=>v-background[c]),length=direction.reduce((n,v)=>n+v*v,0);
  const pigment=j=>direction.reduce((a,v,c)=>a+v*(original[j*4+c]-background[c]),0),freePigmentShoulder=quantile(freePixels.map(pigment),.95),colorDistance=j=>Math.max(...background.map((v,c)=>Math.abs(original[j*4+c]-v))),freeDistances=freePixels.map(colorDistance),q1=quantile(freeDistances,.25),q3=quantile(freeDistances,.75),colorFence=q3+3*(q3-q1),coreCut=(freeFloor+lum[darkest])/2;
  const pigmentFit=(a,i)=>{const d=direction.reduce((sum,v,c)=>sum+v*(a[i+c]-background[c]),0),mix=Math.max(0,Math.min(1,d/length));return Math.max(...direction.map((v,c)=>Math.abs(a[i+c]-background[c]-mix*v)))<=colorFence;};
  const strong=j=>lum[j]<coreCut&&pigment(j)>freePigmentShoulder&&pigmentFit(original,j*4),supported=j=>lum[j]<freeShoulder&&pigment(j)>freePigmentShoulder&&pigmentFit(original,j*4);
  const core=new Uint8Array(n),weak=new Uint8Array(n),seen=new Uint8Array(n);
  for(let j=0;j<n;j++){if(insideOwner[j]&&wordOwner(j)&&strong(j))core[j]=1;if(insideOwner[j]&&supported(j)&&(!strong(j)||wordOwner(j)))weak[j]=1;}
  const out=[];for(let j=0;j<n;j++)if(core[j]&&!seen[j]){const queue=[j],foreign=new Map();seen[j]=1;let box=[w,h,0,0];const add=(kind,X,Y)=>foreign.set(kind+':'+X+':'+Y,{kind,X,Y,gray:luminance(pixels,offset(X,Y))});
   for(let k=0;k<queue.length;k++){const v=queue[k],x=l+v%w,y=t+Math.floor(v/w);box=[Math.min(box[0],x),Math.min(box[1],y),Math.max(box[2],x+1),Math.max(box[3],y+1)];
    for(let Y=y-1;Y<=y+1;Y++)for(let X=x-1;X<=x+1;X++){
     if(!inside(frame,X,Y)){if(X>=0&&Y>=0&&X<width&&Y<height&&luminance(pixels,offset(X,Y))<coreCut&&pigmentFit(pixels,offset(X,Y)))add('outside-frame',X,Y);continue;}
     const m=(Y-t)*w+X-l;if(!insideOwner[m]){if(strong(m))add('outside-line',X,Y);continue;}if(!wordOwner(m)&&strong(m)){add('outside-word',X,Y);continue;}if((core[m]||weak[m])&&!seen[m]){seen[m]=1;queue.push(m);}
    }
   }if(foreign.size){const pts=[...foreign.values()];out.push({seededBounds:box,seededPixels:queue.length,crossings:pts.length,first:pts[0],bounds:[Math.min(...pts.map(p=>p.X)),Math.min(...pts.map(p=>p.Y)),Math.max(...pts.map(p=>p.X))+1,Math.max(...pts.map(p=>p.Y))+1],kinds:[...new Set(pts.map(p=>p.kind))]});}
  }
  return {background,ink,coreCut,freeFloor,freeShoulder,colorFence,components:out};
 }
 globalThis.__currentSyntheticSourceProbe=async encoded=>{
  const bytes=Uint8Array.from(atob(encoded),x=>x.charCodeAt(0));await waitForPackedOCR();
  const doc=await openLayout(new File([bytes],'fresh-computer-private-marker.pdf',{type:'application/pdf'}),()=>{},{allowOcr:true,identify:true});let ocr,task;const canvases=[];
  try{
   ocr=await openOCR();let labels=null;await doc.scanIllustrations((c,mode)=>ocr.recognize(c,mode),1,1,(_p,data)=>{labels=data.labels;},()=>false);
   const rows=labels?.filter(x=>/^DEGAS HEATER$/iu.test(x.text.trim()))??[];if(rows.length!==1)throw Error('source OCR exact label cardinality');
   const entry=rows[0],draft=prepareGraphicDraftPreviewWithReason({entry,draft:{text:'除氣加熱器'},labels,ordinal:0,maintenance:false,current:()=>true});
   if(!draft.token)throw Error('actual current graphic source draft geometry '+draft.reason);
   const token=draft.token;task=pdfjs.getDocument({...pipePDF(),data:bytes.slice()});const page=await (await task.promise).getPage(1),hostView=page.getViewport({scale:1.8}),tight=graphicDraftInwardHostFrame(token.frame,token.box,hostView);
   if(!tight)throw Error('actual host inward frame');
   const planes={};for(const [name,scale] of [['high',2.7],['host',1.8]]){
    const vp=page.getViewport({scale}),c=document.createElement('canvas');canvases.push(c);c.width=Math.ceil(vp.width);c.height=Math.ceil(vp.height);
    await page.render({canvas:c,viewport:vp,background:'white'}).promise;const ctx=c.getContext('2d',{willReadFrequently:true});
    const frame=name==='host'?tight.pixel:coords(vp,tight.rect),halo=[Math.max(0,frame[0]-1),Math.max(0,frame[1]-1),Math.min(c.width,frame[2]+1),Math.min(c.height,frame[3]+1)],relative=q=>q.map((v,i)=>v-halo[i%2]),source=relative(coords(vp,token.box)),words=token.words.map(q=>relative(coords(vp,q))),width=halo[2]-halo[0],height=halo[3]-halo[1],pixels=ctx.getImageData(halo[0],halo[1],width,height).data,args={pixels,width,height,frame:relative(frame),source,words};
    let strictReason=null,variedReason=null;const strict=proveOwnedTightGraphicMask({...args,note:r=>strictReason=r}),varied=proveOwnedVariedGraphicMask({...args,note:r=>variedReason=r});
    let sourceInk=0;if(name==='host'){const all=ctx.getImageData(0,0,c.width,c.height).data;for(let y=Math.ceil(186*scale);y<Math.floor(260*scale);y++)for(let x=Math.ceil(45*scale);x<Math.floor(455*scale);x++){const i=(y*c.width+x)*4;sourceInk+=Number(all[i]+all[i+1]+all[i+2]<510);}}
    planes[name]={scale,full:[c.width,c.height],halo,width,height,frame:args.frame,source,words,strict:!!strict,strictReason,varied:!!varied,variedReason,crossing:crossing(args),sourceInk,rgba:b64(pixels)};
   }
   return {schema:'current-synthetic-raster-component-v1',sourceText:'DEGAS HEATER',targetText:'除氣加熱器',confidence:entry.confidence,rect:entry.rect,sourceWordRects:entry.sourceWordRects,box:token.box,figure:token.figure,frame:token.frame,planes};
  }finally{for(const c of canvases)c.width=c.height=0;await ocr?.close();await task?.destroy();await doc.closeComparison?.();}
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
 const receipt=await page.evaluate(b=>globalThis.__currentSyntheticSourceProbe(b),Buffer.from(input).toString('base64'));
 assert.deepEqual(outward,[]);assert.equal(receipt.planes.host.sourceInk,4085,'same mounted source raster ink');
 assert.equal(receipt.planes.high.variedReason,'connected-foreign','exact current actual source root');
 for(const p of Object.values(receipt.planes)){assert.equal(Buffer.from(p.rgba,'base64').length,p.width*p.height*4);p.rgbaSHA=H(Buffer.from(p.rgba,'base64'));}
 await writeFile(output,JSON.stringify(receipt)+'\n',{flag:'wx'});
 const closed={...receipt,planes:Object.fromEntries(Object.entries(receipt.planes).map(([k,{rgba,...v}])=>[k,v]))};
 console.log(JSON.stringify({syntheticActualSourceComponent:closed,receiptSHA:H(await readFile(output))}));
}finally{await browser?.close();if(server.listening){const done=once(server,'close');server.close();server.closeAllConnections();await done;}}
