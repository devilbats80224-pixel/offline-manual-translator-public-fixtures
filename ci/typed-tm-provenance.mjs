// Diagnostic index over the freshly derived, hash-pinned typed ledger.
// This is an intake list for an independent source/context review engine, not
// its approval registry. Hashes cannot restore source text or prove meaning.
import {createHash} from 'node:crypto';
import {matchesReviewedTelNativeReading} from './current-product-qa-aggregate.mjs';
const sha=x=>createHash('sha256').update(JSON.stringify(x)).digest('hex');
const hex=x=>typeof x==='string'&&/^[a-f0-9]{64}$/.test(x);
const need=(v,s)=>{if(!v)throw Error(s);};
const inc=(o,k)=>o[k]=(o[k]??0)+1;
const ordered=o=>Object.fromEntries(Object.entries(o).sort(([a],[b])=>a.localeCompare(b)));
export function buildTypedTMProvenance(ledger){
 need(ledger?.schema==='typed-defect-ledger-v1'&&ledger.automaticPromotion===false&&ledger.semanticAcceptance==='unknown','tm-ledger-scope');
 // The only explicit reviewed-reading evidence in this fixture is the
 // existing strict TEL source/target/anchor table, not caller-supplied
 // reviewed status. Its OCR fragments are not complete native prose.
 const groups=new Map(), reasons={}, samples={}, entries=[];
 let observations=0, nativeOccurrences=0, repeatedSourceGroups=0, conflictSourceGroups=0, repeatedPairGroups=0;
 for(const doc of ledger.documents)for(const page of doc.pages)for(const row of page.rows){
  if(row.nativeOwnerBound)nativeOccurrences++;
  for(const o of row.observations){
   observations++;
   need(hex(o.sourceSHA)&&hex(o.targetSHA)&&hex(doc.edition)&&hex(page.sourceNativeSHA)&&hex(page.sourceGeometrySHA),'tm-pair-digest');
   const locator={document:doc.id,edition:doc.edition,page:page.page,ordinal:o.ordinal,kind:row.kind,sourceSHA:o.sourceSHA,targetSHA:o.targetSHA,nativeAnchorSHA:row.sourceAnchorSHA,sourceNativeSHA:page.sourceNativeSHA,sourceGeometrySHA:page.sourceGeometrySHA};
   let reason;
   const relation=o.procedureRelation===true;
   const reviewed=matchesReviewedTelNativeReading(locator);
   if(row.kind!=='body')reason='ocr-or-fragment-context-required';
   else if(!row.nativeOwnerBound||!hex(row.sourceAnchorSHA))reason='native-owner-unproved';
   else if(row.sourceStage==='conflict'||row.observations.length!==1)reason='physical-occurrence-ambiguous';
   else if(page.omittedRows!==0||page.firstPageStage==='source-pair-incomplete')reason='page-pair-incomplete';
   else if(o.category==='approvedLiteral'&&row.targetStage==='protected-literal')reason='protected-literal-no-translation-memory';
   else if(o.sourceSHA===o.targetSHA)reason='unchanged-source-review';
   else if(o.qaFlags.length!==0||o.category==='qualityFlag')reason='quality-review-required';
   else if(o.category!=='chineseScreenClear')reason='complete-reading-unproved';
   else if(reviewed)reason='explicit-reviewed-reading-reproof-required';
   else if(relation)reason='verified-relation-reproof-required';
   else reason='screen-clear-only-review-required';
   const group=groups.get(o.sourceSHA)??{targets:new Set(),members:[]};
   // Even unresolved observations can differ from a verified pair. Preserve
   // the conflict instead of electing a majority or silently choosing one.
   group.targets.add(o.targetSHA);group.members.push({locator,reason,relation,reviewed});groups.set(o.sourceSHA,group);
  }
 }
 for(const [sourceSHA,g] of groups){
  if(g.members.length>1)repeatedSourceGroups++;
  if(g.targets.size>1)conflictSourceGroups++;
  else if(g.members.length>1)repeatedPairGroups++;
  for(const {locator,reason,relation,reviewed} of g.members){
   const candidate=['explicit-reviewed-reading-reproof-required','verified-relation-reproof-required'].includes(reason);
   const disposition=candidate&&g.targets.size>1?'same-source-different-target-review':reason;
   inc(reasons,disposition);
   if(!samples[disposition])samples[disposition]=[];
   if(samples[disposition].length<5)samples[disposition].push(locator);
   if(!candidate||g.targets.size>1)continue;
   const {edition,page,sourceNativeSHA,sourceGeometrySHA,ordinal,nativeAnchorSHA}=locator;
   entries.push({...locator,occurrenceSHA:sha([edition,page,sourceNativeSHA,sourceGeometrySHA,ordinal,nativeAnchorSHA]),authority:reason,
    observedVerifiedRelation:relation,observedExplicitReviewedReading:reviewed,semanticContextSHA:null,profile:null,scope:null,role:'native-body-reading',state:'source-only',automaticPromotion:false});
  }
 }
 entries.sort((a,b)=>a.document.localeCompare(b.document)||a.page-b.page||a.ordinal-b.ordinal);
 need(observations===ledger.summary.rows&&nativeOccurrences===ledger.summary.physicalOwnerKeys&&Object.values(reasons).reduce((a,b)=>a+b,0)===observations,'tm-provenance-census');
 need(new Set(entries.map(x=>x.occurrenceSHA)).size===entries.length,'tm-provenance-duplicate');
 const summary={observations,nativeOccurrences,uniqueSourceDigests:groups.size,repeatedSourceGroups,conflictSourceGroups,repeatedPairGroups,scopedReproofInputs:entries.length,explicitReviewedReadingReproofInputs:entries.filter(r=>r.observedExplicitReviewedReading).length,verifiedRelationReproofInputs:entries.filter(r=>r.observedVerifiedRelation).length,semanticContextVerifiedInputs:0,automaticMemoryEligible:0,reasons:ordered(reasons),sampleLocators:ordered(samples)};
 return {schema:'typed-tm-provenance-v1',run:ledger.run,attempt:ledger.attempt,publicCommit:ledger.publicCommit,packageSha:ledger.packageSha,manifestSha:ledger.manifestSha,fixtureCheckoutSHA:ledger.fixtureCheckoutSHA,prHeadSHA:ledger.prHeadSHA,prBaseSHA:ledger.prBaseSHA,summary,entries,semanticAcceptance:'unknown',visualAcceptance:'unknown',automaticPromotion:false,requiresIndependentSourceContextAndReview:true};
}
