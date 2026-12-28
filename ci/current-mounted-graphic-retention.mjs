// Actual mounted synthetic OCR-bound graphic retained through optional body refusal.
// No source file, no network, no Save, no raw output.
import assert from 'node:assert/strict';
import {PDFDocument,StandardFonts,rgb} from 'pdf-lib';
import {chromium} from '@playwright/test';
import {pathToFileURL} from 'node:url';
import {resolve} from 'node:path';
let source,browser,context,outward=0,pageErrors=0;
try{
 browser=await chromium.launch({headless:true,args:['--disable-background-networking']});context=await browser.newContext({serviceWorkers:'block',acceptDownloads:false});await context.route(/^https?:/u,r=>{outward++;return r.abort()});await context.routeWebSocket('**/*',async ws=>{outward++;await ws.close()});
 await context.addInitScript(()=>{
  let prior=null;const phases=[],read=c=>c.getContext('2d',{willReadFrequently:true}).getImageData(0,0,c.width,c.height).data;
  const state=()=>{
   try{
    const q=document.getElementById('pdf-compare-stage'),before=document.getElementById('pdf-compare-before'),after=document.getElementById('pdf-compare-after');
    const d=JSON.parse(q?.dataset.graphicDraftPhysical??'null'),a=d?.attempts;
    if(d?.observationalOnly!==true||d.binding!=='bound'||d.lease!=='current'||!Array.isArray(d.ordinals)||d.ordinals.length!==1||!Array.isArray(a)||a.length!==1||a[0]?.reason!=='placed'||!Number.isSafeInteger(a[0]?.sourceMask?.pixels)||a[0].sourceMask.pixels<=0||!before||!after||before.width!==after.width||before.height!==after.height||before.width<1||before.height<1||before.width*before.height>16000000)return null;
    return {q,before,after,mask:a[0].sourceMask.pixels};
   }catch{return null;}
  };
  document.addEventListener('paperflow-preview-ui-phase',e=>{
   try{const q=e.detail,s=document.getElementById('pdf-compare-stage');if(e.target!==s||q?.page!==1||!Number.isSafeInteger(q.ticket)||!Number.isSafeInteger(q.at)||!['ui-direct-export-start','ui-layout-graphic-owner-reused','ui-direct-export-end','ui-frame-mounted','ui-finished'].includes(q.phase)||phases.length>=96)return;
    phases.push({ticket:q.ticket,phase:q.phase,at:q.at});
    if(q.phase==='ui-frame-mounted'&&!prior){const v=state();if(v){prior={ticket:q.ticket,before:v.before,after:v.after,width:v.before.width,height:v.before.height,a:read(v.before).slice(),b:read(v.after).slice(),mask:v.mask};}}
   }catch{}
  },true);
  Object.defineProperty(globalThis,'syntheticRetainedGraphic',{value:()=>{
   const q=document.getElementById('pdf-compare-stage'),note=document.getElementById('pdf-compare-note')?.textContent??'',v=state(),base={ready:q?.dataset.ready==='true',imagesReady:q?.dataset.imagesReady==='true',updating:q?.dataset.updating==='true',deferred:q?.dataset.nativeProofDeferred==='true',page:Number(q?.dataset.page)||null,retained:note.includes('已保留本頁核對過的圖中文字原位；完整更新尚未通過。'),prior:!!prior,phases};
   if(!prior||!v||v.before!==prior.before||v.after!==prior.after||v.before.width!==prior.width||v.before.height!==prior.height||v.mask!==prior.mask)return {...base,exact:false};
   const a=read(v.before),b=read(v.after),equal=(x,y)=>x.length===y.length&&x.every((p,i)=>p===y[i]),W=prior.width,H=prior.height;
   const scale=W/500;if(Math.abs(H/360-scale)>.01)return {...base,exact:false};
   const [l,t,r,z]=[115,376,480,415].map(p=>Math.round(p*W/900)),[ol,ot,or,ob]=[45*scale,186*scale,455*scale,260*scale].map(Math.round);
   let removed=0,added=0,sourceInk=0,changed=0,marginChanged=0;
   for(let y=ot;y<ob;y++)for(let x=ol;x<or;x++){const i=(y*W+x)*4,inside=x>=l&&x<r&&y>=t&&y<z,diff=[0,1,2,3].some(k=>a[i+k]!==b[i+k]);if(inside){const old=a[i]+a[i+1]+a[i+2]<510,now=b[i]+b[i+1]+b[i+2]<510;sourceInk+=Number(old);removed+=Number(old&&!now);added+=Number(!old&&now);changed+=Number(diff);}else marginChanged+=Number(diff);}
   return {...base,exact:equal(a,prior.a)&&equal(b,prior.b),priorTicket:prior.ticket,width:W,height:H,mask:v.mask,sourceInk,removed,added,changed,marginChanged};
  },configurable:false});
 });
 const page=await context.newPage();page.on('pageerror',()=>pageErrors++);
 await page.goto(pathToFileURL(resolve('dist/mozilla-candidate/維修手冊_離線翻譯.html')).href,{timeout:60000});
 // Exact previously mounted/OCR-proved synthetic input from 22124375:
 // same Chromium raster pixels, same page dimensions/text/image geometry.
 const bmp=await page.evaluate(()=>{const c=document.createElement('canvas');c.width=1000;c.height=180;const g=c.getContext('2d');g.fillStyle='white';g.fillRect(0,0,c.width,c.height);g.fillStyle='black';g.font='64px sans-serif';g.fillText('DEGAS HEATER',45,104);return c.toDataURL('image/png').split(',')[1];});
 const pdf=await PDFDocument.create(),font=await pdf.embedFont(StandardFonts.Helvetica),image=await pdf.embedPng(Buffer.from(bmp,'base64')),pg=pdf.addPage([500,360]);
 pg.drawText('Through-Glass Via',{x:50,y:340,size:10,font});pg.drawText('Flexible Copper Clad Laminate',{x:50,y:322,size:10,font});pg.drawText('Coil',{x:50,y:300,size:18,font});pg.drawText('Vacuum pressure gauge',{x:50,y:263,size:11,font});pg.drawText('Stylus XY Position',{x:50,y:267,size:12,font});pg.drawText('Concentrate on scrubbing only the top portion of chamber walls (the areas above heater)',{x:50,y:230,size:9,font});pg.drawText('Pull the ScrubPAD across the UltraSOLV Sponge in one direction to remove residue from the pad.',{x:50,y:202,size:8,font});pg.drawText('Plasma etch endpoint monitoring',{x:50,y:181,size:10,font});pg.drawText('Polishing pad conditioning',{x:50,y:36,size:10,font});pg.drawImage(image,{x:45,y:100,width:410,height:74});
 source=Buffer.from(await pdf.save());
 await page.locator('#public-auto').evaluate(x=>{x.checked=false;x.dispatchEvent(new Event('change'));});const sentence=page.locator('#public-sentence-enable');if(await sentence.count())await sentence.evaluate(x=>{x.checked=false;x.dispatchEvent(new Event('change'));});
 await page.locator('#file').setInputFiles({name:'known-synthetic-raster-graphic-retention.pdf',mimeType:'application/pdf',buffer:source});
 const deadline=Date.now()+150000;let state;while(Date.now()<deadline){state=await page.evaluate(()=>globalThis.syntheticRetainedGraphic());if(state?.retained&&state.ready&&state.imagesReady&&!state.updating&&state.deferred&&state.page===1)break;await page.waitForTimeout(400);}
 console.log(JSON.stringify({schema:'current-mounted-graphic-retention-v1',state,outward,pageErrors,originals:0,semanticApproved:false,saveVerified:false}));
 assert.equal(outward,0);assert.equal(pageErrors,0);assert.ok(state?.retained&&state.exact&&state.deferred&&state.ready&&state.imagesReady&&!state.updating&&state.page===1,'actual later refusal must keep exact earlier mounted pair and deferred status');
 assert.ok(state.phases.some(p=>p.ticket>state.priorTicket&&p.phase==='ui-direct-export-end'),'genuine later direct attempt required');
 assert.ok(state.sourceInk>0&&state.removed>0&&state.added>0&&state.changed>0&&state.mask>0&&state.marginChanged===0,'actual source ink removed, translated ink added, surrounding raster unchanged');
}finally{await context?.close();await browser?.close();}
