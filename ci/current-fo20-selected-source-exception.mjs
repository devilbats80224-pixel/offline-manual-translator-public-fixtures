// One exact selected-page source-only old ordinary Preview exception diagnostic.
// No model, new target, public network, Save, product build or release.
import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {once} from 'node:events';
import {build} from 'esbuild';
import {chromium} from '@playwright/test';
const {readFile}=await import('node:fs/promises'),{createHash}=await import('node:crypto');
const source=await readFile('../fixtures/foamtec-20.pdf'),sourceSha=createHash('sha256').update(source).digest('hex');
assert.equal(source.length,2072797);assert.equal(sourceSha,'d91b449cd105527989b10349ce1ebc5486de0777a5581ad6c44d63d6eb163286');
const pins=[['d00cac15001d02bf839fa51e610db831dd0159d300a0fe06f31286405f779d24','84c3c0ba3d107c50da674e294454d5f00f0be4213cc8817f663d6d2ed5cc3138',4],['629869095718326d3b8794474eb7914f41d41930a9374e8ac6c6d8d13b19a240','b0c1a8836a66ba6094a172369c4d4bdf51b6cdf85f6e2dd4fd1ec8f5ec1c5487',9],['c341c7fe1027f9487e8019198223ad7af0b9cfe1564d41c7e7c4d139cd0226f3','1338c2d4c9e0eb6f27b869516a11d0d6ecf55d61d9ca311d0b6ad4de7c1aa8e5',26]];
const config={bundle:true,write:false,format:'iife',platform:'browser',target:'chrome138',loader:{'.wasm':'binary'},define:{'import.meta.url':'location.href',__LITE__:'false'},logLevel:'silent'};
const probe=(await build({...config,stdin:{resolveDir:process.cwd(),contents:`
 import {openLayout} from './src/layout.mjs';
 import {getPdfDirectPreview} from './src/pdf-preview-scope.mjs';
 import {WorkerMessageHandler} from 'pdfjs-dist/legacy/build/pdf.worker.mjs';
 import {detectDocumentProfile} from './src/document-profile.mjs';import {detectAutomaticMemoryScopeForDocument} from './src/automatic-translation-memory.mjs';import {readReviewedCompleteNativeAssociations} from './src/public-reconstructed-body-reading.mjs';
 globalThis.pdfjsWorker={WorkerMessageHandler};
 const canvas=()=>document.createElement('canvas'),normalize=s=>s.replace(/\u00a0/g,' ').replace(/\\s+/g,' ').trim();
 const closed=e=>{const name=['ReferenceError','TypeError','RangeError','Error','StaleRenderGenerationError'].includes(e?.name)?e.name:'other',m=typeof e?.message==='string'?e.message:'',a=/^(?:Cannot access '([A-Za-z_$][A-Za-z0-9_$]{0,60})' before initialization|([A-Za-z_$][A-Za-z0-9_$]{0,60}) is not defined)$/.exec(m);
  const code=a?(a[1]?'tdz':'undefined-identifier'):'other',identifier=a?(a[1]??a[2]):null,frames=typeof e?.stack==='string'?e.stack.split('\\n').slice(1,7).map(x=>{const q=/at (?:([A-Za-z_$][A-Za-z0-9_$.]{0,100}) )?\\(?https?:\\/\\/127\\.0\\.0\\.1:\\d+\\/probe\\.js:(\\d+):(\\d+)\\)?/.exec(x);return q?{function:q[1]??null,line:Number(q[2]),column:Number(q[3])}:null;}).filter(Boolean):[];
  return {name,code,identifier,frames};};
 window.runOrdinarySourceProbe=async (bytes,pins)=>{
  let doc,frame,step='open-layout',phases=[],assigned=0;
  try{
   doc=await openLayout(new File([new Uint8Array(bytes)],'foamtec-20-current-source-only.pdf'),undefined,{identify:true,allowOcr:false});
   step='source-owner-target';
   if(doc.fileDigest!=='d91b449cd105527989b10349ce1ebc5486de0777a5581ad6c44d63d6eb163286'||doc.sections.length!==7)return {step:'source-identity-held',assigned,phases};
   const section=doc.sections[0],proof=doc.publicReconstructedBodyReadingAt(1),profile=detectDocumentProfile(doc.sections),scope=detectAutomaticMemoryScopeForDocument(doc,profile);
   const records=readReviewedCompleteNativeAssociations(proof,{doc,page:1,profile,scope});
   for(const [sourceSHA,targetSHA,index] of pins){
    const found=records.filter(r=>r.ordinals.length===1&&r.ordinals[0]===index&&r.reading.sourceSHA===sourceSHA&&r.reading.targetSHA===targetSHA&&r.current()===true);
    if(found.length!==1)continue;const r=found[0],u=section.units[index];
    if(!u||u.orig!==r.source||u.text!==u.orig)continue;
    const H=async x=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(x))),b=>b.toString(16).padStart(2,'0')).join('');
    if(await H(u.orig)!==sourceSHA||await H(r.text)!==targetSHA||!r.current())continue;
    u.put(r.text);assigned++;
   }
   if(assigned!==pins.length)return {step:'exact-reviewed-source-owner-held',assigned,actualSourcePages:doc.sections.length,selectedPage:1,phases};
   const job={doc,sections:doc.sections,imageSections:[],repairs:[],glossary:''};
   step='direct-base-body-only';frame=await getPdfDirectPreview(job,1,()=>[canvas(),canvas()],{nativeScopedPreview:true,background:false,bodyOnly:true,nativeBasePreviewOnly:true,nativeNormalPreviewReady:()=>{},figureRevision:()=>0,uiCurrent:()=>true,uiPhase:x=>{if(typeof x==='string'&&/^[a-z0-9-]{1,100}$/.test(x)&&phases.length<160)phases.push(x);}});
   if(!frame?.canvases?.[0]||!frame?.canvases?.[1])return {step:'direct-held',assigned,phases};
   const [a,b]=frame.canvases,W=a.width,H=a.height;if(W!==b.width||H!==b.height)return {step:'canvas-dimensions-held',assigned,phases};
   const x=a.getContext('2d').getImageData(0,0,W,H).data,y=b.getContext('2d').getImageData(0,0,W,H).data;let changed=0;for(let i=0;i<x.length;i+=4)if(x[i]!==y[i]||x[i+1]!==y[i+1]||x[i+2]!==y[i+2]||x[i+3]!==y[i+3])changed++;
   return {step:'actual-direct-current',assigned,phases,width:W,height:H,changed,saveVerified:false};
  }catch(e){return {step,assigned,phases,error:closed(e),saveVerified:false};}
  finally{for(const c of frame?.canvases??[])if(c)c.width=c.height=1;await doc?.closeComparison?.();}
 };
`}})).outputFiles[0].contents;
let outward=0,errors=0,browser,context;
const server=createServer((q,r)=>{if(q.method!=='GET')return r.writeHead(404).end();if(q.url==='/')return r.writeHead(200,{'Content-Type':'text/html','Cache-Control':'no-store'}).end('<!doctype html><meta charset="utf-8"><script defer src="/probe.js"></script>');if(q.url==='/probe.js')return r.writeHead(200,{'Content-Type':'text/javascript','Cache-Control':'no-store'}).end(probe);return r.writeHead(404).end();});
server.listen(0,'127.0.0.1');await once(server,'listening');const origin='http://127.0.0.1:'+server.address().port;
try{
 browser=await chromium.launch({headless:true,args:['--disable-background-networking']});context=await browser.newContext({serviceWorkers:'block'});await context.route(/^https?:/u,r=>{const u=new URL(r.request().url());if(u.origin===origin&&['/','/probe.js'].includes(u.pathname)&&!u.search)return r.continue();outward++;return r.abort();});
 await context.routeWebSocket('**/*',async ws=>{outward++;await ws.close();});
 const page=await context.newPage();page.on('pageerror',()=>errors++);await page.goto(origin+'/',{waitUntil:'load',timeout:45000});await page.waitForFunction(()=>typeof window.runOrdinarySourceProbe==='function',{},{timeout:30000});
 const result=await page.evaluate(({bytes,pins})=>window.runOrdinarySourceProbe(bytes,pins),{bytes:[...source],pins});
 console.log(JSON.stringify({scope:'selected exact original Fo20 p1 source-only native ordinary base body-only exception capture',result,outward,errors,modelRequests:0,originals:1,selectedPages:[1],saveVerified:false}));
 assert.equal(outward+errors,0);assert.equal(result.assigned,3);assert.ok(result.step==='actual-direct-current'&&result.changed>0||result.error?.name==='ReferenceError','observe actual direct or exact ReferenceError, never product acceptance');
}finally{await context?.close();await browser?.close();await new Promise(r=>server.close(r));}
