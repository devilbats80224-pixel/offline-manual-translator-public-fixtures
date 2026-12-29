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
const displayFile=new URL('../src/pdf-native-display-replacement.mjs',import.meta.url),displayClone=new URL('../src/.qa-fo16-recorded-bounds.mjs',import.meta.url),displayBefore=await readFile(displayFile,'utf8');
const observer=`
     try{
      const directCount=selectedPaintProof.sourceOperatorCount,display=normalTask?._internalRenderTask?.operatorList,sourceList=retainedOperators?.list??null;
      const validRecord=!!record&&Number.isSafeInteger(record.length)&&record.length>=directCount&&record.length<=10000;
      const category=i=>{try{if(!record||!Number.isSafeInteger(i)||i<0||i>=record.length)return 'unavailable';if(record.isEmpty(i))return 'empty';const v=[record.minX(i),record.minY(i),record.maxX(i),record.maxY(i)];if(!v.every(Number.isFinite))return 'nonfinite';if(v[0]<0||v[1]<0||v[2]>1||v[3]>1)return 'range';if(v[0]>=v[2]||v[1]>=v[3])return 'degenerate';if(v[0]===0&&v[1]===0&&v[2]===1&&v[3]===1)return 'full-page';return 'valid';}catch{return 'exception';}};
      const classify=groups=>groups?.map(g=>g.map(category))??null;
      const boundDigest=groups=>groups&&record?qaHash(JSON.stringify(groups.map(g=>g.map(i=>category(i)==='valid'?[record.minX(i),record.minY(i),record.maxX(i),record.maxY(i)]:category(i))))):null;
      const ops={...selectedPaintProof.sourceRasterOps,...qaOPS};
      const binding=sourceList&&display&&recordedWitness?.current()?bindRecoveredNativeDisplayShows({sourceList,displayList:display,ops,groups:selectedPaintProof.sourceShowGroups,hashes:selectedPaintProof.sourceShowHashes}):null;
      const mapped=binding?.current()?binding.groups:null,direct=classify(paintGroups),mclass=classify(mapped);
      const first=!validRecord?'record-length-held':direct.flat().find(v=>v!=='valid')??'direct-valid';
      qaObservation=Object.freeze({first,sourceCount:directCount,displayCount:display?.fnArray?.length??null,recordLength:record?.length??null,recordCurrent:recordedWitness?.current()===true,sourceListCurrent:retainedOperators?.current()===true,displayTaskCurrent:!!display&&recoveredNativeDisplayTaskFinished(normalTask,page,canvas,vp,null,display),direct,mapped:mclass,directBoundsSHA:boundDigest(paintGroups),mappedBoundsSHA:boundDigest(mapped),mappingCurrent:!!mapped,mappingDifferent:!!mapped&&JSON.stringify(mapped)!==JSON.stringify(paintGroups),sourceGroupSHA:qaHash(JSON.stringify(paintGroups)),mappedGroupSHA:mapped?qaHash(JSON.stringify(mapped)):null});
     }catch{qaObservation={first:'observer-held'};}
`;
const displayInstrumented="import {createHash as qaCreateHash} from 'node:crypto';\\nimport {OPS as qaOPS} from 'pdfjs-dist/legacy/build/pdf.mjs';\\nconst qaHash=s=>qaCreateHash('sha256').update(s).digest('hex');let qaObservation=null;export function qaReadRecord(){const x=qaObservation;qaObservation=null;return x;}\\n".replaceAll('\\n','\n')+replace(displayBefore,'const record=page.recordedBBoxes;','const record=page.recordedBBoxes;'+observer);
await writeFile(displayClone,displayInstrumented,{flag:'wx',mode:0o600});
const observed=await import(displayClone),baselineDisplay=await import(displayFile);
const canvas=(w,h)=>{const c=createCanvas(w,h),g=c.getContext('2d',{alpha:true,colorSpace:'srgb'});if(!g.getContextAttributes)g.getContextAttributes=()=>({alpha:true,colorSpace:'srgb',willReadFrequently:true});return c;};
async function runRecorder(module,f,proof,current){
 const base=f.doc.sections[proof.page-1].view,scale=Math.min(1.8,1200/Math.max(base.width,base.height)),open=b=>f.open(b,{disableFontFace:false,fontExtraProperties:true}),trace=[],prior=globalThis.ImageData;globalThis.ImageData=ImageData;let result=null;
 try{result=await module.readRetainedAdaptiveAuthoredSourcePageAtScale(open,f.source,proof.page,canvas,undefined,scale,proof,current,x=>trace.push(x));return {accepted:!!result,trace,supportSHA:result?H(JSON.stringify(result.renders[0].sourcePaintSupport)):null,observation:module.qaReadRecord?.()??null};}
 finally{if(result)await module.releaseRetainedAdaptiveAuthoredReadback(result);globalThis.ImageData=prior;}
}
async function recorderSynthetic(){
 const pdf=await PDFDocument.create(),pg=pdf.addPage([300,180]),font=await pdf.embedFont(StandardFonts.Helvetica);pg.drawText('Inspect the cover.',{x:30,y:130,font,size:12});const f=await parse(new Uint8Array(await pdf.save()));
 try{const page=await(await f.task.promise).getPage(1),list=await page.getOperatorList(),groups=[list.fnArray.flatMap((x,i)=>x===OPS.showText?[i]:[])];assert.equal(groups[0].length,1);const {reviewedSingletonSelectedRawSHAs}=await import('../src/pdf-native-scoped-omission.mjs'),proof={page:1,sourceSha:H(f.source),sourceShowGroups:groups,sourceShowHashes:reviewedSingletonSelectedRawSHAs(list,OPS,groups),sourceOperatorCount:list.fnArray.length,sourceShowOpCode:OPS.showText};
 const a=await runRecorder(baselineDisplay,f,proof,()=>true),b=await runRecorder(observed,f,proof,()=>true);assert.deepEqual([a.accepted,a.trace,a.supportSHA],[b.accepted,b.trace,b.supportSHA]);assert.equal(a.accepted,true);assert.ok(b.observation&&b.observation.first==='direct-valid');
 const bad={...proof,sourceShowHashes:[['0'.repeat(64)]]},x=await runRecorder(baselineDisplay,f,bad,()=>true),y=await runRecorder(observed,f,bad,()=>true);assert.deepEqual([x.accepted,x.trace,x.supportSHA],[y.accepted,y.trace,y.supportSHA]);assert.equal(x.accepted,false);assert.equal(y.observation,null);console.log(JSON.stringify({recorderSyntheticParity:2,positive:true,rawHashNegative:true,recordObservation:true}));
 }finally{await f.task.destroy();}
}
async function recordedDiagnostic(f,t){
 const proof=readAdaptiveParagraphSource(t),{readRecoveredAuthoredInkPolicy}=await import('../src/pdf-adaptive-paragraph-style.mjs');if(!proof||!proof.current()||proof.paintAuthority!==false||H(proof.cleanPdf)!==proof.cleanSha)return {status:'source-proof-held'};
 const x=await runRecorder(observed,f,proof,()=>proof.current()===true&&!!readRecoveredAuthoredInkPolicy(proof.authoredInkPolicy,proof.target));return {status:x.accepted?'source-readback-current':'source-readback-held',...x,physicalAcceptance:false,paintAuthority:false};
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
   if(admission.baseline){const t=await prepareOrdinaryDraftNativeParagraphAdaptiveSource({...f,...a,committedTarget:target,ordinaryDraftOwner:admission.baseline,onStage:s=>{if(typeof s==='string'&&/^[a-z0-9-]{1,160}$/.test(s))stages.push(s);}});nativeSourceProof=!!t;assert.ok(stages.length,'actual source adapter must enter physical stage after verified capture');if(t)optical=await recordedDiagnostic(f,t);}
   if(pin.page===1)assert.ok(!nativeSourceProof&&stages.some(x=>x.includes('asp-p5')),'mixed and crossed owner must remain held');
   owners.push({page:pin.page,ordinal:i+1,sourceSHA:pin.sourceSHA,targetSHA:pin.targetSHA,geometrySHA:pin.geometrySHA,reviewCurrent:true,sourceBoxes:pin.boxes,sourceNoOverlay:u.noOverlay===true,lineNoOverlay:u.boxes.some(b=>b.noOverlay===true),membershipCurrent:!!proof&&proof.owner.geometrySHA===pin.geometrySHA,membershipLines:membership?.lines.length??null,caution:draft.caution===true,safetyLabel:!!safetyLabel,cautionHeld,guardTargetCurrent:H(guard.text)===pin.targetSHA,guardUntranslated:guard.untranslated===true,committedNativeTarget:typeof u.tr==='string'&&H(u.tr)===pin.targetSHA,checks,firstCapture:admission.events[0],sourceStages:stages.slice(0,160),sourceProof:nativeSourceProof,optical,actualFullAppGroupStateObserved:false,paintAuthority:false,saveVerified:false});
  }
  const out={schema:'fo16-selected-recorded-bounds-diagnostic-v1',product:process.env.PUBLIC_COMMIT,sourceSHA:f.doc.fileDigest,owners,providerRequests:0,modelRequests:0,paintAuthority:false,saveVerified:false};const bytes=JSON.stringify(out)+'\n';await writeFile(process.argv[3],bytes,{flag:'wx',mode:0o600});console.log(JSON.stringify(out));
 }finally{await f.task.destroy();}
}
try{if(process.argv[2])await actual();else {await synthetic();await recorderSynthetic();}}finally{await unlink(clone);await unlink(displayClone);assert.equal(await readFile(file,'utf8'),before);assert.equal(await readFile(displayFile,'utf8'),displayBefore);}
