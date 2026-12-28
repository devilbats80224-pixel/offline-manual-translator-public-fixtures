import {createHash} from 'node:crypto';
import {readFile} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import {getDocument,VerbosityLevel,OPS} from 'pdfjs-dist/legacy/build/pdf.mjs';
import {createCanvas} from '@napi-rs/canvas';
import {extractNativePdfPageText} from './src/native-page-text.mjs';
import {nativeRunInCelsiusSourceGroups,readNativeRunInCelsiusPhysicalGroup} from './src/native-run-in-celsius-source.mjs';
import {captureBoundedNativeLogicalOmissionTranscript,reviewedSingletonSelectedRawSHAs} from './src/pdf-native-scoped-omission.mjs';
import {matchRecoveredPhysicalLineShows} from './src/native-recovered-line-matching.mjs';
import {captureRecoveredRecordedBBoxes,recoveredNativeDisplayTaskFinished,bindRecoveredNativeDisplayShows} from './src/native-recovered-display-binding.mjs';
import {projectPdfjsDisplayPathFolds} from './src/native-pdfjs-display-path-fold.mjs';

const H=x=>createHash('sha256').update(x).digest('hex'),edition='055856c92056b76851d49f2ca0d54e52104967bdfb3f41f4062098bb4cd91e39';
const figure=[238.0800018,675.1199951,407.2420044,758.2799987999999],rows=[
 {ordinal:3,source:[240.4,675.6,402,690.4]},
 {ordinal:4,source:[290,708,406.4,725.2]}];
// Same exact loaded source page, no model/translation/target or publication.
async function assayNative(page,doc,createCanvas){
 const receipt={sourceOnly:true,paintAuthority:false,renderCount:0,stage:'native-source-page'};
 let c;
 const held=(reason)=>({...receipt,reason});
 try{
  const raw=await page.getTextContent(),base=page.getViewport({scale:1}),extracted=await extractNativePdfPageText({pg:page,raw,view:base,p:1,OPS}),section=extracted?.section;
  if(!section)return held('native-extraction-held');
  const groups=nativeRunInCelsiusSourceGroups(section);
  receipt.sourceGroups=groups.length;
  if(groups.length!==1)return held('native-recovered-group-held');
  const owner=readNativeRunInCelsiusPhysicalGroup(section,groups[0].memberOrdinals[0]);
  if(!owner?.current())return held('native-physical-group-held');
  receipt.sourceRows=owner.rows.length;receipt.selectedRawItems=owner.indices.length;
  const list=extracted.operatorList??await page.getOperatorList(),transcript=captureBoundedNativeLogicalOmissionTranscript(page,list,OPS);
  if(!transcript)return held('native-transcript-held');
  receipt.sourceOperatorCount=list.fnArray.length;
  const selected=owner.rows.map(row=>matchRecoveredPhysicalLineShows(transcript.out,row.scope,row.text,{microIdentity:true}));
  if(selected.some(m=>m?.length!==1))return held('native-line-match-held');
  const showGroups=selected.map(m=>m[0].map(i=>transcript.out[i].i)),hashes=reviewedSingletonSelectedRawSHAs(list,OPS,showGroups);
  receipt.selectedShowCount=showGroups.flat().length;
  if(!hashes||!owner.current())return held('native-source-show-held');
  const flat=showGroups.flat();if(!flat.length||new Set(flat).size!==flat.length||flat.some((v,i)=>i&&v<=flat[i-1]))return held('native-source-show-order-held');
  receipt.stage='native-before-record';
  receipt.recordedBefore=page.recordedBBoxes!==null;if(receipt.recordedBefore)return held('native-existing-record');
  const vp=page.getViewport({scale:Math.min(1.8,1200/Math.max(base.width,base.height))}),w=Math.ceil(vp.width),h=Math.ceil(vp.height);
  if(w<=0||h<=0||w>1200||h>1200||w*h>1440000)return held('native-viewport-held');
  c=createCanvas(w,h);receipt.stage='native-render';
  const renderTask=page.render({canvas:c,viewport:vp,background:'white',recordOperations:true});await renderTask.promise;receipt.renderCount++;
  const display=renderTask?._internalRenderTask?.operatorList,record=page.recordedBBoxes;
  receipt.width=w;receipt.height=h;receipt.displayOperatorCount=display?.fnArray?.length??0;receipt.recordLength=record?.length??0;
  const taskFinished=recoveredNativeDisplayTaskFinished(renderTask,page,c,vp,null,display),recordProof=captureRecoveredRecordedBBoxes(page,record,display?.fnArray?.length);
  receipt.actualTaskFinished=taskFinished;receipt.recordProofCurrent=recordProof?.current()===true;
  if(!taskFinished)return held('native-render-task-identity-held');
  if(!receipt.recordProofCurrent)return held('native-record-proof-held');
  receipt.stage='native-display-binding';
  const binding=bindRecoveredNativeDisplayShows({sourceList:list,displayList:display,ops:OPS,groups:showGroups,hashes});
  receipt.sourceFold=!!projectPdfjsDisplayPathFolds(list,OPS);receipt.displayFold=!!projectPdfjsDisplayPathFolds(display,OPS);
  if(!binding?.current()||!recordProof.current()||!owner.current())return held('native-display-binding-held');
  receipt.mappedShowCount=binding.groups.flat().length;
  receipt.emptyRecordCount=binding.groups.flat().filter(i=>record.isEmpty(i)).length;
  if(receipt.emptyRecordCount)return held('native-record-empty-held');
  receipt.stage='native-recorded-bounds';
  let valid=true;for(const i of binding.groups.flat()){
   const b=[record.minX(i),record.minY(i),record.maxX(i),record.maxY(i)];
   if(!b.every(Number.isFinite)||b[0]<0||b[1]<0||b[2]>1||b[3]>1||b[0]>=b[2]||b[1]>=b[3]||b[0]===0&&b[1]===0&&b[2]===1&&b[3]===1)valid=false;
  }
  return {...receipt,reason:valid&&binding.current()&&recordProof.current()?'native-source-recorded-current':'native-record-bounds-held'};
 }catch{return held('native-source-assay-exception');}
 finally{if(c)c.width=c.height=1;}
}

let task,canvas,phase='source-identity';const result={sourceOnly:true,paintAuthority:false,previewAccepted:false,renderCount:0};
const need=(v,s)=>{if(!v)throw Error(s);};
try{
 const bytes=await readFile(process.argv[2]);need(bytes.length===260725&&H(bytes)===edition,'source-identity');
 task=getDocument({data:new Uint8Array(bytes),disableFontFace:false,fontExtraProperties:true,isEvalSupported:false,useSystemFonts:false,useWorkerFetch:false,standardFontDataUrl:fileURLToPath(new URL('./node_modules/pdfjs-dist/standard_fonts/',import.meta.url)),wasmUrl:fileURLToPath(new URL('./node_modules/pdfjs-dist/wasm/',import.meta.url)),verbosity:VerbosityLevel.ERRORS});
 const doc=await task.promise,page=await doc.getPage(1),view=page.getViewport({scale:2.7}),base=page.getViewport({scale:1}),host=page.getViewport({scale:Math.min(1.8,1200/Math.max(base.width,base.height))});
 need(doc.numPages===1&&page.rotate===0,'page-identity');
 result.native=await assayNative(page,doc,createCanvas);result.renderCount+=result.native.renderCount;
 const scope=(v,q,inward=false)=>{const a=v.convertToViewportPoint(q[0],q[3]),z=v.convertToViewportPoint(q[2],q[1]);return inward?[Math.ceil(a[0]),Math.ceil(a[1]),Math.floor(z[0]),Math.floor(z[1])]:[Math.floor(a[0]),Math.floor(a[1]),Math.ceil(z[0]),Math.ceil(z[1])];};
 const crop=scope(view,figure),W=crop[2]-crop[0],H0=crop[3]-crop[1];need(W*H0<110000&&W>0&&H0>0,'bounded-owner-region');
 phase='one-bounded-owner-render';canvas=createCanvas(W,H0);await page.render({canvas,viewport:view,transform:[1,0,0,1,-crop[0],-crop[1]],background:'white'}).promise;result.renderCount++;
 const data=canvas.getContext('2d',{willReadFrequently:true}).getImageData(0,0,W,H0).data,relative=q=>q.map((v,i)=>v-crop[i%2]),inside=(q,x,y)=>x>=q[0]&&x<q[2]&&y>=q[1]&&y<q[3],pix=(x,y)=>Array.from(data.subarray((y*W+x)*4,(y*W+x)*4+4));
 const summary=(q,accept)=>{const hist=new Map();let count=0,lo=[255,255,255],hi=[0,0,0],dark=0,nonOpaque=0,first=null,mismatch=null;
  for(let y=q[1];y<q[3];y++)for(let x=q[0];x<q[2];x++){if(!accept(x,y))continue;const p=pix(x,y),key=p.slice(0,3).join(',');count++;hist.set(key,(hist.get(key)??0)+1);if(p[3]!==255)nonOpaque++;if(Math.max(...p.slice(0,3))<100)dark++;lo=lo.map((v,i)=>Math.min(v,p[i]));hi=hi.map((v,i)=>Math.max(v,p[i]));if(!first)first={xy:[x-q[0],y-q[1]],rgb:p.slice(0,3)};else if(!mismatch&&p.slice(0,3).some((v,i)=>v!==first.rgb[i]))mismatch={xy:[x-q[0],y-q[1]],rgb:p.slice(0,3)};}
  return {count,distinct:hist.size,top:[...hist].sort((a,b)=>b[1]-a[1]).slice(0,5).map(([k,n])=>({rgb:k.split(',').map(Number),count:n})),lo,hi,dark,nonOpaque,first,mismatch};};
 const components=(q,cut)=>{const seen=new Uint8Array(W*H0),out=[];for(let y=q[1];y<q[3];y++)for(let x=q[0];x<q[2];x++){const i=y*W+x;if(seen[i]||Math.max(...pix(x,y).slice(0,3))>=cut)continue;const queue=[i];seen[i]=1;let b=[x,y,x+1,y+1];for(let k=0;k<queue.length;k++){const j=queue[k],xx=j%W,yy=Math.floor(j/W);b=[Math.min(b[0],xx),Math.min(b[1],yy),Math.max(b[2],xx+1),Math.max(b[3],yy+1)];for(let Y=yy-1;Y<=yy+1;Y++)for(let X=xx-1;X<=xx+1;X++){if(!inside(q,X,Y))continue;const n=Y*W+X;if(!seen[n]&&Math.max(...pix(X,Y).slice(0,3))<cut){seen[n]=1;queue.push(n);}}}out.push({count:queue.length,bounds:b.map((v,i)=>v-q[i%2]),touches:[b[0]===q[0],b[1]===q[1],b[2]===q[2],b[3]===q[3]]});}
 return {count:out.length,largest:out.sort((a,b)=>b.count-a.count).slice(0,12)};};
 result.cropDimensions=[W,H0];result.rows=rows.map(({ordinal,source})=>{
  const preferred=[Math.max(figure[0],source[0]-1.6),Math.max(figure[1],source[1]-1.6),Math.min(figure[2],source[2]+1.6),Math.min(figure[3],source[3]+1.6)],hp=scope(host,preferred,true),lo=host.convertToPdfPoint(hp[0]+1e-7,hp[3]-1e-7),hi=host.convertToPdfPoint(hp[2]-1e-7,hp[1]+1e-7),frame=relative(scope(view,[...lo,...hi])),s=relative(scope(view,source));
  need(frame[0]>=0&&frame[1]>=0&&frame[2]<=W&&frame[3]<=H0&&s[0]>=frame[0]&&s[1]>=frame[1]&&s[2]<=frame[2]&&s[3]<=frame[3],'source-region');
  const sides=[[frame[0],frame[1],frame[2],s[1]],[frame[0],s[3],frame[2],frame[3]],[frame[0],s[1],s[0],s[3]],[s[2],s[1],frame[2],s[3]]];
  return {ordinal,frameSize:[frame[2]-frame[0],frame[3]-frame[1]],sourceRelative:s.map((v,i)=>v-frame[i%2]),free:summary(frame,(x,y)=>!inside(s,x,y)),inside:summary(s,()=>true),sides:sides.map(q=>summary(q,()=>true)),darkComponents:components(frame,120),midComponents:components(frame,180)};
 });
 result.ok=true;phase='measured-source-region';
}catch(e){result.ok=false;result.refusal=['source-identity','page-identity','bounded-owner-region','source-region'].includes(e?.message)?e.message:'unexpected-source-assay';}
finally{if(canvas)canvas.width=canvas.height=1;await task?.destroy().catch(()=>{});console.log(JSON.stringify({...result,phase}));if(!result.ok)process.exitCode=1;}
