// Single independently read original p1, no translation, no omission,
// no target paint or Save. Output only exact source hashes and numeric
// source operator/geometry/ink/ROI facts.
import {getDocument,OPS} from 'pdfjs-dist/legacy/build/pdf.mjs';
import {WorkerMessageHandler} from 'pdfjs-dist/legacy/build/pdf.worker.mjs';
import {EmbeddedPdfBinaryData} from '../src/pdf-local-codecs.mjs';
import {extractNativePdfPageText} from '../src/native-page-text.mjs';
import {nativeItemOwnershipForPage} from '../src/native-item-ownership.mjs';
import {recoverNativeDamagedLigatureSource} from '../src/native-damaged-ligature-source.mjs';
import {captureBoundedNativeLogicalStyleTranscript} from '../src/pdf-native-scoped-omission.mjs';
import {sourceInkFont} from '../src/native-artwork-source.mjs';
import {reviewedLogicalRoleGeometryCensus} from '../src/native-logical-role-clip-geometry.mjs';
import {pdfVectorMarks} from '../src/pdf-style.mjs';
import {atomicSourceProtectedGeometry} from '../src/pdf-native-atomic-removal-proof.mjs';
import {boundedSourceSHA256 as H} from '../src/bounded-source-sha.mjs';
globalThis.pdfjsWorker={WorkerMessageHandler};
const need=(x)=>{if(!x)throw Error('closed-source-proof');},hash=async b=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',b)),v=>v.toString(16).padStart(2,'0')).join(''),overlap=(a,b)=>a[0]<b[2]&&b[0]<a[2]&&a[1]<b[3]&&b[1]<a[3],inside=(a,b)=>a[0]>=b[0]&&a[1]>=b[1]&&a[2]<=b[2]&&a[3]<=b[3],hex=v=>v.map(x=>x.toString(16).padStart(2,'0')).join('');
let stage='source-read';globalThis.telP1BackgroundProbe=async()=>{
 let task,canvas;const at=performance.now();
 try{
  const source=new Uint8Array(await (await fetch('/source.pdf',{cache:'no-store'})).arrayBuffer()),sourceSHA=await hash(source);need(sourceSHA==='74e5101041acbe79c79ffbb571f20b04756fec4f42e5b6223520d47c49321e03');
  stage='source-page1';task=getDocument({data:source.slice(),disableFontFace:true,fontExtraProperties:true,useSystemFonts:true,isEvalSupported:false,useWasm:true,useWorkerFetch:false,BinaryDataFactory:EmbeddedPdfBinaryData,stopAtErrors:true});
  const doc=await task.promise;need(doc.numPages===7);const pg=await doc.getPage(1),raw=await pg.getTextContent(),view=pg.getViewport({scale:1}),{section}=await extractNativePdfPageText({pg,raw,view,p:1,OPS}),u=section.units[9],owner=nativeItemOwnershipForPage(section)?.rows?.[9];need(owner&&H(u.orig)==='4d745a714164f1b46bfa8dccd3c471f32952b3eb781b9fc1d9119f4bf8dd3939');
  stage='source-operators';const list=await pg.getOperatorList(),annotations=await pg.getAnnotations({intent:'any'});need(list.fnArray.length<=6000);
  stage='source-recovered-owner';const recovered=recoverNativeDamagedLigatureSource({section,unit:u,raw,list,OPS,resolveFont:id=>pg.commonObjs.get(id),resolvePath:(f,c)=>pg.commonObjs.get(f.loadedName+'_path_'+c)?.path}),logicalCurrent=recovered?.sourceSHA==='7b68fe5510851da3d89100c569d3265e044d8656d95750c376b7a0972dea7330';
  const operators=logicalCurrent?[...new Set(recovered.occurrences.map(x=>x.operator))]:[],rawIndices=logicalCurrent?[...new Set(recovered.occurrences.map(x=>x.rawIndex))]:[];const operatorCurrent=operators.length>0&&rawIndices.every(i=>owner.indices.includes(i));
  stage='source-owner-geometry';const geometry=reviewedLogicalRoleGeometryCensus({section,raw,list,OPS,memberOrdinals:[9],annotationCount:annotations.length}),rawScopes=u.boxes.map(b=>[b.x,b.y-b.h*.22,b.x+b.w,b.y+b.h*.88]);
  need(rawScopes.length===1&&rawScopes[0].every(Number.isFinite)&&inside(rawScopes[0],section.view.viewBox));
  const scope=rawScopes[0],geometryCurrent=geometry?.scopes?.length===1&&JSON.stringify(geometry.scopes[0])===JSON.stringify(scope);
  stage='source-fill-candidates';const marks=pdfVectorMarks(list,OPS).filter(m=>inside(scope,m.box)&&(!operatorCurrent||m.pathIndex<Math.min(...operators))&&list.fnArray[m.pathIndex]===OPS.constructPath&&[OPS.fill,OPS.eoFill].includes(list.argsArray[m.pathIndex]?.[0]));
  const background=marks.length===1?marks[0]:null;
  stage='source-show-ink';const tr=captureBoundedNativeLogicalStyleTranscript(pg,list,OPS),selected=tr?.out.filter(r=>operators.includes(r.i))??[],candidate=operatorCurrent?sourceInkFont(list,operators,OPS):null,styleCurrent=operatorCurrent&&selected.length===operators.length&&selected.every(r=>r.eligible&&r.style?.ink===selected[0].style?.ink);
  const ink=styleCurrent&&candidate&&candidate.ink!==selected[0].style.ink?null:styleCurrent?selected[0].style.ink:candidate?.ink??null;
  const otherShows=(tr?.out??[]).filter(r=>!operators.includes(r.i)&&/\S/u.test(r.text)&&overlap(r.bounds,scope)).map(r=>({operator:r.i,bounds:r.bounds,sourceSHA:H(r.text),ink:r.style?.ink??null}));
  stage='source-conflicts';const records=atomicSourceProtectedGeometry(raw,new Set(owner.indices),list,section.view.viewBox,OPS,{records:true});
  const conflicts=records?.filter(r=>overlap(r.scope,scope)).map(r=>({index:r.index,kind:r.kind,scope:r.scope}))??null;
  stage='source-original-raster';const vp=pg.getViewport({scale:1200/792});canvas=document.createElement('canvas');canvas.width=Math.ceil(vp.width);canvas.height=Math.ceil(vp.height);const ctx=canvas.getContext('2d',{alpha:true,colorSpace:'srgb',willReadFrequently:true});need(ctx?.getContextAttributes?.().alpha===true&&ctx.getContextAttributes().colorSpace==='srgb');ctx.fillStyle='#ffffff';ctx.fillRect(0,0,canvas.width,canvas.height);await pg.render({canvas,canvasContext:ctx,viewport:vp}).promise;
  const a=vp.convertToViewportPoint(scope[0],scope[3]),b=vp.convertToViewportPoint(scope[2],scope[1]),roi=[Math.floor(a[0]),Math.floor(a[1]),Math.ceil(b[0]),Math.ceil(b[1])],w=roi[2]-roi[0],h=roi[3]-roi[1];need(w>0&&h>0&&w*h<=300000&&roi[0]>=0&&roi[1]>=0&&roi[2]<=canvas.width&&roi[3]<=canvas.height);
  const pixels=ctx.getImageData(roi[0],roi[1],w,h).data,bg=background?.ink.slice(1).match(/../gu).map(x=>parseInt(x,16))??null,fg=ink?.slice(1).match(/../gu).map(x=>parseInt(x,16))??null;let bgCount=0,fgCount=0,mixtureCount=0,otherCount=0,nonOpaque=0;const histogram=new Map();
  for(let i=0;i<pixels.length;i+=4){const c=[pixels[i],pixels[i+1],pixels[i+2]];if(pixels[i+3]!==255)nonOpaque++;const color=c[0]*65536+c[1]*256+c[2];histogram.set(color,(histogram.get(color)??0)+1);if(!bg||!fg){otherCount++;continue;}if(c.every((x,j)=>x===bg[j])){bgCount++;continue;}if(c.every((x,j)=>x===fg[j])){fgCount++;continue;}let lo=0,hi=1;for(let j=0;j<3;j++){const n=fg[j]-bg[j];if(n===0){if(c[j]!==bg[j])lo=2;continue;}const p=(c[j]-bg[j]-.5)/n,q=(c[j]-bg[j]+.5)/n;lo=Math.max(lo,Math.min(p,q));hi=Math.min(hi,Math.max(p,q));}if(lo<=hi)mixtureCount++;else otherCount++;}
  stage='source-current';return {status:'source-only-observed',sourceSHA,page:1,ordinal:9,logicalSHA:logicalCurrent?recovered.sourceSHA:null,logicalCurrent,operatorCurrent,geometryCurrent,sourceGeometrySHA:owner.geometrySHA,operators,rawIndices,ownerRawIndices:owner.indices,scope,fillCandidates:marks.map(m=>({operator:m.pathIndex,ink:m.ink,box:m.box})),fill:background?{operator:background.pathIndex,ink:background.ink,box:background.box}:null,foreground:{ink,styleCurrent,sourceInkFontMatches:!!ink&&candidate?.ink===ink,shows:selected.map(r=>({operator:r.i,bounds:r.bounds,sourceSHA:H(r.text),bold:r.style?.bold??null,italic:r.style?.italic??null}))},otherShows,conflicts,annotationCount:annotations.length,raster:{roi,w,h,bgCount,fgCount,mixtureCount,otherCount,nonOpaque,topColors:[...histogram].sort((a,b)=>b[1]-a[1]).slice(0,8).map(([v,count])=>({rgb:'#'+v.toString(16).padStart(6,'0'),count})),roiSHA:await hash(pixels)},elapsedMs:Math.round(performance.now()-at),physicalAcceptance:'held',saveVerified:false,wholeDocumentSemanticAcceptance:false};
 }catch(e){return {status:'source-only-held',stage,elapsedMs:Math.round(performance.now()-at),physicalAcceptance:'held',saveVerified:false,wholeDocumentSemanticAcceptance:false};}
 finally{if(canvas)canvas.width=canvas.height=1;await task?.destroy();}
};
