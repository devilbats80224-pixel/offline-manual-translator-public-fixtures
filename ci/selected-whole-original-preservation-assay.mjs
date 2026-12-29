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
async function opticalSourceOnly(f,sourceToken){
 if(!sourceToken)return {status:'source-proof-held'};
 const proof=readAdaptiveParagraphSource(sourceToken),{readRecoveredAuthoredInkPolicy}=await import('../src/pdf-adaptive-paragraph-style.mjs'),policy=proof&&readRecoveredAuthoredInkPolicy(proof.authoredInkPolicy,proof.target);
 if(!proof||proof.sourceOnly!==true||proof.paintAuthority!==false||proof.current()!==true||H(proof.cleanPdf)!==proof.cleanSha||policy?.styleProjection!=='authored-uniform-owner')return {status:'uniform-source-currentness-held'};
 const {readRetainedAdaptiveAuthoredSourcePageAtScale,readReviewedVisiblePreviewPageAtScale,releaseRetainedAdaptiveAuthoredReadback,prepareAdaptiveAuthoredSourceFilterSession}=await import('../src/pdf-native-display-replacement.mjs');
 const {deriveRecoveredRecordedSourceScopes,clipAdaptivePreviewFrame,deriveAdaptiveParagraphBackdrop}=await import('../src/pdf-paragraph-reflow.mjs');
 const {proveRecoveredOverlappingSourceRows}=await import('../src/native-recovered-overlap-optical.mjs');
 const base=f.doc.sections[proof.page-1].view,scale=Math.min(1.8,1200/Math.max(base.width,base.height)),open=b=>f.open(b,{disableFontFace:false,fontExtraProperties:true}),live=()=>proof.current()===true&&!!readRecoveredAuthoredInkPolicy(proof.authoredInkPolicy,proof.target);
 const canvas=(w,h)=>{const c=createCanvas(w,h),g=c.getContext('2d',{alpha:true,colorSpace:'srgb'});if(!g.getContextAttributes)g.getContextAttributes=()=>({alpha:true,colorSpace:'srgb',willReadFrequently:true});return c;};
 const prior=globalThis.ImageData;globalThis.ImageData=ImageData;let original=null,filter=null,stage='source-readback-held';const trace=[];
 try{
  original=await readRetainedAdaptiveAuthoredSourcePageAtScale(open,f.source,proof.page,canvas,undefined,scale,proof,live,x=>{if(typeof x==='string'&&/^[a-z0-9-]{1,120}$/.test(x))trace.push(x);});
  const clean=await readReviewedVisiblePreviewPageAtScale(open,proof.cleanPdf,proof.page,canvas,undefined,scale);
  if(!original||!clean||!live()||JSON.stringify(original.view)!==JSON.stringify(clean.view))return {status:stage,trace};
  const selected=new Set(proof.selectedItems.map(r=>r.index));if(JSON.stringify(original.items.filter((_,i)=>!selected.has(i)))!==JSON.stringify(clean.items))return {status:'source-native-foreign-readback-held',trace};
  const before=original.renders[0],after=clean.renders[0];stage='recorded-source-scope-held';const envelope=deriveRecoveredRecordedSourceScopes({sourceScopes:proof.sourceScopes,sourcePaintSupport:before.sourcePaintSupport,sourceShowGroups:proof.sourceShowGroups,protectedScopes:[],page:original.view});if(!envelope)return {status:stage,trace};
  const sourceEnvelope=Object.freeze(envelope.map(Object.freeze));stage='isolated-source-filter-held';
  filter=await prepareAdaptiveAuthoredSourceFilterSession({open,source:f.source,pageNumber:proof.page,createCanvas:canvas,scale,proof,expected:original,expectedClean:after,sourceScopes:sourceEnvelope,current:live});if(!filter)return {status:stage,trace};
  stage='independent-source-union-held';
  const rows=await proveRecoveredOverlappingSourceRows({original:before,clean:after,sourceScopes:sourceEnvelope,protectedScopes:proof.protectedScopes,read:i=>filter.read(i),current:live,ordinaryDraftSourceToken:sourceToken,ordinaryDraftTarget:proof.target});
  await filter.close();filter=null;if(!rows?.current()||!live())return {status:stage,trace};
  stage='protected-exterior-clip-held';
  const clip=clipAdaptivePreviewFrame({original:before,derived:after,scopes:rows.scopes,protectedScopes:proof.protectedScopes,expectedExterior:null});if(!clip||clip.discarded!==0)return {status:stage,trace,discarded:clip?.discarded??null};
  stage='authored-backdrop-held';
  const background=deriveAdaptiveParagraphBackdrop({before,clean:clip.frame,sourceScopes:rows.scopes});if(!background)return {status:stage,trace};
  // Existing production authored alpha classifier untouched. Independent
  // interval cross-check uses exactly prior +/-1 per-channel tolerance.
  const code=await readFile(new URL('../src/pdf-paragraph-reflow.mjs',import.meta.url),'utf8'),start=code.indexOf('function adaptiveNeutralCoverage('),end=code.indexOf('function exactAdaptiveSourceLineDelta(',start);assert.ok(start>=0&&end>start);
  const actual=new Function(code.slice(start,end)+'return {adaptiveAuthoredCoverage,authoredDirections}')(),dirs=actual.authoredDirections(policy.palette,background),{w,h,pixels:a}=before,c=clip.frame.pixels;if(dirs?.length!==1)return {status:'uniform-authored-directions-held',trace};
  const project=q=>{const points=[[q[0],q[1]],[q[0],q[3]],[q[2],q[1]],[q[2],q[3]]].map(([x,y])=>before.point(x,y));return [Math.floor(Math.min(...points.map(v=>v[0]))),Math.floor(Math.min(...points.map(v=>v[1]))),Math.ceil(Math.max(...points.map(v=>v[0]))),Math.ceil(Math.max(...points.map(v=>v[1])))];};
  const sourceQ=rows.scopes.map(project),protect=proof.protectedScopes.map(project),inside=(q,x,y)=>x>=q[0]&&x<q[2]&&y>=q[1]&&y<q[3],marker=new Uint8Array(w*h),counts=[];
  const equal=(p,q,k)=>p[k]===q[k]&&p[k+1]===q[k+1]&&p[k+2]===q[k+2]&&p[k+3]===q[k+3];stage='isolated-source-optical-invariants-held';
  for(let row=0;row<sourceQ.length;row++){
   const isolated=await rows.read(row);if(!isolated||!live())return {status:stage,trace,counts};const p=isolated.pixels;let changed=0,actualDark=0,actualZero=0,guaranteedDark=0,possibleDark=0,incompatible=0,under=0,over=0,fullInk=0,maxAlpha=0;
   for(let k=0;k<a.length;k+=4){if(equal(a,p,k))continue;
    const cell=k/4,x=cell%w,y=Math.floor(cell/w);if(marker[cell]!==0||!inside(sourceQ[row],x,y)||protect.some(q=>inside(q,x,y))||!equal(c,p,k)||!background.every((v,i)=>c[k+i]===v)||a[k+3]!==255)return {status:stage,trace,counts,failedRow:row+1};marker[cell]=1;changed++;
    const value=[a[k],a[k+1],a[k+2]],alpha=actual.adaptiveAuthoredCoverage(a,k,background,dirs);if(!alpha)actualZero++;if(alpha>=.75)actualDark++;maxAlpha=Math.max(maxAlpha,alpha);
    if(value.every((v,i)=>v===background[i]+dirs[0][i]))fullInk++;
    let lo=0,hi=1;for(let i=0;i<3;i++){const d=dirs[0][i],v=value[i]-background[i];if(d===0){if(Math.abs(v)>1){lo=1;hi=0;}}else{const x=(v-1)/d,y=(v+1)/d;lo=Math.max(lo,Math.min(x,y));hi=Math.min(hi,Math.max(x,y));}}
    if(lo>hi+1e-12){incompatible++;continue;}if(lo>=.75){guaranteedDark++;if(alpha<.75)under++;}if(hi>=.75)possibleDark++;if(alpha>=.75&&hi<.75)over++;
   }
   counts.push({row:row+1,changed,actualDark,actualZero,guaranteedDark,possibleDark,incompatible,under,over,fullInk,maxAlpha:Math.round(maxAlpha*1000000)/1000000});
  }
  for(let k=0;k<a.length;k+=4)if(Boolean(marker[k/4])===equal(a,c,k))return {status:'source-full-union-held',trace,counts};
  const pass=live()&&counts.length===proof.sourceScopes.length&&counts.every(r=>r.changed>=20&&r.actualDark>=8&&r.actualZero===0&&r.incompatible===0&&r.under===0&&r.over===0);
  return {status:pass?'source-positive-ink-coverage-current':'source-positive-ink-coverage-held',scale,w,h,palette:policy.palette,background,counts,exactSourceUnion:true,protectedExteriorCurrent:true,sourceThreshold:{changed:20,alphaAtLeast:0.75,pixels:8},thresholdPass:pass,cleanSHA:proof.cleanSha,physicalAcceptance:false,paintAuthority:false};
 }catch{return {status:stage,trace,fixtureException:true};}finally{await filter?.close();if(original)await releaseRetainedAdaptiveAuthoredReadback(original);globalThis.ImageData=prior;}
}
async function preservationControls(f,t){
 const proof=readAdaptiveParagraphSource(t);assert.ok(proof&&proof.current()&&H(proof.cleanPdf)===proof.cleanSha);
 const {proveNativeOriginalResourcePreservation:current}=await import('../src/native-original-resource-preservation.mjs'),{proveNativeOriginalResourcePreservation:prior}=await import('../src/.qa-prior-preservation.mjs');
 const source=f.source,candidate=proof.cleanPdf,base={source,candidate,sourceSha:H(source),selectedPage:2,current:()=>proof.current()===true};
 const old=await prior(base),fresh=await current(base);if(old||!fresh)return {status:'exact-original-preservation-held',oldRefused:!old,currentAccepted:!!fresh};
 const N=PDFName.of,mod=async change=>{const d=await PDFDocument.load(candidate,{updateMetadata:false,throwOnInvalidObject:true});change(d);return new Uint8Array(await d.save({useObjectStreams:false}));};
 const negatives={wrongEdition:!(await current({...base,sourceSha:'0'.repeat(64)})),wrongPage:!(await current({...base,selectedPage:1}))};
 const cases=[
 ['metadata',d=>d.setTitle('synthetic changed metadata')],
 ['nonselectedPage',d=>{const p=d.getPage(0);p.setSize(p.getWidth()+1,p.getHeight());}],
 ['missingResourceRef',d=>d.getPage(0).node.Resources().set(N('QAInvalidRef'),PDFRef.of(9999,0))],
 ['oldRawStream',d=>{const r=d.context.enumerateIndirectObjects().find(([ref,o])=>ref.objectNumber<=417&&o instanceof PDFRawStream&&o.getContents().length>4);assert.ok(r);r[1].getContents()[0]^=1;}],
 ['extraFreshObject',d=>{d.context.register(d.context.obj(7));}]
 ];
 for(const [name,change]of cases){const changed=await mod(change);assert.notEqual(H(changed),H(candidate));negatives[name]=!(await current({...base,candidate:changed}));}
 const altered=new Uint8Array(source);altered[altered.length-2]^=1;negatives.alteredSource=!(await current({...base,source:altered}))&&!(await current({...base,source:altered,sourceSha:H(altered)}));
 const pass=fresh.originalObjectsPreserved&&fresh.originalResourcesPreserved&&fresh.nonselectedPagesPreserved&&fresh.metadataPreserved&&fresh.sourceOnly&&!fresh.paintAuthority&&fresh.selectedContentReferencesChanged>0&&Object.values(negatives).every(Boolean);
 return {status:pass?'exact-original-preservation-current':'exact-original-preservation-negative-held',oldRefused:true,currentAccepted:true,originalGraphSHA:fresh.originalGraphSHA,originalRefs:fresh.originalRefs,candidateRefs:fresh.candidateRefs,selectedChanged:fresh.selectedContentReferencesChanged,nonselectedPages:fresh.nonselectedPages,negatives,sourceOnly:true,paintAuthority:false};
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
   const stages=[];let nativeSourceProof=false,optical={status:'source-proof-held'},preservation={status:'source-proof-held'};
   if(admission.baseline){const t=await prepareOrdinaryDraftNativeParagraphAdaptiveSource({...f,...a,committedTarget:target,ordinaryDraftOwner:admission.baseline,onStage:s=>{if(typeof s==='string'&&/^[a-z0-9-]{1,160}$/.test(s))stages.push(s);}});nativeSourceProof=!!t;assert.ok(stages.length,'actual source adapter must enter physical stage after verified capture');if(t){preservation=await preservationControls(f,t);if(preservation.status==='exact-original-preservation-current')optical=await opticalSourceOnly(f,t);}}
   if(pin.page===1)assert.ok(!nativeSourceProof&&stages.some(x=>x.includes('asp-p5')),'mixed and crossed owner must remain held');
   owners.push({page:pin.page,ordinal:i+1,sourceSHA:pin.sourceSHA,targetSHA:pin.targetSHA,geometrySHA:pin.geometrySHA,reviewCurrent:true,sourceBoxes:pin.boxes,sourceNoOverlay:u.noOverlay===true,lineNoOverlay:u.boxes.some(b=>b.noOverlay===true),membershipCurrent:!!proof&&proof.owner.geometrySHA===pin.geometrySHA,membershipLines:membership?.lines.length??null,caution:draft.caution===true,safetyLabel:!!safetyLabel,cautionHeld,guardTargetCurrent:H(guard.text)===pin.targetSHA,guardUntranslated:guard.untranslated===true,committedNativeTarget:typeof u.tr==='string'&&H(u.tr)===pin.targetSHA,checks,firstCapture:admission.events[0],sourceStages:stages.slice(0,160),sourceProof:nativeSourceProof,preservation,optical,actualFullAppGroupStateObserved:false,paintAuthority:false,saveVerified:false});
  }
  const out={schema:'fo16-whole-original-preservation-assay-v1',product:process.env.PUBLIC_COMMIT,sourceSHA:f.doc.fileDigest,owners,providerRequests:0,modelRequests:0,paintAuthority:false,saveVerified:false};const bytes=JSON.stringify(out)+'\n';await writeFile(process.argv[3],bytes,{flag:'wx',mode:0o600});console.log(JSON.stringify(out));
 }finally{await f.task.destroy();}
}
try{if(process.argv[2])await actual();else await synthetic();}finally{await unlink(clone);assert.equal(await readFile(file,'utf8'),before);}
