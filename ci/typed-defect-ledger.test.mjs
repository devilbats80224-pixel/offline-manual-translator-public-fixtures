import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {buildTypedDefectLedger} from './typed-defect-ledger.mjs';
import {buildCompletionWorkPlan,selectCompletionExecutorPackets} from './current-product-qa-completion-work.mjs';
import {placementFailureAnchorSHA,placementFailureReader} from './current-product-qa-placement.mjs';
const h=x=>createHash('sha256').update(x).digest('hex');
const b=x=>Buffer.from(JSON.stringify(x));
const categories=['approvedLiteral','definiteTextUntranslated','unboundIdenticalEnglish','partialEnglishLeft','noChineseBound','emptyBound','qualityFlag','chineseScreenClear','unboundSource','other','duplicateRecognizedSource'];
const placements=['actualUnplacedReport','originalNativeStillSearchable','nativeTargetAtAnchor','placementUnknown'];
const bindFailure=r=>({...r,placementFailureAnchorSHA:r.placement==='actualUnplacedReport'?placementFailureAnchorSHA({...r,edition:h('edition'),page:1}):null});
function make(){
 const manifest={rows:[{id:'synthetic-manual',sha256:h('edition'),pages:1,sourceUrl:'private-field-never-output'}]};
 const expected={run:'42',attempt:'1',packageSha:h('package'),manifestSha:h(b(manifest)),publicCommit:'a'.repeat(40),fixtureCheckoutSHA:'b'.repeat(40),prHeadSHA:'c'.repeat(40),prBaseSHA:'d'.repeat(40),documents:1,pages:1};
 const row=(ordinal,category,placement,bind=true,relation=false,flags=[])=>({kind:'body',ordinal,sourceSHA:h('source'+ordinal),targetSHA:h(['approvedLiteral','definiteTextUntranslated'].includes(category)?'source'+ordinal:'target'+ordinal),sourceAnchorSHA:bind?h('native'+ordinal):null,visualAnchorSHA:null,category,placement,placementFailureKind:placement==='actualUnplacedReport'?'fit-overflow':null,placementFailureAnchorSHA:placement==='actualUnplacedReport'?h('fit'+ordinal):null,placementStyleDiagnostic:null,procedureRelation:relation,qaFlags:flags});
 const rows=[row(1,'approvedLiteral','originalNativeStillSearchable'),row(2,'definiteTextUntranslated','originalNativeStillSearchable'),row(3,'partialEnglishLeft','placementUnknown',false),row(4,'chineseScreenClear','actualUnplacedReport',true,true),row(5,'chineseScreenClear','actualUnplacedReport',true,false),row(6,'chineseScreenClear','nativeTargetAtAnchor'),row(7,'chineseScreenClear','actualUnplacedReport',true,true,['number-mismatch'])].map(bindFailure);
 const region=(i,s,t,sc,tc,v,state)=>({operatorIndex:i,boundOrdinal:0,pixelBox:[0,0,3,4],withinPage:true,sourceCropCompleted:s,targetCropCompleted:t,sourceEnglishLines:sc,targetEnglishLines:tc,visibleResidualCount:v,state});
 const graphics={operatorSequenceSHA:h('operators'),operatorCount:10,rasterOperatorCount:4,rasterRegionCount:4,annotationCount:0,vectorPaint:false,unboundRaster:false,needsGraphicScan:true,noGraphicPaintObserved:false,operatorReceipts:[1,2,3,4].map(operatorIndex=>({operatorIndex,expected:1,bound:1,malformed:false})),regions:[region(1,false,false,null,null,null,'not-scanned-bounded-or-unavailable'),region(2,true,false,0,null,null,'negative-source-region-unverified'),region(3,true,true,1,1,1,'positive-source-region-review'),region(4,true,true,1,0,0,'positive-source-region-review')],sourceCoverageAcceptance:'unknown'};
 const page={schema:'actual-current-page-qa-projection-v1',document:'synthetic-manual',page:1,edition:h('edition'),packageSHA:expected.packageSha,outputSHA:h('output'),sourceNativeSHA:h('source-native'),outputNativeSHA:h('output-native'),sourceGeometrySHA:h('geometry'),outputGeometrySHA:h('geometry'),bodySourceNonemptyCount:rows.length,bodyPaired:true,ocrPaired:true,sourceNativeItems:7,sourceNativeBoundItems:6,sourceNativeUnboundItems:1,omittedRows:0,counts:{},rows,visualStatus:'independent-ocr-and-raster-observed',sourceGraphicObservation:graphics,visibleResiduals:[{sourceSHA:h('s'),targetSHA:h('t'),sourceBoxSHA:h('sb'),targetBoxSHA:h('tb'),raw:'private-field-never-output'}],observedPairIdentityComplete:true,sourceRegionAcceptance:'unknown',semanticAcceptance:'unknown',visualAcceptance:'unknown'};
 const receipt={schema:4,shard:0,...Object.fromEntries(['run','attempt','packageSha','manifestSha','publicCommit','fixtureCheckoutSHA','prHeadSHA','prBaseSHA'].map(k=>[k,expected[k]])),receipts:[{id:'synthetic-manual',sourceSha:h('edition'),packageSha:expected.packageSha,pages:1,stage:'observed',successful:true,outputSha:h('output'),resultSha:h('result'),pagesObserved:[page]}]};
 const input=()=>{page.counts=Object.fromEntries([...categories,...placements,'verifiedProcedureRelation'].map(k=>[k,0]));for(const r of page.rows){page.counts[r.category]++;page.counts[r.placement]++;if(r.procedureRelation)page.counts.verifiedProcedureRelation++;}
 const raw=b(receipt);return {manifestBytes:b(manifest),receiptBytes:[raw],expected:{...expected,shards:[{shard:0,receiptSHA:h(raw)}]}};};
 return {manifest,expected,receipt,page,rows,graphics,input};
}
test('disjoint source and output first stages; exact relation is not visible acceptance',()=>{
 const x=make(),v=buildTypedDefectLedger(x.input()),s=v.summary;
 assert.deepEqual(s.rowFirstStage,{'no-observed-row-defect':1,'translation-untranslated':1,'source-unbound':1,'placement-unplaced':2,'output-visual-unknown':1,'translation-quality-review':1});
 assert.equal(s.verifiedRelationUnplaced,1);assert.equal(s.screenClearOnlyUnplaced,1);assert.equal(s.screenFlaggedUnplaced,1);
 assert.equal(s.physicalOwnerKeys,6);assert.equal(s.unboundObservations,1);assert.equal(v.semanticAcceptance,'unknown');assert.equal(v.visualAcceptance,'unknown');assert.equal(v.automaticPromotion,false);
 assert.equal(v.documents[0].pages[0].rows.find(r=>r.observations[0].ordinal===3).targetStage,'unknown');
 assert.equal(v.documents[0].pages[0].rows.find(r=>r.observations[0].ordinal===4).groupBinding,'not-observed');
 assert.ok(!JSON.stringify(v).includes('private-field-never-output'));
});
test('regions negative never no-text; no-residual never acceptance',()=>{
 const s=buildTypedDefectLedger(make().input()).summary;
 assert.deepEqual(s.regionFirstStage,{'source-scan-incomplete':1,'source-negative-unverified':1,'output-residual-review':1,'output-no-residual-observed':1});
});
test('only exact physical owner repeats collapse, unbound repeats remain observations',()=>{
 const x=make();x.rows.push(bindFailure({...x.rows[3],ordinal:8}),{...x.rows[2],ordinal:9});
 const s=buildTypedDefectLedger(x.input()).summary;
 assert.equal(s.rows,9);assert.equal(s.physicalOwnerKeys,6);assert.equal(s.duplicateBoundObservations,1);assert.equal(s.unboundObservations,2);assert.equal(s.rowFirstStage['placement-unplaced'],2);
});
test('same owner conflicting source/target is held, distinct anchors do not collapse',()=>{
 const x=make();x.rows.push(bindFailure({...x.rows[3],ordinal:8,targetSHA:h('changed')}),bindFailure({...x.rows[3],ordinal:9,sourceAnchorSHA:h('different-anchor')}));
 const s=buildTypedDefectLedger(x.input()).summary;
 assert.equal(s.rowFirstStage['source-identity-conflict'],1);assert.equal(s.physicalOwnerKeys,7);assert.equal(s.duplicateBoundObservations,1);
});
test('wrong receipt provenance, foreign edition, duplicate ordinal and omitted page fail closed',()=>{
 for(const change of [x=>x.receipt.run='43',x=>x.page.edition=h('foreign'),x=>x.rows.push({...x.rows[0]}),x=>x.receipt.receipts[0].pagesObserved=[],x=>x.page.semanticAcceptance='pass',x=>x.rows[0].sourceAnchorSHA=null,x=>x.rows[0].targetSHA=h('forged'),x=>x.rows[3].placementFailureAnchorSHA=null,x=>{x.rows[3].sourceAnchorSHA=null;x.rows[3].visualAnchorSHA=h('visual')},x=>x.rows[3].ordinal=0]){
  const x=make();change(x);assert.throws(()=>buildTypedDefectLedger(x.input()));
 }
 const x=make(),input=x.input();input.expected.shards[0].receiptSHA=h('stale');assert.throws(()=>buildTypedDefectLedger(input),/receipt-digest/);
});
test('wrong/duplicate region owner, inconsistent status and missing counts reject instead of silently passing',()=>{
 for(const change of [x=>x.graphics.regions[1].operatorIndex=1,x=>x.graphics.regions[1].state='no-text',x=>x.graphics.regions[0].sourceEnglishLines=0,x=>x.graphics.regions.pop(),x=>x.graphics.noGraphicPaintObserved=true,x=>x.graphics.regions[3].targetCropCompleted=false]){
  const x=make();change(x);assert.throws(()=>buildTypedDefectLedger(x.input()));
 }
 const x=make(),input=x.input();input.expected.documents=2;assert.throws(()=>buildTypedDefectLedger(input),/manifest-shape/);
});

test('visual confidence/box observations are not physical owner identities; native anchors alone identify source',()=>{
 const x=make();
 x.rows.push({...x.rows[1],ordinal:8,sourceAnchorSHA:null,visualAnchorSHA:h('visual-box')},{...x.rows[1],ordinal:9,sourceAnchorSHA:null,visualAnchorSHA:h('visual-box')},bindFailure({...x.rows[3],ordinal:10,visualAnchorSHA:h('other-visual')}));
 const v=buildTypedDefectLedger(x.input()),s=v.summary,rs=v.documents[0].pages[0].rows;
 assert.equal(s.rows,10);assert.equal(s.physicalOwnerKeys,6);assert.equal(s.nativeOwnerObservations,7);assert.equal(s.visualOnlyObservations,2);assert.equal(s.unboundObservations,1);assert.equal(s.duplicateBoundObservations,1);
 assert.equal(rs.filter(r=>r.sourceStage==='visual-observation-bound'&&!r.physicalOwnerProven).length,2);
 assert.equal(rs.find(r=>r.observations.some(q=>q.ordinal===4)).observations.length,2);
});
test('unpaired OCR is not applicable only for exact no-graphic-paint inventory',()=>{
 const x=make();x.page.ocrPaired=false;
 let v=buildTypedDefectLedger(x.input());assert.equal(v.documents[0].pages[0].firstPageStage,'source-pair-incomplete');assert.equal(v.summary.ocrUnpairedUnknownPages,1);
 Object.assign(x.graphics,{rasterOperatorCount:0,rasterRegionCount:0,operatorReceipts:[],regions:[],needsGraphicScan:false,noGraphicPaintObserved:true});
 v=buildTypedDefectLedger(x.input());assert.equal(v.documents[0].pages[0].firstPageStage,'acceptance-unproved');assert.equal(v.documents[0].pages[0].ocrStage,'not-applicable-no-graphic-paint');assert.equal(v.summary.ocrNotApplicablePages,1);assert.equal(v.visualAcceptance,'unknown');
 x.page.bodyPaired=false;v=buildTypedDefectLedger(x.input());assert.equal(v.documents[0].pages[0].firstPageStage,'source-pair-incomplete');
});
test('exact native unchanged approved footer is a protected printed role, not visual approval or a generic flag excuse',()=>{
 const x=make();x.rows[0].qaFlags=['reviewed-native-filename-footer'];
 const v=buildTypedDefectLedger(x.input()),r=v.documents[0].pages[0].rows.find(r=>r.observations[0].ordinal===1);
 assert.equal(r.targetStage,'protected-literal');assert.equal(r.firstStage,'no-observed-row-defect');assert.equal(v.visualAcceptance,'unknown');assert.equal(v.summary.qaFlagCause['reviewed-native-filename-footer'],1);
 for(const modify of [
  y=>{y.rows[0].sourceAnchorSHA=null;y.rows[0].visualAnchorSHA=h('visual-only');},
  y=>{y.rows[0].kind='ocr';},
  y=>{y.rows[0].targetSHA=h('other');},
  y=>{y.rows[0].category='definiteTextUntranslated';},
 ]){const y=make();y.rows[0].qaFlags=['reviewed-native-filename-footer'];modify(y);assert.throws(()=>buildTypedDefectLedger(y.input()));}
 x.rows[0].qaFlags.push('future-review-flag');
 const u=buildTypedDefectLedger(x.input()),q=u.documents[0].pages[0].rows.find(r=>r.observations[0].ordinal===1);
 assert.equal(q.targetStage,'review-required');assert.equal(q.firstStage,'translation-quality-review');assert.ok(!JSON.stringify(u).includes('future-review-flag'));
});

test('actual unique unplaced observation with unknown reason keeps exact anchor without gaining cause or physical owner',()=>{
 const x=make(),r=x.rows[4],source='Synthetic source',target='測試譯文';
 Object.assign(r,{sourceSHA:h(source),targetSHA:h(target),sourceAnchorSHA:null,visualAnchorSHA:h('visual'),procedureRelation:false});
 const reader=placementFailureReader({layout:[{page:1,source,translation:target,state:'unsupported-layout',reason:'private unknown reason'}],page:1,edition:x.page.edition,body:{source:[source],target:[target]},ocr:null,omittedRows:0});
 const projected=reader({...r,source,target});assert.equal(projected.placementFailureKind,'unknown');assert.equal(projected.placementFailureAnchorSHA,placementFailureAnchorSHA({...r,...projected,edition:x.page.edition,page:1}));
 Object.assign(r,projected);
 const v=buildTypedDefectLedger(x.input()),row=v.documents[0].pages[0].rows.find(q=>q.observations[0].ordinal===r.ordinal);
 assert.equal(row.observations[0].placementFailureKind,'unknown');assert.equal(row.observations[0].placementFailureAnchorSHA,projected.placementFailureAnchorSHA);assert.equal(row.physicalOwnerProven,false);assert.equal(row.firstStage,'placement-unplaced');assert.equal(v.summary.placementCause.unknown,1);
 assert.ok(!JSON.stringify(v).includes('private unknown reason'));assert.equal(v.semanticAcceptance,'unknown');assert.equal(v.visualAcceptance,'unknown');
 r.placementFailureAnchorSHA=h('wrong anchor');assert.throws(()=>buildTypedDefectLedger(x.input()),/row-placement/);
 r.placementFailureAnchorSHA=null;assert.equal(buildTypedDefectLedger(x.input()).summary.placementCause.unknown,1);
 r.placementFailureKind='fit-overflow';assert.throws(()=>buildTypedDefectLedger(x.input()),/row-placement/);
});

test('completion report separates protected literals and every overlapping unresolved family without calling a screen clear row translated',()=>{
 const x=make();x.rows.push(bindFailure({...x.rows[1],ordinal:8,placement:'actualUnplacedReport',placementFailureKind:'fit-overflow'}));
 const l=buildTypedDefectLedger(x.input()),r=l.completionReport;
 assert.equal(r.completeTranslationAcceptance,false);assert.equal(r.semanticAcceptance,'unknown');assert.equal(r.visualAcceptance,'unknown');
 assert.equal(r.rowObservations,8);assert.equal(r.rowKeys,7);assert.equal(r.overlappingFindingKeys,3);
 assert.equal(r.targetRoles['protected-literal'].observations,1);
 assert.equal(r.families['unchanged-nonliteral-review'].observations,2);assert.equal(r.families['unchanged-nonliteral-review'].nativeOwnerKeys,1);
 assert.equal(r.families['placement-unplaced'].observations,4);
 assert.equal(r.families['original-still-searchable'].observations,1); // literal original is not an omission
 assert.equal(r.families['partial-reading-review'].observations,1);
 assert.equal(r.families['quality-review'].observations,1);
 assert.equal(r.graphicFamilies['output-residual-review'],1);
 assert.equal(r.graphicFamilies['output-no-residual-observed'],1);
 assert.equal(r.graphicAcceptance,'unknown');
 assert.equal(r.sourceCoverageAcceptance,'unknown');
 assert.ok(!JSON.stringify(r).includes('private-field-never-output'));
});

test('empty and no-Han native observations remain individually reviewable; visual-only OCR never becomes a native owner',()=>{
 const x=make();x.rows.push({...x.rows[1],ordinal:8,kind:'ocr',sourceAnchorSHA:null,visualAnchorSHA:h('observed-only')});
 x.rows.push({...x.rows[1],ordinal:9,sourceAnchorSHA:h('new-native'),category:'noChineseBound',targetSHA:h('nonhan')});
 x.rows.push({...x.rows[1],ordinal:10,sourceAnchorSHA:h('another-native'),category:'emptyBound',targetSHA:h('')});
 const r=buildTypedDefectLedger(x.input()).completionReport;
 assert.equal(r.observedCategories.definiteTextUntranslated,2);
 assert.equal(r.observedCategories.noChineseBound,1);assert.equal(r.observedCategories.emptyBound,1);
 assert.equal(r.families['unchanged-nonliteral-review'].nativeOwnerKeys,1);
 assert.equal(r.families['unchanged-nonliteral-review'].visualOnlyKeys,1);
 assert.equal(r.families['empty-or-no-chinese-review'].nativeOwnerKeys,2);
 assert.equal(r.completeTranslationAcceptance,false);
});

test('graphic action report preserves individual source and target crop state plus physical locator; zero never proves no-text or translation',()=>{
 const x=make(),r=buildTypedDefectLedger(x.input()).completionReport;
 const f=r.graphicActionFamilies;
 assert.equal(f['source-scan-incomplete'].regions,1);
 assert.equal(f['source-scan-incomplete'].sourceCropCompleted,0);
 assert.equal(f['source-negative-unverified'].sourceCropCompleted,1);
 assert.equal(f['source-negative-unverified'].targetCropCompleted,0);
 assert.equal(f['output-residual-review'].targetCropCompleted,1);
 assert.equal(f['output-residual-review'].regionVisibleResidualObservations,1);
 assert.equal(f['output-no-residual-observed'].targetCropCompleted,1);
 assert.equal(f['output-no-residual-observed'].regionVisibleResidualObservations,0);
 for(const [family,q] of Object.entries(f)){
  assert.equal(q.documents,1);assert.equal(q.pages,1);assert.equal(q.sampleLocators.length,1);
  assert.equal(q.acceptance,'unknown');assert.equal(typeof q.nextAction,'string');
  const l=q.sampleLocators[0];assert.deepEqual(Object.keys(l),['document','page','operatorSequenceSHA','operatorIndex','boundOrdinal','regionKey','boxSHA']);
  for(const k of ['operatorSequenceSHA','regionKey','boxSHA'])assert.match(l[k],/^[a-f0-9]{64}$/);
 }
 assert.equal(r.graphicAcceptance,'unknown');assert.equal(r.completeTranslationAcceptance,false);
 assert.equal(r.graphicPriorContextUsed,false);assert.equal(r.graphicGroupContextEvidence,'not-in-current-typed-receipt');
 // Context-only grouped crop evidence must not become an individual scan.
 const grouped=make();Object.assign(grouped.graphics.regions[0],{groupContextCropCompleted:true,groupContextState:'group-context-negative-unverified',groupContextSHA:h('synthetic-context')});
 const g=buildTypedDefectLedger(grouped.input()).completionReport;
 assert.equal(g.graphicActionFamilies['source-scan-incomplete'].sourceCropCompleted,0);
 assert.equal(g.graphicActionFamilies['source-scan-incomplete'].targetCropCompleted,0);
 assert.equal(g.graphicPriorContextUsed,false);assert.equal(g.graphicAcceptance,'unknown');
 assert.ok(!JSON.stringify(g).includes(h('synthetic-context')));
 grouped.graphics.regions[0].state='group-context-negative-unverified';
 assert.throws(()=>buildTypedDefectLedger(grouped.input()),/graphic-state/);
 // Even a completed negative source scan cannot accept that region as no-text.
 x.graphics.regions[1].state='no-text';assert.throws(()=>buildTypedDefectLedger(x.input()),/graphic-state/);
});

import {observeGraphicGroupContextFields} from './current-product-qa-graphics.mjs';
function groupedContextFixture(frame=true){
 const x=make(),p={...x.graphics,sourceWidth:100,sourceHeight:100},source=frame?{width:100,height:100,pixels:Buffer.alloc(30000,77)}:null;
 Object.assign(x.graphics,observeGraphicGroupContextFields(p,source));return x;
}
test('current grouped source context is separately counted and carries exact hashes, never consumes an individual OCR unknown',()=>{
 const old=buildTypedDefectLedger(make().input());assert.equal(old.completionReport.graphicGroupContextEvidence,'not-in-current-typed-receipt');assert.equal(old.completionReport.graphicGroupContext,undefined);assert.equal(old.documents[0].pages[0].graphics.groupContext,undefined);
 const x=groupedContextFixture(),v=buildTypedDefectLedger(x.input()),r=v.completionReport,g=r.graphicGroupContext;
 assert.deepEqual(v.summary,old.summary);assert.deepEqual(r.graphicFamilies,old.completionReport.graphicFamilies);assert.deepEqual(r.graphicActionFamilies,old.completionReport.graphicActionFamilies);assert.equal(r.graphicGroupContextEvidence,'current-typed-receipt-context-only');
 assert.equal(g.evidencePages,1);assert.equal(g.pagesWithoutContextEvidence,0);assert.equal(g.groupedMemberCount,4);assert.equal(g.completedMemberContexts,4);assert.equal(g.completedGroups,1);assert.equal(g.heldMemberContexts,0);assert.equal(g.sourceCoverageAcceptance,'unknown');assert.equal(g.contextOnly,true);
 assert.deepEqual(g.individualStagesWithinCompletedContexts,{'output-no-residual-observed':1,'output-residual-review':1,'source-negative-unverified':1,'source-scan-incomplete':1});
 const locator=g.actionFamilies['context-crop-only-unverified'].sampleLocators[0];assert.equal(locator.sourceNativeSHA,x.page.sourceNativeSHA);assert.equal(locator.sourceGeometrySHA,x.page.sourceGeometrySHA);assert.equal(locator.operatorSequenceSHA,x.graphics.operatorSequenceSHA);assert.equal(locator.groupSHA,x.graphics.sourceGroupContexts.groups[0].groupSHA);assert.equal(locator.contextCropSHA,x.graphics.sourceGroupContexts.groups[0].contextCropSHA);assert.equal(locator.memberCount,4);
 assert.equal(v.documents[0].pages[0].graphics.groupContext.groups[0].members[0].boxSHA,h(JSON.stringify(x.graphics.regions[0].pixelBox)));assert.equal(r.completeTranslationAcceptance,false);assert.equal(r.automaticPromotion,false);assert.equal(r.graphicAcceptance,'unknown');
});
test('held group context remains separate, absent context remains unknown, forged source or context completion is refused',()=>{
 const x=groupedContextFixture(false),r=buildTypedDefectLedger(x.input()).completionReport,g=r.graphicGroupContext;assert.equal(g.completedGroups,0);assert.equal(g.heldGroups,1);assert.equal(g.completedMemberContexts,0);assert.equal(g.heldMemberContexts,4);assert.equal(g.actionFamilies['context-crop-held'].sampleLocators[0].contextCropSHA,null);assert.equal(g.individualStagesWithinCompletedContexts['source-scan-incomplete'],undefined);assert.equal(r.graphicFamilies['source-scan-incomplete'],1);
 for(const mutate of [q=>q.graphics.sourceGroupContexts.width++,q=>delete q.graphics.sourceWidth,q=>q.graphics.sourceGroupContexts.groups[0].members[0].operatorIndex++,q=>q.graphics.sourceGroupContexts.groups[0].contextCropSHA=h('fake'),q=>q.graphics.sourceGroupContexts.completedMemberContexts++,q=>q.graphics.sourceGroupContexts.sourceCoverageAcceptance='accepted']){const q=groupedContextFixture(false);mutate(q);assert.throws(()=>buildTypedDefectLedger(q.input()));}
 const absent=make();const legacy=buildTypedDefectLedger(absent.input()).completionReport;assert.equal(legacy.graphicGroupContextEvidence,'not-in-current-typed-receipt');assert.equal(legacy.graphicGroupContext,undefined);
});

// The current receipt relation classifier is only reproof intake. It is
// neither approval nor a semantic-context-aware translation memory entry.
test('TM provenance retains only exact native complete relation reproof inputs; all semantic authority stays unknown',async()=>{
 const {buildTypedTMProvenance}=await import('./typed-tm-provenance.mjs');
 const x=make(),l=buildTypedDefectLedger(x.input()),v=buildTypedTMProvenance(l);
 assert.equal(v.summary.observations,7);
 assert.equal(v.summary.scopedReproofInputs,1);
 assert.equal(v.summary.explicitReviewedReadingReproofInputs,0);
 assert.equal(v.summary.automaticMemoryEligible,0);
 assert.equal(v.summary.reasons['screen-clear-only-review-required'],2);
 assert.equal(v.summary.reasons['quality-review-required'],1);
 assert.equal(v.summary.reasons['protected-literal-no-translation-memory'],1);
 assert.equal(v.entries[0].ordinal,4);
 assert.equal(v.entries[0].semanticContextSHA,null);
 assert.equal(v.entries[0].state,'source-only');
 assert.equal(v.entries[0].automaticPromotion,false);
 assert.equal(v.entries[0].occurrenceSHA,h(JSON.stringify([h('edition'),1,h('source-native'),h('geometry'),4,h('native4')])));
 assert.ok(!JSON.stringify(v).includes('private-field-never-output'));
 assert.deepEqual(buildTypedTMProvenance(l),v);
});
test('TM provenance holds distinct same-source conflicting targets even if one relation verified; same pair distinct anchors remain separate',async()=>{
 const {buildTypedTMProvenance}=await import('./typed-tm-provenance.mjs');
 const x=make(),original=x.rows[3];
 x.rows.push(bindFailure({...original,ordinal:8,sourceAnchorSHA:h('independent-native8')}));
 let v=buildTypedTMProvenance(buildTypedDefectLedger(x.input()));
 assert.equal(v.summary.repeatedPairGroups,1);
 assert.equal(v.summary.scopedReproofInputs,2);
 assert.notEqual(v.entries[0].occurrenceSHA,v.entries[1].occurrenceSHA);
 x.rows[7]=bindFailure({...x.rows[7],targetSHA:h('alternate-sense')});
 v=buildTypedTMProvenance(buildTypedDefectLedger(x.input()));
 assert.equal(v.summary.conflictSourceGroups,1);
 assert.equal(v.summary.reasons['same-source-different-target-review'],2);
 assert.equal(v.summary.scopedReproofInputs,0);
});
test('TM provenance refuses duplicate physical ownership, missing complete pair and unbound OCR; explicit review remains reading-only',async()=>{
 const {buildTypedTMProvenance}=await import('./typed-tm-provenance.mjs');
 const x=make();
 x.rows.push(bindFailure({...x.rows[3],ordinal:8}));
 let v=buildTypedTMProvenance(buildTypedDefectLedger(x.input()));
 assert.equal(v.summary.reasons['physical-occurrence-ambiguous'],2);
 assert.equal(v.summary.scopedReproofInputs,0);
 x.rows.pop();x.page.bodyPaired=false;
 v=buildTypedTMProvenance(buildTypedDefectLedger(x.input()));
 assert.equal(v.summary.scopedReproofInputs,0);
 x.page.bodyPaired=true;
 const l=buildTypedDefectLedger(x.input());
 // A fake external reviewed label, matching document name, wrong real
 // edition and pair still cannot grant even explicit reviewed intake.
 l.documents[0].id='tel-lithius-pm';
 v=buildTypedTMProvenance(l,{rows:[{page:1,ordinal:4,kind:'body',status:'exact-reviewed-reading'}]});
 assert.equal(v.summary.explicitReviewedReadingReproofInputs,0);
 assert.equal(v.summary.automaticMemoryEligible,0);
 assert.equal(v.entries[0].authority,'verified-relation-reproof-required');
});

import {planSourceGraphics,observeGraphicRegions,bindGraphicCropRows,projectGraphicObservation} from './current-product-qa-graphics.mjs';
test('current typed ledger validates positive crop source+target and exact page row context without altering region state',()=>{
 const x=make(),p=x.page,ops={paintImageXObjectRepeat:4},view={width:100,height:100,convertToViewportPoint:(x,y)=>[x,100-y]};
 const plan=planSourceGraphics({fnArray:[4],argsArray:[['synthetic',30,20,[10,20]]]},ops,view,0),frame={width:100,height:100,pixels:Buffer.alloc(30000,255)};
 const line={text:'source1',box:[2,3,12,8],confidence:95},[l,t]=plan.regions[0].pixelBox,visualWitness={box:[l+2,t+3,l+12,t+8],confidence:95};
 x.rows[0].visualAnchorSHA=h(JSON.stringify(visualWitness));const raw={kind:'body',ordinal:1,sourceSha:h(line.text),visualWitness};
 const regions=observeGraphicRegions(plan,frame,frame,()=>[line],()=>({rows:[{sourceSha:h(line.text),targetSha:h(line.text),sourceBox:line.box,targetBox:line.box}]}),p);
 const boxSHA=h(JSON.stringify(visualWitness.box));p.visibleResiduals=[{sourceSHA:h(line.text),targetSHA:h(line.text),sourceBoxSHA:boxSHA,targetBoxSHA:boxSHA}];
 const g={...plan,regions,...observeGraphicGroupContextFields(plan,frame)};
 p.sourceGraphicObservation=projectGraphicObservation(bindGraphicCropRows(g,[raw],p.rows,p.visibleResiduals),p.rows,p);
 const good=buildTypedDefectLedger(x.input());assert.equal(good.summary.regionFirstStage['output-residual-review'],1);assert.equal(good.completionReport.graphicAcceptance,'unknown');assert.equal(good.visualAcceptance,'unknown');assert.equal(good.automaticPromotion,false);
 const evidence=p.sourceGraphicObservation.regions[0].cropLineEvidence;
 assert.ok(evidence.source[0].row);assert.ok(evidence.source[0].pageResidual);
 evidence.source[0].row.ordinal=2;assert.throws(()=>buildTypedDefectLedger(x.input()));
});

test('effective source work routes only uncovered individual regions; completed group context remains classification held',()=>{
 const complete=groupedContextFixture(),a=buildTypedDefectLedger(complete.input()),r=a.completionReport.graphicSourceRouting;
 assert.equal(a.summary.regionFirstStage['source-scan-incomplete'],1);
 assert.equal(r.individualCropIncomplete,1);assert.equal(r.contextScannedClassificationHeld,1);assert.equal(r.uncoveredSourceCropCount,0);
 assert.deepEqual(r.targetedSourceCrops,[]);assert.equal(r.sourceCoverageAcceptance,'unknown');
 const g=a.documents[0].pages[0].graphics.groupContext.groups[0];
 assert.deepEqual(a.documents[0].pages[0].graphics.regions[0].sourceWork,{state:'context-scanned-classification-held',groupSHA:g.groupSHA,contextCropSHA:g.contextCropSHA});
 for(const makeHeld of [()=>groupedContextFixture(false),make]){
  const v=buildTypedDefectLedger(makeHeld().input()),q=v.completionReport.graphicSourceRouting,region=v.documents[0].pages[0].graphics.regions[0];
  assert.equal(q.individualCropIncomplete,1);assert.equal(q.contextScannedClassificationHeld,0);assert.equal(q.uncoveredSourceCropCount,1);
  assert.equal(q.targetedSourceCrops.length,1);assert.equal(q.targetedSourceCrops[0].regionKey,region.id);
  assert.equal(region.sourceWork.state,'uncovered-source-crop-pending');
  assert.equal(v.completionReport.graphicAcceptance,'unknown');
 }
 for(const mutate of [x=>x.graphics.sourceGroupContexts.groups[0].members[0].pixelBox[0]++,x=>x.graphics.sourceGroupContexts.groups[0].pixelBox[2]--,x=>x.graphics.sourceGroupContexts.groups[0].members.pop()]){
  const x=groupedContextFixture();mutate(x);assert.throws(()=>buildTypedDefectLedger(x.input()));
 }
});

test('rotated closed stage remains additive ledger diagnostic, not physical or semantic authority',()=>{
 const x=make(),r=x.rows.find(r=>r.placement==='actualUnplacedReport'),source='Synthetic source',translation='測試譯文',geometry=JSON.stringify([[0,0,600,800],90]);x.page.sourceGeometrySHA=x.page.outputGeometrySHA=h(geometry);r.sourceSHA=h(source);r.targetSHA=h(translation);const l={page:1,state:'unsupported-layout',reason:'旋轉頁或非水平文字',source,translation,rotatedDiagnostic:{stage:'protected-region'}};const read=placementFailureReader({layout:[l],page:1,edition:x.page.edition,body:{source:[source],target:[translation]},ocr:null,omittedRows:0,sourceGeometrySHA:x.page.sourceGeometrySHA,sourceRotation:90});Object.assign(r,read({...r,source,target:translation}));const a=buildTypedDefectLedger(x.input());assert.deepEqual(a.summary.rotatedPlacementStageKinds,{'protected-region':1});assert.equal(a.summary.placementCause['rotated-or-nonhorizontal-held'],1);assert.equal(a.semanticAcceptance,'unknown');assert.equal(a.visualAcceptance,'unknown');assert.equal(a.automaticPromotion,false);r.placementRotatedDiagnostic.stage='target-stamp';assert.throws(()=>buildTypedDefectLedger(x.input()));
});

test('source-only extraction owner advances partial reading work but does not change physical count or acceptance',()=>{
 const x=make(),p=x.page,row=x.rows[2],q={ordinal:3,sourceSHA:row.sourceSHA,targetSHA:row.targetSHA,readingState:'partial-review',geometrySHA:h('extraction-geometry'),kind:'native-extraction-source-items-only',memberIndices:[1],memberSHA:h('extract-member'),lineItemSHAs:[h('line')]};
 q.ownerSHA=h(JSON.stringify(['native-reading-owner-only-v1',p.edition,p.page,p.sourceNativeSHA,p.sourceGeometrySHA,q.ordinal,q.sourceSHA,q.targetSHA,q.readingState,q.geometrySHA,q.kind,q.memberIndices,q.memberSHA,q.lineItemSHAs]));
 p.nativeReadingOwnership={schema:'native-reading-owner-only-v1',edition:p.edition,page:p.page,sourceNativeSHA:p.sourceNativeSHA,sourceGeometrySHA:p.sourceGeometrySHA,sourceNativeItems:p.sourceNativeItems,additionalItems:1,rows:[q],physicalOwnerAcceptance:'unknown',semanticAcceptance:'unknown',visualAcceptance:'unknown'};
 const v=buildTypedDefectLedger(x.input()),r=v.documents[0].pages[0].rows.find(r=>r.observations[0].ordinal===3);
 assert.equal(r.sourceStage,'native-reading-owner-only');assert.equal(r.firstStage,'grouped-reading-partial-review');assert.equal(r.nativeReadingOwnerSHA,q.ownerSHA);assert.equal(r.physicalOwnerProven,false);assert.equal(r.targetStage,'unknown');assert.equal(v.summary.physicalOwnerKeys,6);assert.equal(v.summary.additionalReadingOwnedItems,1);assert.equal(v.summary.sourceNativeUnboundItems,1);assert.equal(v.semanticAcceptance,'unknown');
 q.targetSHA=h('stale');assert.throws(()=>buildTypedDefectLedger(x.input()),/native-reading-owner-only/);
});

test('source-only grouped reading routes exact state separately, never changes legacy physical, target, placement, or approval',()=>{
 const cases=[['unchanged-nonliteral-candidate','unboundIdenticalEnglish','grouped-reading-unchanged-review'],['possible-protected-literal-review','unboundIdenticalEnglish','grouped-reading-literal-review'],['partial-review','partialEnglishLeft','grouped-reading-partial-review'],['target-present-review','unboundSource','grouped-reading-target-review']];
 for(const [state,category,stage] of cases)for(const visual of [false,true]){
  const x=make(),p=x.page,row=x.rows[2];row.category=category;if(visual)row.visualAnchorSHA=h('independent-visual-observation');
  if(state.startsWith('unchanged')||state.startsWith('possible'))row.targetSHA=row.sourceSHA;
  const baseline=buildTypedDefectLedger(x.input()),q={ordinal:3,sourceSHA:row.sourceSHA,targetSHA:row.targetSHA,readingState:state,geometrySHA:h('reading-geometry'),kind:'native-extraction-source-items-only',memberIndices:[1],memberSHA:h('member'),lineItemSHAs:[h('line')]};
  q.ownerSHA=h(JSON.stringify(['native-reading-owner-only-v1',p.edition,p.page,p.sourceNativeSHA,p.sourceGeometrySHA,q.ordinal,q.sourceSHA,q.targetSHA,q.readingState,q.geometrySHA,q.kind,q.memberIndices,q.memberSHA,q.lineItemSHAs]));
  p.nativeReadingOwnership={schema:'native-reading-owner-only-v1',edition:p.edition,page:p.page,sourceNativeSHA:p.sourceNativeSHA,sourceGeometrySHA:p.sourceGeometrySHA,sourceNativeItems:p.sourceNativeItems,additionalItems:1,rows:[q],physicalOwnerAcceptance:'unknown',semanticAcceptance:'unknown',visualAcceptance:'unknown'};
  const v=buildTypedDefectLedger(x.input()),r=v.documents[0].pages[0].rows.find(r=>r.observations[0].ordinal===3);
  assert.equal(r.firstStage,stage);assert.equal(r.sourceStage,'native-reading-owner-only');assert.equal(r.targetStage,'unknown');assert.equal(r.physicalOwnerProven,false);assert.equal(r.sourceAnchorSHA,null);assert.equal(r.groupBinding,'not-observed');
  assert.equal(r.observations[0].category,category);assert.equal(r.visualObservationBound,visual);assert.equal(r.observations[0].visualAnchorSHA,row.visualAnchorSHA);assert.equal(r.observations[0].placement,'placementUnknown');assert.equal(r.observations[0].procedureRelation,false);
  assert.equal(v.completionReport.families[stage].observations,1);assert.equal(v.completionReport.families[stage].nativeOwnerKeys,0);
  assert.deepEqual(v.summary.rowCategory,baseline.summary.rowCategory);assert.deepEqual(v.summary.placementCause,baseline.summary.placementCause);assert.equal(v.summary.physicalOwnerKeys,baseline.summary.physicalOwnerKeys);assert.equal(v.summary.unboundObservations,baseline.summary.unboundObservations);assert.equal(v.summary.visualOnlyObservations,baseline.summary.visualOnlyObservations);
  assert.equal(v.semanticAcceptance,'unknown');assert.equal(v.visualAcceptance,'unknown');assert.equal(v.automaticPromotion,false);
  // Run the real downstream planner from the actual ledger projection and
  // same synthetic raw receipt, not a manually copied first-stage packet.
  const planArgs={ledger:v,shards:[x.receipt],associationReport:{newContextReviewInputs:[]},ledgerSHA:h(b(v)),inputReceiptSHAs:x.input().expected.shards};
  const route=state==='possible-protected-literal-review'?'source-ownership':'complete-reading';
  const executor=route==='source-ownership'?'native-source-group-proof':'current-context-translation';
  const plan=buildCompletionWorkPlan(planArgs),selected=selectCompletionExecutorPackets(plan,plan.planSHA,executor);
  const actual=selected.documents.flatMap(d=>d.pages.flatMap(p=>p.routePackets.flatMap(q=>q.items))).filter(i=>i.rowKey===r.id);
  assert.equal(actual.length,1);assert.equal(actual[0].firstStage,stage);assert.equal(actual[0].nativeReadingOwnerSHA,q.ownerSHA);assert.equal(actual[0].sourceAnchorSHA,null);assert.equal(actual[0].observations[0].visualAnchorSHA,row.visualAnchorSHA);assert.equal(actual[0].targetStage,'unknown');
  assert.equal(plan.automaticPromotion,false);assert.equal(plan.completeTranslationAcceptance,false);assert.equal(selected.modelRequestsAllowed,false);
  const altered=structuredClone(v),bad=altered.documents[0].pages[0].rows.find(z=>z.id===r.id);bad.firstStage='unknown-stage';
  assert.throws(()=>buildCompletionWorkPlan({...planArgs,ledger:altered,ledgerSHA:h(b(altered))}),/completion row stage/);
  bad.firstStage='grouped-reading-target-review';if(stage!=='grouped-reading-target-review')assert.throws(()=>buildCompletionWorkPlan({...planArgs,ledger:altered,ledgerSHA:h(b(altered))}),/completion row stage/);
  const retained=structuredClone(p.nativeReadingOwnership);delete p.nativeReadingOwnership;assert.equal(buildTypedDefectLedger(x.input()).documents[0].pages[0].rows.find(r=>r.observations[0].ordinal===3).sourceStage,visual?'visual-observation-bound':'unknown');
  p.nativeReadingOwnership=retained;retained.rows[0].readingState='foreign';assert.throws(()=>buildTypedDefectLedger(x.input()),/native-reading-owner-only/);
 }
});
