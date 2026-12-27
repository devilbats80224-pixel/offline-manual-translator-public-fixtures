// Same verified all-document receipts -> exact batched executor intake.
// No extra source/model/renderer access, no automatic approval or paint.
import {createHash} from 'node:crypto';
const H=x=>createHash('sha256').update(JSON.stringify(x)).digest('hex');
const hex=x=>typeof x==='string'&&/^[a-f0-9]{64}$/u.test(x);
const need=(x,s)=>{if(!x)throw Error(s);};
const ordered=o=>Object.fromEntries(Object.entries(o).sort(([a],[b])=>a.localeCompare(b)));
const bump=(o,k,n=1)=>{o[k]=(o[k]??0)+n;};
const locator=(doc,page,ordinal)=>[doc,page,ordinal].join(':');
const firstRoutes=Object.freeze({
 'source-unbound':'source-ownership',
 'source-identity-conflict':'source-ownership',
 'translation-untranslated':'complete-reading',
 'translation-partial':'complete-reading',
 'translation-empty-or-no-chinese':'complete-reading',
 'translation-quality-review':'complete-reading',
 'translation-relation-unproved':'complete-reading',
 'grouped-reading-unchanged-review':'complete-reading',
 'grouped-reading-literal-review':'source-ownership',
 'grouped-reading-partial-review':'complete-reading',
 'grouped-reading-target-review':'complete-reading',
 'placement-unplaced':'original-position',
 'output-original-searchable':'original-position',
 'output-placement-unknown':'original-position',
 'output-visual-unknown':'independent-output',
 'no-observed-row-defect':'protected-literal-output'
});
const graphicRoutes=Object.freeze({
 'source-region-outside':'graphic-source-ownership',
 'source-scan-incomplete':'graphic-uncovered-crop',
 'source-negative-unverified':'graphic-source-classification',
 'output-scan-incomplete':'graphic-output',
 'output-residual-review':'graphic-output',
 'output-no-residual-observed':'graphic-output'
});
// Existing pipeline entry points, not new generators or arbitrary commands.
// Each needs the corresponding actual original/current product authority.
const routes=Object.freeze(Object.fromEntries(Object.entries({
 'source-ownership':{executor:'native-source-group-proof',phase:'source',modelRequestsAllowed:false},
 'complete-reading':{executor:'current-context-translation',phase:'translation',modelRequestsAllowed:false},
 'existing-approved-reading-reproof':{executor:'current-context-translation',phase:'translation',modelRequestsAllowed:false},
 'whole-reading-placement':{executor:'native-semantic-group-reproof',phase:'placement',modelRequestsAllowed:false},
 'logical-reading-placement':{executor:'native-logical-source-reproof',phase:'placement',modelRequestsAllowed:false},
 'original-position':{executor:'ordinary-layout-save-reopen',phase:'placement',modelRequestsAllowed:false},
 'independent-output':{executor:'ordinary-layout-save-reopen',phase:'qa',modelRequestsAllowed:false},
 'protected-literal-output':{executor:'printed-literal-preservation',phase:'qa',modelRequestsAllowed:false},
 'graphic-source-ownership':{executor:'native-graphic-inventory',phase:'source',modelRequestsAllowed:false},
 'graphic-uncovered-crop':{executor:'graphic-source-continuation',phase:'source',modelRequestsAllowed:false},
 'graphic-source-classification':{executor:'graphic-context-classification',phase:'source',modelRequestsAllowed:false},
 'graphic-output':{executor:'ordinary-layout-save-reopen',phase:'qa',modelRequestsAllowed:false},
 'association-context-reproof':{executor:'reviewed-pair-source-reproof',phase:'learning',modelRequestsAllowed:false},
 'association-held':{executor:'reviewed-pair-source-reproof',phase:'learning',modelRequestsAllowed:false},
}).map(([k,v])=>[k,Object.freeze(v)])));
const readingHeld=Object.freeze({semanticAcceptance:'unknown',placementAcceptance:'unknown',automaticPromotion:false});
// Per-manual delivery receipt: all observations belong to the exact same
// original and saved output, not merely the aggregate count. No table
// role inventory or full-SOP run exists in the current ordinary corpus
// driver, so neither can be declared covered by a body screen or an OCR
// negative. Full acceptance stays held until those proofs exist.
function manualCompletion(doc,raw){
 const body={ownerKeys:0,observations:0,unboundNativeItems:0,omittedRows:0,sourceOwnerUnknownKeys:0,sourceOwnerConflictKeys:0,definiteUntranslated:0,partialEnglish:0,noChinese:0,emptyTarget:0,protectedLiteral:0,verifiedRelation:0,screenClearOnly:0,otherOrQualityReview:0};
 const graphics={inventoryUnknownPages:0,unboundOperatorRegions:0,malformedOperators:0,vectorPaintPages:0,annotationPages:0,regions:0,individualSourceCropObserved:0,contextScannedClassificationHeld:0,uncoveredSourceCropPending:0,targetCropObserved:0,visibleResidualRows:0};
 const output={reopenedPages:0,sameGeometryPages:0,independentVisualObservedPages:0,visibleResiduals:0,bodyAtNativeTargetAnchor:0,bodyUnplaced:0,bodyOriginalStillSearchable:0,bodyPlacementUnknown:0};
 const pageReceipts=[];
 for(const p of doc.pages){
  const actual=raw.pagesObserved?.[p.page-1];need(actual?.page===p.page&&actual.edition===doc.edition&&actual.outputSHA===doc.outputSHA&&actual.sourceNativeSHA===p.sourceNativeSHA&&actual.sourceGeometrySHA===p.sourceGeometrySHA&&actual.outputNativeSHA===p.outputNativeSHA&&actual.outputGeometrySHA===p.outputGeometrySHA,'manual output identity');
  need(actual.schema==='actual-current-page-qa-projection-v1'&&actual.bodyPaired&&actual.observedPairIdentityComplete,'manual observed pair');
  output.reopenedPages++;output.sameGeometryPages+=Number(p.sourceGeometrySHA===p.outputGeometrySHA);output.independentVisualObservedPages+=Number(actual.visualStatus==='independent-ocr-and-raster-observed');output.visibleResiduals+=p.residuals.length;
  body.unboundNativeItems+=p.sourceNativeUnboundItems;if(p.additionalReadingOwnedItems!==undefined)body.additionalReadingOwnedItems=(body.additionalReadingOwnedItems??0)+p.additionalReadingOwnedItems;body.omittedRows+=p.omittedRows;
  for(const r of p.rows)if(r.kind==='body'){
   body.ownerKeys++;body.sourceOwnerUnknownKeys+=Number(!r.nativeOwnerBound);if(r.nativeReadingOwnerSHA)body.additionalReadingOwnedRows=(body.additionalReadingOwnedRows??0)+1;body.sourceOwnerConflictKeys+=Number(r.sourceStage==='conflict');
   for(const o of r.observations){
    body.observations++;
    if(o.category==='definiteTextUntranslated')body.definiteUntranslated++;
    else if(o.category==='partialEnglishLeft')body.partialEnglish++;
    else if(o.category==='noChineseBound')body.noChinese++;
    else if(o.category==='emptyBound')body.emptyTarget++;
    else if(r.targetStage==='protected-literal'&&o.category==='approvedLiteral'&&o.sourceSHA===o.targetSHA)body.protectedLiteral++;
    else if(o.category==='chineseScreenClear'&&o.qaFlags.length===0){if(o.procedureRelation)body.verifiedRelation++;else body.screenClearOnly++;}
    else body.otherOrQualityReview++;
    if(o.placement==='nativeTargetAtAnchor')output.bodyAtNativeTargetAnchor++;
    else if(o.placement==='actualUnplacedReport')output.bodyUnplaced++;
    else if(o.placement==='originalNativeStillSearchable'&&r.targetStage!=='protected-literal')output.bodyOriginalStillSearchable++;
    else if(o.placement==='placementUnknown')output.bodyPlacementUnknown++;
   }
  }
  const g=p.graphics;
  graphics.inventoryUnknownPages+=Number(g.inventory==='unknown');graphics.unboundOperatorRegions+=g.unboundOperatorRegions??0;graphics.malformedOperators+=g.malformedOperators??0;graphics.vectorPaintPages+=Number(g.vectorPaint===true);graphics.annotationPages+=Number(g.annotationCount>0);
  for(const r of g.regions){graphics.regions++;graphics.individualSourceCropObserved+=Number(r.sources!==null);graphics.contextScannedClassificationHeld+=Number(r.sourceWork?.state==='context-scanned-classification-held');graphics.uncoveredSourceCropPending+=Number(r.sourceWork?.state==='uncovered-source-crop-pending');graphics.targetCropObserved+=Number(r.targets!==null);graphics.visibleResidualRows+=r.residuals??0;}
  pageReceipts.push({page:p.page,sourceNativeSHA:p.sourceNativeSHA,sourceGeometrySHA:p.sourceGeometrySHA,outputNativeSHA:p.outputNativeSHA,outputGeometrySHA:p.outputGeometrySHA,sourcePageStage:p.firstPageStage,ocrStage:p.ocrStage,bodyRows:p.rows.filter(r=>r.kind==='body').reduce((n,r)=>n+r.observations.length,0),unboundNativeItems:p.sourceNativeUnboundItems,omittedRows:p.omittedRows,graphicInventory:g.inventory,graphicRegions:g.regions.length,independentVisualStatus:actual.visualStatus,visibleResiduals:p.residuals.length});
 }
 const groupReadings=(raw.nativeParagraphs?.rows??[]).filter(g=>g.status==='whole-reading-screened'),logicalReadings=(raw.nativeLogical?.rows??[]).filter(g=>['reading-screened-visible-origin-unknown','bundled-role-reviewed','manufacturer-literal-visible'].includes(g.state));
 const association=raw.association??null,associationStates={},memoryStates={};
 for(const r of association?.rows??[]){bump(associationStates,r.state);bump(memoryStates,r.memoryState);}
 const bodyPartition=body.definiteUntranslated+body.partialEnglish+body.noChinese+body.emptyTarget+body.protectedLiteral+body.verifiedRelation+body.screenClearOnly+body.otherOrQualityReview;
 need(bodyPartition===body.observations&&output.reopenedPages===doc.pages.length,'manual status census');
 const missing=body.definiteUntranslated+body.partialEnglish+body.noChinese+body.emptyTarget;
 const holds=['independent-table-owner-coverage-unobserved','full-sop-output-unobserved','whole-context-semantic-acceptance-unproved','whole-visible-position-acceptance-unproved','graphic-source-and-target-acceptance-unproved'];
 if(body.unboundNativeItems||body.omittedRows||body.sourceOwnerUnknownKeys||body.sourceOwnerConflictKeys)holds.push('native-source-ownership-incomplete');
 if(missing)holds.push('body-reading-incomplete');
 if(body.otherOrQualityReview)holds.push('body-role-or-quality-review');
 if(output.bodyUnplaced||output.bodyOriginalStillSearchable||output.bodyPlacementUnknown)holds.push('original-position-held');
 if(graphics.inventoryUnknownPages||graphics.unboundOperatorRegions||graphics.malformedOperators||graphics.contextScannedClassificationHeld||graphics.uncoveredSourceCropPending||graphics.visibleResidualRows||output.visibleResiduals)holds.push('graphic-source-or-output-held');
 if(output.sameGeometryPages!==doc.pages.length)holds.push('output-geometry-held');
 if(!association||association.terminalState==='held')holds.push('association-terminal-acceptance-unproved');
 const status={document:doc.id,edition:doc.edition,outputSHA:doc.outputSHA,actualOrdinaryOutput:'same-run-reopened',actualSopOutput:'not-observed-in-this-corpus-run',body:{...body,missingOrPartialObservations:missing,sourceOwnership:body.unboundNativeItems||body.omittedRows||body.sourceOwnerUnknownKeys||body.sourceOwnerConflictKeys?'held':'all-observed-native-body-owners-bound',allObservedTargetsScreenedOrProtected:missing===0&&body.otherOrQualityReview===0,wholeContextSemanticAcceptance:'unknown'},table:{sourceOwnerInventory:'not-observed-separately',targetReadingAcceptance:'unknown',placementAcceptance:'unknown'},graphics:{...graphics,sourceCoverageAcceptance:'unknown',targetReadingAcceptance:'unknown',placementAcceptance:'unknown'},readingGroups:{wholeReadingScreened:groupReadings.length,wholeReadingAllOriginal:groupReadings.filter(g=>g.physicalMemberState==='all-original').length,logicalReadingObserved:logicalReadings.length,logicalOriginalBodyRetained:logicalReadings.filter(g=>g.physical==='original-body-retained').length,semanticAcceptance:'unknown',placementAcceptance:'unknown'},output:{...output,independentWholePagePositionAcceptance:'unknown'},association:{terminalState:association?.terminalState??'unobserved',historyReadback:association?.historyReadback===true,states:ordered(associationStates),memoryStates:ordered(memoryStates),automaticPromotion:false},pageReceipts,holds,completeTranslationAcceptance:false};
 return {...status,manualEvidenceSHA:H(status)};
}
const readingStages=Object.freeze({
 'unchanged-nonliteral-candidate':'grouped-reading-unchanged-review',
 'possible-protected-literal-review':'grouped-reading-literal-review',
 'partial-review':'grouped-reading-partial-review',
 'target-present-review':'grouped-reading-target-review',
});
const sourceAction=row=>{
 if(!Object.hasOwn(firstRoutes,row.firstStage))return undefined;
 // Distinct source-only proof stays held until current complete reading or
 // printed-role reproof. Never route it as an observed approved literal.
 if(row.sourceStage==='native-reading-owner-only'){
  if(!hex(row.nativeReadingOwnerSHA)||row.nativeOwnerBound||row.physicalOwnerProven||row.sourceAnchorSHA!==null||
     row.targetStage!=='unknown'||!Object.hasOwn(readingStages,row.nativeReadingState)||readingStages[row.nativeReadingState]!==row.firstStage)return undefined;
 }else if(Object.values(readingStages).includes(row.firstStage))return undefined;
 return row.sourceStage==='visual-observation-bound'?'source-ownership':firstRoutes[row.firstStage];
};
const rowProof=(r)=>({kind:r.kind,rowKey:r.id,sourceAnchorSHA:r.sourceAnchorSHA,sourceStage:r.sourceStage,...(r.nativeReadingOwnerSHA?{nativeReadingOwnerSHA:r.nativeReadingOwnerSHA,nativeReadingOwnerKind:r.nativeReadingOwnerKind,nativeReadingState:r.nativeReadingState}:{}),targetStage:r.targetStage,firstStage:r.firstStage,observations:r.observations.map(o=>({ordinal:o.ordinal,sourceSHA:o.sourceSHA,targetSHA:o.targetSHA,visualAnchorSHA:o.visualAnchorSHA,category:o.category,placement:o.placement,procedureRelation:o.procedureRelation,qaFlags:o.qaFlags,placementFailureKind:o.placementFailureKind,placementFailureAnchorSHA:o.placementFailureAnchorSHA}))});
const contextPair=(r)=>[r.sourceSHA,r.targetSHA,r.context?.contextSHA];
export function buildCompletionWorkPlan({ledger,shards,associationReport,ledgerSHA,inputReceiptSHAs}){
 need(ledger?.schema==='typed-defect-ledger-v1'&&ledger.semanticAcceptance==='unknown'&&ledger.visualAcceptance==='unknown'&&ledger.automaticPromotion===false&&ledgerSHA===H(ledger),'completion exact ledger');
 need(Array.isArray(shards)&&Array.isArray(ledger.documents)&&Array.isArray(inputReceiptSHAs),'completion exact shards');
 const rawDocs=new Map(shards.flatMap(s=>s.receipts.map(d=>[d.id,d]))),eligible=new Set((associationReport?.newContextReviewInputs??[]).map(r=>locator(r.document,r.page,r.ordinal)));
 need(rawDocs.size===ledger.documents.length,'completion document census');
 const packets=new Map(),rowSeen=new Set(),regionSeen=new Set(),associationSeen=new Set(),contextBatches=new Map(),manuals=[];
 const summary={documents:ledger.documents.length,pages:0,rowOwners:0,rowObservations:0,graphicRegions:0,visualResiduals:0,associationRows:0,reuseConfirmed:0,associationDeferredToEarlierStage:0,associationContextConflictsHeld:0,wholeReadingGroups:0,logicalReadings:0,groupContextRegions:0,uncoveredGraphicRegions:0,deterministicReproofDocuments:0,deterministicReproofRows:0,existingApprovedReadingCandidates:0,routes:{}};
 function put(route,doc,page,item){
  need(Object.hasOwn(routes,route),'completion route');
  const k=[route,doc.id,page.page].join(':'),entry=packets.get(k)??{route,document:doc.id,edition:doc.edition,outputSHA:doc.outputSHA,page:page.page,sourceNativeSHA:page.sourceNativeSHA,sourceGeometrySHA:page.sourceGeometrySHA,outputNativeSHA:page.outputNativeSHA,outputGeometrySHA:page.outputGeometrySHA,items:[]};
  entry.items.push(item);packets.set(k,entry);bump(summary.routes,route);
 }
 for(const doc of ledger.documents){
  const raw=rawDocs.get(doc.id);need(raw?.sourceSha===doc.edition&&raw.outputSha===doc.outputSHA&&raw.pages===doc.pages.length,'completion source/output identity');
  manuals.push(manualCompletion(doc,raw));
  const associations=new Map((raw.association?.rows??[]).map(r=>[locator(doc.id,r.page,r.ordinal),r]));
  need(associations.size===(raw.association?.rows?.length??0),'completion association duplicates');
  const repairs=new Map((raw.completionRepair?.rows??[]).map(r=>[locator(doc.id,r.page,r.ordinal),r]));
  if(raw.completionRepair){summary.deterministicReproofDocuments++;summary.deterministicReproofRows+=repairs.size;}

  for(const page of doc.pages){
   summary.pages++;
   const byOrdinal=new Map();
   for(const r of page.rows)for(const o of r.observations)if(r.kind==='body')byOrdinal.set(o.ordinal,{r,o});
   const grouped=new Map(),consumed=new Set();
   // A stable independently observed complete group is not another
   // per-member translation request. Keep the exact full reading intact.
   for(const g of raw.nativeParagraphs?.rows??[]){
    if(g.page!==page.page||g.status!=='whole-reading-screened'||!hex(g.targetSHA)||g.physicalMemberState!=='all-original')continue;
    const members=g.members.map(m=>({m,found:byOrdinal.get(m.ordinal)}));
    if(members.some(({m,found})=>!found||found.r.observations.length!==1||found.r.sourceStage==='conflict'||m.page!==page.page||m.sourceSHA!==found.o.sourceSHA||!m.proof||found.o.sourceSHA!==found.o.targetSHA||grouped.has(found.r.id)))continue;
    const group={kind:'whole-reading-group',sourceSHA:g.sourceSHA,targetSHA:g.targetSHA,memberProofs:members.map(({m,found})=>({ordinal:m.ordinal,sourceSHA:m.sourceSHA,groupProofSHA:m.proof.groupSHA,row:rowProof(found.r)})),receiptSHA:raw.nativeParagraphs.indexSHA,...readingHeld};
    if(!group.memberProofs.every(m=>hex(m.groupProofSHA)))continue;
    const id=H([doc.edition,page.page,g.sourceSHA,g.targetSHA,group.memberProofs.map(m=>[m.ordinal,m.groupProofSHA])]);
    for(const {found} of members)grouped.set(found.r.id,id);
    put('whole-reading-placement',doc,page,{...group,groupKey:id});summary.wholeReadingGroups++;
   }
   for(const g of raw.nativeLogical?.rows??[]){
    if(g.page!==page.page||!['reading-screened-visible-origin-unknown','bundled-role-reviewed','manufacturer-literal-visible'].includes(g.state)||!hex(g.targetSHA)||g.physical!=='original-body-retained')continue;
    const found=byOrdinal.get(g.ordinal);
    if(!found||found.r.observations.length!==1||found.r.sourceStage==='conflict'||grouped.has(found.r.id)||found.o.sourceSHA!==g.originalSourceSHA||found.o.targetSHA!==g.originalSourceSHA||g.sourceNativeSHA!==page.sourceNativeSHA||g.sourceGeometrySHA!==page.sourceGeometrySHA||!hex(g.sourceProofSHA))continue;
    const id=H([doc.edition,page.page,g.ordinal,g.sourceProofSHA,g.targetSHA]);
    grouped.set(found.r.id,id);put('logical-reading-placement',doc,page,{kind:'logical-reading',groupKey:id,readingKind:g.kind,readingState:g.state,originalSourceSHA:g.originalSourceSHA,logicalSourceSHA:g.sourceSHA,targetSHA:g.targetSHA,sourceProofSHA:g.sourceProofSHA,receiptSHA:raw.nativeLogical.indexSHA,row:rowProof(found.r),...readingHeld});summary.logicalReadings++;
   }
   for(const r of page.rows){
    need(!rowSeen.has(r.id),'completion duplicate owner');rowSeen.add(r.id);summary.rowOwners++;summary.rowObservations+=r.observations.length;
    const route=sourceAction(r);need(route,'completion row stage');
    if(grouped.has(r.id))consumed.add(r.id);else {
     const repair=r.kind==='body'&&r.observations.length===1?repairs.get(locator(doc.id,page.page,r.observations[0].ordinal)):null;
     const canonical=route==='complete-reading'&&repair?.state==='existing-approved-reading-available';
     if(canonical)summary.existingApprovedReadingCandidates++;
     put(canonical?'existing-approved-reading-reproof':route,doc,page,{kind:'row',...rowProof(r),...(repair?{deterministicReproof:repair}:{})});
    }
    // Learning is a downstream action only. Existing exact durable
    // readback/approved pairs are not resubmitted; source/quality repair
    // retains the row in its earlier lane instead of a second work item.
    for(const o of r.observations){
     if(r.kind!=='body')continue;
     const key=locator(doc.id,page.page,o.ordinal),a=associations.get(key);
     if(!a)continue;need(!associationSeen.has(key)&&a.sourceSHA===o.sourceSHA&&a.targetSHA===o.targetSHA&&a.sourceNativeSHA===page.sourceNativeSHA&&a.sourceGeometrySHA===page.sourceGeometrySHA,'completion association identity');
     associationSeen.add(key);summary.associationRows++;
     if(a.state==='already-pinned'||a.memoryState==='new-durable-readback'||a.memoryState==='already-bound'){summary.reuseConfirmed++;continue;}
     if(grouped.has(r.id)||route==='source-ownership'||route==='complete-reading'||r.targetStage==='protected-literal'){summary.associationDeferredToEarlierStage++;continue;}
     if(a.state==='new-context-review-input'&&eligible.has(key)&&hex(a.context?.contextSHA)){
      const k=H(contextPair(a)),batch=contextBatches.get(k)??{sourceSHA:a.sourceSHA,targetSHA:a.targetSHA,context:a.context,occurrences:[]};
      // Same exact context AND pair may share one reproof request; preserve
      // every occurrence. Different contexts never collapse by text hash.
      need(H(contextPair(a))===k,'completion context pair');
      batch.occurrences.push({document:doc.id,edition:doc.edition,page:page.page,ordinal:o.ordinal,nativeAnchorSHA:a.nativeAnchorSHA,sourceNativeSHA:page.sourceNativeSHA,sourceGeometrySHA:page.sourceGeometrySHA,pageReceiptSHA:a.pageReceiptSHA});contextBatches.set(k,batch);
     }else {
      if(a.state==='new-context-review-input')summary.associationContextConflictsHeld++;
      put('association-held',doc,page,{kind:'association',ordinal:o.ordinal,sourceSHA:o.sourceSHA,targetSHA:o.targetSHA,nativeAnchorSHA:a.nativeAnchorSHA,pageReceiptSHA:a.pageReceiptSHA,state:a.state,memoryState:a.memoryState,contextSHA:a.context?.contextSHA??null,automaticPromotion:false});
     }
    }
   }
   need(consumed.size===grouped.size,'completion whole group coverage');
   const cropGroups=new Map();
   for(const g of page.graphics.regions){
    need(!regionSeen.has(g.id),'completion duplicate graphic region');regionSeen.add(g.id);summary.graphicRegions++;
    const context=g.sourceWork?.state==='context-scanned-classification-held';
    const route=context?'graphic-source-classification':graphicRoutes[g.firstStage];need(route,'completion graphic stage');
    if(context)summary.groupContextRegions++;
    if(route==='graphic-uncovered-crop')summary.uncoveredGraphicRegions++;
    const item={kind:'graphic',regionKey:g.id,operatorSequenceSHA:page.graphics.operatorSequenceSHA,operatorIndex:g.operatorIndex,boundOrdinal:g.boundOrdinal,boxSHA:g.boxSHA,firstStage:g.firstStage,sourceWork:g.sourceWork,sourceLines:g.sources,targetLines:g.targets,residuals:g.residuals};
    if(context){
     const {groupSHA,contextCropSHA}=g.sourceWork;need(hex(groupSHA)&&hex(contextCropSHA),'completion source graphic context');
     const k=H([groupSHA,contextCropSHA]),prior=cropGroups.get(k)??{kind:'graphic-context',groupSHA,contextCropSHA,members:[],sourceCoverageAcceptance:'unknown'};
     prior.members.push(item);cropGroups.set(k,prior);
    }else put(route,doc,page,item);
   }
   for(const group of cropGroups.values())put('graphic-source-classification',doc,page,group);
   const inv=page.graphics;
   if(inv.inventory==='unknown'||inv.unboundRaster===true||inv.unboundOperatorRegions>0||inv.malformedOperators>0||inv.vectorPaint===true||inv.annotationCount>0)put('graphic-source-ownership',doc,page,{kind:'graphic-inventory',operatorSequenceSHA:inv.operatorSequenceSHA,inventory:inv.inventory,unboundRaster:inv.unboundRaster,unboundOperatorRegions:inv.unboundOperatorRegions,malformedOperators:inv.malformedOperators,vectorPaint:inv.vectorPaint,annotationCount:inv.annotationCount});
   if(page.firstPageStage!=='acceptance-unproved'||page.sourceNativeUnboundItems>0||page.omittedRows>0)put('source-ownership',doc,page,{kind:'source-page',firstStage:page.firstPageStage,unboundNativeItems:page.sourceNativeUnboundItems,...(page.additionalReadingOwnedItems!==undefined?{additionalReadingOwnedItems:page.additionalReadingOwnedItems,remainingReadingUnboundItems:page.sourceNativeUnboundItems-page.additionalReadingOwnedItems}:{}),omittedRows:page.omittedRows,ocrStage:page.ocrStage});
   for(const r of page.residuals){summary.visualResiduals++;put('graphic-output',doc,page,{kind:'visible-residual',sourceSHA:r.sourceSHA,targetSHA:r.targetSHA,sourceBoxSHA:r.sourceBoxSHA,targetBoxSHA:r.targetBoxSHA});}
  }
  need([...associations.keys()].every(k=>associationSeen.has(k)),'completion unbound association');
 }
 need(summary.rowOwners===Object.values(ledger.summary.rowFirstStage).reduce((a,b)=>a+b,0)&&summary.rowObservations===ledger.summary.rows&&summary.pages===ledger.summary.unknownPages&&summary.graphicRegions===ledger.summary.regions&&summary.visualResiduals===ledger.summary.residualObservations,'completion whole census');
 const context=[...contextBatches.entries()].sort(([a],[b])=>a.localeCompare(b)).map(([key,b])=>({groupKey:key,...b,occurrences:b.occurrences.sort((a,b)=>a.document.localeCompare(b.document)||a.page-b.page||a.ordinal-b.ordinal),automaticPromotion:false}));
 summary.associationContextBatches=context.length;summary.associationContextOccurrences=context.reduce((n,b)=>n+b.occurrences.length,0);
 need(summary.associationRows===summary.reuseConfirmed+summary.associationDeferredToEarlierStage+summary.associationContextOccurrences+(summary.routes['association-held']??0),'completion association census');
 const work=[...packets.values()].sort((a,b)=>a.route.localeCompare(b.route)||a.document.localeCompare(b.document)||a.page-b.page).map(p=>({...p,packetSHA:H(p)}));
 const plan={schema:'actual-current-completion-work-v1',identity:{run:ledger.run,attempt:ledger.attempt,publicCommit:ledger.publicCommit,packageSha:ledger.packageSha,manifestSha:ledger.manifestSha,fixtureCheckoutSHA:ledger.fixtureCheckoutSHA,prHeadSHA:ledger.prHeadSHA,prBaseSHA:ledger.prBaseSHA,ledgerSHA,inputReceiptSHAs},routes,summary:{...summary,routes:ordered(summary.routes),manualsWithOrdinaryReopen:manuals.filter(d=>d.output.reopenedPages===d.pageReceipts.length).length,manualsWithSopReopen:0,manualsFullyAccepted:0},manuals,packets:work,contextBatches:context,sourceCoverageAcceptance:'unknown',semanticAcceptance:'unknown',visualAcceptance:'unknown',completeTranslationAcceptance:false,automaticPromotion:false};
 return {...plan,planSHA:H(plan)};
}
// Exact machine work selection by existing executor, not an autonomous
// model request or a new product write. The consumer must re-prove the
// cited current source/output before using each packet.
export function selectCompletionExecutorPackets(plan,pin,executor){
 const {planSHA,...body}=plan??{};need(hex(pin)&&pin===planSHA&&H(body)===pin&&plan.schema==='actual-current-completion-work-v1'&&plan.automaticPromotion===false&&plan.completeTranslationAcceptance===false,'completion plan pin');
 need(Object.values(routes).some(r=>r.executor===executor)&&H(plan.routes)===H(routes),'completion executor');
 const packets=plan.packets.filter(p=>routes[p.route]?.executor===executor);
 for(const p of packets){const {packetSHA,...value}=p;need(H(value)===packetSHA,'completion packet pin');}
 const contexts=executor==='reviewed-pair-source-reproof'?plan.contextBatches:[];
 const documents=new Map();for(const p of packets){
  const key=p.document,entry=documents.get(key)??{document:key,edition:p.edition,outputSHA:p.outputSHA,pages:new Map()};need(entry.edition===p.edition&&entry.outputSHA===p.outputSHA,'completion batch document drift');
  const page=entry.pages.get(p.page)??{page:p.page,sourceNativeSHA:p.sourceNativeSHA,sourceGeometrySHA:p.sourceGeometrySHA,outputNativeSHA:p.outputNativeSHA,outputGeometrySHA:p.outputGeometrySHA,routePackets:[]};
  need(page.sourceNativeSHA===p.sourceNativeSHA&&page.sourceGeometrySHA===p.sourceGeometrySHA&&page.outputNativeSHA===p.outputNativeSHA&&page.outputGeometrySHA===p.outputGeometrySHA,'completion batch page drift');
  page.routePackets.push(p);entry.pages.set(p.page,page);documents.set(key,entry);
 }
 const grouped=[...documents.values()].sort((a,b)=>a.document.localeCompare(b.document)).map(d=>({...d,pages:[...d.pages.values()].sort((a,b)=>a.page-b.page)}));
 return {executor,planSHA:pin,documents:grouped,contextBatches:contexts,modelRequestsAllowed:false,automaticPromotion:false};
}
