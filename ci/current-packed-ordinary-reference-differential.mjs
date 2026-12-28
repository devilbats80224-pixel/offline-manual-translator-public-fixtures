// Source-free actual packed app model-vector + OCR + automatic direct UI
// diagnostic. Invented inputs only, no external provider, Save or raw output.
import assert from 'node:assert/strict';
import {PDFDocument,StandardFonts,rgb} from 'pdf-lib';
import {createCanvas} from '@napi-rs/canvas';
import {chromium} from '@playwright/test';
import {pathToFileURL} from 'node:url';
import {resolve} from 'node:path';
const d=await PDFDocument.create(),p=d.addPage([612,792]),regular=await d.embedFont(StandardFonts.Helvetica),bold=await d.embedFont(StandardFonts.HelveticaBold),italic=await d.embedFont(StandardFonts.HelveticaOblique);
const lines=['Check the chamber wall before cleaning.','The sample holder has a removable cover.','Inspect the support bracket for visible residue.','Make sure the wafer carrier is safely parked.','The maintenance indicator should stay in standby mode.','Allow the measured pressure to settle before inspection.','Use a clean pad to wipe the surrounding frame.','Diamond ScrubPAD 2000 Grit','Part No. 123456 Cleaning Pad','DO NOT REMOVE THE COVER','Figure 1 Cleaning tool','MiraWIPE high fiber cloth'];
for(const [i,text] of lines.entries()){
 const y=735-i*42,size=11,x=45;
 if(i===1||i===4||i===8){let at=x;for(const [k,w] of text.split(/( )/u).entries()){const f=k%4===0?bold:k%4===2?italic:regular;p.drawText(w,{x:at,y,size,font:f,color:k%4===0?rgb(.14,.3,.48):rgb(0,0,0)});at+=f.widthOfTextAtSize(w,size);}}
 else p.drawText(text,{x,y,size,font:i===9?bold:regular});
 if(i===7||i===8)p.drawLine({start:{x,y:y-2},end:{x:x+regular.widthOfTextAtSize(text,size),y:y-2},thickness:.45,color:rgb(0,0,0)});
}
const c=createCanvas(420,160),g=c.getContext('2d');g.fillStyle='white';g.fillRect(0,0,420,160);g.fillStyle='#111';g.font='28px sans-serif';g.fillText('Clean roller',24,65);g.font='20px sans-serif';g.fillText('Inspect cover',24,114);g.fillStyle='#4b7294';g.fillRect(300,32,78,86);
const img=await d.embedPng(c.toBuffer('image/png'));p.drawImage(img,{x:50,y:40,width:300,height:114});const source=Buffer.from(await d.save({useObjectStreams:false}));
let browser,ctx,debuggerSession,outward=0,pageErrors=0;const referenceErrors=[];
function closedError(data,frames=[]){
 const desc=String(data?.description??'').split('\n')[0].replace(/^ReferenceError:\s*/,''),m=/^(?:Cannot access '([A-Za-z_$][A-Za-z0-9_$]{0,60})' before initialization|([A-Za-z_$][A-Za-z0-9_$]{0,60}) is not defined)$/.exec(desc);
 return {name:'ReferenceError',code:m?(m[1]?'tdz':'undefined-identifier'):'other',identifier:m?(m[1]??m[2]):null,frames:frames.slice(0,6).map(f=>({function:/^[A-Za-z_$][A-Za-z0-9_$.]{0,80}$/.test(f.functionName??'')?f.functionName:null,line:Number(f.location?.lineNumber)+1,column:Number(f.location?.columnNumber)+1})).filter(x=>Number.isSafeInteger(x.line)&&Number.isSafeInteger(x.column))};
}
try{
 browser=await chromium.launch({headless:true,args:['--disable-background-networking']});ctx=await browser.newContext({serviceWorkers:'block',acceptDownloads:false});
 await ctx.route(/^https?:/u,r=>{outward++;return r.abort()});await ctx.routeWebSocket('**/*',async ws=>{outward++;await ws.close()});
 await ctx.addInitScript(()=>{Object.defineProperty(window,'__observeLocalModelRequests',{value:true,configurable:true});window.syntheticPhaseCounts={};document.addEventListener('paperflow-preview-ui-phase',e=>{const q=e.detail;if(q&&typeof q.phase==='string'&&/^[a-z0-9-]{1,100}$/.test(q.phase)&&Number.isSafeInteger(q.page)&&Number.isSafeInteger(q.ticket)){const key=q.page+':'+q.phase;window.syntheticPhaseCounts[key]=(window.syntheticPhaseCounts[key]??0)+1;}},true);});
 const page=await ctx.newPage();page.on('pageerror',()=>pageErrors++);await page.goto(pathToFileURL(resolve('dist/維修手冊_離線翻譯.html')).href,{timeout:60000});
 await page.locator('#public-auto').evaluate(x=>{x.checked=false;x.dispatchEvent(new Event('change'));});const sentence=page.locator('#public-sentence-enable');if(await sentence.count())await sentence.evaluate(x=>{x.checked=false;x.dispatchEvent(new Event('change'));});
 debuggerSession=await ctx.newCDPSession(page);await debuggerSession.send('Debugger.enable');debuggerSession.on('Debugger.paused',async e=>{try{if(e.reason==='exception'&&e.data?.className==='ReferenceError'&&referenceErrors.length<5)referenceErrors.push(closedError(e.data,e.callFrames));}finally{await debuggerSession.send('Debugger.resume').catch(()=>{});}});await debuggerSession.send('Debugger.setPauseOnExceptions',{state:'all'});
 await page.locator('#file').setInputFiles({name:'invented-native-ordinary-raster.pdf',mimeType:'application/pdf',buffer:source});// Ordinary file selection auto-starts. The hidden SOP-only go control must not be clicked.
 const deadline=Date.now()+130000;let state=null;while(Date.now()<deadline){
  state=await page.evaluate(()=>{const q=document.getElementById('pdf-compare-stage'),a=document.getElementById('pdf-compare-before'),b=document.getElementById('pdf-compare-after'),trace=(()=>{try{return JSON.parse(q?.dataset.adaptivePreviewTrace??'[]').filter(x=>typeof x==='string'&&/^[a-z0-9-]{1,80}$/.test(x)).slice(-48);}catch{return[]}})();return {ready:q?.dataset.ready==='true',imagesReady:q?.dataset.imagesReady==='true',updating:q?.dataset.updating==='true',nativeProofDeferred:q?.dataset.nativeProofDeferred==='true',page:Number(q?.dataset.page)||null,width:a?.width??0,height:a?.height??0,sameDimensions:!!a&&!!b&&a.width===b.width&&a.height===b.height,trace,phaseCounts:window.syntheticPhaseCounts,vector:window.__readLocalModelBatchObservation?.()??null};});
  if(referenceErrors.length||state.ready&&state.imagesReady&&!state.updating&&!state.nativeProofDeferred&&state.sameDimensions)break;
  await page.waitForTimeout(400);
 }
 await debuggerSession.send('Debugger.setPauseOnExceptions',{state:'none'}).catch(()=>{});
 let pixels=null;if(state?.ready&&state.sameDimensions){pixels=await page.evaluate(()=>{const a=document.getElementById('pdf-compare-before'),b=document.getElementById('pdf-compare-after');if(!a||!b||a.width!==b.width||a.height!==b.height)return null;const x=a.getContext('2d').getImageData(0,0,a.width,a.height).data,y=b.getContext('2d').getImageData(0,0,b.width,b.height).data;let changed=0;for(let i=0;i<x.length;i+=4)if(x[i]!==y[i]||x[i+1]!==y[i+1]||x[i+2]!==y[i+2]||x[i+3]!==y[i+3])changed++;return changed;});}
 console.log(JSON.stringify({scope:'invented actual packed local model-vector + OCR direct UI differential only',state,referenceErrors,changedPixels:pixels,outward,pageErrors,originals:0,saveVerified:false}));
 assert.equal(outward,0);assert.ok(referenceErrors.length||state?.phaseCounts?.['1:ui-layout-ordinary-start']>0,'actual direct ordinary route must execute'); 
}finally{await debuggerSession?.detach().catch(()=>{});await ctx?.close();await browser?.close();}
