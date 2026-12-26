import {validateLocalBodyFailureRows} from './current-product-qa-dom-witness.mjs';
import {validateNativeReadingOwnership} from './current-product-qa-native-reading-owner.mjs';
import {validateCompletionResiduals} from './current-product-qa-completion-reproof.mjs';
import {createHash} from 'node:crypto';
import {placementFailureKinds,placementFailureAnchorSHA,validPlacementStyleDiagnostic,validPlacementRotatedDiagnostic} from './current-product-qa-placement.mjs';
import {projectGraphicObservation} from './current-product-qa-graphics.mjs';
import {validateNativeLogicalProjection} from './current-product-qa-native-logical.mjs';
import {validateNativeParagraphProjection,nativeParagraphFailureReport} from './current-product-qa-native-paragraph.mjs';
import {validateAssociationProjection} from './current-product-qa-association.mjs';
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
 if(p.sourceGraphicObservation!==null)need(JSON.stringify(projectGraphicObservation(p.sourceGraphicObservation,p.rows??null,p))===JSON.stringify(p.sourceGraphicObservation),'source graphic projection mismatch');
 if(p.schema==='actual-current-page-qa-held-v1'){
  need(exact(p,['schema','document','page','edition','packageSHA','outputSHA','sourceNativeSHA','sourceGeometrySHA','stage','sourceGraphicObservation','sourceRegionAcceptance','semanticAcceptance','visualAcceptance'])&&p.stage==='independent-page-observation-refused','held page schema');
  return false;
 }
 need(p.schema==='actual-current-page-qa-projection-v1'&&exact(p,['schema','document','page','edition','packageSHA','outputSHA','sourceNativeSHA','outputNativeSHA','sourceGeometrySHA','outputGeometrySHA','bodySourceNonemptyCount','bodyPaired','ocrPaired','sourceNativeItems','sourceNativeBoundItems','sourceNativeUnboundItems','omittedRows','counts','rows','visualStatus','sourceGraphicObservation','independentVisualCounts','visibleResiduals','observedPairIdentityComplete','sourceRegionAcceptance','semanticAcceptance','visualAcceptance',...(Object.hasOwn(p,'nativeReadingOwnership')?['nativeReadingOwnership']:[])]),'projected page allowlist mismatch');
 if(Object.hasOwn(p,'nativeReadingOwnership'))need(validateNativeReadingOwnership(p.nativeReadingOwnership,p),'source-only reading owner');
 need(nullableHex(p.outputNativeSHA)&&nullableHex(p.outputGeometrySHA)&&[p.sourceNativeItems,p.sourceNativeBoundItems,p.sourceNativeUnboundItems,p.omittedRows].every(int)&&p.sourceNativeItems===p.sourceNativeBoundItems+p.sourceNativeUnboundItems&&typeof p.bodyPaired==='boolean'&&typeof p.ocrPaired==='boolean'&&int(p.bodySourceNonemptyCount)&&p.observedPairIdentityComplete===(p.bodyPaired&&p.omittedRows===0&&(p.sourceNativeItems===0||p.bodySourceNonemptyCount>0))&&exact(p.counts,counters)&&Object.values(p.counts).every(int)&&Array.isArray(p.rows)&&p.rows.length<=2500&&visualStates.has(p.visualStatus)&&Array.isArray(p.visibleResiduals)&&p.visibleResiduals.length<=1200,'page counters or completeness mismatch');
 const seen=new Set();let reportedUnplaced=0;for(const r of p.rows){
  const key=r.kind+':'+r.ordinal;
  need(exact(r,['kind','ordinal','sourceSHA','targetSHA','sourceAnchorSHA','visualAnchorSHA','category','placement','placementFailureKind','placementFailureAnchorSHA','placementStyleDiagnostic','procedureRelation','qaFlags',...(Object.hasOwn(r,'placementRotatedDiagnostic')?['placementRotatedDiagnostic']:[])])&&['body','ocr'].includes(r.kind)&&int(r.ordinal)&&r.ordinal>0&&!seen.has(key)&&hex(r.sourceSHA)&&hex(r.targetSHA)&&nullableHex(r.sourceAnchorSHA)&&nullableHex(r.visualAnchorSHA)&&cats.has(r.category)&&places.has(r.placement)&&typeof r.procedureRelation==='boolean'&&Array.isArray(r.qaFlags)&&r.qaFlags.every(f=>typeof f==='string'&&/^[a-z0-9-]{1,100}$/.test(f)),'projected row identity/allowlist mismatch');
  if(Object.hasOwn(r,'placementRotatedDiagnostic'))need(validPlacementRotatedDiagnostic(r.placementRotatedDiagnostic,{...r,edition:p.edition,page:p.page,sourceGeometrySHA:p.sourceGeometrySHA}),'invalid rotated placement stage');
  if(r.placement==='actualUnplacedReport'){
   need(r.placementFailureKind==='style-ink-or-font-unconfirmed'?validPlacementStyleDiagnostic(r.placementStyleDiagnostic,{...r,edition:p.edition,page:p.page}):r.placementStyleDiagnostic===null,'invalid placement style subtype');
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
// Regression custody is separate from whole-corpus completeness and semantic,
// visual or placement acceptance. Exact source and target hashes only; no
// text from the owner-reviewed source/reading receipts is serialized.
const telEdition='1e08aa896827a0c5a06e2613b4bb6e219e44bd714dcf86987429a4cc84d64122';
// OCR digest candidates received an independent whole-context review, not
// standalone OCR-source ownership, visual placement or an approval grant.
const telRegressionRows=[
 [2,"body",4,"bf149f31ec6999a227d4d9adc2da3fbd87bebe82e9f96afca7a5d7d95f997c3b","68b4fe60b3efbd6c404d65719ec6661460dac90675722ac4effbabef4863544c","a3580854ce1410afb8f8afdd74b2467ab390434e44caa84f3fefc2101e467ee9"],
 [3,"body",4,"a2b9c05328618bc53cf85d326b7f2bb249bb63c293a603c67d0b4c94a648f592","99742a280fe96f0f4834e956c2ba1933ac05cf07afb21385fec0c19eac0936bf","84a687e703eeca2123ce6b0ee2f76e4b23f41e84d0fbccde910b694624644c0a"],
 [9,"body",6,"dcc8d6fd2e497d623ea3a215a2d89a402c3a007e82e8e9f018042bc6d1dad4dc","5de0542ccb31aeeef90e3b5a971c808f3b417c5611d0c751f70233f29af46ccb","50cb79605fe17000b25c688b437033f9cebac0e785537a68a79ab8a230c4a36d"],
 [12,"body",12,"ae162b23e77316f69990d0ef96beee71b8ee819884943df8f5890a75e8545c9e","5ad9a6d7f0dc15fd87e14acad41143d0a18fba03d75d7f39002d85d18e850c36","ac96565809213ab74a4da31172d1938058b29b7876087472b110a22179a41d4e"],
 [13,"body",8,"b3e5bd5f4a41e7646ed8e6626ddd90c34dc28b318361f701ed8782c96f386b89","e72c4a6d9d1f7df808b563a88ed94d8b8a04d93985ca0b5b740e6db2510e6a17","4cdc1a053e50681546adc9f22cbb687103cfa7f7966750073e3072f5f6376316"],
 [15,"body",10,"f5c4f6d9f72500f9814f25fd8608cf650384736120166dd0617c2c4813874618","36056e43b455678feb4d9c1c70ab59b1fe5c8b0d4423812579f6ff40d2e73840","23ec3718bec0faa0c4425de18d39b622e8f4507c1573b0c43db1acefb9141070"],
 [16,"body",13,"799e9712432c20af7fcf04dbda82a38e6fe1672709a2683c2f9c3a68cbe92c22","bc7e4af86f458d50e3a104075fd946e6a9fbedd1559aed65cc8d223e8273b237","a808226e9a3038a33e33ed34c6caf612693aecdf04155db41af9cc723c06b912"],
 [3,"ocr",2,"9c6af228bba384031c95dac777856d69d453e292af2b7414b7c95d41f2b8f452","492a7823f554ef1daf13126425c85fd1a4c4cf43eab5611a84b9a1d847cb00f5","4d6248cea1a6f8211e672a65f98ac1444bafc0bde48ccbaf37eaa518964ee29f"],
 [4,"ocr",3,"003a6d8cc7b9980c87104cc8d7d9c9c337bfbbe96da6544b0a8fa5e70ae9e6e7","30ce84c998a8273c7d8db2cdcc38329621a8afbcba29f071683c5804065f060b","cabed03b66534225e2957941b1c819d5160e403d3a987f7671feb6befd749d43"],
 [16,"ocr",2,"e2a11fa1f402e7aa63d110dd9c0e27dac5c1478ebcaf6487c33e27dae6565194","9a855e8db39470be1accdeede37ab4e0c883020e3a0179479a3d0257dbdd9151","12334620a27f0c80ac01900dce7dc90ac6267aeee6da8dc1b1d3bf5dc33c638c"],
 [1,"body",25,"143a7ddebb0e73f890a2dcc0a9faa621ef60076e962bca1c16e4c086d91256db","342081aa7b9d4b60143ea0ec7202d61a94ffa8c11fec453602968d0479be9c89","ea9203076466701a7c12f179d9b1e9b32dcc75d4d6f4d59a9bf662735b439fa6"],
 [16,"body",9,"8c75f43d18b5c9e075ad35f7d51c7efffdad98ff541579358006a28e53098593","e6695da07eaffe1d5fc6319dfbf972069edd86978fa04157ad1b9ecb8d8f0a9c","8afc76cd81d7a522ade891ab57f61f8726f795a209569c85e17304cf20614287"],
];
// Exact existing reviewed native reading scope, not a TM approval or OCR
// authority. Reuse the same single pinned source/target table, not labels
// supplied by an external caller.
export function matchesReviewedTelNativeReading({document,edition,page,kind,ordinal,sourceSHA,nativeAnchorSHA,targetSHA}){
 return document==='tel-lithius-pm'&&edition===telEdition&&kind==='body'&&telRegressionRows.some(r=>r[0]===page&&r[1]===kind&&r[2]===ordinal&&r[3]===sourceSHA&&r[4]===nativeAnchorSHA&&r[5]===targetSHA);
}
export function telReadingRegression(documents){
 const d=documents.filter(x=>x.id==='tel-lithius-pm');
 const exact=d.length===1&&d[0].sourceSha===telEdition?d[0]:null;
 const rows=telRegressionRows.map(([page,kind,ordinal,sourceSHA,anchorSHA,targetSHA])=>{
  const pages=exact?.pagesObserved?.filter(p=>p.page===page&&p.document==='tel-lithius-pm'&&p.edition===telEdition)||[];
  const p=pages.length===1?pages[0]:null;
  const sameSource=p?.schema==='actual-current-page-qa-projection-v1'&&p.omittedRows===0
   ?p.rows.filter(r=>r.kind===kind&&r.sourceSHA===sourceSHA):[];
  const matches=sameSource.filter(r=>r.ordinal===ordinal);
  const row=matches.length===1?matches[0]:null;
  const physical=sameSource.filter(r=>(kind==='body'?r.sourceAnchorSHA:r.visualAnchorSHA)===anchorSHA);
  // A second ordinal on the same exact source/physical witness is not an
  // independently observed row. Hold ambiguous custody even if one target
  // matches; repeated text at distinct physical anchors is not a duplicate.
  if(physical.length>1)return {page,kind,ordinal,status:'unknown'};
  const bound=row&&physical.length===1&&physical[0]===row&&(kind==='body'?p.bodyPaired:p.ocrPaired);
  // Identical protected source is a demonstrated regression, regardless of
  // whether a new observation still has the expected native/visual anchor.
  const status=row&&row.targetSHA===sourceSHA?'unchanged-source-regression':
   !bound?'unknown':row.targetSHA!==targetSHA?'review-required':'exact-reviewed-reading';
  return {page,kind,ordinal,status};
 });
 return {expectedRows:12,exactReviewedRows:rows.filter(r=>r.status==='exact-reviewed-reading').length,
  unchangedRows:rows.filter(r=>r.status==='unchanged-source-regression').length,
  unknownRows:rows.filter(r=>r.status==='unknown').length,reviewRequiredRows:rows.filter(r=>r.status==='review-required').length,
  complete:rows.every(r=>r.status==='exact-reviewed-reading'),rows};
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
   need(exact(d,['id','sourceSha','packageSha','pages','stage','failureReason','successful','outputSha','resultSha','memoryHits','procedureHits','reviewedPack','modelRequests','pagesObserved','outward','progressSnapshots',...(Object.hasOwn(d,'association')?['association']:[]),...(Object.hasOwn(d,'nativeParagraphs')?['nativeParagraphs']:[]),...(Object.hasOwn(d,'nativeLogical')?['nativeLogical']:[]),...(Object.hasOwn(d,'completionRepair')?['completionRepair']:[]),...(Object.hasOwn(d,'bodyFailureEvidence')?['bodyFailureEvidence']:[])])&&d.id===r.id&&d.sourceSha===r.sha256&&d.pages===r.pages&&d.packageSha===expected.packageSha&&!seenDocs.has(d.id)&&stageNames.has(d.stage)&&[null,'bounded-stage-timeout','stage-type-error','stage-range-error','stage-refused'].includes(d.failureReason)&&typeof d.successful==='boolean'&&nullableHex(d.outputSha)&&nullableHex(d.resultSha)&&[d.memoryHits,d.procedureHits,d.modelRequests].every(x=>x===null||int(x))&&['text','partial','miss','atlas','unknown'].includes(d.reviewedPack)&&int(d.outward)&&Array.isArray(d.progressSnapshots)&&d.progressSnapshots.length<=21&&Array.isArray(d.pagesObserved)&&[0,r.pages].includes(d.pagesObserved.length),'document receipt allowlist/identity');
   seenDocs.add(d.id);
   if(d.bodyFailureEvidence!=null)need(validateLocalBodyFailureRows(d.bodyFailureEvidence,d),'body failure source-bound projection mismatch');
   if(d.nativeLogical!=null)need(validateNativeLogicalProjection(d.nativeLogical,d),'native logical projection mismatch');
   if(d.nativeParagraphs!=null)need(validateNativeParagraphProjection(d.nativeParagraphs,d),'native paragraph projection mismatch');
   if(Object.hasOwn(d,'completionRepair'))need(validateCompletionResiduals(d.completionRepair,d),'completion deterministic residual reproof mismatch');
   if(d.association!=null)need(validateAssociationProjection(d.association,d),'fresh association projection mismatch');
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
     let unplaced=0;for(const row of p.rows){for(const f of row.qaFlags)add(totals.qaFlags,f);if(row.placement==='actualUnplacedReport'){unplaced++;add(totals.placementFailureKinds,row.placementFailureKind);if(row.placementStyleDiagnostic){add(totals.styleAtFailureKinds,row.placementStyleDiagnostic.styleAt);add(totals.styleColorPlanKinds,row.placementStyleDiagnostic.colorPlan);}if(row.placementRotatedDiagnostic){totals.rotatedPlacementStageKinds??={};add(totals.rotatedPlacementStageKinds,row.placementRotatedDiagnostic.stage);}}}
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
 const paragraphDocuments=[...map.values()].flatMap(s=>s.receipts);
 const paragraphFailureReport=nativeParagraphFailureReport(paragraphDocuments);
 const paragraphReport=paragraphDocuments.some(d=>Object.hasOwn(d,'nativeParagraphs'))?{documentsObserved:paragraphDocuments.filter(d=>d.nativeParagraphs!==null&&d.nativeParagraphs!==undefined).length,counts:Object.fromEntries(['whole-reading-screened','whole-reading-held','whole-reading-stale','whole-reading-absent','whole-reading-unbound'].map(k=>[k,paragraphDocuments.reduce((n,d)=>n+(d.nativeParagraphs?.rows.filter(r=>r.status===k).length??0),0)])),physicalAllOriginal:paragraphDocuments.reduce((n,d)=>n+(d.nativeParagraphs?.rows.filter(r=>r.physicalMemberState==='all-original').length??0),0),semanticAcceptance:'unknown',placementAcceptance:'unknown'}:undefined;
 const logicalDocuments=paragraphDocuments.filter(d=>d.nativeLogical!=null);
 const logicalRows=logicalDocuments.flatMap(d=>d.nativeLogical.rows),logicalPages=logicalDocuments.flatMap(d=>d.nativeLogical.pages);
 const reconstructedObserved=logicalDocuments.filter(d=>Array.isArray(d.nativeLogical.reconstructedGroups)),reconstructedGroups=reconstructedObserved.flatMap(d=>d.nativeLogical.reconstructedGroups);
 const logicalReport=paragraphDocuments.some(d=>Object.hasOwn(d,'nativeLogical'))?{documentsObserved:logicalDocuments.length,structuralCandidates:logicalPages.reduce((n,p)=>n+p.structuralCandidates,0),independentlyProved:logicalPages.reduce((n,p)=>n+p.independentlyProved,0),unproved:logicalPages.reduce((n,p)=>n+p.unproved,0),counts:Object.fromEntries(['reading-screened-visible-origin-unknown','bundled-role-reviewed','manufacturer-literal-visible','incomplete-context-visible','reading-held-visible-origin-unknown','not-rendered-reason-unknown','observation-unbound'].map(k=>[k,logicalRows.filter(r=>r.state===k).length])),originalBodyRetained:logicalRows.filter(r=>r.physical==='original-body-retained').length,ownerVsModelAttribution:'unknown',staleVsAbsentAttribution:'unknown',...(reconstructedObserved.length?{reconstructedGroupReading:{documentsObserved:reconstructedObserved.length,visibleGroups:reconstructedGroups.length,originalBodyRetainedMembers:reconstructedGroups.reduce((n,g)=>n+g.members.length,0),semanticAcceptance:'unknown',placementAcceptance:'unknown',automaticPromotion:false}}:{}),semanticAcceptance:'unknown',placementAcceptance:'unknown'}:undefined;
 const bodyFailureDocuments=[...map.values()].flatMap(s=>s.receipts).filter(d=>d.bodyFailureEvidence!=null);
 const bodyFailureReport=bodyFailureDocuments.length?{documentsObserved:bodyFailureDocuments.length,rows:bodyFailureDocuments.flatMap(d=>d.bodyFailureEvidence.rows.map(r=>({document:d.id,edition:d.sourceSha,...r}))),sourceOnly:true,semanticAcceptance:'unknown',paintAuthority:false,automaticPromotion:false}:undefined;
 return {schema:'actual-current-product-qa-aggregate-v1' ,...expected,...(bodyFailureReport?{bodyFailureReport}:{}),...(paragraphReport?{nativeParagraphReport:paragraphReport}:{}),...(paragraphFailureReport?{paragraphFailureReport}:{}),...(logicalReport?{nativeLogicalReport:logicalReport}:{}),expectedDocuments:51,expectedPages:384,observedDocuments:seenDocs.size,missingShards:SHARDS-map.size,totals,documents,telReadingRegression:telReadingRegression([...map.values()].flatMap(s=>s.receipts)),completeActualPairedOutput:map.size===SHARDS&&documents.every(d=>d.successful===true),sourceRegionAcceptance:'unknown',semanticAcceptance:'unknown',visualAcceptance:'unknown'};
}
