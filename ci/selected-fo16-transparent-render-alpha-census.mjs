// Closed isolated source route witness; no provider, model, Save, product write, or raw document output.
import assert from 'node:assert/strict';
import {readFile,writeFile,unlink} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {fileURLToPath} from 'node:url';
import {createCanvas,ImageData} from '@napi-rs/canvas';
import {PDFDocument,StandardFonts,PDFName,PDFRef,PDFRawStream} from 'pdf-lib';
import {getDocument,OPS} from 'pdfjs-dist/legacy/build/pdf.mjs';
import {extractNativePdfPageText} from '../src/native-page-text.mjs';
import {bindNativeItemOwnershipDocument,nativeOwnedOrdinaryLineIndicesForDocument,readNativeOwnedMultilineLineIndicesAndOwner} from '../src/native-item-ownership.mjs';
import * as original from '../src/ordinary-native-draft-owner.mjs';
import {captureOrdinaryAdaptiveSourceBytes,prepareOrdinaryDraftNativeParagraphAdaptiveSource,readAdaptiveParagraphSource} from '../src/native-ordinary-primary-adaptive-source.mjs';
import {contextualPageDigest,verifyReviewedContextualSeedPageBindings} from '../src/private-contextual-reviewed-batch.mjs';
import {detectDocumentProfile} from '../src/document-profile.mjs';
import {defaultTerms} from '../src/glossary.mjs';
import {maintenanceContext,translationIssues} from '../src/translation-quality.mjs';
import {printedNumericInvariant} from '../src/printed-literal-policy.mjs';
import {guardDomainSenseDraft,admitsDomainSentence} from '../src/domain-candidate-admission.mjs';
import {conditionScreen,exactBrandOrder} from '../src/whole-source-operational-screen.mjs';
import {acceptsApprovedEtchText} from '../src/etch-equipment-terms.mjs';
import {acceptsApprovedBrandText} from '../src/approved-consumable-brands.mjs';
import {preserveInstruction} from '../src/core.mjs';
import {canonicalMiraWipeReading} from '../src/approved-domain-relations.mjs';
import {proposeNativePaperSafetyLabel} from '../src/native-white-island.mjs';
import pack from '../src/reviewed-public-contextual-seed.json' with {type:'json'};
const H=b=>createHash('sha256').update(b).digest('hex'),hex=x=>typeof x==='string'&&/^[a-f0-9]{64}$/.test(x);
const file=new URL('../src/ordinary-native-draft-owner.mjs',import.meta.url),clone=new URL('../src/.qa-fo16-owner-route.mjs',import.meta.url);
const before=await readFile(file,'utf8');
const replace=(s,a,b)=>{assert.equal(s.split(a).length,2,'exact observation seam');return s.replace(a,b);};
let instrumented=replace(before,'terms,context,current}={},single=false){\n try{','terms,context,current,onRoute}={},single=false){\n const note=s=>{try{onRoute?.(s);}catch{}};const held=s=>{note(s);return null;};\n try{');
instrumented=replace(instrumented,"context.nativePageView!==section.view)return null;","context.nativePageView!==section.view)return held('input-held');");
instrumented=replace(instrumented,"!same(membership.lines.flatMap(x=>x.indices),checked.owner.indices))return null;","!same(membership.lines.flatMap(x=>x.indices),checked.owner.indices))return held('membership-held');");
instrumented=replace(instrumented,"!Array.isArray(unresolved))return null;","!Array.isArray(unresolved))return held('body-context-held');");
instrumented=replace(instrumented,"if(!active()||!semantic()||!active())return null;","if(!active())return held('body-current-held');if(!semantic())return held('semantic-held');if(!active())return held('terminal-current-held');");
instrumented=replace(instrumented,"semanticApproved:false,saveVerified:false}));return token;","semanticApproved:false,saveVerified:false}));note('token-current');return token;");
instrumented=replace(instrumented," }catch{return null;}\n}\nexport function readOrdinaryDraftNativeOwner"," }catch{return held('exception-held');}\n}\nexport function readOrdinaryDraftNativeOwner");
await writeFile(clone,instrumented,{flag:'wx',mode:0o600});
const traced=await import(clone);
async function parse(source){
 source=new Uint8Array(source);assert.ok(captureOrdinaryAdaptiveSourceBytes(source),'fixture must supply genuine fixed Uint8Array');const digest=H(source),open=(bytes,extra={})=>getDocument({data:new Uint8Array(bytes),disableFontFace:false,fontExtraProperties:true,useSystemFonts:false,standardFontDataUrl:fileURLToPath(new URL('../node_modules/pdfjs-dist/standard_fonts/',import.meta.url)),...extra});
 const task=open(source,{disableFontFace:true}),pdf=await task.promise,sections=[];
 for(let p=1;p<=pdf.numPages;p++){const pg=await pdf.getPage(p),raw=await pg.getTextContent(),view=pg.getViewport({scale:1}),{section}=await extractNativePdfPageText({pg,raw,view,p,OPS});sections.push(section);}
 return {source,task,doc:{fileDigest:digest,sections,nativeSourceItemAt:bindNativeItemOwnershipDocument(sections,digest)},open,OPS};
}
function argsFor(f,section,ordinal,target,unresolved=false){
 const {doc}=f,u=section.units[ordinal],terms=defaultTerms('fab'),context=Object.freeze({nativeDocumentRef:doc,nativeSectionRef:section,nativePageUnits:section.units,nativePageView:section.view,nativePageRotation:section.view.rotation,sourcePage:section.p,sourceOrdinal:ordinal,nativePageLines:section.units.map(q=>q.text),maintenanceContext:maintenanceContext(section.units.map(q=>q.text)),documentDigest:doc.fileDigest});
 const body={lines:section.units.map(q=>q.orig),result:section.units.map(q=>q.orig),unresolved:section.units.map(()=>false)};body.result[ordinal]=target;body.unresolved[ordinal]=unresolved;
 return {doc,section,body,ordinal,terms,context,current:()=>true};
}
function captureBoth(args){
 const source=args.section.units[args.ordinal],name=source.boxes.length===1?'captureOrdinarySingleLineDraftNativeOwner':'captureOrdinaryDraftNativeOwner',events=[],baselineEvents=[];
 const baseline=original[name]({...args,onRoute:x=>baselineEvents.push(x)}),token=traced[name]({...args,onRoute:x=>events.push(x)});
 assert.equal(!!baseline,!!token,'observer must not change acceptance');assert.equal(baselineEvents.length,0);assert.throws(()=>assert.equal(baselineEvents.length,1),/Expected values to be strictly equal/,'baseline RED lacks exact observer');
 assert.equal(events.length,1,'observer must report exactly first gate or admitted');
 return {baseline,events};
}
async function synthetic(){
 const pdf=await PDFDocument.create(),pg=pdf.addPage([600,800]),font=await pdf.embedFont(StandardFonts.Helvetica);pg.drawText('Inspect the cover.',{x:54,y:720,font,size:12});
 const nodeBuffer=Buffer.from(await pdf.save());assert.equal(captureOrdinaryAdaptiveSourceBytes(nodeBuffer),null,'RED fixture Buffer cannot pass current byte custody');const f=await parse(nodeBuffer);
 try{
  const s=f.doc.sections[0],i=s.units.findIndex(u=>u.orig==='Inspect the cover.'),u=s.units[i],target='檢查外蓋。';assert.ok(i>=0&&u.boxes.length===1);u.put(target);
  let a=argsFor(f,s,i,target),q=captureBoth(a);assert.ok(q.baseline);assert.deepEqual(q.events,['token-current']);const stages=[];await prepareOrdinaryDraftNativeParagraphAdaptiveSource({...f,...a,committedTarget:target,ordinaryDraftOwner:q.baseline,onStage:s=>stages.push(s)});assert.equal(stages[0],'ordinary-primary-current-target','GREEN genuine fixed bytes must enter physical source stage');
  a.body.unresolved[i]=true;q=captureBoth(a);assert.equal(q.baseline,null);assert.deepEqual(q.events,['body-current-held']);
  u.put(null);a.body.unresolved[i]=false;q=captureBoth(a);assert.equal(q.baseline,null);assert.deepEqual(q.events,['input-held']);
  console.log(JSON.stringify({schema:'fo16-owner-route-observer-regression-v1',baselineTraceAbsent:true,tracedGreen:3,acceptanceEqual:3,bufferCustodyRed:true,physicalSourceStageGreen:true}));
 }finally{await f.task.destroy();}
}
// Isolated same-scale source-vs-clean raster census. No target is rendered,
// no candidate is Save-eligible, and protected pixel failure is never hidden.
async function sourceRaster(f,bytes,pageNumber,scale){
 const task=f.open(bytes,{disableFontFace:false,fontExtraProperties:true}),previous=globalThis.ImageData;globalThis.ImageData=ImageData;
 try{const pg=await(await task.promise).getPage(pageNumber),view=pg.getViewport({scale}),width=Math.ceil(view.width),height=Math.ceil(view.height);assert.ok(width*height<=1440000);
  const c=createCanvas(width,height),g=c.getContext('2d',{alpha:true,colorSpace:'srgb'});if(!g.getContextAttributes)g.getContextAttributes=()=>({alpha:true,colorSpace:'srgb',willReadFrequently:true});
  await pg.render({canvasContext:g,viewport:view}).promise;
  return {width,height,view,rgba:new Uint8Array(g.getImageData(0,0,width,height).data)};
 }finally{globalThis.ImageData=previous;await task.destroy();}
}
function scopeMask(frame,scopes){
 const m=new Uint8Array(frame.width*frame.height);for(const q of scopes){const a=frame.view.convertToViewportRectangle(q),x0=Math.max(0,Math.floor(Math.min(a[0],a[2]))),x1=Math.min(frame.width,Math.ceil(Math.max(a[0],a[2]))),y0=Math.max(0,Math.floor(Math.min(a[1],a[3]))),y1=Math.min(frame.height,Math.ceil(Math.max(a[1],a[3])));for(let y=y0;y<y1;y++)m.fill(1,y*frame.width+x0,y*frame.width+x1);}return m;
}
function rasterCensus(before,after,sourceScopes,protectedScopes){
 assert.equal(before.width,after.width);assert.equal(before.height,after.height);assert.equal(JSON.stringify(before.view.transform),JSON.stringify(after.view.transform));
 const source=scopeMask(before,sourceScopes),foreign=scopeMask(before,protectedScopes);let changed=0,inOwner=0,exterior=0,protectedChanged=0;
 for(let i=0;i<source.length;i++){const p=i*4;if(before.rgba[p]!==after.rgba[p]||before.rgba[p+1]!==after.rgba[p+1]||before.rgba[p+2]!==after.rgba[p+2]||before.rgba[p+3]!==after.rgba[p+3]){changed++;if(source[i])inOwner++;else exterior++;if(foreign[i])protectedChanged++;}}
 return {width:before.width,height:before.height,beforeSHA:H(before.rgba),afterSHA:H(after.rgba),changed,inOwner,exterior,protectedChanged,exteriorEqual:exterior===0,protectedEqual:protectedChanged===0};
}
const alphaDisplayFile=new URL('../src/pdf-native-display-replacement.mjs',import.meta.url),alphaDisplayClone=new URL('../src/.qa-fo16-target-alpha-display.mjs',import.meta.url),alphaDisplayBefore=await readFile(alphaDisplayFile,'utf8');
const alphaCode=`
let qaAlphaRows=[];export function qaReadAlphaRows(){const x=qaAlphaRows;qaAlphaRows=[];return x;}
export async function qaProbeTargetAlpha({page,viewport,w,h,bg,createCanvas,white,scope,ink}){
 let trans,replay,straight,reconstructed;
 try{
  if(!ink||!/^#[0-9a-f]{6}$/.test(ink)||!Number.isSafeInteger(w)||!Number.isSafeInteger(h)||w*h>1440000)return {status:'input-held'};
  const base=new Uint8Array(white),palette=ink.slice(1).match(/../g).map(x=>parseInt(x,16));
  trans=createCanvas(w,h);const tg=trans.getContext('2d',{willReadFrequently:true});await page.render({canvas:trans,viewport,background:'rgba(0,0,0,0)'}).promise;
  const rgba=new Uint8Array(tg.getImageData(0,0,w,h).data),solid=(c)=>{const g=c.getContext('2d',{willReadFrequently:true});g.fillStyle='rgb('+bg.slice(0,3).join(',')+')';g.fillRect(0,0,w,h);return g;};
  replay=createCanvas(w,h);const rg=solid(replay);rg.drawImage(trans,0,0);const actualReplay=new Uint8Array(rg.getImageData(0,0,w,h).data);
  straight=createCanvas(w,h);const sg=straight.getContext('2d',{willReadFrequently:true}),im=sg.createImageData(w,h);
  for(let k=0;k<rgba.length;k+=4){if(rgba[k+3])im.data.set(palette,k);im.data[k+3]=rgba[k+3];}sg.putImageData(im,0,0);
  const straightRead=new Uint8Array(sg.getImageData(0,0,w,h).data);reconstructed=createCanvas(w,h);const cg=solid(reconstructed);cg.drawImage(straight,0,0);const exactReplay=new Uint8Array(cg.getImageData(0,0,w,h).data);
  const points=[[scope[0],scope[1]],[scope[0],scope[3]],[scope[2],scope[1]],[scope[2],scope[3]]].map(q=>viewport.convertToViewportPoint(...q)),q=[Math.floor(Math.min(...points.map(p=>p[0]))),Math.floor(Math.min(...points.map(p=>p[1]))),Math.ceil(Math.max(...points.map(p=>p[0]))),Math.ceil(Math.max(...points.map(p=>p[1])))] ;
  const counts={whiteChanged:0,alphaNonzero:0,alphaHigh:0,opaque:0,partial:0,transparent:0,alphaOutside:0,whiteWithoutAlpha:0,alphaWithoutWhite:0,nonopaqueWhite:0,wrongOpaquePalette:0,partialBeyondPremul:0,straightAlphaChanged:0,actualReplayMismatch:0,exactPaletteReplayMismatch:0,actualReplayMaxByteDelta:0,exactReplayMaxByteDelta:0,whiteAliasChanged:0};
  for(let k=0;k<rgba.length;k+=4){const x=k/4%w,y=Math.floor(k/4/w),alpha=rgba[k+3],changed=bg.some((v,j)=>base[k+j]!==v);if(changed)counts.whiteChanged++;if(base[k+3]!==255)counts.nonopaqueWhite++;if(alpha){counts.alphaNonzero++;if(alpha>=192)counts.alphaHigh++;if(alpha===255){counts.opaque++;if(palette.some((v,j)=>rgba[k+j]!==v))counts.wrongOpaquePalette++;}else{counts.partial++;if(palette.some((v,j)=>Math.abs(v-rgba[k+j])>Math.ceil(255/alpha)))counts.partialBeyondPremul++;}if(x<q[0]||x>=q[2]||y<q[1]||y>=q[3])counts.alphaOutside++;if(!changed)counts.alphaWithoutWhite++;}else{counts.transparent++;if(changed)counts.whiteWithoutAlpha++;}
   if(straightRead[k+3]!==alpha)counts.straightAlphaChanged++;
   let z=0,z2=0,z3=0;for(let j=0;j<4;j++){z=Math.max(z,Math.abs(base[k+j]-actualReplay[k+j]));z2=Math.max(z2,Math.abs(base[k+j]-exactReplay[k+j]));z3=Math.max(z3,Math.abs(base[k+j]-white[k+j]));}if(z)counts.actualReplayMismatch++;if(z2)counts.exactPaletteReplayMismatch++;if(z3)counts.whiteAliasChanged++;counts.actualReplayMaxByteDelta=Math.max(counts.actualReplayMaxByteDelta,z);counts.exactReplayMaxByteDelta=Math.max(counts.exactReplayMaxByteDelta,z2);
  }
  return {status:'transparent-render-census',counts,actualWhiteByteEqual:counts.actualReplayMismatch===0,exactPaletteWhiteByteEqual:counts.exactPaletteReplayMismatch===0,sourceOnly:true};
 }catch(e){return {status:'transparent-render-held',exception:e?.name??'error'};}finally{for(const c of [trans,replay,straight,reconstructed])if(c)c.width=c.height=1;}
}
`;
const alphaDisplay=alphaCode+replace(alphaDisplayBefore,"const pixels=g.getImageData(0,0,w,h).data,frame={w,h,pixels,point:(x,y)=>viewport.convertToViewportPoint(x,y)};\n   const composed=composeAdaptiveOpticalImage(","const pixels=g.getImageData(0,0,w,h).data,frame={w,h,pixels,point:(x,y)=>viewport.convertToViewportPoint(x,y)};\n   const qaPolicy=authoredInkPolicy&&readRecoveredAuthoredInkPolicy(authoredInkPolicy,authoredTarget);if(qaPolicy?.styleProjection==='authored-uniform-owner'&&qaPolicy.palette.length===1)qaAlphaRows.push(await qaProbeTargetAlpha({page:p,viewport,w,h,bg,createCanvas,white:pixels,scope:scopes[i],ink:qaPolicy.palette[0]}));\n   const composed=composeAdaptiveOpticalImage(");
await writeFile(alphaDisplayClone,alphaDisplay,{flag:'wx',mode:0o600});
const alphaObserved=await import(alphaDisplayClone);
const colorReflowFile=new URL('../src/pdf-paragraph-reflow.mjs',import.meta.url),colorReflowClone=new URL('../src/.qa-fo16-target-color-reflow.mjs',import.meta.url),colorReflowBefore=await readFile(colorReflowFile,'utf8');
const classifierWatch=`
 try{
  if(directions?.length===1){const d=directions[0],den=d.reduce((n,x)=>n+x*x,0),tally={changed:0,exactCombined:0,foreign:0,nonopaque:0,backgroundMismatch:0,lsAccepted:0,lsRejected:0,intervalFeasible:0,intervalImpossible:0,lsRejectedButFeasible:0,lsRejectedAndImpossible:0,guaranteedDark:0,possibleDark:0,first:null};
   const inside=(q,x,y)=>x>=q[0]&&x<q[2]&&y>=q[1]&&y<q[3];
   for(let cell=0;cell<pw.length;cell++){if(cw[cell]===pw[cell])continue;const k=cell*4,x=cell%W,y=Math.floor(cell/W);tally.changed++;if(vw[cell]!==pw[cell])continue;tally.exactCombined++;if(!inside(q,x,y)||blocked.some(z=>inside(z,x,y)))tally.foreign++;if(c[k+3]!==255||p[k+3]!==255||v[k+3]!==255)tally.nonopaque++;if(background.some((b,j)=>c[k+j]!==b))tally.backgroundMismatch++;
    const val=[v[k],v[k+1],v[k+2]],diff=val.map((z,i)=>z-background[i]),ls=d.reduce((n,z,i)=>n+z*diff[i],0)/den,actual=adaptiveAuthoredCoverage(v,k,background,directions);let lo=0,hi=1;
    for(let i=0;i<3;i++){if(!d[i]){if(Math.abs(diff[i])>1){lo=1;hi=0;}}else{const a=(diff[i]-1)/d[i],b=(diff[i]+1)/d[i];lo=Math.max(lo,Math.min(a,b));hi=Math.min(hi,Math.max(a,b));}}
    const feasible=lo<=hi+1e-12&&hi>0,category=feasible?'point-estimate-rejected-feasible-interval':'no-common-alpha-interval';
    if(actual)tally.lsAccepted++;else{tally.lsRejected++;if(feasible)tally.lsRejectedButFeasible++;else tally.lsRejectedAndImpossible++;if(!tally.first)tally.first={category,leastSquareAlphaMillion:Math.round(ls*1000000),maxResidualMillion:Math.round(Math.max(...diff.map((z,i)=>Math.abs(z-d[i]*ls)))*1000000),intervalLowMillion:Math.round(lo*1000000),intervalHighMillion:Math.round(hi*1000000)};}
    if(feasible){tally.intervalFeasible++;if(lo>=.75)tally.guaranteedDark++;if(hi>=.75)tally.possibleDark++;}else tally.intervalImpossible++;
   }
   qaTargetColors.push(tally);
  }
 }catch{qaTargetColors.push({observerHeld:true});}
`;
const colorReflow="let qaTargetColors=[];export function qaReadTargetColors(){const r=qaTargetColors;qaTargetColors=[];return r;}\\n".replaceAll('\\n','\n')+replace(colorReflowBefore,"const has=(r,x,y)=>x>=r[0]&&x<r[2]&&y>=r[1]&&y<r[3],indices=[],cw=privatePixelWords(c),vw=privatePixelWords(v),pw=privatePixelWords(p);let dark=0;const directions=authoredDirections(inks,background);","const has=(r,x,y)=>x>=r[0]&&x<r[2]&&y>=r[1]&&y<r[3],indices=[],cw=privatePixelWords(c),vw=privatePixelWords(v),pw=privatePixelWords(p);let dark=0;const directions=authoredDirections(inks,background);"+classifierWatch);
await writeFile(colorReflowClone,colorReflow,{flag:'wx',mode:0o600});
const colorObserved=await import(colorReflowClone);
const imageCensus=`
import {PDFDocument as qaPD,PDFName as qaPN,PDFRawStream as qaRS,PDFDict as qaDict,decodePDFRawStream as qaDecode} from 'pdf-lib';
let qaVisible=null;
export async function qaReadImageCensus(){
 const r=qaVisible;qaVisible=null;if(!r)return null;
 try{
  if(await digest(r.visible)!==r.sha||await digest(r.clean)!==r.cleanSHA)return {status:'custody-held'};
  const clean=await qaPD.load(r.clean,{updateMetadata:false,throwOnInvalidObject:true}),visible=await qaPD.load(r.visible,{updateMetadata:false,throwOnInvalidObject:true}),N=qaPN.of;
  const a=clean.getPage(r.page-1).node.Resources().lookup(N('XObject')),b=visible.getPage(r.page-1).node.Resources().lookup(N('XObject'));
  if(!(b instanceof qaDict)||a!==undefined&&!(a instanceof qaDict))return {status:'image-dict-held'};
  const palette=r.ink.slice(1).match(/../gu).map(x=>parseInt(x,16)),rows=[];
  for(const k of b.keys().filter(x=>!a?.has(x))){
   const im=b.lookup(k),mask=im instanceof qaRS?im.dict.lookup(N('SMask')):null;if(!(im instanceof qaRS)||!(mask instanceof qaRS))return {status:'image-mask-held'};
   const w=im.dict.lookup(N('Width')).asNumber(),h=im.dict.lookup(N('Height')).asNumber(),rgb=qaDecode(im).decode(),alpha=qaDecode(mask).decode();
   if(w*h>300000||rgb.length!==w*h*3||alpha.length!==w*h||String(im.dict.get(N('ColorSpace')))!=='/DeviceRGB'||String(mask.dict.get(N('ColorSpace')))!=='/DeviceGray')return {status:'image-format-held'};
   const c={pixels:w*h,opaque:0,partial:0,transparent:0,exactPalette:0,premulQuantization:0,outsidePremulQuantization:0,highAlpha:0,nonzeroAlpha:0};
   for(let i=0;i<alpha.length;i++){const v=alpha[i],at=i*3;if(v===0){c.transparent++;continue;}c.nonzeroAlpha++;if(v===255)c.opaque++;else c.partial++;if(v>=192)c.highAlpha++;const error=palette.map((z,j)=>Math.abs(z-rgb[at+j]));if(error.every(z=>z===0))c.exactPalette++;else if(error.every(z=>z<=Math.ceil(255/v)))c.premulQuantization++;else c.outsidePremulQuantization++;}
   rows.push(c);
  }
  return {status:'actual-embedded-rgb-alpha-census',rows,sourceOnly:true};
 }catch{return {status:'image-census-held'};}
}
`;
const diagCarrierFile=new URL('../src/pdf-adaptive-paragraph-carrier.mjs',import.meta.url),diagCarrierClone=new URL('../src/.qa-fo16-physical-carrier.mjs',import.meta.url),diagCarrierBefore=await readFile(diagCarrierFile,'utf8');
let diagCarrier=replace(diagCarrierBefore,"if(!recoveredProtectedCurrent({neighborSupport,vectorSupport},visibleRead.renders[0].pixels,current))return null;\n  const visibleClip=","if(!recoveredProtectedCurrent({neighborSupport,vectorSupport},visibleRead.renders[0].pixels,current)){observe('adaptive-physical-protected-held');return null;}observe('adaptive-physical-protected-current');\n  const visibleClip=");
diagCarrier=replace(diagCarrier,"  if(!visibleClip)return null;\n  const clipped=","  if(!visibleClip){observe('adaptive-physical-visible-clip-held');return null;}observe('adaptive-physical-visible-clip-current');\n  const clipped=");
diagCarrier=replace(diagCarrier,"ordinaryDraftSourceToken:(sourceProof.draftOnly===true||sourceProof.previewMeasuredOverlap===true)&&recoveredRows?sourceToken:null});\n  await sourceFilter?.close();","ordinaryDraftSourceToken:(sourceProof.draftOnly===true||sourceProof.previewMeasuredOverlap===true)&&recoveredRows?sourceToken:null,onRefusal:r=>{if(r&&/^[a-z-]{1,55}$/.test(r.phase)&&/^[a-z-]{1,55}$/.test(r.reason)&&Number.isSafeInteger(r.row)&&Number.isSafeInteger(r.attributed))observe('adaptive-physical-'+r.phase+'-'+r.reason+'-row-'+(r.row+1)+'-attributed-'+r.attributed);}});\n  await sourceFilter?.close();");
diagCarrier=imageCensus+diagCarrier.replaceAll("'./pdf-paragraph-reflow.mjs'","'./.qa-fo16-target-color-reflow.mjs'").replaceAll("'./pdf-native-display-replacement.mjs'","'./.qa-fo16-target-alpha-display.mjs'");
diagCarrier=replace(diagCarrier,"const candidateSha=await digest(visible.visiblePdf),graph=await proveAdaptiveOpticalCarrierPreservation(","const candidateSha=await digest(visible.visiblePdf);const qaPolicy=sourceProof.authoredInkPolicy&&readRecoveredAuthoredInkPolicy(sourceProof.authoredInkPolicy,sourceProof.target);if(qaPolicy?.palette?.length===1)qaVisible={visible:visible.visiblePdf,clean:cleanBytes,sha:candidateSha,cleanSHA:sourceProof.cleanSha,page:sourceProof.page,ink:qaPolicy.palette[0]};const graph=await proveAdaptiveOpticalCarrierPreservation(");
await writeFile(diagCarrierClone,diagCarrier,{flag:'wx',mode:0o600});
const privateCarrier=await import(diagCarrierClone),originalCarrier=await import(diagCarrierFile);
const captureOrdinaryDraftNativeOwner=original.captureOrdinaryDraftNativeOwner;
const open=(bytes,extra={})=>getDocument({data:new Uint8Array(bytes),disableFontFace:false,fontExtraProperties:true,useSystemFonts:false,standardFontDataUrl:fileURLToPath(new URL('../node_modules/pdfjs-dist/standard_fonts/',import.meta.url)),...extra});
const current=()=>true;
async function originalFixture(longTranscript,fragmented=false,vectorBorder=false,colored=false,singleton=false){
 const fontBytes=await readFile(new URL('../node_modules/pdfjs-dist/standard_fonts/LiberationSans-Regular.ttf',import.meta.url)),N=PDFName.of;
 const u=o=>fontBytes.readUInt16BE(o),i=o=>fontBytes.readInt16BE(o),U=o=>fontBytes.readUInt32BE(o);
 const tables=Object.fromEntries(Array.from({length:u(4)},(_,k)=>[fontBytes.toString('ascii',12+k*16,16+k*16),U(20+k*16)]));
 const head=tables.head,hhea=tables.hhea,hmtx=tables.hmtx,cmap=tables.cmap,units=u(head+18),metrics=u(hhea+34),fontScale=n=>Math.round(1000*n/units);
 const record=Array.from({length:u(cmap+2)},(_,k)=>cmap+4+k*8).find(k=>u(k)===3&&u(k+2)===1&&u(cmap+U(k+4))===4);assert.ok(record&&units&&metrics);
 const map=cmap+U(record+4),segments=u(map+6)/2,end=map+14,start=end+segments*2+2,delta=start+segments*2,range=delta+segments*2;
 const glyph=code=>{let k=0;while(k<segments&&code>u(end+k*2))k++;assert.ok(k<segments&&code>=u(start+k*2));const x=u(range+k*2);if(!x)return (code+i(delta+k*2))&65535;const g=u(range+k*2+x+2*(code-u(start+k*2)));return g?(g+i(delta+k*2))&65535:0;};
 const widths=Array.from({length:95},(_,k)=>fontScale(u(hmtx+4*Math.min(glyph(k+32),metrics-1))));
 const pdf=await PDFDocument.create({updateMetadata:false}),page=pdf.addPage([300,180]),ctx=pdf.context;
 const descriptor=ctx.register(ctx.obj({Type:'FontDescriptor',FontName:'LiberationSans',Flags:32,FontBBox:[36,38,40,42].map(k=>fontScale(i(head+k))),ItalicAngle:0,Ascent:fontScale(i(hhea+4)),Descent:fontScale(i(hhea+6)),CapHeight:fontScale(i(hhea+4)),StemV:80,FontFile2:ctx.register(ctx.flateStream(fontBytes,{Length1:fontBytes.length}))}));
 const font=ctx.register(ctx.obj({Type:'Font',Subtype:'TrueType',BaseFont:'LiberationSans',FirstChar:32,LastChar:126,Widths:widths,Encoding:'WinAnsiEncoding',FontDescriptor:descriptor}));
 page.node.set(N('Resources'),ctx.obj({Font:{F1:font}}));
 const shows=s=>fragmented?[...s].map(ch=>`(${ch}) Tj`).join(' '):`(${s}) Tj`;
 const lines=singleton?[`BT /F1 10 Tf 20 142 Td ${shows('Verify that the cover is closed before operating the tool.')} ET`,'BT /F1 8 Tf 20 100 Td (Retained neighbor label) Tj ET']:[`${colored?'0.8 0.2 0.4 rg ':''}BT /F1 10 Tf 20 142 Td ${shows('Verify that the cover is')} ET`,`${colored==='mixed'?'0.2 0.4 0.8 rg ':''}BT /F1 10 Tf 20 128 Td ${shows('closed before operating the tool.')} ET`,`${colored?'0 0 0 rg ':''}BT /F1 8 Tf 20 100 Td (Retained neighbor label) Tj ET`];
 if(vectorBorder==='fold')lines.unshift('0.3 0.4 0.5 rg q 1 0 0 1 10 10 cm 1 1 12 5 re f Q');else if(vectorBorder)lines.push('q 0.15 0.35 0.7 RG 1 w 12 110 245 48 re S Q');
 if(longTranscript)for(let n=0;n<7;n++)lines.push('BT /F1 5 Tf 20 '+(10+n*8)+' Td '+Array.from({length:30},()=>'(A) Tj').join(' ')+' ET');
 page.node.set(N('Contents'),ctx.register(ctx.flateStream(lines.join('\n'))));return new Uint8Array(await pdf.save({useObjectStreams:false}));
}
function canvas(w,h){const c=createCanvas(w,h),g=c.getContext('2d',{alpha:true,colorSpace:'srgb'});if(!g.getContextAttributes)g.getContextAttributes=()=>({alpha:true,colorSpace:'srgb',willReadFrequently:true});return c;}
async function actualOwner(longTranscript,fragmented=false,vectorBorder=false,colored=false,singleton=false){
 const source=await originalFixture(longTranscript,fragmented,vectorBorder,colored,singleton),task=open(source,{disableFontFace:true}),pdf=await task.promise,pg=await pdf.getPage(1),raw=await pg.getTextContent(),view=pg.getViewport({scale:1}),{section}=await extractNativePdfPageText({pg,raw,view,p:1,OPS});
 const unit=section.units.find(u=>u.orig==='Verify that the cover is closed before operating the tool.');assert.ok(unit&&unit.boxes.length===(singleton?1:2),'actual authored source line count');
 const ordinal=section.units.indexOf(unit),sections=[section],fileDigest=H(source),doc={sections,fileDigest,nativeSourceItemAt:bindNativeItemOwnershipDocument(sections,fileDigest)};
 const body={lines:section.units.map(q=>q.orig),result:section.units.map(q=>q.orig),unresolved:section.units.map(()=>false)},terms=new Map(),context=Object.freeze({nativeDocumentRef:doc,nativeSectionRef:section,nativePageUnits:section.units,nativePageView:view,nativePageRotation:view.rotation,sourcePage:1,sourceOrdinal:ordinal,nativePageLines:section.units.map(q=>q.text),maintenanceContext:true,documentDigest:fileDigest});
 const committedTarget='操作設備前，確認外蓋已關閉。';unit.tr=committedTarget;body.result[ordinal]=committedTarget;
 const singletonCapture=singleton?(await import('../src/ordinary-native-draft-owner.mjs')).captureOrdinarySingleLineDraftNativeOwner:null;
 const ordinaryDraftOwner=(singletonCapture??captureOrdinaryDraftNativeOwner)({doc,section,body,ordinal,terms,context,current});assert.ok(ordinaryDraftOwner,singleton?'actual singleton current ordinary owner must pass':'actual ordinary multiline owner');
 return {source,task,pg,view,doc,section,ordinal,body,terms,context,committedTarget,ordinaryDraftOwner,open,OPS,current};
}

async function physicalSynthetic(){
 const prior=globalThis.ImageData;globalThis.ImageData=ImageData;
 try{
  for(const colored of [false,true]){
   const f=await actualOwner(false,false,false,colored);
   try{const t1=await prepareOrdinaryDraftNativeParagraphAdaptiveSource(f),t2=await prepareOrdinaryDraftNativeParagraphAdaptiveSource(f);assert.ok(t1&&t2);const a=[],b=[],base={source:f.source,open:f.open,createCanvas:canvas,previewScale:1};
    const before=await originalCarrier.prepareAdaptiveParagraphPreviewCandidate({...base,sourceToken:t1,onStage:x=>a.push(x)}),after=await privateCarrier.prepareAdaptiveParagraphPreviewCandidate({...base,sourceToken:t2,onStage:x=>b.push(x)});
    assert.equal(!!before,!!after,'diagnostic acceptance parity');assert.deepEqual(a,b.filter(x=>!x.startsWith('adaptive-physical-')),'diagnostic stage parity');
    if(!colored)assert.ok(before,'genuine neutral synthetic product positive');else assert.ok(!before,'uniform authored ordinary preexisting physical hold');colorObserved.qaReadTargetColors();alphaObserved.qaReadAlphaRows();await privateCarrier.qaReadImageCensus();console.log(JSON.stringify({syntheticPhysicalObserverParity:true,colored,accepted:!!before,classified:b.filter(x=>x.startsWith('adaptive-physical-'))}));
   }finally{await f.task.destroy();}
  }
 }finally{globalThis.ImageData=prior;}
}
async function colorSynthetic(){
 const f=await actualOwner(false,false,false,true),ref=await import(colorReflowFile);
 try{const t=await prepareOrdinaryDraftNativeParagraphAdaptiveSource(f),p=readAdaptiveParagraphSource(t),{proveRecoveredOverlappingSourceRows}=await import('../src/native-recovered-overlap-optical.mjs');assert.ok(t&&p?.authoredInkPolicy);
 const point=(x,y)=>[x,20-y],frame=pixels=>({w:20,h:20,pixels,point,viewportTransform:[1,0,0,-1,0,20]}),scopes=Object.freeze([[2,12,10,19],[2,3,10,10]].map(Object.freeze)),protect=Object.freeze([[14,3,18,18]].map(Object.freeze)),target=f.committedTarget;
 const make=async color=>{const set=(a,x,y,c)=>a.set([...c,255],(y*20+x)*4),clean=new Uint8ClampedArray(20*20*4).fill(255),a=clean.slice(),one=clean.slice(),two=clean.slice(),v=clean.slice();
  for(let y=2;y<7;y++)for(let x=3;x<8;x++){set(a,x,y,[204,51,102]);set(two,x,y,[204,51,102]);set(v,x,y,color);}for(let y=11;y<16;y++)for(let x=3;x<8;x++){set(a,x,y,[204,51,102]);set(one,x,y,[204,51,102]);}
  const original=frame(a),cc=frame(clean),visible=frame(v),receipt=await proveRecoveredOverlappingSourceRows({original,clean:cc,sourceScopes:scopes,protectedScopes:protect,read:async i=>frame((i?two:one).slice()),current,ordinaryDraftSourceToken:t,ordinaryDraftTarget:target});assert.ok(receipt);
  return {plan:{complete:true,paintAuthority:false,sourceScopes:receipt.scopes,targetScopes:[receipt.scopes[0]],lines:[{text:target,runs:[{text:target,start:0,end:target.length,ink:'#cc3366',bold:false,italic:false}]}]},original,clean:cc,visible,protectedScopes:protect,readIsolatedClean:async i=>receipt.read(i),readIsolatedVisible:async()=>frame(v.slice()),previewOnly:true,current,authoredInkPolicy:p.authoredInkPolicy,recoveredSourceRows:receipt,ordinaryDraftSourceToken:t};};
 for(const [color,wanted]of [[[204,51,102],true],[[50,200,50],false]]){const a=await make(color),b=await make(color),old=await ref.proveAdaptiveParagraphFramesStreaming(a),now=await colorObserved.proveAdaptiveParagraphFramesStreaming(b),diag=colorObserved.qaReadTargetColors();assert.equal(!!old,wanted);assert.deepEqual(now,old);assert.equal(diag.length,1);assert.equal(diag[0].changed,25);assert.equal(diag[0].lsRejectedAndImpossible,wanted?0:25);}
 console.log(JSON.stringify({targetColorObserverSyntheticParity:2,physicalPositive:true,paletteNegative:true}));
 }finally{await f.task.destroy();}
}
async function alphaSynthetic(){
 const {encodeNativeUniformPalettePng}=await import('../src/native-uniform-palette-png.mjs'),{appendNativeLogicalRoleImageOperators}=await import('../src/pdf-native-chinese-carrier.mjs'),rgba=new Uint8Array(4*4*4),ink='#0070c0';
 for(let i=0;i<16;i++){const a=[0,64,128,255][i%4];rgba.set(a?[0,112,192,a]:[0,0,0,0],i*4);}
 const png=encodeNativeUniformPalettePng({pixels:rgba,width:4,height:4,ink,current:()=>true});assert.ok(png);const pdf=await PDFDocument.create({updateMetadata:false}),page=pdf.addPage([40,40]),font=await pdf.embedFont(StandardFonts.Helvetica);page.drawText(' ',{x:1,y:1,font,size:5});const img=await pdf.embedPng(png);assert.ok(appendNativeLogicalRoleImageOperators(pdf,page,[{image:img,x:8,y:8,width:16,height:16}]));
 const bytes=new Uint8Array(await pdf.save({useObjectStreams:false})),task=open(bytes),prior=globalThis.ImageData;globalThis.ImageData=ImageData;
 try{const p=await(await task.promise).getPage(1),viewport=p.getViewport({scale:1}),c=canvas(40,40);await p.render({canvas:c,viewport,background:'rgb(255,255,255)'}).promise;
  const white=c.getContext('2d').getImageData(0,0,40,40).data,base=new Uint8Array(white),r=await alphaObserved.qaProbeTargetAlpha({page:p,viewport,w:40,h:40,bg:[255,255,255,255],createCanvas:canvas,white,scope:[8,8,24,24],ink});assert.equal(r.status,'transparent-render-census');assert.equal(r.counts.whiteAliasChanged,0);assert.equal(r.counts.alphaOutside,0);assert.equal(r.counts.straightAlphaChanged,0);assert.ok(r.counts.alphaNonzero>0&&r.counts.partial>0&&r.counts.alphaHigh>0);assert.deepEqual(new Uint8Array(white),base);
  console.log(JSON.stringify({alphaSyntheticObserver:true,whiteAliasUnchanged:true,actualWhiteByteEqual:r.actualWhiteByteEqual,exactPaletteWhiteByteEqual:r.exactPaletteWhiteByteEqual}));
 }finally{globalThis.ImageData=prior;await task.destroy();}
}
async function kernelActual(f,t){
 const proof=readAdaptiveParagraphSource(t);if(!proof||proof.current()!==true||proof.paintAuthority!==false||H(proof.cleanPdf)!==proof.cleanSha)return {status:'source-proof-held'};
 const {readNativeCertifiedCleanGraphWitness}=await import('../src/native-original-resource-preservation.mjs');const witness=proof.cleanGraphWitness;if(!witness||readNativeCertifiedCleanGraphWitness(witness)!==witness||witness.sourceOnly!==true||witness.paintAuthority!==false||witness.candidateSHA!==proof.cleanSha||witness.selectedPage!==2||witness.originalRefs!==417||witness.candidateRefs!==418)return {status:'actual-certified-clean-graph-witness-held',normalUI:false};
 const {prepareAdaptiveParagraphPreviewCandidate,mergeAdaptiveParagraphHostPreview,readAdaptiveParagraphPreviewReceipt}=privateCarrier;
 const pageView=f.doc.sections[proof.page-1].view,scale=Math.min(1.8,1200/Math.max(pageView.width,pageView.height)),canvas=(w,h)=>{const c=createCanvas(w,h),g=c.getContext('2d',{alpha:true,colorSpace:'srgb'});if(!g.getContextAttributes)g.getContextAttributes=()=>({alpha:true,colorSpace:'srgb',willReadFrequently:true});return c;},live=()=>proof.current()===true,stages=[],note=s=>{if(typeof s==='string'&&/^[a-z0-9-]{1,130}$/.test(s))stages.push(s);};
 const prior=globalThis.ImageData;globalThis.ImageData=ImageData;let task=null,before=null,after=null,phase='actual-product-preview-kernel-held';
 try{
  // Genuine existing production kernel; no model, worker inference or
  // fake candidate. Actual current target comes only from reviewed seed.
  const cand=await prepareAdaptiveParagraphPreviewCandidate({source:f.source,sourceToken:t,open:f.open,createCanvas:canvas,previewScale:scale,onStage:note});
  const targetColors=colorObserved.qaReadTargetColors(),alphaRender=alphaObserved.qaReadAlphaRows(),embeddedImageCensus=await privateCarrier.qaReadImageCensus();
  if(!cand)return {status:phase,stages:stages.slice(-160),kernelInvoked:true,cleanCertifiedWitness:true,targetColors,alphaRender,embeddedImageCensus,normalUI:false};
  if(cand.binding.pageNumber!==proof.page||!live())return {status:'kernel-owner-currentness-held',stages};
  task=f.open(f.source);const pdf=await task.promise,pg=await pdf.getPage(proof.page),vp=pg.getViewport({scale}),w=Math.ceil(vp.width),h=Math.ceil(vp.height);before=canvas(w,h);after=canvas(w,h);
  await pg.render({canvas:before,viewport:vp,background:'white'}).promise;after.getContext('2d').putImageData(before.getContext('2d').getImageData(0,0,w,h),0,0);
  const project=q=>{const a=[[q[0],q[1]],[q[0],q[3]],[q[2],q[1]],[q[2],q[3]]].map(p=>vp.convertToViewportPoint(...p));return [Math.floor(Math.min(...a.map(v=>v[0]))),Math.floor(Math.min(...a.map(v=>v[1]))),Math.ceil(Math.max(...a.map(v=>v[0]))),Math.ceil(Math.max(...a.map(v=>v[1])))];};
  const inside=(q,x,y)=>x>=q[0]&&x<q[2]&&y>=q[1]&&y<q[3],guard=proof.protectedScopes.map(project);
  const host=await mergeAdaptiveParagraphHostPreview({candidate:cand,source:f.source,before,after,viewport:vp,protectedBoxes:guard,open:f.open,createCanvas:canvas,current:live,postCommit:live,onStage:note});
  if(!host?.wholePageComposed)return {status:'actual-product-host-held',stages:stages.slice(-160),kernelAccepted:true,cleanCertifiedWitness:true,targetColors,alphaRender,embeddedImageCensus,normalUI:false};
  const globalReceipt=readAdaptiveParagraphPreviewReceipt(cand,f.source,'normal');if(!globalReceipt?.wholePageComposed||!globalReceipt.current()||globalReceipt.saveVerified!==false||H(globalReceipt.target)!==proof.targetSha)return {status:'actual-product-host-receipt-held',stages};
  const a=new Uint8Array(before.getContext('2d').getImageData(0,0,w,h).data),b=new Uint8Array(after.getContext('2d').getImageData(0,0,w,h).data),scopes=[...cand.binding.sourceScopes,...cand.binding.targetScopes].map(project),sourceQ=cand.binding.sourceScopes.map(project),targetQ=cand.binding.targetScopes.map(project),counts=targetQ.map(()=>({changed:0,ink:0}));let changed=0,removed=0,added=0,protectedPixels=0,protectedChanged=0,exteriorPixels=0,exteriorChanged=0;
  const colorDist=(z,k)=>255-Math.min(z[k],z[k+1],z[k+2]);
  for(let k=0;k<a.length;k+=4){const x=k/4%w,y=Math.floor(k/4/w),different=!a.subarray(k,k+4).every((v,i)=>b[k+i]===v);if(guard.some(q=>inside(q,x,y))){protectedPixels++;if(different)protectedChanged++;}if(!scopes.some(q=>inside(q,x,y))){exteriorPixels++;if(different)exteriorChanged++;}if(!different)continue;changed++;if(sourceQ.some(q=>inside(q,x,y))&&colorDist(a,k)>colorDist(b,k))removed++;if(targetQ.some(q=>inside(q,x,y))&&colorDist(b,k)>colorDist(a,k))added++;for(const [i,q]of targetQ.entries())if(inside(q,x,y)){counts[i].changed++;if(colorDist(b,k)>colorDist(a,k))counts[i].ink++;}}
  const pass=live()&&changed===host.changed&&changed>0&&removed>0&&added>0&&protectedPixels>0&&protectedChanged===0&&exteriorPixels>0&&exteriorChanged===0&&counts.every(r=>r.changed>=20&&r.ink>=8);
  return {status:pass?'actual-product-owner-preview-physical-current':'actual-product-independent-host-delta-held',stages:stages.slice(-160),kernelAccepted:true,normalUI:false,scale,w,h,sourceSHA:H(a),mountedSHA:H(b),changed,removed,added,protectedPixels,protectedChanged,exteriorPixels,exteriorChanged,counts,independentSourceAndTargetScopeCurrent:pass,targetSHA:proof.targetSha,originalPositionCurrent:pass,physicalAcceptance:pass?'verified-preview-only':'held',saveVerified:false};
 }catch(e){return {status:phase,stages:stages.slice(-160),fixtureException:e?.name??'error',normalUI:false};}
 finally{await task?.destroy().catch(()=>{});if(before)before.width=before.height=1;if(after)after.width=after.height=1;globalThis.ImageData=prior;}
}
const pins=[{page:1,ordinal:19,sourceSHA:'2228c3de8235d52fba433b550192a60ff98146242ee5cd3b01a7f5f67290fa18',targetSHA:'088e1839f805941b9aad7ef760a9dd0649189a6b0ebf4a044c580aab5bb3283a',pageSHA:'07b3d735a02555b4d1439406813cdbef6c3ce7af1f68ee0e0b458ace770004b1',reviewSHA:'498f5c18d9cbf1f5a61e15282e9bb672c8127c9148b091589684eadc98b360c4',geometrySHA:'d6524c7d39c39f1e3fd9195f37af763c0fc1a305f6e32d288e60742a7d1e9849',boxes:1},{page:2,ordinal:6,sourceSHA:'f2782fffb6c97d1cdf0364dc9eb7723c98824afad3935a50631e82ea18ca9605',targetSHA:'7b32a10a328cee2327f646caa511ab8ba3404974392619b1fc2555f4fe611141',pageSHA:'f7603e32f4fd75587917901add3a5818994659d4ed78368efea0723f07193c9e',reviewSHA:'4dfe49d72e09e7cba3d834c3525ded2c3cbb918524dc5a3130840e43e177c63a',geometrySHA:'cb39192a449812539a4e56be2aafe20caa6912a4a56dc8e11d5f41ca52dd6d93',boxes:2}];
async function actual(){
 const source=await readFile(process.argv[2]);assert.equal(source.length,5440848);assert.equal(H(source),'9cc7212b1dedfa326e8af25b61a2944b3e675587e27ac4bf5da8cdf9694a41ac');
 const f=await parse(source),owners=[];
 const app=await readFile(new URL('../src/app.mjs',import.meta.url),'utf8');assert.ok(app.includes('text:seed.text,caution:preserveInstruction(u.text),review:false')&&app.includes('else if(a.caution&&!(j.doc.renderComparison&&(a.verifiedProcedure||publicTechnicalValid||isReviewedCorrection')&&app.includes('if(priorSeedReceipt&&pairPlaced&&u.tr===a.text')&&app.includes('capture=u.boxes.length===1?captureOrdinarySingleLineDraftNativeOwner:captureOrdinaryDraftNativeOwner'),'exact app body and capture route seam');
 try{
  assert.equal(f.doc.sections.length,7);assert.equal(detectDocumentProfile(f.doc.sections),'fab');
  for(const pin of pins.filter(p=>p.page===2)){
   const s=f.doc.sections[pin.page-1],i=pin.ordinal,u=s.units[i],sourceText=u.orig;assert.equal(H(sourceText),pin.sourceSHA);assert.equal(u.boxes.length,pin.boxes);assert.equal(await contextualPageDigest(s),pin.pageSHA);
   const matches=pack.rows.filter(r=>r.edition===f.doc.fileDigest&&r.page===pin.page&&r.unitSha===pin.sourceSHA&&r.targetSha===pin.targetSHA&&r.pageSha===pin.pageSHA&&r.reviewSha===pin.reviewSHA);assert.equal(matches.length,1);
   const reviewed=await verifyReviewedContextualSeedPageBindings(matches,{doc:f.doc,section:s,ordinals:[i]});assert.equal(reviewed.size,1);assert.equal(reviewed.get(u),matches[0]);const target=matches[0].translation;assert.equal(H(target),pin.targetSHA);
   const membership=nativeOwnedOrdinaryLineIndicesForDocument(f.doc,pin.page,i),proof=membership&&readNativeOwnedMultilineLineIndicesAndOwner(membership,{doc:f.doc,page:pin.page,ordinal:i});
   const a=argsFor(f,s,i,target),draft={text:target,caution:preserveInstruction(sourceText),review:false},canon=canonicalMiraWipeReading(sourceText,target),guard=guardDomainSenseDraft(sourceText,canon===target?draft:{...draft,text:canon});
   const safetyLabel=proposeNativePaperSafetyLabel(u,guard.text,{nativePdf:true}),cautionHeld=guard.caution===true&&!guard.verifiedProcedure;
   // Same first seed-commit ordering for a fresh isolated no-override source.
   // Actual full-app group/override state is not reconstructed or claimed.
   if(!guard.untranslated&&!safetyLabel&&!cautionHeld)u.put(guard.text);
   const admission=captureBoth(a),checks={numeric:printedNumericInvariant(sourceText,target).exact,quality:translationIssues(sourceText,target,a.context.maintenanceContext).length===0,domain:admitsDomainSentence(sourceText,target),condition:conditionScreen(sourceText,target),brandOrder:exactBrandOrder(sourceText,target),etch:acceptsApprovedEtchText(sourceText,target),brand:acceptsApprovedBrandText(sourceText,target)};
   const stages=[];let nativeSourceProof=false,optical={status:'source-proof-held'};
   if(admission.baseline){const t=await prepareOrdinaryDraftNativeParagraphAdaptiveSource({...f,...a,committedTarget:target,ordinaryDraftOwner:admission.baseline,onStage:s=>{if(typeof s==='string'&&/^[a-z0-9-]{1,160}$/.test(s))stages.push(s);}});nativeSourceProof=!!t;assert.ok(stages.length,'actual source adapter must enter physical stage after verified capture');if(t)optical=await kernelActual(f,t);}
   if(pin.page===1)assert.ok(!nativeSourceProof&&stages.some(x=>x.includes('asp-p5')),'mixed and crossed owner must remain held');
   owners.push({page:pin.page,ordinal:i+1,sourceSHA:pin.sourceSHA,targetSHA:pin.targetSHA,geometrySHA:pin.geometrySHA,reviewCurrent:true,sourceBoxes:pin.boxes,sourceNoOverlay:u.noOverlay===true,lineNoOverlay:u.boxes.some(b=>b.noOverlay===true),membershipCurrent:!!proof&&proof.owner.geometrySHA===pin.geometrySHA,membershipLines:membership?.lines.length??null,caution:draft.caution===true,safetyLabel:!!safetyLabel,cautionHeld,guardTargetCurrent:H(guard.text)===pin.targetSHA,guardUntranslated:guard.untranslated===true,committedNativeTarget:typeof u.tr==='string'&&H(u.tr)===pin.targetSHA,checks,firstCapture:admission.events[0],sourceStages:stages.slice(0,160),sourceProof:nativeSourceProof,optical,actualFullAppGroupStateObserved:false,paintAuthority:false,saveVerified:false});
  }
  const out={schema:'fo16-transparent-render-alpha-census-v1',product:process.env.PUBLIC_COMMIT,sourceSHA:f.doc.fileDigest,owners,providerRequests:0,modelRequests:0,paintAuthority:false,saveVerified:false};const bytes=JSON.stringify(out)+'\n';await writeFile(process.argv[3],bytes,{flag:'wx',mode:0o600});console.log(JSON.stringify(out));
 }finally{await f.task.destroy();}
}
try{if(process.argv[2])await actual();else {await synthetic();await physicalSynthetic();await colorSynthetic();await alphaSynthetic();}}finally{await unlink(clone);await unlink(diagCarrierClone);await unlink(colorReflowClone);await unlink(alphaDisplayClone);assert.equal(await readFile(file,'utf8'),before);assert.equal(await readFile(diagCarrierFile,'utf8'),diagCarrierBefore);assert.equal(await readFile(colorReflowFile,'utf8'),colorReflowBefore);assert.equal(await readFile(alphaDisplayFile,'utf8'),alphaDisplayBefore);}
