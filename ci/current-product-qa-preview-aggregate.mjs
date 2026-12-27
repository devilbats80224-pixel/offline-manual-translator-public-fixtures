// Distinct observation-only receipt. Never satisfy the original Save
// aggregate, and never promote visible change or OCR absence to translated.
import {readFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {fixedShards} from './current-product-qa-shards.mjs';
import {validatePreviewNativeSourceEvidence,validatePreviewRefusal,previewIndependentVisualObserved,validatePreviewAdaptiveTrace,validatePreviewMainRelations,validateDamagedPreviewPlacement,validateAdaptivePreviewPlacement} from './current-product-qa-preview.mjs';
const sha=x=>createHash('sha256').update(x).digest('hex'),pass=(v,msg)=>{if(!v)throw Error(msg);};
const hex=x=>typeof x==='string'&&/^[0-9a-f]{64}$/u.test(x),commit=x=>typeof x==='string'&&/^[0-9a-f]{40}$/u.test(x);
const mode=process.env.PREVIEW_MODE,modes=mode==='both'?['ordinary','sop']:[mode],packageSha=process.env.PUBLIC_BATCH_PACKAGE_SHA,run=process.env.GITHUB_RUN_ID,attempt=process.env.GITHUB_RUN_ATTEMPT;
pass(modes.every(m=>['ordinary','sop'].includes(m))&&hex(packageSha)&&/^\d+$/u.test(run??'')&&/^\d+$/u.test(attempt??'')&&commit(process.env.FIXTURE_CHECKOUT_SHA)&&commit(process.env.PUBLIC_COMMIT),'preview run identity');
const manifestBytes=await readFile('manifest.json'),manifest=JSON.parse(manifestBytes),manifestSha=sha(manifestBytes);
pass(manifestSha==='18712042fed9d8f5d6cf903f365b2892f6be934f14910747b55de0e0e0e498a5'&&manifest.manifestSHA==='c541d06f9f639a0164397b11d2cb610c4b4939c925ad427cfaa6b44715c65168','preview exact manifest');
const shards=fixedShards(manifest),summary=[];
for(const mode of modes){
 let docs=0,pages=0,observations=0,associationDocuments=0,frameHeld=0,visibleResiduals=0,semanticUnknown=0,missingShards=0,incompleteDocuments=0,nativeSourceItems=0,nativeSourceBoundItems=0,nativeSourceUnboundItems=0,sourceReadingOwnerAdditionalItems=0,sourceReadingOwnerPages=0,sourceCoverageHeldPages=0,independentVisualObservedPages=0,independentVisualHeldPages=0;
 for(const [shard,expected] of shards.entries()){
  try{
   const dir='qa-preview-shards/current-product-preview-'+mode+'-'+shard,bytes=await readFile(dir+'/preview-receipt.json'),digest=(await readFile(dir+'/preview-receipt.sha256','utf8')).trim();
   pass(bytes.length<=32*1024*1024&&hex(digest)&&sha(bytes)===digest,'preview receipt digest');
   const r=JSON.parse(bytes);pass(r.schema==='fixed51-preview-observation-v1'&&r.mode===mode&&r.shard===shard&&r.run===run&&r.attempt===attempt&&r.packageSha===packageSha&&r.manifestSha===manifestSha&&r.publicCommit===process.env.PUBLIC_COMMIT&&r.fixtureCheckoutSHA===process.env.FIXTURE_CHECKOUT_SHA&&r.saveVerified===false&&r.wholeDocumentSemanticAcceptance===false&&Array.isArray(r.receipts)&&r.receipts.length===expected.rows.length,'preview receipt identity');
   const verified=[];
   for(const source of expected.rows){
    const matches=r.receipts.filter(d=>d.id===source.id);pass(matches.length===1,'preview document identity');const d=matches[0];
    pass(d.schema==='actual-current-document-preview-v1'&&d.mode===mode&&d.sourceSha===source.sha256&&d.packageSha===packageSha&&d.pages===source.pages&&d.saveVerified===false&&d.wholeDocumentSemanticAcceptance===false&&Array.isArray(d.previewPages)&&d.previewPages.length<=source.pages,'preview document receipt');
    pass(validatePreviewMainRelations(d.previewMainRelations,d),'preview current main relation source identity');
    const seen=new Set(),v={pages:0,observations:0,association:0,frameHeld:0,residuals:0,unknown:0,nativeItems:0,nativeBound:0,nativeUnbound:0,readingAdditional:0,readingPages:0,sourceHeld:0,visualObserved:0,visualHeld:0,complete:d.observationsComplete===true&&d.outward===0};
    for(const p of d.previewPages){
     pass(Number.isSafeInteger(p.page)&&p.page>=1&&p.page<=source.pages&&!seen.has(p.page)&&p.edition===source.sha256&&hex(p.sourceNativeSHA)&&hex(p.sourceGeometrySHA)&&p.saveVerified===false&&p.semanticAcceptance==='unknown','preview page identity');seen.add(p.page);v.pages++;v.unknown++;
     pass(validatePreviewNativeSourceEvidence(p),'preview source-only ownership identity');
     pass(validatePreviewRefusal(p),'preview first closed refusal identity');
     if(p.sourceNativeItems===null)v.sourceHeld++;else{v.nativeItems+=p.sourceNativeItems;v.nativeBound+=p.sourceNativeBoundItems;v.nativeUnbound+=p.sourceNativeUnboundItems;if(p.nativeReadingOwnership!==null){v.readingPages++;v.readingAdditional+=p.nativeReadingOwnership.additionalItems;}}
     if(p.frame?.schema==='actual-current-preview-canvas-v1'){
      pass(p.frame.privateGenerationCurrent===true&&p.frame.saveVerified===false&&hex(p.frame.originalSHA)&&hex(p.frame.targetSHA)&&Number.isSafeInteger(p.frame.width)&&Number.isSafeInteger(p.frame.height)&&p.frame.width>0&&p.frame.height>0&&p.frame.width*p.frame.height<=1440000&&Number.isSafeInteger(p.frame.changedPixels)&&p.frame.changedPixels>=0&&p.frame.changedPixels<=p.frame.width*p.frame.height,'preview frame identity');if(p.frame.adaptiveTrace!==undefined)pass(validatePreviewAdaptiveTrace(p.frame.adaptiveTrace),'preview trace closed identity');pass(validateDamagedPreviewPlacement(p.frame.damagedGroups,d,p),'preview exact damaged owner placement');pass(validateAdaptivePreviewPlacement(p.frame.adaptive,d,p),'preview exact ordinary adaptive owner identity');v.observations++;
     }else {pass(p.frame?.schema==='actual-current-preview-held-v1'&&p.frame.saveVerified===false,'preview held frame');v.frameHeld++;}
     pass(Array.isArray(p.visibleResiduals)&&p.visibleResiduals.length<=1200,'preview visible residual shape');v.residuals+=p.visibleResiduals.length;
     if(previewIndependentVisualObserved(p))v.visualObserved++;else{v.visualHeld++;v.complete=false;}
    }
    v.association=Number(d.association?.schema==='actual-preview-association-v1'&&d.association.mode===mode&&d.association.saveVerified===false&&d.association.automaticPromotion===false&&d.association.seedReadbackCount===(mode==='ordinary'?418:0));
    v.complete=v.complete&&v.pages===source.pages&&v.observations===source.pages&&v.association===1;verified.push(v);
   }
   for(const v of verified){docs++;pages+=v.pages;observations+=v.observations;associationDocuments+=v.association;frameHeld+=v.frameHeld;visibleResiduals+=v.residuals;semanticUnknown+=v.unknown;nativeSourceItems+=v.nativeItems;nativeSourceBoundItems+=v.nativeBound;nativeSourceUnboundItems+=v.nativeUnbound;sourceReadingOwnerAdditionalItems+=v.readingAdditional;sourceReadingOwnerPages+=v.readingPages;sourceCoverageHeldPages+=v.sourceHeld;independentVisualObservedPages+=v.visualObserved;independentVisualHeldPages+=v.visualHeld;incompleteDocuments+=Number(!v.complete);}
  }catch{missingShards++;}
 }
 summary.push({mode,docs,pages,observations,associationDocuments,frameHeld,visibleResiduals,semanticUnknown,missingShards,incompleteDocuments,nativeSourceItems,nativeSourceBoundItems,nativeSourceUnboundItems,sourceReadingOwnerAdditionalItems,sourceReadingOwnerPages,sourceCoverageHeldPages,independentVisualObservedPages,independentVisualHeldPages,expectedDocs:51,expectedPages:384,saveVerified:false,wholeDocumentSemanticAcceptance:false});
}
console.log(JSON.stringify({schema:'fixed51-preview-observation-census-v1',packageSha,manifestSha,summary,saveVerified:false,wholeDocumentSemanticAcceptance:false}));
if(summary.some(s=>s.docs!==51||s.pages!==384||s.observations!==384||s.independentVisualObservedPages!==384||s.independentVisualHeldPages!==0||s.associationDocuments!==51||s.missingShards||s.incompleteDocuments))process.exitCode=1;
