// Derive compact diagnostics from the same bytes that pass the original aggregate.
// No source download, rendering, model invocation, or new acceptance authority.
import {createHash} from 'node:crypto';
import {aggregateCurrentQA} from './current-product-qa-aggregate.mjs';
import {buildTypedDefectLedger} from './typed-defect-ledger.mjs';
import {buildTypedTMProvenance} from './typed-tm-provenance.mjs';
import {buildCompletionWorkPlan,selectCompletionExecutorPackets} from './current-product-qa-completion-work.mjs';
import {SHARDS} from './current-product-qa-shards.mjs';
const sha=x=>createHash('sha256').update(x).digest('hex');
const hex=x=>typeof x==='string'&&/^[a-f0-9]{64}$/.test(x);
const need=(x,s)=>{if(!x)throw Error(s);};
// Only called after the original aggregate has validated every supplied shard,
// document, page and optional source/association projection. No full-ledger or
// executor admission is minted from a partial output universe.
function partialSourceAssociationReport(result,shards,inputReceiptSHAs){
 const raw=new Map(shards.flatMap(s=>s.receipts.map(d=>[d.id,d])));
 const sourceGroups=[],paragraphGroups=[],associations=[],documents=[],contexts=new Map();
 const pageState=p=>p?.observedPairIdentityComplete===true&&hex(p.outputSHA)&&hex(p.outputNativeSHA)&&p.outputGeometrySHA===p.sourceGeometrySHA?'paired-output-observed':'output-held-or-unknown';
 const count=(o,k)=>{o[k]=(o[k]??0)+1;};
 const stateCounts={},memoryCounts={},readingStates={};
 for(const spec of result.documents){
  const d=raw.get(spec.id),usable=d?.outward===0;
  const outputState=!d?'missing-receipt':!usable?'outward-held':spec.successful?'paired-document-observed':'document-output-held';
  const entry={document:spec.id,edition:spec.sourceSHA,expectedPages:spec.expectedPages,outputState,observedPages:d?.pagesObserved.length??0,sourceGroups:0,paragraphGroups:0,associationRows:0};documents.push(entry);
  if(!usable)continue;
  for(const p of d.pagesObserved){
   for(const r of p.nativeReadingOwnership?.rows??[]){
    count(readingStates,r.readingState);entry.sourceGroups++;
    sourceGroups.push({document:d.id,edition:d.sourceSha,page:p.page,ordinal:r.ordinal,sourceNativeSHA:p.sourceNativeSHA,sourceGeometrySHA:p.sourceGeometrySHA,sourceSHA:r.sourceSHA,targetSHA:r.targetSHA,ownerSHA:r.ownerSHA,memberIndices:r.memberIndices,readingState:r.readingState,outputState:pageState(p)});
   }
  }
  for(const r of d.nativeParagraphs?.rows??[]){
   if(r.status==='whole-reading-unbound')continue;
   entry.paragraphGroups++;
   paragraphGroups.push({document:d.id,edition:d.sourceSha,page:r.page,sourceSHA:r.sourceSHA,targetSHA:r.targetSHA,status:r.status,ordinals:r.members.map(m=>m.ordinal),memberSourceSHAs:r.members.map(m=>m.sourceSHA),outputState:pageState(d.pagesObserved[r.page-1]),...(r.failure?{failure:{stage:r.failure.stage,issue:r.failure.issue}}:{})});
  }
  const memoryTargets=new Map();for(const r of d.association?.rows??[])if(r.memoryPairSHA){const a=memoryTargets.get(r.memoryPairSHA)??new Set();a.add(r.targetSHA);memoryTargets.set(r.memoryPairSHA,a);}
  const memoryCensusValid=memoryTargets.size===0||d.association?.terminalState==='readback-confirmed'&&memoryTargets.size<=d.association.batch.newPairs&&[...memoryTargets.values()].every(v=>v.size===1);
  for(const r of d.association?.rows??[]){
   entry.associationRows++;count(stateCounts,r.state);count(memoryCounts,r.memoryState);
   if(r.state==='held'&&!r.nativeReadingGroup&&!r.memoryPairSHA)continue;
   const packet={document:d.id,edition:d.sourceSha,page:r.page,ordinal:r.ordinal,sourceSHA:r.sourceSHA,targetSHA:r.targetSHA,sourceNativeSHA:r.sourceNativeSHA,sourceGeometrySHA:r.sourceGeometrySHA,nativeAnchorSHA:r.nativeAnchorSHA,groupSHA:r.nativeReadingGroup?.groupSHA??null,contextSHA:r.context?.contextSHA??null,state:r.state,memoryState:r.memoryState,memoryProofSHA:r.memoryProofSHA,memoryPairSHA:r.memoryPairSHA,memoryProofStatus:r.memoryPairSHA?(memoryCensusValid?'validated-readback-observation':'held-batch-census'):'not-observed',outputState:pageState(d.pagesObserved[r.page-1]),reviewRoute:r.state==='new-context-review-input'?'candidate-review-only':'observed-association-state-only'};
   associations.push(packet);
   if(packet.contextSHA){const targets=contexts.get(packet.contextSHA)??new Set();targets.add(packet.targetSHA);contexts.set(packet.contextSHA,targets);}
  }
 }
 let contextConflictHeld=0;for(const r of associations)if(r.contextSHA&&contexts.get(r.contextSHA).size>1){r.reviewRoute='conflicting-context-held';contextConflictHeld++;}
 const observedMemoryKeys=new Set(associations.filter(r=>r.memoryState==='new-durable-readback'&&r.memoryPairSHA&&r.memoryProofStatus==='validated-readback-observation').map(r=>r.document+':'+r.memoryPairSHA));
 return {schema:'partial-source-association-diagnostic-v1',inputReceiptSHAs,complete:false,completeTranslationAcceptance:false,sourceCoverageAcceptance:'unknown',semanticAcceptance:'unknown',visualAcceptance:'unknown',placementAcceptance:'unknown',automaticPromotion:false,automaticStore:false,paintAuthority:false,executorAuthority:false,summary:{documents:documents.length,missingReceipts:documents.filter(d=>d.outputState==='missing-receipt').length,heldDocuments:documents.filter(d=>d.outputState!=='paired-document-observed').length,sourceGroups:sourceGroups.length,paragraphGroups:paragraphGroups.length,associationRows:documents.reduce((n,d)=>n+d.associationRows,0),associationReviewPackets:associations.length,contextConflictHeld,observedNewDurableKeys:observedMemoryKeys.size,readingStates,stateCounts,memoryCounts},documents,sourceGroups,paragraphGroups,associations};
}
export function aggregateCurrentQAWithLedger({manifestBytes,receipts,expected}){
 need(Buffer.isBuffer(manifestBytes)&&sha(manifestBytes)===expected.manifestSha,'ledger manifest receipt digest');
 need(Array.isArray(receipts)&&receipts.length<=SHARDS,'ledger shard list');
 const seen=new Set();
 const shards=receipts.map(r=>{
  need(r&&Number.isSafeInteger(r.shard)&&r.shard>=0&&r.shard<SHARDS&&!seen.has(r.shard)&&Buffer.isBuffer(r.bytes)&&r.bytes.length<=32*1024*1024&&hex(r.receiptSHA)&&sha(r.bytes)===r.receiptSHA,'ledger shard digest or identity');
  seen.add(r.shard);const data=JSON.parse(r.bytes);need(data.shard===r.shard,'ledger shard path mismatch');return data;
 });
 // All preexisting strict checks run first and are never mutated by diagnostics.
 const result=aggregateCurrentQA(JSON.parse(manifestBytes),shards,expected);
 const inputReceiptSHAs=receipts.map(r=>({shard:r.shard,receiptSHA:r.receiptSHA})).sort((a,b)=>a.shard-b.shard);
 const common={schema:'typed-defect-ledger-summary-v1',inputReceiptSHAs,semanticAcceptance:'unknown',visualAcceptance:'unknown',automaticPromotion:false};
 if(!result.completeActualPairedOutput)return {...result,defectLedger:{...common,status:'not-derived-incomplete-aggregate',ledgerSHA:null,summary:null,partialSourceAssociation:partialSourceAssociationReport(result,shards,inputReceiptSHAs),completionReport:{schema:'translation-completion-report-v1',status:'held-incomplete-evidence',completeTranslationAcceptance:false,sourceCoverageAcceptance:'unknown',semanticAcceptance:'unknown',visualAcceptance:'unknown',graphicAcceptance:'unknown',automaticPromotion:false}}};
 try{
  const ordered=[...receipts].sort((a,b)=>a.shard-b.shard);
  const ledger=buildTypedDefectLedger({manifestBytes,receiptBytes:ordered.map(r=>r.bytes),expected:{...expected,documents:result.expectedDocuments,pages:result.expectedPages,shards:inputReceiptSHAs}});
  const s=ledger.summary,t=result.totals;
  need(s.rows===t.rows&&s.regions===t.rasterRegionsPlanned&&s.sourceNativeUnboundItems===t.nativeSourceUnboundItems&&s.omittedRows===t.omittedRows&&s.residualObservations===t.visibleResidualRows&&s.unknownPages===result.expectedPages&&s.graphicInventoryUnknownPages===t.graphicInventoryUnknownPages,'ledger census mismatch');
  for(const [k,v] of Object.entries(s.rowCategory))need(v===t.counts[k],'ledger row category mismatch');
  for(const [k,v] of Object.entries(t.placementFailureKinds))need(v===s.placementCause[k],'ledger placement cause mismatch');
  const ledgerSHA=sha(JSON.stringify(ledger));
  const associationDocuments=shards.flatMap(s=>s.receipts),associationRows=associationDocuments.flatMap(d=>(d.association?.rows??[]).map(r=>({document:d.id,edition:d.sourceSha,...r})));
  const stateCounts={},memoryCounts={};for(const r of associationRows){stateCounts[r.state]=(stateCounts[r.state]??0)+1;memoryCounts[r.memoryState]=(memoryCounts[r.memoryState]??0)+1;}
  const candidates=associationRows.filter(r=>r.state==='new-context-review-input'),contexts=new Map();
  for(const r of candidates){const k=r.context.contextSHA;const group=contexts.get(k)??new Set();group.add(r.targetSHA);contexts.set(k,group);}
  const associationEntries=candidates.filter(r=>contexts.get(r.context.contextSHA).size===1);
  const contextConflictHeld=candidates.length-associationEntries.length;
  const terminalStates={};for(const d of associationDocuments){const t=d.association?.terminalState??'unobserved';terminalStates[t]=(terminalStates[t]??0)+1;}
  const stored=associationRows.filter(r=>r.memoryState==='new-durable-readback'),observed=associationRows.filter(r=>r.memoryPairSHA);
  const reportedActualStoredKeys=associationDocuments.reduce((n,d)=>n+(d.association?.terminalState==='readback-confirmed'?d.association.batch.newPairs:0),0);
  const storedObservedDistinctPerInstall=new Set(observed.map(r=>r.document+':'+r.memoryPairSHA)).size;need(storedObservedDistinctPerInstall<=reportedActualStoredKeys,'stored key attribution exceeds exact durable memory');
  const associationReport={schema:'fresh-association-index-v2',complete:associationDocuments.every(d=>d.association!==null&&d.association!==undefined),documentsObserved:associationDocuments.filter(d=>d.association!=null).length,stateCounts,memoryCounts,terminalStates,documentsWithHistoryReadback:associationDocuments.filter(d=>d.association?.historyReadback).length,documentsWithDurableReadback:associationDocuments.filter(d=>d.association?.terminalState==='readback-confirmed').length,reportedActualStoredKeys,storedObservedDistinctPerInstall,unattributedStoredKeys:reportedActualStoredKeys-storedObservedDistinctPerInstall,durableReadbackDistinctPerInstall:new Set(stored.map(r=>r.document+':'+r.memoryPairSHA)).size,contextConflictHeld,newDistinctPairs:new Set(associationEntries.map(r=>r.sourceSHA+':'+r.targetSHA)).size,newContextReviewInputs:associationEntries,automaticPromotion:false};
  const tm={...buildTypedTMProvenance(ledger),ledgerSHA,inputReceiptSHAs};
  const completionWork=buildCompletionWorkPlan({ledger,shards,associationReport,ledgerSHA,inputReceiptSHAs});
  // Materialize exact route-specific document batches for the existing
  // pipeline entry points. The full packet plan stays in this one artifact.
  const executorBatches=Object.fromEntries([...new Set(Object.values(completionWork.routes).map(x=>x.executor))].sort().map(executor=>{
   const b=selectCompletionExecutorPackets(completionWork,completionWork.planSHA,executor);
   return [executor,{documents:b.documents.length,pagePackets:b.documents.reduce((n,d)=>n+d.pages.length,0),contextBatches:b.contextBatches.length,batchSHA:sha(JSON.stringify(b))}];
  }));
  return {...result,defectLedger:{...common,status:'derived',ledgerSHA,summary:s,associationReport,completionReport:ledger.completionReport,completionWork,executorBatches,tmProvenance:{...tm,indexSHA:sha(JSON.stringify(tm))}}};
 }catch{
  // Do not print input values, parser text, stack traces, or caller strings.
  // Preserve the old aggregate diagnostic and fail the required job separately.
  return {...result,defectLedger:{...common,status:'refused-typed-ledger',ledgerSHA:null,summary:null,completionReport:{schema:'translation-completion-report-v1',status:'held-incomplete-evidence',completeTranslationAcceptance:false,sourceCoverageAcceptance:'unknown',semanticAcceptance:'unknown',visualAcceptance:'unknown',graphicAcceptance:'unknown',automaticPromotion:false}}};
 }
}
export const currentQARequiredSuccess=result=>result.completeActualPairedOutput===true&&result.telReadingRegression.complete===true&&result.defectLedger?.status==='derived';
