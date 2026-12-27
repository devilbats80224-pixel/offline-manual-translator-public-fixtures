// Independent diagnostic projection, not a translation, acceptance, or promotion gate.
// Input bytes must be pinned by the caller's already verified receipt index;
// no source text, image, URL or unrecognised data is emitted.
import {createHash} from 'node:crypto';
import {validateNativeReadingOwnership} from './current-product-qa-native-reading-owner.mjs';
import {projectGraphicObservation} from './current-product-qa-graphics.mjs';
import {placementFailureKinds as failureKinds,placementFailureAnchorSHA,validPlacementStyleDiagnostic,validPlacementRotatedDiagnostic} from './current-product-qa-placement.mjs';
const sha=x=>createHash('sha256').update(x).digest('hex');
const hex=x=>typeof x==='string'&&/^[a-f0-9]{64}$/.test(x);
const commit=x=>typeof x==='string'&&/^[a-f0-9]{40}$/.test(x);
const nat=x=>Number.isSafeInteger(x)&&x>=0;
const bool=x=>typeof x==='boolean';
const need=(x,c)=>{if(!x)throw new Error(c);};
const list=(v,n)=>Array.isArray(v)&&v.length<=n;
const key=x=>sha(JSON.stringify(x));
const categories=['approvedLiteral','definiteTextUntranslated','unboundIdenticalEnglish','partialEnglishLeft','noChineseBound','emptyBound','qualityFlag','chineseScreenClear','unboundSource','other','duplicateRecognizedSource'];
const placements=['actualUnplacedReport','originalNativeStillSearchable','nativeTargetAtAnchor','placementUnknown'];
const flags=['printed-numeric-order-screen','number-mismatch','english-clause-left','changed-trademark','legacy-approved-literal-unconfirmed','missing-condition','printed-literal-role-review','printed-symbol-role-review','printed-identity-role-review','maintenance-abbreviation-wrong-domain','reviewed-raised-degree-component','reviewed-native-filename-footer'];
const stages=['source-unbound','source-identity-conflict','translation-untranslated','translation-partial','translation-empty-or-no-chinese','translation-quality-review','translation-relation-unproved','placement-unplaced','output-original-searchable','output-placement-unknown','output-visual-unknown','no-observed-row-defect'];
const increment=(o,k,n=1)=>{o[k]=(o[k]||0)+n;};
const ordered=o=>Object.fromEntries(Object.entries(o).sort(([a],[b])=>a.localeCompare(b)));
const parsePinned=(raw,pin,max,code)=>{
 need(Buffer.isBuffer(raw)&&raw.length<=max&&hex(pin)&&sha(raw)===pin,code+'-digest');
 try{return JSON.parse(raw);}catch{throw new Error(code+'-json');}
};
// Group source context is an additional observation, not an individual OCR
// result. Retain only verified geometry hashes, physical member keys and the
// observed source crop digest. No prior/historical context becomes current.
function groupContextLedger(g,regions,verified){
 if(!Object.hasOwn(g,'sourceGroupContexts'))return undefined;
 const c=verified.sourceGroupContexts;
 need(c&&JSON.stringify(c)===JSON.stringify(g.sourceGroupContexts)&&verified.sourceWidth===g.sourceWidth&&verified.sourceHeight===g.sourceHeight,'graphic-context-projection');
 const byIdentity=new Map(regions.map(r=>[r.operatorIndex+':'+r.boundOrdinal,r]));
 const groups=c.groups.map(q=>{
  const members=q.members.map(m=>{const r=byIdentity.get(m.operatorIndex+':'+m.boundOrdinal);need(r&&r.boxSHA===key(m.pixelBox),'graphic-context-member');return {regionKey:r.id,operatorIndex:r.operatorIndex,boundOrdinal:r.boundOrdinal,boxSHA:r.boxSHA,individualFirstStage:r.firstStage};});
  return {groupSHA:q.groupSHA,boxSHA:key(q.pixelBox),contextCropSHA:q.contextCropSHA,state:q.state,members,sourceCoverageAcceptance:'unknown'};
 });
 return {schema:c.schema,width:c.width,height:c.height,status:c.status,eligibleTinyRegions:c.eligibleTinyRegions,groupedMemberCount:c.groupedMemberCount,ungroupedMemberCount:c.ungroupedMemberCount,completedMemberContexts:c.completedMemberContexts,heldMemberContexts:c.heldMemberContexts,groups,sourceCoverageAcceptance:'unknown'};
}
function regionLedger(g,doc,page,context){
 if(g===null)return {regions:[],inventory:'unknown',operatorSequenceSHA:null,unboundRaster:null,malformedOperators:null,unboundOperatorRegions:null,vectorPaint:null,annotationCount:null,noGraphicPaintObserved:false,needsGraphicScan:null,acceptance:'unknown'};
 need(g&&hex(g.operatorSequenceSHA)&&nat(g.operatorCount)&&nat(g.rasterOperatorCount)&&nat(g.rasterRegionCount)&&nat(g.annotationCount)&&
  ['vectorPaint','unboundRaster','needsGraphicScan','noGraphicPaintObserved'].every(k=>bool(g[k]))&&
  g.sourceCoverageAcceptance==='unknown'&&list(g.operatorReceipts,20000)&&list(g.regions,20000)&&g.regions.length===g.rasterRegionCount,'graphic-shape');
 need(!g.noGraphicPaintObserved||(!g.needsGraphicScan&&!g.vectorPaint&&!g.unboundRaster&&g.annotationCount===0&&g.rasterOperatorCount===0&&g.rasterRegionCount===0),'graphic-no-paint-conflict');
 const ops=new Map();
 for(const r of g.operatorReceipts){
  need(nat(r.operatorIndex)&&r.operatorIndex<g.operatorCount&&nat(r.expected)&&nat(r.bound)&&r.bound<=r.expected&&bool(r.malformed)&&!ops.has(r.operatorIndex),'graphic-operator');
  ops.set(r.operatorIndex,{expected:r.expected,bound:r.bound,malformed:r.malformed,seen:new Set()});
 }
 need(ops.size===g.rasterOperatorCount,'graphic-operator-count');
 const regions=[];
 for(const r of g.regions){
  const op=ops.get(r.operatorIndex);
  need(op&&nat(r.boundOrdinal)&&r.boundOrdinal<op.bound&&!op.seen.has(r.boundOrdinal)&&list(r.pixelBox,4)&&r.pixelBox.length===4&&r.pixelBox.every(nat)&&r.pixelBox[2]>r.pixelBox[0]&&r.pixelBox[3]>r.pixelBox[1]&&bool(r.withinPage)&&bool(r.sourceCropCompleted)&&bool(r.targetCropCompleted),'graphic-region');
  op.seen.add(r.boundOrdinal);
  const completed=r.sourceCropCompleted, positive=completed&&nat(r.sourceEnglishLines)&&r.sourceEnglishLines>0;
  need(completed?nat(r.sourceEnglishLines):r.sourceEnglishLines===null,'graphic-source-count');
  need(r.targetCropCompleted?positive&&nat(r.targetEnglishLines)&&nat(r.visibleResidualCount):r.targetEnglishLines===null&&r.visibleResidualCount===null,'graphic-target-count');
  const state=!completed?'not-scanned-bounded-or-unavailable':!positive?'negative-source-region-unverified':'positive-source-region-review';
  need(r.state===state,'graphic-state');
  const first=!r.withinPage?'source-region-outside':!completed?'source-scan-incomplete':!positive?'source-negative-unverified':!r.targetCropCompleted?'output-scan-incomplete':r.visibleResidualCount>0?'output-residual-review':'output-no-residual-observed';
  regions.push({id:key([doc,page,g.operatorSequenceSHA,r.operatorIndex,r.boundOrdinal]),operatorIndex:r.operatorIndex,boundOrdinal:r.boundOrdinal,boxSHA:key(r.pixelBox),state,firstStage:first,sources:r.sourceEnglishLines,targets:r.targetEnglishLines,residuals:r.visibleResidualCount});
 }
 for(const op of ops.values())need(op.seen.size===op.bound,'graphic-owner-coverage');
 const observed=Object.hasOwn(g,'sourceGroupContexts')||g.regions.some(r=>Object.hasOwn(r,'cropLineEvidence'))?projectGraphicObservation(g,context.rows??null,context):null;
 const groupContext=groupContextLedger(g,regions,observed);
 // Separate physical context already sampled from individual OCR status.
 // Only rederived current group membership and completed source pixels can
 // remove a member from the uncovered crop queue. No negative/no-text or
 // owner/target proof is inferred from a context crop.
 const covered=new Map();
 for(const group of groupContext?.groups??[])if(group.state==='context-crop-only-unverified'){
  need(hex(group.contextCropSHA),'graphic-context-crop');
  for(const member of group.members){
   need(!covered.has(member.regionKey),'graphic-context-duplicate-member');
   covered.set(member.regionKey,{groupSHA:group.groupSHA,contextCropSHA:group.contextCropSHA});
  }
 }
 for(const region of regions){
  const context=covered.get(region.id);
  region.sourceWork=region.firstStage==='source-region-outside'?{state:'outside-source-geometry-held'}:
   region.sources!==null?{state:'individual-crop-completed',...(context??{})}:
   context?{state:'context-scanned-classification-held',...context}:{state:'uncovered-source-crop-pending'};
 }
 return {inventory:'observed',regions:regions.sort((a,b)=>a.operatorIndex-b.operatorIndex||a.boundOrdinal-b.boundOrdinal),operatorSequenceSHA:g.operatorSequenceSHA,unboundRaster:g.unboundRaster,malformedOperators:[...ops.values()].filter(x=>x.malformed).length,unboundOperatorRegions:[...ops.values()].reduce((n,x)=>n+x.expected-x.bound,0),vectorPaint:g.vectorPaint,annotationCount:g.annotationCount,noGraphicPaintObserved:g.noGraphicPaintObserved,needsGraphicScan:g.needsGraphicScan,acceptance:'unknown',...(groupContext===undefined?{}:{groupContext})};
}
function firstStage(c,sourceBound,placement,qaFlags,conflict){
 if(conflict)return 'source-identity-conflict';
 if(!sourceBound)return 'source-unbound';
 if(c==='definiteTextUntranslated')return 'translation-untranslated';
 if(c==='partialEnglishLeft')return 'translation-partial';
 if(['emptyBound','noChineseBound'].includes(c))return 'translation-empty-or-no-chinese';
 if(c==='qualityFlag'||qaFlags.some(f=>f!=='reviewed-raised-degree-component'&&f!=='reviewed-native-filename-footer'))return 'translation-quality-review';
 if(c==='other'&&qaFlags.includes('reviewed-raised-degree-component'))return 'translation-relation-unproved';
 if(!['approvedLiteral','chineseScreenClear'].includes(c))return 'translation-relation-unproved';
 if(placement==='actualUnplacedReport')return 'placement-unplaced';
 if(c==='approvedLiteral')return 'no-observed-row-defect'; // protected source identity, not output signoff
 if(placement==='originalNativeStillSearchable')return 'output-original-searchable';
 if(placement==='placementUnknown')return 'output-placement-unknown';
 return 'output-visual-unknown'; // exact native target still isn't visible-output acceptance
}
// Source-only extraction custody selects the next reading review, never
// a native paint anchor, semantic pass, or reusable relation.
const readingStages=Object.freeze({
 'unchanged-nonliteral-candidate':'grouped-reading-unchanged-review',
 'possible-protected-literal-review':'grouped-reading-literal-review',
 'partial-review':'grouped-reading-partial-review',
 'target-present-review':'grouped-reading-target-review',
});
function rowLedger(p,doc){
 need(list(p.rows,40000)&&p.counts&&nat(p.omittedRows)&&bool(p.bodyPaired)&&bool(p.ocrPaired)&&bool(p.observedPairIdentityComplete)&&nat(p.bodySourceNonemptyCount)&&nat(p.sourceNativeItems)&&nat(p.sourceNativeBoundItems)&&nat(p.sourceNativeUnboundItems)&&p.sourceNativeItems===p.sourceNativeBoundItems+p.sourceNativeUnboundItems,'page-row-shape');
 const reading=p.nativeReadingOwnership;
 if(reading!==undefined)need(validateNativeReadingOwnership(reading,p),'native-reading-owner-only');
 const sourceOnlyByOrdinal=new Map((reading?.rows??[]).map(q=>[q.ordinal,q]));
 const occurrences=new Map(),ordinal=new Set(),ownerSource=new Map(),counts={};
 for(const r of p.rows){
  need(['body','ocr'].includes(r.kind)&&nat(r.ordinal)&&r.ordinal>0&&hex(r.sourceSHA)&&hex(r.targetSHA)&&(r.sourceAnchorSHA===null||hex(r.sourceAnchorSHA))&&(r.visualAnchorSHA===null||hex(r.visualAnchorSHA))&&categories.includes(r.category)&&placements.includes(r.placement)&&bool(r.procedureRelation)&&list(r.qaFlags,100)&&r.qaFlags.every(x=>typeof x==='string'&&/^[a-z0-9-]{1,100}$/.test(x))&&new Set(r.qaFlags).size===r.qaFlags.length,'row-schema');
  // The unique matched layout row can bind an observation even when its
  // exact failure reason is not classified. A non-null anchor must equal
  // the producer's full row digest; unknown with no match stays null.
  const diag=r.placementStyleDiagnostic;
  if(Object.hasOwn(r,'placementRotatedDiagnostic'))need(validPlacementRotatedDiagnostic(r.placementRotatedDiagnostic,{...r,edition:p.edition,page:p.page,sourceGeometrySHA:p.sourceGeometrySHA}),'row-rotated-stage');
  need(r.placementFailureKind==='style-ink-or-font-unconfirmed'?validPlacementStyleDiagnostic(diag,{...r,edition:p.edition,page:p.page}):diag===null,'row-style');
  need(r.placement==='actualUnplacedReport'?failureKinds.includes(r.placementFailureKind)&&(r.placementFailureAnchorSHA===null?r.placementFailureKind==='unknown':r.placementFailureAnchorSHA===placementFailureAnchorSHA({...r,edition:p.edition,page:p.page})):r.placementFailureKind===null&&r.placementFailureAnchorSHA===null,'row-placement');
  const rowKey=r.kind+':'+r.ordinal;need(!ordinal.has(rowKey),'row-ordinal');ordinal.add(rowKey);
  increment(counts,r.category);increment(counts,r.placement);if(r.procedureRelation)increment(counts,'verifiedProcedureRelation');
  const nativeBound=Boolean(r.sourceAnchorSHA),visualBound=Boolean(r.visualAnchorSHA),bound=nativeBound||visualBound,readingOwner=r.kind==='body'?sourceOnlyByOrdinal.get(r.ordinal):null;
  need(!['approvedLiteral','definiteTextUntranslated'].includes(r.category)||(bound&&r.sourceSHA===r.targetSHA),'literal-source-proof');
  need(!r.procedureRelation||(nativeBound&&r.category==='chineseScreenClear'&&r.sourceSHA!==r.targetSHA),'relation-source-proof');
  need(!r.qaFlags.includes('reviewed-native-filename-footer')||(nativeBound&&r.kind==='body'&&r.category==='approvedLiteral'&&r.sourceSHA===r.targetSHA),'reviewed-footer-source-proof');
  need(!r.qaFlags.includes('reviewed-raised-degree-component')||(nativeBound&&r.kind==='body'&&r.category==='other'&&r.sourceSHA!==r.targetSHA),'reviewed-component-source-proof');
  // Native anchor identifies the exact physical source. Visual box/confidence
  // identifies an observation, not a native owner. Never collapse visual-only
  // repeats into a physical count, or merge native/visual observations by text.
  const owner=nativeBound?key([doc,p.page,r.kind,r.sourceAnchorSHA]):null;
  const id=owner||key([doc,p.page,r.kind,r.ordinal,visualBound?'visual-observation':'unbound']);
  const signature=key([r.sourceSHA,r.targetSHA]);
  const previous=ownerSource.get(id);
  if(previous!==undefined&&previous!==signature)ownerSource.set(id,'conflict');else if(previous===undefined)ownerSource.set(id,signature);
  const o=occurrences.get(id)||{id,nativeOwnerBound:nativeBound,visualObservationBound:visualBound,physicalOwnerProven:nativeBound,...(readingOwner?{nativeReadingOwnerSHA:readingOwner.ownerSHA,nativeReadingOwnerKind:readingOwner.kind,nativeReadingState:readingOwner.readingState}:{}),kind:r.kind,sourceAnchorSHA:r.sourceAnchorSHA,observations:[]};
  o.visualObservationBound ||= visualBound;
  o.observations.push({ordinal:r.ordinal,sourceSHA:r.sourceSHA,targetSHA:r.targetSHA,visualAnchorSHA:r.visualAnchorSHA,category:r.category,placement:r.placement,procedureRelation:r.procedureRelation,qaFlags:r.qaFlags.map(f=>flags.includes(f)?f:'unrecognised-qa-flag').filter((f,i,a)=>a.indexOf(f)===i).sort(),unrecognisedQAFlagSHA:r.qaFlags.filter(f=>!flags.includes(f)).map(f=>sha(f)).sort(),placementFailureKind:r.placementFailureKind,placementFailureAnchorSHA:r.placementFailureAnchorSHA,...(Object.hasOwn(r,'placementRotatedDiagnostic')?{rotatedDiagnostic:r.placementRotatedDiagnostic}:{}),styleDiagnostic:diag===null?null:{styleAt:diag.styleAt,colorPlan:diag.colorPlan,...(Object.hasOwn(diag,'inkProbe')?{inkProbe:diag.inkProbe}:{})}});
  occurrences.set(id,o);
 }
 for(const k of [...categories,...placements,'verifiedProcedureRelation'])need(p.counts[k]===(counts[k]||0),'row-count');
 const result=[...occurrences.values()].map(o=>{
  const conflict=ownerSource.get(o.id)==='conflict';
  const seen=o.observations.map(r=>firstStage(r.category,(o.nativeOwnerBound||o.visualObservationBound),r.placement,r.qaFlags,conflict));
  const readingStage=o.nativeReadingOwnerSHA&&!o.nativeOwnerBound&&!conflict?readingStages[o.nativeReadingState]:null;
  const earliest=readingStage??seen.sort((a,b)=>stages.indexOf(a)-stages.indexOf(b))[0];
  const sourceStage=conflict?'conflict':o.nativeOwnerBound?'native-owner-bound':o.nativeReadingOwnerSHA?'native-reading-owner-only':o.visualObservationBound?'visual-observation-bound':'unknown';
  const targetStage=conflict||o.nativeReadingOwnerSHA&&!o.nativeOwnerBound||!(o.nativeOwnerBound||o.visualObservationBound)?'unknown':o.observations.every(r=>r.category==='approvedLiteral'&&r.qaFlags.every(f=>f==='reviewed-native-filename-footer'))?'protected-literal':
   o.observations.every(r=>r.category==='other'&&r.qaFlags.length===1&&r.qaFlags[0]==='reviewed-raised-degree-component')?'reviewed-group-component-observed':
   o.observations.every(r=>r.category==='chineseScreenClear'&&r.procedureRelation&&r.qaFlags.length===0)?'verified-relation':
   o.observations.every(r=>r.category==='chineseScreenClear'&&r.qaFlags.length===0)?'screen-clear-only':'review-required';
  return {...o,observations:o.observations.sort((a,b)=>a.ordinal-b.ordinal),sourceStage,targetStage,groupBinding:'not-observed',firstStage:earliest};
 });
 return result.sort((a,b)=>a.id.localeCompare(b.id));
}
// A report of what the pinned observations can and cannot establish. It
// cannot confer acceptance: there is no independent whole-source/target
// semantic and visual positive-proof format in these receipts.
const actions=Object.freeze({
 'grouped-reading-unchanged-review':'review-complete-grouped-source-and-supply-reading-or-prove-literal-role',
 'grouped-reading-literal-review':'independently-prove-grouped-printed-literal-role',
 'grouped-reading-partial-review':'review-complete-grouped-source-and-target-protected-tokens',
 'grouped-reading-target-review':'independently-verify-grouped-source-target-relation-before-reuse',
 'source-identity-conflict':'reconcile-exact-owner-and-source-target-pair',
 'source-unbound':'bind-original-source-or-complete-fragment-group',
 'visual-observation-not-owner':'prove-original-graphic-or-native-owner',
 'unchanged-nonliteral-review':'prove-protected-literal-role-or-translate-complete-prose',
 'partial-reading-review':'verify-complete-context-and-protected-tokens',
 'empty-or-no-chinese-review':'verify-source-role-or-supply-complete-reading',
 'quality-review':'resolve-source-linked-numbers-units-conditions-and-terms',
 'target-role-unproved':'resolve-source-linked-group-or-literal-role',
 'placement-unplaced':'repair-exact-original-position-without-protected-overlap',
 'original-still-searchable':'verify-target-placement-and-original-source-preservation',
 'placement-unknown':'prove-independent-output-anchor',
});
const graphicActions=Object.freeze({
 'source-region-outside':'reconcile-original-page-and-operator-bound-geometry',
 'source-scan-incomplete':'complete-individual-original-source-crop',
 'source-negative-unverified':'independently-check-source-crop-and-context-no-text-not-inferred',
 'output-scan-incomplete':'check-exact-target-crop-after-save-reopen',
 'output-residual-review':'reconcile-original-and-target-reading-plus-exact-placement',
 'output-no-residual-observed':'independently-verify-source-meaning-and-visible-target-no-acceptance-inferred',
});
const graphicInventoryActions=Object.freeze({
 'inventory-unknown':'recover-original-graphic-operator-inventory',
 'raster-ownership-unbound':'resolve-unbound-raster-operator-and-region-custody',
 'malformed-operator':'review-unsupported-or-malformed-raster-operator',
 'vector-paint-observed':'inspect-vector-text-or-graphic-source-without-assuming-no-text',
 'annotation-observed':'inspect-annotation-and-protected-source-geometry',
});
const contextActions=Object.freeze({
 'context-crop-only-unverified':'review-exact-source-context-without-individual-ocr-or-no-text-inference',
 'context-crop-held':'recover-exact-source-frame-and-context-crop',
});
function completionGroupContext(documents){
 const total={evidencePages:0,pagesWithoutContextEvidence:0,heldPlanPages:0,eligibleTinyRegions:0,groupedMemberCount:0,ungroupedMemberCount:0,completedGroups:0,heldGroups:0,completedMemberContexts:0,heldMemberContexts:0,individualStagesWithinGroups:{},individualStagesWithinCompletedContexts:{}};
 const families=new Map();
 for(const doc of documents)for(const page of doc.pages){
  const c=page.graphics.groupContext;if(!c){total.pagesWithoutContextEvidence++;continue;}
  total.evidencePages++;total.heldPlanPages+=Number(c.status==='context-plan-held');
  for(const k of ['eligibleTinyRegions','groupedMemberCount','ungroupedMemberCount','completedMemberContexts','heldMemberContexts'])total[k]+=c[k];
  for(const g of c.groups){
   const complete=g.state==='context-crop-only-unverified';total[complete?'completedGroups':'heldGroups']++;
   need(Object.hasOwn(contextActions,g.state),'completion-graphic-context-state');
   const x=families.get(g.state)??{groups:0,memberContexts:0,documents:new Set(),pages:new Set(),individualStages:{},sampleLocators:[]};
   x.groups++;x.memberContexts+=g.members.length;x.documents.add(doc.id);x.pages.add(doc.id+':'+page.page);
   for(const member of g.members){increment(total.individualStagesWithinGroups,member.individualFirstStage);increment(x.individualStages,member.individualFirstStage);if(complete)increment(total.individualStagesWithinCompletedContexts,member.individualFirstStage);}
   if(x.sampleLocators.length<5)x.sampleLocators.push({document:doc.id,page:page.page,sourceNativeSHA:page.sourceNativeSHA,sourceGeometrySHA:page.sourceGeometrySHA,operatorSequenceSHA:page.graphics.operatorSequenceSHA,groupSHA:g.groupSHA,boxSHA:g.boxSHA,contextCropSHA:g.contextCropSHA,memberCount:g.members.length});
   families.set(g.state,x);
  }
 }
 if(total.evidencePages===0)return undefined;
 need(total.groupedMemberCount===total.completedMemberContexts+total.heldMemberContexts&&total.eligibleTinyRegions===total.groupedMemberCount+total.ungroupedMemberCount&&Object.values(total.individualStagesWithinGroups).reduce((a,b)=>a+b,0)===total.groupedMemberCount&&Object.values(total.individualStagesWithinCompletedContexts).reduce((a,b)=>a+b,0)===total.completedMemberContexts,'completion-graphic-context-census');
 const actions={};for(const [state,x] of families)actions[state]={nextAction:contextActions[state],groups:x.groups,memberContexts:x.memberContexts,documents:x.documents.size,pages:x.pages.size,individualStages:ordered(x.individualStages),sampleLocators:x.sampleLocators,sourceCoverageAcceptance:'unknown'};
 return {...total,individualStagesWithinGroups:ordered(total.individualStagesWithinGroups),individualStagesWithinCompletedContexts:ordered(total.individualStagesWithinCompletedContexts),actionFamilies:ordered(actions),contextOnly:true,sourceCoverageAcceptance:'unknown'};
}
function completionReport(documents,summary){
 const families=new Map(),roles={},placements={},primaryStages={},graphicFamilies={},graphicActionGroups=new Map(),graphicInventoryGroups=new Map();
 let rowKeys=0,observations=0,findingKeys=0,findingObservations=0,overlap=0,
     pages=0,pagesWithNoBodyMarker=0,sourcePairIncompletePages=0,geometryChangedPages=0,
     vectorPaintPages=0,annotationPages=0,graphicUnboundRegions=0,malformedGraphicOperators=0;
 const mark=(family,doc,page,row,o)=>{
  const x=families.get(family)??{observations:0,rows:new Set(),nativeOwners:new Set(),visualOnly:new Set(),unbound:new Set(),documents:new Set(),pages:new Set(),sampleLocators:[]};
  x.observations++;x.rows.add(row.id);(row.nativeOwnerBound?x.nativeOwners:row.visualObservationBound?x.visualOnly:x.unbound).add(row.id);
  x.documents.add(doc.id);x.pages.add(doc.id+':'+page.page);
  if(x.sampleLocators.length<5&&!x.sampleLocators.some(q=>q.rowKey===row.id))x.sampleLocators.push({document:doc.id,page:page.page,kind:row.kind,ordinal:o.ordinal,rowKey:row.id,sourceSHA:o.sourceSHA,targetSHA:o.targetSHA});
  families.set(family,x);
 };
 for(const doc of documents)for(const page of doc.pages){
  pages++;if(page.bodySourceNonemptyCount===0)pagesWithNoBodyMarker++;
  if(page.firstPageStage==='source-pair-incomplete')sourcePairIncompletePages++;
  if(page.sourceGeometrySHA!==page.outputGeometrySHA)geometryChangedPages++;
  if(page.graphics.vectorPaint===true)vectorPaintPages++;
  if(page.graphics.annotationCount>0)annotationPages++;
  graphicUnboundRegions+=page.graphics.unboundOperatorRegions??0;
  malformedGraphicOperators+=page.graphics.malformedOperators??0;
  const g=page.graphics;
  // Exact individual operator-bound regions only. A historical grouped
  // reading or negative/zero OCR result is not source- or target-acceptance.
  for(const r of g.regions){
   const family=r.firstStage;need(Object.hasOwn(graphicActions,family),'completion-graphic-stage');
   increment(graphicFamilies,family);
   const x=graphicActionGroups.get(family)??{regions:0,sourceCropCompleted:0,targetCropCompleted:0,regionVisibleResidualObservations:0,documents:new Set(),pages:new Set(),sampleLocators:[]};
   x.regions++;x.sourceCropCompleted+=Number(r.sources!==null);x.targetCropCompleted+=Number(r.targets!==null);x.regionVisibleResidualObservations+=r.residuals??0;
   x.documents.add(doc.id);x.pages.add(doc.id+':'+page.page);
   if(x.sampleLocators.length<5)x.sampleLocators.push({document:doc.id,page:page.page,operatorSequenceSHA:g.operatorSequenceSHA,operatorIndex:r.operatorIndex,boundOrdinal:r.boundOrdinal,regionKey:r.id,boxSHA:r.boxSHA});
   graphicActionGroups.set(family,x);
  }
  const inventory=(family,count)=>{
   const x=graphicInventoryGroups.get(family)??{pages:0,observedCount:0,documents:new Set(),sampleLocators:[]};
   x.pages++;x.observedCount+=count;x.documents.add(doc.id);
   if(x.sampleLocators.length<5)x.sampleLocators.push({document:doc.id,page:page.page,operatorSequenceSHA:g.operatorSequenceSHA,sourceNativeSHA:page.sourceNativeSHA,sourceGeometrySHA:page.sourceGeometrySHA});
   graphicInventoryGroups.set(family,x);
  };
  if(g.inventory==='unknown')inventory('inventory-unknown',0);
  if(g.unboundRaster===true||g.unboundOperatorRegions>0)inventory('raster-ownership-unbound',g.unboundOperatorRegions??0);
  if(g.malformedOperators>0)inventory('malformed-operator',g.malformedOperators);
  if(g.vectorPaint===true)inventory('vector-paint-observed',0);
  if(g.annotationCount>0)inventory('annotation-observed',g.annotationCount);
  for(const row of page.rows){
   rowKeys++;const role=roles[row.targetStage]??{observations:0,nativeOwnerKeys:0,visualOnlyKeys:0,unboundKeys:0};
   role.observations+=row.observations.length;role[row.nativeOwnerBound?'nativeOwnerKeys':row.visualObservationBound?'visualOnlyKeys':'unboundKeys']++;roles[row.targetStage]=role;
   increment(primaryStages,row.firstStage);
   const all=new Set();
   for(const o of row.observations){
    observations++;increment(placements,o.placement);const f=new Set();
    if(row.sourceStage==='conflict')f.add('source-identity-conflict');
    if(row.sourceStage==='unknown')f.add('source-unbound');
    if(row.sourceStage==='visual-observation-bound')f.add('visual-observation-not-owner');
    const groupedReading=row.sourceStage==='native-reading-owner-only'?readingStages[row.nativeReadingState]:null;
    if(groupedReading)f.add(groupedReading);
    else if(o.category==='definiteTextUntranslated'||o.category==='unboundIdenticalEnglish')f.add('unchanged-nonliteral-review');
    else if(o.category==='partialEnglishLeft')f.add('partial-reading-review');
    else if(o.category==='emptyBound'||o.category==='noChineseBound')f.add('empty-or-no-chinese-review');
    if(o.category==='qualityFlag'||o.qaFlags.some(x=>!['reviewed-native-filename-footer','reviewed-raised-degree-component'].includes(x)))f.add('quality-review');
    if(!groupedReading&&(['unboundSource','other','duplicateRecognizedSource'].includes(o.category)||o.category==='approvedLiteral'&&row.targetStage!=='protected-literal'))f.add('target-role-unproved');
    if(o.placement==='actualUnplacedReport')f.add('placement-unplaced');
    else if(o.placement==='originalNativeStillSearchable'&&row.targetStage!=='protected-literal')f.add('original-still-searchable');
    else if(o.placement==='placementUnknown')f.add('placement-unknown');
    if(f.size)findingObservations++;
    for(const family of f){all.add(family);mark(family,doc,page,row,o);}
   }
   if(all.size)findingKeys++;
   if(all.size>1)overlap++;
  }
 }
 const output={};
 for(const [family,x] of families)output[family]={nextAction:actions[family],observations:x.observations,rowKeys:x.rows.size,nativeOwnerKeys:x.nativeOwners.size,visualOnlyKeys:x.visualOnly.size,unboundKeys:x.unbound.size,documents:x.documents.size,pages:x.pages.size,sampleLocators:x.sampleLocators};
 const graphicActionFamilies={},graphicInventoryActionFamilies={},groupContext=completionGroupContext(documents);
 const graphicSourceRouting={individualCropIncomplete:0,contextScannedClassificationHeld:0,uncoveredSourceCropCount:0,targetedSourceCrops:[],sourceCoverageAcceptance:'unknown'};
 for(const doc of documents)for(const page of doc.pages)for(const region of page.graphics.regions){
  if(region.firstStage!=='source-scan-incomplete')continue;
  graphicSourceRouting.individualCropIncomplete++;
  if(region.sourceWork.state==='context-scanned-classification-held')graphicSourceRouting.contextScannedClassificationHeld++;
  else {
   need(region.sourceWork.state==='uncovered-source-crop-pending','graphic-source-work-state');
   graphicSourceRouting.uncoveredSourceCropCount++;
   graphicSourceRouting.targetedSourceCrops.push({document:doc.id,edition:doc.edition,page:page.page,sourceNativeSHA:page.sourceNativeSHA,
    sourceGeometrySHA:page.sourceGeometrySHA,operatorSequenceSHA:page.graphics.operatorSequenceSHA,operatorIndex:region.operatorIndex,boundOrdinal:region.boundOrdinal,regionKey:region.id,boxSHA:region.boxSHA});
  }
 }
 need(graphicSourceRouting.individualCropIncomplete===(graphicFamilies['source-scan-incomplete']??0)&&
  graphicSourceRouting.individualCropIncomplete===graphicSourceRouting.contextScannedClassificationHeld+graphicSourceRouting.uncoveredSourceCropCount&&
  graphicSourceRouting.uncoveredSourceCropCount===graphicSourceRouting.targetedSourceCrops.length&&
  graphicSourceRouting.contextScannedClassificationHeld===(groupContext?.individualStagesWithinCompletedContexts['source-scan-incomplete']??0),'graphic-source-routing-census');
 for(const [family,x] of graphicActionGroups)graphicActionFamilies[family]={nextAction:graphicActions[family],regions:x.regions,sourceCropCompleted:x.sourceCropCompleted,targetCropCompleted:x.targetCropCompleted,regionVisibleResidualObservations:x.regionVisibleResidualObservations,documents:x.documents.size,pages:x.pages.size,sampleLocators:x.sampleLocators,acceptance:'unknown'};
 for(const [family,x] of graphicInventoryGroups)graphicInventoryActionFamilies[family]={nextAction:graphicInventoryActions[family],pages:x.pages,observedCount:x.observedCount,documents:x.documents.size,sampleLocators:x.sampleLocators,acceptance:'unknown'};
 need(observations===summary.rows&&rowKeys===Object.values(summary.rowFirstStage).reduce((a,b)=>a+b,0)&&pages===summary.unknownPages&&Object.values(graphicFamilies).reduce((a,b)=>a+b,0)===summary.regions,'completion-census');
 return {schema:'translation-completion-report-v1',status:'held-unproved-complete-translation',completeTranslationAcceptance:false,
  sourceCoverageAcceptance:'unknown',semanticAcceptance:'unknown',visualAcceptance:'unknown',graphicAcceptance:'unknown',automaticPromotion:false,
  documents:documents.length,pages,pairedOutputReopenObservedPages:pages,pagesWithNoBodyMarker,sourcePairIncompletePages,geometryChangedPages,
  sourceNativeUnboundItems:summary.sourceNativeUnboundItems,omittedRows:summary.omittedRows,ocrUnpairedUnknownPages:summary.ocrUnpairedUnknownPages,
  rowObservations:observations,rowKeys,nativeOwnerKeys:summary.physicalOwnerKeys,duplicateBoundObservations:summary.duplicateBoundObservations,
  findingObservations,findingKeys,overlappingFindingKeys:overlap,observedCategories:{...summary.rowCategory},targetRoles:ordered(roles),observedPlacements:ordered(placements),primaryStages:ordered(primaryStages),families:ordered(output),
  graphicsInventoryUnknownPages:summary.graphicInventoryUnknownPages,graphicRegions:summary.regions,graphicSourceRouting,graphicFamilies:ordered(graphicFamilies),graphicActionFamilies:ordered(graphicActionFamilies),graphicInventoryActionFamilies:ordered(graphicInventoryActionFamilies),graphicPriorContextUsed:false,graphicGroupContextEvidence:groupContext?(groupContext.pagesWithoutContextEvidence?'partial-current-typed-receipt-context-only':'current-typed-receipt-context-only'):'not-in-current-typed-receipt',...(groupContext===undefined?{}:{graphicGroupContext:groupContext}),graphicUnboundRegions,malformedGraphicOperators,vectorPaintPages,annotationPages,visibleResidualObservations:summary.residualObservations,
  missingAcceptanceProof:['whole-original-source-coverage','exact-contextual-target-and-protected-role','original-position-owner-and-protection','independent-visible-output-comparison']};
}
export function buildTypedDefectLedger({manifestBytes,receiptBytes,expected}){
 need(expected&&typeof expected.run==='string'&&/^\d+$/.test(expected.run)&&typeof expected.attempt==='string'&&/^\d+$/.test(expected.attempt)&&hex(expected.packageSha)&&hex(expected.manifestSha)&&[expected.publicCommit,expected.fixtureCheckoutSHA].every(commit)&&((expected.prHeadSHA===''&&expected.prBaseSHA==='')||[expected.prHeadSHA,expected.prBaseSHA].every(commit))&&list(expected.shards,100)&&expected.shards.length>0,'expected-scope');
 const manifest=parsePinned(manifestBytes,expected.manifestSha,2_000_000,'manifest');
 need(list(manifest.rows,200)&&manifest.rows.length>0&&manifest.rows.length===expected.documents&&nat(expected.pages),'manifest-shape');
 const specs=new Map();
 for(const x of manifest.rows){need(typeof x.id==='string'&&/^[a-z0-9-]{1,100}$/.test(x.id)&&hex(x.sha256)&&nat(x.pages)&&x.pages>0&&!specs.has(x.id),'manifest-document');specs.set(x.id,x);}
 need(list(receiptBytes,100)&&receiptBytes.length===expected.shards.length,'receipt-count');
 const received=new Set(),shards=new Set(),documents=[],summary={rowFirstStage:{},regionFirstStage:{},rowCategory:{},placementCause:{},qaFlagCause:{},rows:0,physicalOwnerKeys:0,nativeOwnerObservations:0,visualOnlyObservations:0,unboundObservations:0,duplicateBoundObservations:0,regions:0,sourceNativeUnboundItems:0,omittedRows:0,unknownPages:0,graphicInventoryUnknownPages:0,ocrNotApplicablePages:0,ocrUnpairedUnknownPages:0,residualObservations:0,verifiedRelationUnplaced:0,screenClearOnlyUnplaced:0,screenFlaggedUnplaced:0};
 for(let i=0;i<receiptBytes.length;i++){
  const ep=expected.shards[i];need(ep&&nat(ep.shard)&&!shards.has(ep.shard),'expected-shard');shards.add(ep.shard);
  const s=parsePinned(receiptBytes[i],ep.receiptSHA,25_000_000,'receipt');
  need(s.schema===4&&s.shard===ep.shard&&['run','attempt','packageSha','manifestSha','publicCommit','fixtureCheckoutSHA','prHeadSHA','prBaseSHA'].every(k=>s[k]===expected[k])&&list(s.receipts,200),'receipt-scope');
  for(const d of s.receipts){
   const spec=specs.get(d.id);need(spec&&!received.has(d.id)&&d.sourceSha===spec.sha256&&d.pages===spec.pages&&d.packageSha===expected.packageSha,'document-scope');received.add(d.id);
   need(d.successful===true&&d.stage==='observed'&&hex(d.outputSha)&&hex(d.resultSha)&&list(d.pagesObserved,spec.pages)&&d.pagesObserved.length===spec.pages,'document-incomplete');
   const pages=[],pageSet=new Set();
   for(const p of d.pagesObserved){
    need(p.schema==='actual-current-page-qa-projection-v1'&&p.document===d.id&&nat(p.page)&&p.page>0&&p.page<=spec.pages&&!pageSet.has(p.page)&&p.edition===spec.sha256&&p.packageSHA===expected.packageSha&&p.outputSHA===d.outputSha&&[p.sourceNativeSHA,p.outputNativeSHA,p.sourceGeometrySHA,p.outputGeometrySHA].every(hex),'page-scope');pageSet.add(p.page);
    need(p.sourceRegionAcceptance==='unknown'&&p.semanticAcceptance==='unknown'&&p.visualAcceptance==='unknown'&&typeof p.visualStatus==='string'&&list(p.visibleResiduals,20000),'page-acceptance');
    const rows=rowLedger(p,d.id),graphics=regionLedger(p.sourceGraphicObservation,d.id,p.page,p);
    const residuals=p.visibleResiduals.map(r=>{need([r.sourceSHA,r.targetSHA,r.sourceBoxSHA,r.targetBoxSHA].every(hex),'residual-shape');return {sourceSHA:r.sourceSHA,targetSHA:r.targetSHA,sourceBoxSHA:r.sourceBoxSHA,targetBoxSHA:r.targetBoxSHA};});
    const ocrStage=p.ocrPaired?'paired':graphics.noGraphicPaintObserved&&!graphics.needsGraphicScan?'not-applicable-no-graphic-paint':'unpaired-unknown';
    if(ocrStage==='not-applicable-no-graphic-paint')summary.ocrNotApplicablePages++;if(ocrStage==='unpaired-unknown')summary.ocrUnpairedUnknownPages++;
    const firstPageStage=!p.observedPairIdentityComplete||!p.bodyPaired||ocrStage==='unpaired-unknown'||p.omittedRows>0?'source-pair-incomplete':p.sourceGeometrySHA!==p.outputGeometrySHA?'output-geometry-changed':'acceptance-unproved';
    for(const r of rows){increment(summary.rowFirstStage,r.firstStage);summary.rows+=r.observations.length;if(r.nativeOwnerBound){summary.physicalOwnerKeys++;summary.nativeOwnerObservations+=r.observations.length;summary.duplicateBoundObservations+=r.observations.length-1;}else if(r.visualObservationBound)summary.visualOnlyObservations+=r.observations.length;else summary.unboundObservations+=r.observations.length;
     for(const o of r.observations){increment(summary.rowCategory,o.category);for(const f of o.qaFlags)increment(summary.qaFlagCause,f,f==='unrecognised-qa-flag'?o.unrecognisedQAFlagSHA.length:1);if(o.placementFailureKind)increment(summary.placementCause,o.placementFailureKind);if(o.rotatedDiagnostic){summary.rotatedPlacementStageKinds??={};increment(summary.rotatedPlacementStageKinds,o.rotatedDiagnostic.stage);}if(o.category==='chineseScreenClear'&&o.placement==='actualUnplacedReport'){if(o.qaFlags.length)summary.screenFlaggedUnplaced++;else if(o.procedureRelation)summary.verifiedRelationUnplaced++;else summary.screenClearOnlyUnplaced++;}}
    }
    for(const r of graphics.regions)increment(summary.regionFirstStage,r.firstStage);
    summary.regions+=graphics.regions.length;if(graphics.inventory==='unknown')summary.graphicInventoryUnknownPages++;summary.sourceNativeUnboundItems+=p.sourceNativeUnboundItems;if(p.nativeReadingOwnership){summary.additionalReadingOwnedItems=(summary.additionalReadingOwnedItems??0)+p.nativeReadingOwnership.additionalItems;summary.additionalReadingOwnedRows=(summary.additionalReadingOwnedRows??0)+p.nativeReadingOwnership.rows.length;}summary.omittedRows+=p.omittedRows;summary.unknownPages++;summary.residualObservations+=residuals.length;
    pages.push({page:p.page,sourceNativeSHA:p.sourceNativeSHA,outputNativeSHA:p.outputNativeSHA,sourceGeometrySHA:p.sourceGeometrySHA,outputGeometrySHA:p.outputGeometrySHA,firstPageStage,ocrStage,bodySourceNonemptyCount:p.bodySourceNonemptyCount,sourceNativeCoverage:p.sourceNativeUnboundItems>0?'incomplete':'no-unbound-native-items-observed',sourceNativeUnboundItems:p.sourceNativeUnboundItems,...(p.nativeReadingOwnership?{additionalReadingOwnedItems:p.nativeReadingOwnership.additionalItems}:{}),omittedRows:p.omittedRows,rows,graphics,residuals,acceptance:'unknown'});
   }
   documents.push({id:d.id,edition:spec.sha256,outputSHA:d.outputSha,pages:pages.sort((a,b)=>a.page-b.page)});
  }
 }
 need(received.size===specs.size&&summary.unknownPages===expected.pages,'universe-incomplete');
 for(const k of ['rowFirstStage','regionFirstStage','rowCategory','placementCause','qaFlagCause'])summary[k]=ordered(summary[k]);
 documents.sort((a,b)=>a.id.localeCompare(b.id));
 return {schema:'typed-defect-ledger-v1',run:expected.run,attempt:expected.attempt,publicCommit:expected.publicCommit,packageSha:expected.packageSha,manifestSha:expected.manifestSha,fixtureCheckoutSHA:expected.fixtureCheckoutSHA,prHeadSHA:expected.prHeadSHA,prBaseSHA:expected.prBaseSHA,summary,documents,completionReport:completionReport(documents,summary),semanticAcceptance:'unknown',visualAcceptance:'unknown',automaticPromotion:false};
}
