// Actual pinned PDF.js source-only context specimen in the same authorized
// Fo10 target runner. No target translation, Save, or source pixel output.
import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {createHash} from 'node:crypto';
import {readFile,realpath,lstat,writeFile} from 'node:fs/promises';
import {createReadStream} from 'node:fs';
import path from 'node:path';
import {chromium} from '@playwright/test';
import {target} from './current-product-qa-preview-target.mjs';
const sha=x=>createHash('sha256').update(x).digest('hex'),need=(v,m)=>{if(!v)throw Error(m);};
let server,browser,ctx,stage='identity';
try{
 const root=process.env.PRIVATE_FIXTURE_ROOT,temp=process.env.RUNNER_TEMP;
 need(process.env.PUBLIC_BATCH_PREVIEW_ONLY==='1'&&process.env.PUBLIC_BATCH_PREVIEW_TARGET==='foamtec-10-p5'&&process.env.PUBLIC_BATCH_SHARD==='1'&&process.env.GITHUB_EVENT_NAME==='workflow_dispatch'&&path.isAbsolute(root)&&path.isAbsolute(temp),'exact specimen scope');
 const manifest=await readFile(path.join(root,'manifest.json'));need(sha(manifest)==='18712042fed9d8f5d6cf903f365b2892f6be934f14910747b55de0e0e0e498a5','source manifest');
 const source=path.join(await realpath(path.join(root,'fixtures')),target.id+'.pdf'),st=await lstat(source),bytes=await readFile(source);need(st.isFile()&&!st.isSymbolicLink()&&st.size===target.bytes&&sha(bytes)===target.edition,'exact original');
 const pdfjsRoot=await realpath('node_modules/pdfjs-dist'),pkg=JSON.parse(await readFile(path.join(pdfjsRoot,'package.json'),'utf8')),lock=JSON.parse(await readFile('package-lock.json','utf8'));
 need(pkg.version==='6.5.438'&&lock.packages?.['node_modules/pdfjs-dist']?.version==='6.5.438','exact PDF.js pin');
 // Only the original and already installed local PDF.js resources.
 stage='local-server';
 const allowed=/^\/pdfjs\/(?:legacy\/build\/(?:pdf|pdf\.worker)\.mjs|(?:cmaps|standard_fonts|wasm|iccs)\/[a-zA-Z0-9_.-]+)$/u;
 server=createServer(async(q,r)=>{try{
  const u=new URL(q.url,'http://127.0.0.1');if(q.method!=='GET'||u.search){r.writeHead(404).end();return;}
  if(u.pathname==='/'){r.writeHead(200,{'Content-Type':'text/html; charset=utf-8'});r.end('<!doctype html><meta charset="utf-8">');return;}
  if(u.pathname==='/source.pdf'){r.writeHead(200,{'Content-Type':'application/pdf'});r.end(bytes);return;}
  if(!allowed.test(u.pathname)){r.writeHead(404).end();return;}
  const f=path.join(pdfjsRoot,u.pathname.slice('/pdfjs/'.length)),actual=await realpath(f);if(!actual.startsWith(pdfjsRoot+path.sep)||!(await lstat(actual)).isFile()){r.writeHead(404).end();return;}
  const type=actual.endsWith('.mjs')?'text/javascript':actual.endsWith('.wasm')?'application/wasm':'application/octet-stream';r.writeHead(200,{'Content-Type':type});createReadStream(actual).pipe(r);
 }catch{r.writeHead(404).end();}});
 await new Promise(r=>server.listen(0,'127.0.0.1',r));const base='http://127.0.0.1:'+server.address().port;
 stage='browser';browser=await chromium.launch({headless:true,args:['--disable-background-networking'],timeout:20000});ctx=await browser.newContext({serviceWorkers:'block',viewport:{width:390,height:844},deviceScaleFactor:2,hasTouch:true,isMobile:true});let outward=0,errors=0;
 await ctx.route(/^https?:/u,r=>{if(r.request().url().startsWith(base+'/'))return r.continue();outward++;return r.abort();});await ctx.routeWebSocket('**/*',async s=>{outward++;await s.close();});
 const pg=await ctx.newPage();pg.on('pageerror',()=>errors++);await pg.goto(base+'/',{waitUntil:'load',timeout:30000});
 stage='actual-render';
 let timer,proof;try{proof=await Promise.race([pg.evaluate(async pageNumber=>{
  const pdfjs=await import('/pdfjs/legacy/build/pdf.mjs'),local=location.origin+'/pdfjs/';pdfjs.GlobalWorkerOptions.workerSrc=local+'legacy/build/pdf.worker.mjs';
  const task=pdfjs.getDocument({data:new Uint8Array(await(await fetch('/source.pdf')).arrayBuffer()),isEvalSupported:false,useWasm:true,useSystemFonts:true,stopAtErrors:true,disableFontFace:false,fontExtraProperties:true,cMapUrl:local+'cmaps/',standardFontDataUrl:local+'standard_fonts/',wasmUrl:local+'wasm/',iccUrl:local+'iccs/',useWorkerFetch:true});
  try{
   const doc=await task.promise,page=await doc.getPage(pageNumber),baseView=page.getViewport({scale:1}),scale=Math.min(1.8,1200/Math.max(baseView.width,baseView.height)),viewport=page.getViewport({scale}),w=Math.ceil(viewport.width),h=Math.ceil(viewport.height);
   if(page.rotate!==0||w*h>1440000||w>1200||h>1200)throw Error('specimen viewport');
   const render=async alpha=>{
    const canvas=document.createElement('canvas');canvas.width=w;canvas.height=h;
    try{
     if(alpha){const ctx=canvas.getContext('2d',{alpha:true,colorSpace:'srgb',willReadFrequently:true});ctx.fillStyle='#ffffff';ctx.fillRect(0,0,w,h);}
     await page.render({canvas,viewport,background:'white'}).promise;
     const g=canvas.getContext('2d',{willReadFrequently:true}),a=g.getContextAttributes(),rgba=g.getImageData(0,0,w,h).data;let opaque=true;for(let i=3;i<rgba.length;i+=4)if(rgba[i]!==255){opaque=false;break;}
     const hash=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',rgba)),x=>x.toString(16).padStart(2,'0')).join('');
     return {alpha:a.alpha,colorSpace:a.colorSpace,opaque,hash};
    }finally{canvas.width=canvas.height=1;}
   };
   const old=await render(false),first=await render(true),second=await render(true);return {version:pdfjs.version,scale,w,h,old,first,second};
  }finally{await task.destroy();}
 },target.page),new Promise((_,reject)=>{timer=setTimeout(()=>reject(Error('specimen observation bound')),45000);})]);}finally{clearTimeout(timer);}
 stage='exact-context';
 assert.equal(proof.version,'6.5.438');assert.equal(proof.old.alpha,false);assert.equal(proof.first.alpha,true);assert.equal(proof.second.alpha,true);assert.equal(proof.first.colorSpace,'srgb');assert.equal(proof.second.colorSpace,'srgb');assert.equal(proof.first.opaque,true);assert.equal(proof.second.opaque,true);assert.equal(proof.first.hash,proof.second.hash);assert.equal(outward,0);assert.equal(errors,0);
 const receipt={schema:'exact-pdfjs-host-context-specimen-v1',edition:target.edition,page:target.page,pdfjs:proof.version,scale:proof.scale,width:proof.w,height:proof.h,defaultAlpha:proof.old.alpha,alpha:proof.first.alpha,colorSpace:'srgb',alphaExactParity:true,defaultVsAlphaEqual:proof.old.hash===proof.first.hash,defaultRGBAhash:proof.old.hash,alphaRGBAhash:proof.first.hash,outward,errors,sourceOnly:true,saveVerified:false};
 await writeFile(path.join(temp,'preview-host-context-receipt.json'),JSON.stringify(receipt),{flag:'wx',mode:0o600});console.log(JSON.stringify(receipt));
}catch{const held={schema:'exact-pdfjs-host-context-specimen-v1',edition:target.edition,page:target.page,stage:'held',firstStage:stage,sourceOnly:true,saveVerified:false};console.error(JSON.stringify(held));if(path.isAbsolute(process.env.RUNNER_TEMP??''))await writeFile(path.join(process.env.RUNNER_TEMP,'preview-host-context-receipt.json'),JSON.stringify(held),{flag:'wx',mode:0o600}).catch(()=>{});process.exitCode=1;}
finally{await ctx?.close().catch(()=>{});await browser?.close().catch(()=>{});if(server)await new Promise(r=>server.close(r));}
