// One exact source-free Chromium ordinary Preview diagnostic. No model,
// original manual, network, Save, product build or release.
import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {once} from 'node:events';
import {PDFDocument,StandardFonts,PDFName,rgb} from 'pdf-lib';
import {build} from 'esbuild';
import {chromium} from '@playwright/test';
const d=await PDFDocument.create(),p=d.addPage([612,792]),regular=await d.embedFont(StandardFonts.Helvetica),bold=await d.embedFont(StandardFonts.HelveticaBold),italic=await d.embedFont(StandardFonts.HelveticaOblique),N=PDFName.of;
const pairs=[
 ['Chamber wall inspection','腔室壁檢查'],
 ['Inspect the Chamber wall.','檢查腔室壁。'],
 ['Diamond ScrubPAD 2000 Grit','2000 Grit 鑽石研磨墊'],
 ['Clean the wafer cassette.','清潔晶圓匣。'],
 ['Part No. 123456 Cleaning Pad','料號 123456 清潔墊'],
 ['DO NOT REMOVE THE COVER','不得取下蓋板'],
 ['Supplies required for cleaning','清潔所需耗材'],
 ['Inspect the chamber for residue.','檢查腔室是否有殘留物。'],
 ['Control pressure 12 kPa','控制壓力 12 kPa'],
 ['Use DI water for cleaning.','使用去離子水進行清潔。'],
 ['Figure 1 Cleaning tool','圖 1 清潔工具'],
 ['MiraWIPE high fiber cloth','MiraWIPE 高纖無塵布']
];
for(const [i,[text]] of pairs.entries()){
 const y=726-i*50,size=12,x=45;
 if(i===1||i===4||i===7){
  let at=x;for(const [k,word] of text.split(/( )/u).entries()){const font=k%4===0?bold:k%4===2?italic:regular;p.drawText(word,{x:at,y,size,font,color:k%4===0?rgb(.12,.25,.5):rgb(0,0,0)});at+=font.widthOfTextAtSize(word,size);}
 }else p.drawText(text,{x,y,size,font:i===5?bold:regular,color:rgb(0,0,0)});
 if(i===2||i===4)p.drawLine({start:{x,y:y-2},end:{x:x+regular.widthOfTextAtSize(text,size),y:y-2},thickness:.45,color:rgb(0,0,0)});
}
p.drawRectangle({x:420,y:135,width:85,height:85,borderColor:rgb(.2,.35,.5),borderWidth:1.2,color:rgb(.95,.95,.95)});
p.drawCircle({x:462,y:177,size:18,color:rgb(.3,.4,.6)});
const source=await d.save({useObjectStreams:false});
const config={bundle:true,write:false,format:'iife',platform:'browser',target:'chrome138',loader:{'.wasm':'binary'},define:{'import.meta.url':'location.href',__LITE__:'false'},logLevel:'silent'};
const probe=(await build({...config,stdin:{resolveDir:process.cwd(),contents:`
 import {openLayout} from './src/layout.mjs';
 import {getPdfDirectPreview} from './src/pdf-preview-scope.mjs';
 import {WorkerMessageHandler} from 'pdfjs-dist/legacy/build/pdf.worker.mjs';
 globalThis.pdfjsWorker={WorkerMessageHandler};
 const canvas=()=>document.createElement('canvas'),normalize=s=>s.replace(/\u00a0/g,' ').replace(/\\s+/g,' ').trim();
 const closed=e=>{const name=['ReferenceError','TypeError','RangeError','Error','StaleRenderGenerationError'].includes(e?.name)?e.name:'other',m=typeof e?.message==='string'?e.message:'',a=/^(?:Cannot access '([A-Za-z_$][A-Za-z0-9_$]{0,60})' before initialization|([A-Za-z_$][A-Za-z0-9_$]{0,60}) is not defined)$/.exec(m);
  const code=a?(a[1]?'tdz':'undefined-identifier'):'other',identifier=a?(a[1]??a[2]):null,frames=typeof e?.stack==='string'?e.stack.split('\\n').slice(1,7).map(x=>{const q=/at (?:([A-Za-z_$][A-Za-z0-9_$.]{0,100}) )?\\(?https?:\\/\\/127\\.0\\.0\\.1:\\d+\\/probe\\.js:(\\d+):(\\d+)\\)?/.exec(x);return q?{function:q[1]??null,line:Number(q[2]),column:Number(q[3])}:null;}).filter(Boolean):[];
  return {name,code,identifier,frames};};
 window.runOrdinarySourceProbe=async (bytes,pairs)=>{
  let doc,frame,step='open-layout',phases=[],assigned=0;
  try{
   doc=await openLayout(new File([new Uint8Array(bytes)],'invented-ordinary-source.pdf'),undefined,{identify:true,allowOcr:false});
   step='source-owner-target';const m=new Map(pairs.map(([a,b])=>[normalize(a),b]));
   for(const s of doc.sections)for(const u of s.units){const t=m.get(normalize(u.orig));if(t){u.put(t);assigned++;}}
   if(assigned<5)return {step:'synthetic-source-owner-held',assigned,phases};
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
 const result=await page.evaluate(({bytes,pairs})=>window.runOrdinarySourceProbe(bytes,pairs),{bytes:[...source],pairs});
 console.log(JSON.stringify({scope:'source-free actual native ordinary base body-only direct route',result,outward,errors,modelRequests:0,originals:0,saveVerified:false}));
 assert.equal(outward+errors,0);assert.ok(result.assigned>=5);assert.ok(result.step==='actual-direct-current'&&result.changed>0||result.error?.name==='ReferenceError','observe real positive or exact ReferenceError, no false pass');
}finally{await context?.close();await browser?.close();await new Promise(r=>server.close(r));}
