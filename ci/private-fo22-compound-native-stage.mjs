// Exact owner-reviewed compound native source diagnostic. This is the
// direct native Worker primitives, NOT proof of ordinary browser Save.
import {readFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {join} from 'node:path';
import {getDocument,OPS} from 'pdfjs-dist/legacy/build/pdf.mjs';
import {createCanvas as canvas} from '@napi-rs/canvas';
import {prepareDisplayBoundPageOmission} from '../src/pdf-native-scoped-omission.mjs';
import {paintDisplayNativeCjkCandidate,appendDisplayScopedPageCarriers} from '../src/pdf-native-chinese-carrier.mjs';
const sha=b=>createHash('sha256').update(b).digest('hex'),need=(v,s)=>{if(!v)throw Error(s)},same=(a,b)=>JSON.stringify(a)===JSON.stringify(b),flat=s=>s.replace(/\s+/gu,'');
const root=process.env.PRIVATE_FIXTURE_ROOT,sourceSHA='f0d40bf22a3232151c25116b5c7320b775e0e84d4df0f60b9272a90547036c04';
const sourceRows=[
 ['Fig 16: Amount of',[146.76,338.4155,244.5962,349.4376]],
 ['residue left behind from',[146.7599,326.2954,267.6713,337.3175]],
 ['the use of Scotch-Brite™',[146.7599,314.115,272.2815,325.1371]],
 ['in the past the',[146.7599,301.9347,220.2126,312.9569]],
 ['MiraSWABS® are able to',[146.7599,289.8145,269.2444,302.2226]],
 ['clean from holes in pump',[146.7598,277.6353,274.6943,288.6575]],
 ['l t',[153,265.5155,165.6433,276.5377]]
];
const localized=['圖 16：MiraSWABS®','能從泵板孔洞清除過去','使用 Scotch-Brite™ 所留下的','殘留物，清除量','如圖所示。'];
const placementY=[340.62,328.499808,316.319496,304.139184,292.018992];
const open=data=>getDocument({data,disableFontFace:true,isEvalSupported:false,useSystemFonts:false,useWorkerFetch:false,standardFontDataUrl:join(process.cwd(),'node_modules/pdfjs-dist/standard_fonts/'),wasmUrl:join(process.cwd(),'node_modules/pdfjs-dist/wasm/')});
const createCanvas=(w,h)=>canvas(w,h),scopes=sourceRows.map(r=>r[1]),signal=new AbortController().signal;
async function read(bytes){const task=open(bytes.slice());try{const doc=await task.promise,p=await doc.getPage(7),raw=await p.getTextContent(),items=raw.items.filter(x=>x.str?.trim()).map(x=>[x.str,x.transform,x.width,x.height]),renders=[];for(const scale of [1,1.5]){const vp=p.getViewport({scale}),w=Math.ceil(vp.width),h=Math.ceil(vp.height);need(w*h<=2_000_000,'render-bound');const c=createCanvas(w,h);try{await p.render({canvas:c,viewport:vp,background:'white'}).promise;renders.push({scale,w,h,data:c.getContext('2d').getImageData(0,0,w,h).data,scope:scopes.map(([l,b,r,t])=>{const a=vp.convertToViewportPoint(l,t),z=vp.convertToViewportPoint(r,b);return [Math.floor(a[0]),Math.floor(a[1]),Math.ceil(z[0]),Math.ceil(z[1])];})});}finally{c.width=c.height=1;}}return {pages:doc.numPages,view:p.view,rotation:p.rotate,items,renders};}finally{await task.destroy();}}
function difference(a,b,paint=false){need(a.w===b.w&&a.h===b.h,'raster-size');const counts=a.scope.map(()=>0);let exterior=0,foreignInk=0,changed=0;for(let i=0;i<a.data.length;i+=4){if(a.data[i]===b.data[i]&&a.data[i+1]===b.data[i+1]&&a.data[i+2]===b.data[i+2]&&a.data[i+3]===b.data[i+3])continue;const x=i/4%a.w,y=Math.floor(i/4/a.w),owners=a.scope.flatMap(([l,t,r,v],j)=>x>=l&&x<r&&y>=t&&y<v?[j]:[]);if(!owners.length)exterior++;for(const j of owners)counts[j]++;if(paint&&(a.data[i+3]!==255||Math.min(a.data[i],a.data[i+1],a.data[i+2])<244))foreignInk++;changed++;}
 return {counts,exterior,foreignInk,changed};}
let stage='identity';try{
 need(process.env.GITHUB_REPOSITORY==='devilbats80224-pixel/offline-manual-translator-public-fixtures'&&process.env.PRIVATE_REPO==='true','private-owner');
 const bankBytes=await readFile(join(root,'ci','owner-reviewed-residual-next25.json'));need(sha(bankBytes)==='ef450f786a0480dc4fb0439959394d3b8f22b02094fda24b815c9f074ade567e','review-bank');const bank=JSON.parse(bankBytes),selected=bank.rows.filter(r=>r.document==='foamtec-22'&&['7:14','7:15'].includes(r.uid));need(selected.length===2&&selected.every(r=>r.edition===sourceSHA&&r.paintBlocked===true&&same(r.group,['7:14','7:15']))&&flat(localized.join(''))===flat(selected.map(r=>r.draft).join(''))&&flat(sourceRows.map(r=>r[0]).join(''))===flat(selected.map(r=>r.source).join('')),'exact-approved-compound');
 const origin=new Uint8Array(await readFile(join(root,'fixtures','foamtec-22.pdf')));need(sha(origin)===sourceSHA,'exact-source');
 stage='native-omission';const events=[],omitted=await prepareDisplayBoundPageOmission({source:origin,sourceSha:sourceSHA,pageNumber:7,displayRotation:0,targets:sourceRows.map(([original,scope])=>({original,scope})),open,OPS,onStage:s=>events.push(s)});need(omitted&&omitted.binding.operators===11&&omitted.binding.changedStreams===1&&events.at(-1)==='native-omission-proved','exact-native-omission');
 stage='source-raster-proof';const source=await read(origin),clean=await read(omitted.bytes);need(source.pages===clean.pages&&same(source.view,clean.view)&&source.rotation===clean.rotation,'original-pages');const removal=source.renders.map((r,i)=>difference(r,clean.renders[i]));for(const d of removal)need(d.changed>0&&d.exterior===0&&d.counts.slice(0,6).every(n=>n>=20),'original-exterior-or-glyph');
 stage='native-cjk-foreground';const paintRows=localized.map((text,i)=>({localized:text,box:scopes[i],placement:{x:scopes[i][0]+.85,y:placementY[i],size:10.02},ink:'#000000',traits:{bold:false,italic:false},createCanvas}));const painterEvents=[],visible=await paintDisplayNativeCjkCandidate({omissionPdf:omitted.bytes,omissionSha:omitted.binding.sha,pageNumber:7,displayRotation:0,rows:paintRows,signal,onStage:s=>painterEvents.push(s)});if(!visible){console.log(JSON.stringify({stage,painterEvents,removal}));throw Error('compound-cjk-fit-held');}
 stage='search-carriers';const output=await appendDisplayScopedPageCarriers({visiblePdf:visible.visiblePdf,visibleSha:sha(visible.visiblePdf),pageNumber:7,displayRotation:0,rows:visible.rows,signal});need(output,'native-carriers');
 stage='independent-reopen';const v=await read(visible.visiblePdf),f=await read(output);need([v,f].every(x=>x.pages===source.pages&&same(x.view,source.view)&&x.rotation===source.rotation)&&same(v.items,clean.items),'native-transcript');let j=0;const additions=[];for(const item of f.items){if(j<clean.items.length&&same(item,clean.items[j]))j++;else additions.push(item);}need(j===clean.items.length&&additions.length===localized.length&&flat(additions.map(x=>x[0]).join(''))===flat(localized.join('')),'native-searchable-target');
 // Exact original nonselected native rows retained by the omission proof;
 // only transparent, independently bounded target ink may change afterward.
 const written=clean.renders.map((x,i)=>difference(x,v.renders[i],true)),final=source.renders.map((x,i)=>difference(x,f.renders[i]));
 for(let i=0;i<written.length;i++){need(written[i].exterior===0&&written[i].foreignInk===0&&written[i].counts.slice(0,localized.length).every(n=>n>=20)&&final[i].exterior===0&&difference(v.renders[i],f.renders[i]).changed===0,'target-pixel-owner');}
 console.log(JSON.stringify({stage:'direct-compound-native-proof',sourceSHA,omissionSHA:omitted.binding.sha,finalSHA:sha(output),pages:f.pages,operatorCount:11,changedStreams:1,removal,written,final,searchableTargetSegments:additions.length,modelCalls:0,ordinarySaveVerified:false,workerVerified:false,actualOwnerDeviceImported:false,visualDirectCandidate:true}));
}catch(e){console.error(JSON.stringify({stage,expected:'exact original/compound glyph and foreground/searchable proof',actual:'held',reason:['compound-cjk-fit-held','original-exterior-or-glyph','target-pixel-owner','native-searchable-target','native-carriers','exact-native-omission'].includes(e?.message)?e.message:'stage-held'}));process.exitCode=1;}
