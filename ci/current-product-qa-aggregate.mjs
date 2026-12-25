import {createHash} from 'node:crypto';
import {placementFailureKinds,placementFailureAnchorSHA,validPlacementStyleDiagnostic} from './current-product-qa-placement.mjs';
import {projectGraphicObservation} from './current-product-qa-graphics.mjs';
import {fixedShards,SHARDS} from './current-product-qa-shards.mjs';
const sha=x=>createHash('sha256').update(x).digest('hex');
const hex=x=>typeof x==='string'&&/^[a-f0-9]{64}$/.test(x);
const int=x=>Number.isSafeInteger(x)&&x>=0;
const need=(v,s)=>{if(!v)throw Error(s);};
const exact=(x,keys)=>x&&typeof x==='object'&&Object.keys(x).sort().join('|')===[...keys].sort().join('|');
const counters=['approvedLiteral','definiteTextUntranslated','unboundIdenticalEnglish','partialEnglishLeft','noChineseBound','emptyBound','qualityFlag','chineseScreenClear','unboundSource','other','duplicateRecognizedSource','actualUnplacedReport','originalNativeStillSearchable','nativeTargetAtAnchor','placementUnknown','verifiedProcedureRelation'];
const cats=new Set(counters.slice(0,11)),places=new Set(counters.slice(11,15));
const visualStates=new Set(['not-observed','geometry-mismatch','independent-ocr-and-raster-observed','output-geometry-or-output-unavailable','independent-ocr-or-raster-held','unknown']);
const stageNames=new Set(['exact-fixed-fixture','independent-native-source','ordinary-package','ordinary-upload','reading-ready','ordinary-save','independent-reopen','layout-report','observed']);
const nullableHex=x=>x===null||hex(x);
const unknowns=p=>p.sourceRegionAcceptance==='unknown'&&p.semanticAcceptance==='unknown'&&p.visualAcceptance==='unknown';
function validatePage(p,d,i,packageSHA){
 need(p.document===d.id&&p.edition===d.sourceSha&&p.page===i+1&&p.packageSHA===packageSHA&&p.outputSHA===d.outputSha&&hex(p.sourceNativeSHA)&&hex(p.sourceGeometrySHA)&&unknowns(p),'page identity or acceptance mismatch');
 if(p.sourceGraphicObservation!==null)need(JSON.stringify(projectGraphicObservation(p.sourceGraphicObservation))===JSON.stringify(p.sourceGraphicObservation),'source graphic projection mismatch');
 if(p.schema==='actual-current-page-qa-held-v1'){
  need(exact(p,['schema','document','page','edition','packageSHA','outputSHA','sourceNativeSHA','sourceGeometrySHA','stage','sourceGraphicObservation','sourceRegionAcceptance','semanticAcceptance','visualAcceptance'])&&p.stage==='independent-page-observation-refused','held page schema');
  return false;
 }
 need(p.schema==='actual-current-page-qa-projection-v1'&&exact(p,['schema','document','page','edition','packageSHA','outputSHA','sourceNativeSHA','outputNativeSHA','sourceGeometrySHA','outputGeometrySHA','bodySourceNonemptyCount','bodyPaired','ocrPaired','sourceNativeItems','sourceNativeBoundItems','sourceNativeUnboundItems','omittedRows','counts','rows','visualStatus','sourceGraphicObservation','independentVisualCounts','visibleResiduals','observedPairIdentityComplete','sourceRegionAcceptance','semanticAcceptance','visualAcceptance']),'projected page allowlist mismatch');
 need(nullableHex(p.outputNativeSHA)&&nullableHex(p.outputGeometrySHA)&&[p.sourceNativeItems,p.sourceNativeBoundItems,p.sourceNativeUnboundItems,p.omittedRows].every(int)&&p.sourceNativeItems===p.sourceNativeBoundItems+p.sourceNativeUnboundItems&&typeof p.bodyPaired==='boolean'&&typeof p.ocrPaired==='boolean'&&int(p.bodySourceNonemptyCount)&&p.observedPairIdentityComplete===(p.bodyPaired&&p.omittedRows===0&&(p.sourceNativeItems===0||p.bodySourceNonemptyCount>0))&&exact(p.counts,counters)&&Object.values(p.counts).every(int)&&Array.isArray(p.rows)&&p.rows.length<=2500&&visualStates.has(p.visualStatus)&&Array.isArray(p.visibleResiduals)&&p.visibleResiduals.length<=1200,'page counters or completeness mismatch');
 const seen=new Set();let reportedUnplaced=0;for(const r of p.rows){
  const key=r.kind+':'+r.ordinal;
  need(exact(r,['kind','ordinal','sourceSHA','targetSHA','sourceAnchorSHA','visualAnchorSHA','category','placement','placementFailureKind','placementFailureAnchorSHA','placementStyleDiagnostic','procedureRelation','qaFlags'])&&['body','ocr'].includes(r.kind)&&int(r.ordinal)&&r.ordinal>0&&!seen.has(key)&&hex(r.sourceSHA)&&hex(r.targetSHA)&&nullableHex(r.sourceAnchorSHA)&&nullableHex(r.visualAnchorSHA)&&cats.has(r.category)&&places.has(r.placement)&&typeof r.procedureRelation==='boolean'&&Array.isArray(r.qaFlags)&&r.qaFlags.every(f=>typeof f==='string'&&/^[a-z0-9-]{1,100}$/.test(f)),'projected row identity/allowlist mismatch');
  if(r.placement==='actualUnplacedReport'){
   need(r.placementFailureKind==='style-ink-or-font-unconfirmed'?validPlacementStyleDiagnostic(r.placementStyleDiagnostic):r.placementStyleDiagnostic===null,'invalid placement style subtype');
   reportedUnplaced++;need(placementFailureKinds.includes(r.placementFailureKind)&&(r.placementFailureAnchorSHA===null?r.placementFailureKind==='unknown':r.placementFailureAnchorSHA===placementFailureAnchorSHA({...r,edition:p.edition,page:p.page})),'invalid placement failure diagnostic');
  }else need(r.placementFailureKind===null&&r.placementFailureAnchorSHA===null&&r.placementStyleDiagnostic===null,'unplaced reason on non-unplaced row');
  seen.add(key);
 }
 need(reportedUnplaced<=p.counts.actualUnplacedReport&&p.counts.actualUnplacedReport-reportedUnplaced<=p.omittedRows,'placement diagnostic total mismatch');
 for(const r of p.visibleResiduals)need(exact(r,['sourceSHA','targetSHA','sourceBoxSHA','targetBoxSHA'])&&Object.values(r).every(hex),'visible residual allowlist mismatch');
 const visualKeys=['sourceVisualLines','targetVisualLines','nativeOverlapVisual','visualOnlySourceCandidates','unmatchedVisual','literalVisual','sameTextChangedPixels'];
 need(exact(p.independentVisualCounts,visualKeys)&&Object.values(p.independentVisualCounts).every(x=>x===null||int(x)),'independent visual count scope');
 const rows=p.rows.length+p.omittedRows;
 need([...cats].reduce((n,k)=>n+p.counts[k],0)===rows&&[...places].reduce((n,k)=>n+p.counts[k],0)===rows,'projected totals mismatch');
 return p.observedPairIdentityComplete&&hex(p.outputNativeSHA)&&hex(p.outputGeometrySHA)&&p.outputGeometrySHA===p.sourceGeometrySHA;
}
export function aggregateCurrentQA(manifest,shards,expected){
 const groups=fixedShards(manifest);
 need(hex(expected.packageSha)&&hex(expected.manifestSha)&&/^[a-f0-9]{40}$/.test(expected.publicCommit)&&/^[a-f0-9]{40}$/.test(expected.fixtureCheckoutSHA)&&[expected.prHeadSHA,expected.prBaseSHA].every(x=>x===''||/^[a-f0-9]{40}$/.test(x))&&/^\d+$/.test(expected.run)&&/^\d+$/.test(expected.attempt),'aggregate expected identity');
 const map=new Map(),seenDocs=new Set(),documents=[],totals={observedPages:0,completePairedPages:0,independentVisualObservedPages:0,visualUnknownPages:0,outputGeometryMismatchPages:0,heldPages:0,missingPages:0,rows:0,omittedRows:0,nativeSourceItems:0,nativeSourceBoundItems:0,nativeSourceUnboundItems:0,ocrPairedPages:0,ocrPairUnavailablePages:0,visibleResidualRows:0,graphicInventoryUnknownPages:0,noGraphicPaintObservedPages:0,graphicPlanPages:0,vectorPaintPages:0,unboundRasterPages:0,annotationPages:0,rasterRegionsPlanned:0,rasterSourceCropsCompleted:0,rasterTargetCropsCompleted:0,rasterSourceCropUnknown:0,rasterNegativeUnverifiedRegions:0,rasterPositiveReviewRegions:0,rasterVisibleResidualRows:0,independentVisualCounts:{},counts:{},qaFlags:{},placementFailureKinds:{},styleAtFailureKinds:{},styleColorPlanKinds:{}};
 for(const s of shards){
  need(exact(s,['schema','run','attempt','shard','packageSha','manifestSha','publicCommit','fixtureCheckoutSHA','prHeadSHA','prBaseSHA','receipts'])&&s.schema===4&&s.run===expected.run&&s.attempt===expected.attempt&&s.packageSha===expected.packageSha&&s.manifestSha===expected.manifestSha&&s.publicCommit===expected.publicCommit&&s.fixtureCheckoutSHA===expected.fixtureCheckoutSHA&&s.prHeadSHA===expected.prHeadSHA&&s.prBaseSHA===expected.prBaseSHA&&int(s.shard)&&s.shard<SHARDS&&!map.has(s.shard)&&Array.isArray(s.receipts),'foreign/duplicate shard receipt');
  map.set(s.shard,s);
 }
 const add=(o,k,n=1)=>o[k]=(o[k]??0)+n;
 for(let ix=0;ix<SHARDS;ix++){
  const g=groups[ix],s=map.get(ix);
  if(!s){for(const r of g.rows){totals.missingPages+=r.pages;documents.push({id:r.id,expectedPages:r.pages,observedPages:0,successful:false,stage:'missing-shard'});}continue;}
  need(s.receipts.length===g.rows.length,'missing or extra shard document');
  for(const [i,d] of s.receipts.entries()){
   const r=g.rows[i];
   need(exact(d,['id','sourceSha','packageSha','pages','stage','failureReason','successful','outputSha','resultSha','memoryHits','procedureHits','reviewedPack','modelRequests','pagesObserved','outward','progressSnapshots'])&&d.id===r.id&&d.sourceSha===r.sha256&&d.pages===r.pages&&d.packageSha===expected.packageSha&&!seenDocs.has(d.id)&&stageNames.has(d.stage)&&[null,'bounded-stage-timeout','stage-type-error','stage-range-error','stage-refused'].includes(d.failureReason)&&typeof d.successful==='boolean'&&nullableHex(d.outputSha)&&nullableHex(d.resultSha)&&[d.memoryHits,d.procedureHits,d.modelRequests].every(x=>x===null||int(x))&&['text','partial','miss','atlas','unknown'].includes(d.reviewedPack)&&int(d.outward)&&Array.isArray(d.progressSnapshots)&&d.progressSnapshots.length<=21&&Array.isArray(d.pagesObserved)&&[0,r.pages].includes(d.pagesObserved.length),'document receipt allowlist/identity');
   seenDocs.add(d.id);
   for(const p of d.progressSnapshots)need(exact(p,['elapsedMs','textPages','textEmitted','imagePages','imageScanned','imageTranslated','saveReady','error'])&&[p.elapsedMs,p.textPages,p.textEmitted,p.imagePages,p.imageScanned,p.imageTranslated].every(x=>x===null||int(x))&&typeof p.saveReady==='boolean'&&typeof p.error==='boolean','progress receipt allowlist');
   if(d.outputSha&&d.pagesObserved.length)need(d.resultSha===sha(JSON.stringify([d.sourceSha,d.packageSha,d.outputSha,d.pagesObserved])),'actual output result digest mismatch');
   let complete=0,visual=0,held=0,rows=0,missing=r.pages-d.pagesObserved.length;
   for(const [j,p] of d.pagesObserved.entries()){
    const ok=validatePage(p,d,j,expected.packageSha);if(ok)complete++;else held++;
    const g=p.sourceGraphicObservation;
    if(g===null)totals.graphicInventoryUnknownPages++;
    else{
     totals.noGraphicPaintObservedPages+=Number(g.noGraphicPaintObserved);totals.graphicPlanPages+=Number(g.needsGraphicScan);
     totals.vectorPaintPages+=Number(g.vectorPaint);totals.unboundRasterPages+=Number(g.unboundRaster);totals.annotationPages+=Number(g.annotationCount>0);
     totals.rasterRegionsPlanned+=g.rasterRegionCount;
     for(const r of g.regions){totals.rasterSourceCropsCompleted+=Number(r.sourceCropCompleted);totals.rasterTargetCropsCompleted+=Number(r.targetCropCompleted);totals.rasterSourceCropUnknown+=Number(!r.sourceCropCompleted);totals.rasterNegativeUnverifiedRegions+=Number(r.state==='negative-source-region-unverified');totals.rasterPositiveReviewRegions+=Number(r.state==='positive-source-region-review');totals.rasterVisibleResidualRows+=r.visibleResidualCount??0;}
    }
    if(p.schema==='actual-current-page-qa-projection-v1'){
     if(p.visualStatus==='independent-ocr-and-raster-observed')visual++;
     if(p.outputGeometrySHA!==p.sourceGeometrySHA)totals.outputGeometryMismatchPages++;
     rows+=p.rows.length;totals.omittedRows+=p.omittedRows;
     totals.nativeSourceItems+=p.sourceNativeItems;totals.nativeSourceBoundItems+=p.sourceNativeBoundItems;totals.nativeSourceUnboundItems+=p.sourceNativeUnboundItems;
     totals.ocrPairedPages+=Number(p.ocrPaired);totals.visibleResidualRows+=p.visibleResiduals.length;
     for(const [k,v] of Object.entries(p.independentVisualCounts))if(v!==null)add(totals.independentVisualCounts,k,v);
     for(const [k,v] of Object.entries(p.counts))add(totals.counts,k,v);
     let unplaced=0;for(const row of p.rows){for(const f of row.qaFlags)add(totals.qaFlags,f);if(row.placement==='actualUnplacedReport'){unplaced++;add(totals.placementFailureKinds,row.placementFailureKind);if(row.placementStyleDiagnostic){add(totals.styleAtFailureKinds,row.placementStyleDiagnostic.styleAt);add(totals.styleColorPlanKinds,row.placementStyleDiagnostic.colorPlan);}}}
     const omittedUnplaced=p.counts.actualUnplacedReport-unplaced;if(omittedUnplaced)add(totals.placementFailureKinds,'unknown',omittedUnplaced);
    }
   }
   const successful=d.stage==='observed'&&d.outward===0&&complete===r.pages&&hex(d.outputSha);
   need(d.successful===successful,'false or missing success declaration');
   totals.observedPages+=d.pagesObserved.length;totals.completePairedPages+=complete;totals.independentVisualObservedPages+=visual;totals.visualUnknownPages+=r.pages-visual;totals.heldPages+=held;totals.missingPages+=missing;totals.rows+=rows;
   documents.push({id:r.id,sourceSHA:r.sha256,expectedPages:r.pages,observedPages:d.pagesObserved.length,completePairedPages:complete,independentVisualObservedPages:visual,heldPages:held,stage:d.stage,failureReason:d.failureReason,successful});
  }
 }
 need(documents.length===51&&totals.observedPages+totals.missingPages===384,'aggregate census mismatch');
 // Missing shards are visual-unknown as well; absence is never a pass.
 totals.visualUnknownPages=384-totals.independentVisualObservedPages;totals.ocrPairUnavailablePages=384-totals.ocrPairedPages;totals.graphicInventoryUnknownPages+=totals.missingPages;
 return {schema:'actual-current-product-qa-aggregate-v1',...expected,expectedDocuments:51,expectedPages:384,observedDocuments:seenDocs.size,missingShards:SHARDS-map.size,totals,documents,completeActualPairedOutput:map.size===SHARDS&&documents.every(d=>d.successful===true),sourceRegionAcceptance:'unknown',semanticAcceptance:'unknown',visualAcceptance:'unknown'};
}
