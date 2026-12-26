import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {buildCompletionWorkPlan,selectCompletionExecutorPackets} from './current-product-qa-completion-work.mjs';
const h=x=>createHash('sha256').update(typeof x==='string'?x:JSON.stringify(x)).digest('hex');
function fixture(){
 const source=h('same exact native source'),target=h('same approved target'),context1=h('context 1'),context2=h('context 2'),docs=[],raw=[],associations=[];
 const owner=(id,ordinal,category,firstStage,sourceSHA=h('s'+ordinal),targetSHA=h('t'+ordinal))=>({id:h(id+ordinal),kind:'body',sourceStage:'native-owner-bound',targetStage:category==='approvedLiteral'?'protected-literal':'review-required',sourceAnchorSHA:h('anchor'+id+ordinal),observations:[{ordinal,sourceSHA,targetSHA,visualAnchorSHA:null,category,placement:'originalNativeStillSearchable',procedureRelation:false,qaFlags:[],placementFailureKind:null,placementFailureAnchorSHA:null}],firstStage});
 for(const [i,id] of ['a','b','c'].entries()){
  const edition=h('edition'+id),outputSHA=h('output'+id),sourceNativeSHA=h('native'+id),sourceGeometrySHA=h('geometry'+id),rows=[owner(id,1,'chineseScreenClear','output-visual-unknown',source,target)];
  rows[0].observations[0].procedureRelation=true;rows[0].targetStage='verified-relation';
  const a={document:id,edition,page:1,ordinal:1,sourceSHA:source,targetSHA:target,nativeAnchorSHA:rows[0].sourceAnchorSHA,sourceNativeSHA,sourceGeometrySHA,pageReceiptSHA:h('page'+id),state:'new-context-review-input',memoryState:'not-found',context:{profile:'fab',scopeSHA:h('scope'),previousSHA:h('prev'),nextSHA:h('next'),contextSHA:i===2?context2:context1}};
  associations.push(a);
  const graphics={operatorSequenceSHA:h('ops'+id),inventory:'observed',unboundRaster:false,unboundOperatorRegions:0,malformedOperators:0,vectorPaint:false,annotationCount:0,regions:[]},residuals=[];
  let nativeParagraphs=null,completionRepair=null;
  if(i===0){
   rows.push(owner(id,2,'definiteTextUntranslated','translation-untranslated',h('g2'),h('g2')),owner(id,3,'partialEnglishLeft','translation-partial',h('g3'),h('g3')),owner(id,4,'approvedLiteral','no-observed-row-defect',h('literal'),h('literal')),owner(id,5,'partialEnglishLeft','translation-partial'),owner(id,6,'chineseScreenClear','placement-unplaced'));
   const member=ordinal=>({page:1,ordinal,sourceSHA:rows[ordinal-1].observations[0].sourceSHA,proof:{groupSHA:h('group member'+ordinal)}});
   nativeParagraphs={indexSHA:h('paragraph receipt'),rows:[{page:1,members:[member(2),member(3)],status:'whole-reading-screened',physicalMemberState:'all-original',sourceSHA:h('whole source'),targetSHA:h('whole target')}]};
   const o=rows[4].observations[0];completionRepair={rows:[{page:1,ordinal:5,sourceSHA:o.sourceSHA,priorTargetSHA:o.targetSHA,nativeAnchorSHA:rows[4].sourceAnchorSHA,sourceNativeSHA,sourceGeometrySHA,state:'existing-approved-reading-available',candidateTargetSHA:h('canonical target'),contextSHA:h('canonical context'),blockedProviderAttempts:0}]};
   for(let n=0;n<3;n++)graphics.regions.push({id:h('roi'+n),operatorIndex:n,boundOrdinal:0,boxSHA:h('box'+n),firstStage:'source-scan-incomplete',sourceWork:n<2?{state:'context-scanned-classification-held',groupSHA:h('exact group'),contextCropSHA:h('crop')}:{state:'uncovered-source-crop-pending'},sources:null,targets:null,residuals:null});
   residuals.push({sourceSHA:h('rs'),targetSHA:h('rt'),sourceBoxSHA:h('sb'),targetBoxSHA:h('tb')});
  }
  docs.push({id,edition,outputSHA,pages:[{page:1,sourceNativeSHA,sourceGeometrySHA,outputNativeSHA:h('on'+id),outputGeometrySHA:sourceGeometrySHA,firstPageStage:'acceptance-unproved',sourceNativeUnboundItems:0,omittedRows:0,ocrStage:'paired',rows,graphics,residuals}]});
  raw.push({id,sourceSha:edition,outputSha:outputSHA,pages:1,pagesObserved:[{schema:'actual-current-page-qa-projection-v1',page:1,edition,outputSHA,sourceNativeSHA,sourceGeometrySHA,outputNativeSHA:h('on'+id),outputGeometrySHA:sourceGeometrySHA,bodyPaired:true,observedPairIdentityComplete:true,visualStatus:'independent-ocr-and-raster-observed'}],association:{rows:[a]},nativeParagraphs,completionRepair});
 }
 const all=docs.flatMap(d=>d.pages),rows=all.flatMap(p=>p.rows),ledger={schema:'typed-defect-ledger-v1',run:'1',attempt:'1',publicCommit:'a'.repeat(40),packageSha:h('bundle'),manifestSha:h('manifest'),fixtureCheckoutSHA:'b'.repeat(40),prHeadSHA:'c'.repeat(40),prBaseSHA:'d'.repeat(40),semanticAcceptance:'unknown',visualAcceptance:'unknown',automaticPromotion:false,documents:docs,summary:{rows:rows.reduce((n,r)=>n+r.observations.length,0),rowFirstStage:{count:rows.length},unknownPages:all.length,regions:all.reduce((n,p)=>n+p.graphics.regions.length,0),residualObservations:all.reduce((n,p)=>n+p.residuals.length,0)}};
 return {ledger,shards:[{receipts:raw}],associationReport:{newContextReviewInputs:associations},ledgerSHA:h(ledger),inputReceiptSHAs:[{shard:0,receiptSHA:h('receipt')} ]};
}
test('whole batch routes actual complete groups once, protected printed source separately, exact context dedup and uncovered crops only',()=>{
 const plan=buildCompletionWorkPlan(fixture());
 assert.equal(plan.summary.wholeReadingGroups,1);assert.equal(plan.summary.existingApprovedReadingCandidates,1);assert.equal(plan.summary.rowOwners,8);
 const group=plan.packets.find(p=>p.route==='whole-reading-placement');assert.equal(group.items[0].memberProofs.length,2);
 assert.equal(plan.packets.filter(p=>p.route==='complete-reading').length,0);
 const literal=plan.packets.find(p=>p.route==='protected-literal-output');assert.equal(literal.items[0].observations[0].category,'approvedLiteral');
 assert.equal(plan.contextBatches.length,2);assert.deepEqual(plan.contextBatches.map(b=>b.occurrences.length).sort(),[1,2]);
 assert.equal(plan.summary.groupContextRegions,2);assert.equal(plan.summary.uncoveredGraphicRegions,1);assert.equal(plan.packets.find(p=>p.route==='graphic-source-classification').items[0].members.length,2);
 const graphic=selectCompletionExecutorPackets(plan,plan.planSHA,'graphic-source-continuation');assert.equal(graphic.documents.length,1);assert.equal(graphic.documents[0].pages[0].routePackets[0].items.length,1);assert.equal(graphic.modelRequestsAllowed,false);
 const physical=selectCompletionExecutorPackets(plan,plan.planSHA,'ordinary-layout-save-reopen');assert.equal(physical.documents.length,3);assert.equal(physical.documents[0].pages.length,1);assert.ok(physical.documents[0].pages[0].routePackets.length>1);
 const memory=selectCompletionExecutorPackets(plan,plan.planSHA,'reviewed-pair-source-reproof');assert.equal(memory.contextBatches.length,2);assert.equal(memory.automaticPromotion,false);
 assert.equal(plan.completeTranslationAcceptance,false);assert.equal(plan.semanticAcceptance,'unknown');
 assert.equal(plan.manuals.length,3);assert.equal(plan.summary.manualsWithOrdinaryReopen,3);assert.equal(plan.summary.manualsWithSopReopen,0);assert.equal(plan.summary.manualsFullyAccepted,0);
 const m=plan.manuals[0];assert.equal(m.document,'a');assert.equal(m.output.reopenedPages,1);assert.equal(m.output.sameGeometryPages,1);assert.equal(m.body.missingOrPartialObservations,3);assert.equal(m.body.protectedLiteral,1);assert.equal(m.readingGroups.wholeReadingAllOriginal,1);assert.equal(m.graphics.contextScannedClassificationHeld,2);assert.equal(m.table.sourceOwnerInventory,'not-observed-separately');assert.equal(m.actualSopOutput,'not-observed-in-this-corpus-run');assert.equal(m.completeTranslationAcceptance,false);assert.ok(m.holds.includes('body-reading-incomplete'));assert.ok(m.holds.includes('full-sop-output-unobserved'));
 const {manualEvidenceSHA,...manual}=m;assert.equal(h(manual),manualEvidenceSHA);
 assert.ok(!JSON.stringify(plan).includes('same exact native source'));
 const drift=structuredClone(plan);drift.packets[0].sourceNativeSHA=h('wrong');assert.throws(()=>selectCompletionExecutorPackets(drift,plan.planSHA,'ordinary-layout-save-reopen'));
});
test('stale overall source or association, duplicate physical owner and incomplete census refuse',()=>{
 for(const change of [x=>x.shards[0].receipts[0].sourceSha=h('foreign'),x=>x.shards[0].receipts[0].pagesObserved[0].outputSHA=h('wrong-output'),x=>x.shards[0].receipts[0].association.rows[0].targetSHA=h('foreign'),x=>x.ledger.documents[0].pages[0].rows.push(x.ledger.documents[0].pages[0].rows[0]),x=>x.ledger.summary.rows++ ]){
  const x=fixture();change(x);x.ledgerSHA=h(x.ledger);assert.throws(()=>buildCompletionWorkPlan(x));
 }
});

test('additional exact source-only owner routes a candidate once, possible identifier stays held without automatic promotion',()=>{
 const x=fixture(),p=x.ledger.documents[0].pages[0],r=p.rows[4],q=p.rows[5];
 for(const [row,state] of [[r,'unchanged-nonliteral-candidate'],[q,'possible-protected-literal-review']]){row.nativeOwnerBound=false;row.physicalOwnerProven=false;row.sourceAnchorSHA=null;row.sourceStage='native-reading-owner-only';row.nativeReadingOwnerSHA=h('source-only'+state);row.nativeReadingOwnerKind='native-extraction-source-items-only';row.nativeReadingState=state;row.targetStage='unknown';row.firstStage=state==='possible-protected-literal-review'?'grouped-reading-literal-review':'grouped-reading-unchanged-review';}
 x.shards[0].receipts[0].completionRepair=null;
 x.ledgerSHA=h(x.ledger);const plan=buildCompletionWorkPlan(x);
 const rows=plan.packets.flatMap(p=>p.items.map(i=>[p.route,i])).filter(([_,i])=>i.rowKey===r.id||i.rowKey===q.id);
 assert.equal(rows.length,2);assert.equal(rows.find(([_,i])=>i.rowKey===r.id)[0],'complete-reading');assert.equal(rows.find(([_,i])=>i.rowKey===q.id)[0],'source-ownership');assert.equal(rows[0][1].sourceAnchorSHA,null);assert.equal(plan.automaticPromotion,false);assert.equal(plan.completeTranslationAcceptance,false);
});
