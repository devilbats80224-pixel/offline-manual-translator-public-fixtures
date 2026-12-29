// Closed isolated source route witness; no provider, model, Save, product write, or raw document output.
import assert from 'node:assert/strict';
import {readFile,writeFile} from 'node:fs/promises';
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
function capturePinnedOwner(args){const baseline=original.captureOrdinaryDraftNativeOwner(args);return {baseline,events:[baseline?'token-current':'token-held']};}
async function kernelActual(f,t){
 const proof=readAdaptiveParagraphSource(t);if(!proof||proof.current()!==true||proof.paintAuthority!==false||H(proof.cleanPdf)!==proof.cleanSha)return {status:'source-proof-held'};
 const {readNativeCertifiedCleanGraphWitness}=await import('../src/native-original-resource-preservation.mjs');const witness=proof.cleanGraphWitness;if(!witness||readNativeCertifiedCleanGraphWitness(witness)!==witness||witness.sourceOnly!==true||witness.paintAuthority!==false||witness.candidateSHA!==proof.cleanSha||witness.selectedPage!==2||witness.originalRefs!==417||witness.candidateRefs!==418)return {status:'actual-certified-clean-graph-witness-held',normalUI:false};
 const {prepareAdaptiveParagraphPreviewCandidate,mergeAdaptiveParagraphHostPreview,readAdaptiveParagraphPreviewReceipt}=await import('../src/pdf-adaptive-paragraph-carrier.mjs');
 const pageView=f.doc.sections[proof.page-1].view,scale=Math.min(1.8,1200/Math.max(pageView.width,pageView.height)),canvas=(w,h)=>{const c=createCanvas(w,h),g=c.getContext('2d',{alpha:true,colorSpace:'srgb'});if(!g.getContextAttributes)g.getContextAttributes=()=>({alpha:true,colorSpace:'srgb',willReadFrequently:true});return c;},live=()=>proof.current()===true,stages=[],note=s=>{if(typeof s==='string'&&/^[a-z0-9-]{1,130}$/.test(s))stages.push(s);};
 const prior=globalThis.ImageData;globalThis.ImageData=ImageData;let task=null,before=null,after=null,phase='actual-product-preview-kernel-held';
 try{
  // Genuine existing production kernel; no model, worker inference or
  // fake candidate. Actual current target comes only from reviewed seed.
  const cand=await prepareAdaptiveParagraphPreviewCandidate({source:f.source,sourceToken:t,open:f.open,createCanvas:canvas,previewScale:scale,onStage:note});
  const alphaStages=stages.filter(x=>/alpha-(?:minted|clip|consumed)-current$/.test(x));
  if(!cand)return {status:phase,stages:stages.slice(-160),kernelInvoked:true,cleanCertifiedWitness:true,alphaStages,normalUI:false};
  if(cand.binding.pageNumber!==proof.page||!live()||alphaStages.filter(s=>s.includes('alpha-minted-current')).length!==cand.binding.targetScopes.length||alphaStages.filter(s=>s.includes('alpha-clip-current')).length!==cand.binding.targetScopes.length||alphaStages.filter(s=>s.includes('alpha-consumed-current')).length!==1)return {status:'kernel-owner-currentness-held',stages};
  task=f.open(f.source);const pdf=await task.promise,pg=await pdf.getPage(proof.page),vp=pg.getViewport({scale}),w=Math.ceil(vp.width),h=Math.ceil(vp.height);before=canvas(w,h);after=canvas(w,h);
  await pg.render({canvas:before,viewport:vp,background:'white'}).promise;after.getContext('2d').putImageData(before.getContext('2d').getImageData(0,0,w,h),0,0);
  const project=q=>{const a=[[q[0],q[1]],[q[0],q[3]],[q[2],q[1]],[q[2],q[3]]].map(p=>vp.convertToViewportPoint(...p));return [Math.floor(Math.min(...a.map(v=>v[0]))),Math.floor(Math.min(...a.map(v=>v[1]))),Math.ceil(Math.max(...a.map(v=>v[0]))),Math.ceil(Math.max(...a.map(v=>v[1])))];};
  const inside=(q,x,y)=>x>=q[0]&&x<q[2]&&y>=q[1]&&y<q[3],guard=proof.protectedScopes.map(project);
  const host=await mergeAdaptiveParagraphHostPreview({candidate:cand,source:f.source,before,after,viewport:vp,protectedBoxes:guard,open:f.open,createCanvas:canvas,current:live,postCommit:live,onStage:note});
  if(!host?.wholePageComposed)return {status:'actual-product-host-held',stages:stages.slice(-160),kernelAccepted:true,cleanCertifiedWitness:true,alphaStages,normalUI:false};
  const globalReceipt=readAdaptiveParagraphPreviewReceipt(cand,f.source,'normal');if(!globalReceipt?.wholePageComposed||!globalReceipt.current()||globalReceipt.saveVerified!==false||H(globalReceipt.target)!==proof.targetSha)return {status:'actual-product-host-receipt-held',stages};
  const a=new Uint8Array(before.getContext('2d').getImageData(0,0,w,h).data),b=new Uint8Array(after.getContext('2d').getImageData(0,0,w,h).data),scopes=[...cand.binding.sourceScopes,...cand.binding.targetScopes].map(project),sourceQ=cand.binding.sourceScopes.map(project),targetQ=cand.binding.targetScopes.map(project),counts=targetQ.map(()=>({changed:0,ink:0})),sourceCounts=sourceQ.map(()=>({changed:0,removed:0}));let changed=0,removed=0,added=0,protectedPixels=0,protectedChanged=0,exteriorPixels=0,exteriorChanged=0;
  const colorDist=(z,k)=>255-Math.min(z[k],z[k+1],z[k+2]);
  for(let k=0;k<a.length;k+=4){const x=k/4%w,y=Math.floor(k/4/w),different=!a.subarray(k,k+4).every((v,i)=>b[k+i]===v);if(guard.some(q=>inside(q,x,y))){protectedPixels++;if(different)protectedChanged++;}if(!scopes.some(q=>inside(q,x,y))){exteriorPixels++;if(different)exteriorChanged++;}if(!different)continue;changed++;for(const [i,q] of sourceQ.entries())if(inside(q,x,y)){sourceCounts[i].changed++;if(colorDist(a,k)>colorDist(b,k))sourceCounts[i].removed++;}if(sourceQ.some(q=>inside(q,x,y))&&colorDist(a,k)>colorDist(b,k))removed++;if(targetQ.some(q=>inside(q,x,y))&&colorDist(b,k)>colorDist(a,k))added++;for(const [i,q]of targetQ.entries())if(inside(q,x,y)){counts[i].changed++;if(colorDist(b,k)>colorDist(a,k))counts[i].ink++;}}
  const pass=live()&&host.current()&&changed===host.changed&&changed>0&&removed>0&&added>0&&protectedPixels>0&&protectedChanged===0&&exteriorPixels>0&&exteriorChanged===0&&counts.every(r=>r.changed>=20&&r.ink>=8);
  return {status:pass?'actual-product-owner-preview-physical-current':'actual-product-independent-host-delta-held',stages:stages.slice(-160),kernelAccepted:true,alphaStages,normalUI:false,scale,w,h,sourceSHA:H(a),mountedSHA:H(b),changed,removed,added,protectedPixels,protectedChanged,exteriorPixels,exteriorChanged,counts,sourceCounts,independentSourceAndTargetScopeCurrent:pass,targetSHA:proof.targetSha,originalPositionCurrent:pass,physicalAcceptance:pass?'verified-preview-only':'held',saveVerified:false};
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
   const admission=capturePinnedOwner(a),checks={numeric:printedNumericInvariant(sourceText,target).exact,quality:translationIssues(sourceText,target,a.context.maintenanceContext).length===0,domain:admitsDomainSentence(sourceText,target),condition:conditionScreen(sourceText,target),brandOrder:exactBrandOrder(sourceText,target),etch:acceptsApprovedEtchText(sourceText,target),brand:acceptsApprovedBrandText(sourceText,target)};
   const stages=[];let nativeSourceProof=false,optical={status:'source-proof-held'};
   if(admission.baseline){const t=await prepareOrdinaryDraftNativeParagraphAdaptiveSource({...f,...a,committedTarget:target,ordinaryDraftOwner:admission.baseline,onStage:s=>{if(typeof s==='string'&&/^[a-z0-9-]{1,160}$/.test(s))stages.push(s);}});nativeSourceProof=!!t;assert.ok(stages.length,'actual source adapter must enter physical stage after verified capture');if(t)optical=await kernelActual(f,t);}
   if(pin.page===1)assert.ok(!nativeSourceProof&&stages.some(x=>x.includes('asp-p5')),'mixed and crossed owner must remain held');
   owners.push({page:pin.page,ordinal:i+1,sourceSHA:pin.sourceSHA,targetSHA:pin.targetSHA,geometrySHA:pin.geometrySHA,reviewCurrent:true,sourceBoxes:pin.boxes,sourceNoOverlay:u.noOverlay===true,lineNoOverlay:u.boxes.some(b=>b.noOverlay===true),membershipCurrent:!!proof&&proof.owner.geometrySHA===pin.geometrySHA,membershipLines:membership?.lines.length??null,caution:draft.caution===true,safetyLabel:!!safetyLabel,cautionHeld,guardTargetCurrent:H(guard.text)===pin.targetSHA,guardUntranslated:guard.untranslated===true,committedNativeTarget:typeof u.tr==='string'&&H(u.tr)===pin.targetSHA,checks,firstCapture:admission.events[0],sourceStages:stages.slice(0,160),sourceProof:nativeSourceProof,optical,actualFullAppGroupStateObserved:false,paintAuthority:false,saveVerified:false});
  }
  const out={schema:'fo16-verified-owner-preview-kernel-v1',product:process.env.PUBLIC_COMMIT,sourceSHA:f.doc.fileDigest,owners,providerRequests:0,modelRequests:0,paintAuthority:false,saveVerified:false};const bytes=JSON.stringify(out)+'\n';await writeFile(process.argv[3],bytes,{flag:'wx',mode:0o600});console.log(JSON.stringify(out));
 }finally{await f.task.destroy();}
}
await actual();
