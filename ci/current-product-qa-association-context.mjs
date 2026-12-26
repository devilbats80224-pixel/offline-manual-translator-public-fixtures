import {readNativeReadingGroups} from './current-product-qa-native-reading-groups.mjs';
// Rebuild only source-derived current terms and native reading context in the
// independent hosted observer. Raw source/term text stays in process memory.
import {createHash} from 'node:crypto';
const H=x=>createHash('sha256').update(x).digest('hex');
const hash=x=>H(JSON.stringify(x));
const hex=x=>typeof x==='string'&&/^[a-f0-9]{64}$/u.test(x);
const ordered=m=>[...(m??[])].sort(([a],[b])=>a.localeCompare(b));
const termsStamp=r=>hash([ordered(r.terms),[...(r.conflicts??[])].sort(),[...(r.userKeys??[])].sort(),[...(r.terms?.canonicalConsumableKeys??[])].sort()]);
export function readAssociationTerms(){
 const profile=document.getElementById('profile'),termsElement=document.getElementById('terms'),network=document.getElementById('public-auto'),memory=document.getElementById('memory-enabled');
 if(!profile||!termsElement||!network||!memory||typeof network.checked!=='boolean'||typeof memory.checked!=='boolean')return null;
 return {preset:profile.value,terms:termsElement.value,publicAuto:network.checked,memoryEnabled:memory.checked};
}
// A projected row alone is not source authority. Rebind its exact span to
// original independently read PDF.js items, reject any shared/changed span,
// and retain every unclaimed original item in the contextual source order.
export function independentNativeAssociationPages({edition,pages,sourcePages,body,witnesses,exactNativeSpan}){
 if(!Array.isArray(pages)||pages.length!==sourcePages.length||witnesses.length!==pages.length||typeof exactNativeSpan!=='function')return null;
 const sections=[],bound=new Map(),readingGroups=new Map();
 for(const [i,p] of pages.entries()){
  const source=sourcePages[i],pair=body[i+1],native=source?.items;
  if(p.page!==i+1||!Array.isArray(native)||hash(native)!==p.sourceNativeSHA||H(source.geometry)!==p.sourceGeometrySHA||!Array.isArray(pair?.source)||!p.bodyPaired||p.omittedRows!==0||!p.observedPairIdentityComplete)return null;
  const rows=p.rows.filter(r=>r.kind==='body'),originalWitnesses=witnesses[i];
  if(!Array.isArray(originalWitnesses)||originalWitnesses.some(r=>!Number.isSafeInteger(r?.ordinal)||r.ordinal<1)||new Set(originalWitnesses.map(r=>r.ordinal)).size!==originalWitnesses.length)return null;
  const byOrdinal=new Map(originalWitnesses.map(r=>[r.ordinal,r.nativeWitness])),spans=[],count=new Map();
  if(rows.length!==pair.source.length)return null;
  for(const r of rows){
   const w=byOrdinal.get(r.ordinal),text=pair.source[r.ordinal-1];
   if(typeof text!=='string'||H(text)!==r.sourceSHA)return null;
   if(!w||!hex(r.sourceAnchorSHA)||hash(w)!==r.sourceAnchorSHA||!Number.isSafeInteger(w.start)||!Number.isSafeInteger(w.end)||w.start<0||w.end<w.start||w.end>=native.length)continue;
   const exact=exactNativeSpan(native,text);
   if(!exact||JSON.stringify(exact)!==JSON.stringify(w))continue;
   const members=native.slice(w.start,w.end+1);
   if(hash(members)!==w.itemsSha||hash(members.map(({x,y,w,h})=>[x,y,w,h]))!==hash(w.boxes))continue;
   spans.push({r,w,text});for(let n=w.start;n<=w.end;n++)count.set(n,(count.get(n)??0)+1);
  }
  const independentlyGrouped=readNativeReadingGroups(source.readingGroups,{edition,page:i+1,native,geometry:source.geometry,source:pair.source});
  // Add only independently verified contiguous original groups that do not
  // compete with existing exact spans. The same original-order replay keeps
  // EVERY unclaimed native item (including source outside displayed rows).
  if(independentlyGrouped?.groups.length){
   const entries=new Map(independentlyGrouped.groups.map(g=>[g.ordinal,g]));
   for(const r of rows){const g=entries.get(r.ordinal);if(!g||g.sourceSHA!==r.sourceSHA||r.sourceAnchorSHA!==null||spans.some(s=>s.r!==r&&g.memberIndices.some(n=>n>=s.w.start&&n<=s.w.end)))continue;
    const w={start:g.memberIndices[0],end:g.memberIndices.at(-1)};
    spans.push({r,w,text:pair.source[r.ordinal-1],group:g});for(const n of g.memberIndices)count.set(n,(count.get(n)??0)+1);
   }
  }
  const start=new Map();
  for(const s of spans)if(native.slice(s.w.start,s.w.end+1).every((_x,n)=>count.get(n+s.w.start)===1))start.set(s.w.start,s);
  const units=[];
  for(let n=0;n<native.length;n++){
   const s=start.get(n);
   if(s){if(s.group)readingGroups.set(i+1+':'+s.r.ordinal,s.group);bound.set(i+1+':'+s.r.ordinal,{p,r:s.r,index:units.length,anchor:s.group?.groupSHA??s.r.sourceAnchorSHA});units.push({text:s.text});n=s.w.end;}
   else {if(typeof native[n].text!=='string')return null;units.push({text:native[n].text});}
  }
  sections.push({p:i+1,units});
 }
 return {sections,bound,readingGroups};
}
export async function independentAssociationReproof({edition,pages,sourcePages,body,witnesses,snapshot,readers}){
 const unbound=()=>false;
 try{
  const actual=independentNativeAssociationPages({edition,pages,sourcePages,body,witnesses,exactNativeSpan:readers.exactNativeSpan});
  if(!actual)return {scope:null,profile:null,verifyReusable:unbound};
  const held={scope:null,profile:null,verifyReusable:unbound,readingGroups:actual.readingGroups};
  if(snapshot?.preset!=='auto'||snapshot.terms!==readers.defaultTerms('auto')||snapshot.publicAuto!==false||snapshot.memoryEnabled!==true)return held;
  const sections=actual.sections,bodySections=pages.map((p,i)=>({p:i+1,units:body[i+1].source.map(text=>({text}))}));
  const scope=readers.detectAutomaticMemoryScope(sections),profile=readers.detectDocumentProfile(sections);
  if(scope!==readers.detectAutomaticMemoryScope(bodySections)||profile!==readers.detectDocumentProfile(bodySections))return held;
  // Fresh offline fixture has no external catalogue data or custom user terms.
  // Reconstruct both independent original context and the displayed source,
  // and refuse if their fully resolved term sets or authority context differ.
  const resolve=s=>{
   const catalogue=readers.applyCatalogFacts(readers.deriveConsumableTerms(s),s,[]);
   for(const [k,v] of readers.applyCorroboratedPublicTerms(edition,s,[],[]))if(!catalogue.has(k)&&!catalogue.conflicts.has(k))catalogue.set(k,v);
   return readers.resolveScopedLexicalTerms({defaults:readers.parseGlossary(readers.defaultTerms(profile)),current:readers.parseGlossary(readers.defaultTerms(profile)),catalogue,reviewed:readers.reviewedCorpusTerms(s,edition),reviewedAuthoritative:!!readers.verifiedPublicSource(edition)});
  };
  const termResolution=resolve(sections),termSHA=termsStamp(termResolution);
  if(termSHA!==termsStamp(resolve(bodySections)))return held;
  const identity=await readers.identifyReviewedPdf(sourcePages.map(p=>{const [view,rotate]=JSON.parse(p.geometry);return readers.normalizeSourcePage({view,rotate,items:p.items.map(x=>({str:x.text}))});}));
  const chamber=profile==='fab'?readers.detectDocumentChamber(sections,profile)?.scope??null:null;
  if(chamber!==(profile==='fab'?readers.detectDocumentChamber(bodySections,profile)?.scope??null:null))return held;
  const cassette=readers.cassetteFeedProcedureContext(sections,identity);
  if(hash(cassette)!==hash(readers.cassetteFeedProcedureContext(bodySections,identity)))return held;
  const lines=sections.map(s=>s.units.map(u=>u.text)),documentLines=lines.slice(0,2).flat();
  return {scope,profile,readingGroups:actual.readingGroups,
   // Exact independent original/terms already reconstructed for existing
   // association checks. Ask the same established deterministic renderer
   // once for a genuine unresolved original row; inference remains denied.
   resolveResidual:async(source,target,page,ordinal)=>{
    const owner=actual.bound.get(page+':'+ordinal);let attempts=0;
    const held=()=>({state:'deterministic-held',attempts,candidateTargetSHA:null,contextSHA:null});
    try{
     if(!owner||!scope||!hex(owner.r.sourceAnchorSHA)||owner.r.sourceSHA!==H(source)||owner.r.targetSHA!==H(target)||lines[page-1][owner.index]!==source)return held();
     if(typeof readers.renderText!=='function'||typeof readers.verifySavedProcedure!=='function'||typeof readers.translationIssues!=='function'||typeof readers.printedNumericInvariant!=='function'||typeof readers.admitsDomainSentence!=='function')return held();
     const adjacent=offset=>lines[page-1+offset]?{page:page+offset,lines:lines[page-1+offset]}:null;
     const ctx={documentScope:scope,documentDigest:edition,sourcePage:page,sourceOrdinal:owner.index,nativePageLines:lines[page-1],nativeAdjacentPageLines:{prev:adjacent(-1),next:adjacent(1)},nativeDocumentLines:documentLines,maintenanceContext:readers.maintenanceContext(lines[page-1]),documentMaintenanceContext:readers.maintenanceContext(documentLines),chamberScope:chamber,cassetteFeedContext:cassette,allowSentenceRetry:false,allowInstructionRetry:false};
     const draft=await readers.renderText(source,termResolution.terms,()=>{attempts++;throw Error('completion source reproof cannot invoke inference');},ctx);
     if(attempts||draft?.verifiedProcedure!==true||draft.review||draft.issue||draft.untranslated||draft.pageBoundRecovery||draft.sourceOnlyCandidate||typeof draft.text!=='string'||draft.text===source||!readers.admitsDomainSentence(source,draft.text)||!readers.printedNumericInvariant(source,draft.text).exact||!readers.printedNumericInvariant(source,draft.text).rawOrderMatch||readers.translationIssues(source,draft.text,true).length||await readers.verifySavedProcedure(source,draft.text,termResolution.terms,ctx)!==true)return held();
     return {state:draft.text===target?'same-current-reading':'existing-approved-reading-available',attempts,candidateTargetSHA:H(draft.text),contextSHA:hash(['completion-deterministic-context-v1',edition,page,ordinal,owner.anchor,owner.p.sourceNativeSHA,owner.p.sourceGeometrySHA,hash(lines[page-1]),hash(ctx.nativeAdjacentPageLines),hash(documentLines),termSHA,scope,profile])};
    }catch{return held();}
   },verifyReusable:async(source,target,claimedScope,page,ordinal)=>{
   const owner=actual.bound.get(page+':'+ordinal);
   if(!owner||claimedScope!==scope||!scope||owner.r.sourceSHA!==H(source)||owner.r.targetSHA!==H(target)||lines[page-1][owner.index]!==source||!readers.automaticReuseSourceEligible(scope,source))return false;
   const adjacent=offset=>lines[page-1+offset]?{page:page+offset,lines:lines[page-1+offset]}:null;
   const context={documentScope:scope,documentDigest:edition,sourcePage:page,nativePageLines:lines[page-1],nativeAdjacentPageLines:{prev:adjacent(-1),next:adjacent(1)},nativeDocumentLines:documentLines,maintenanceContext:readers.maintenanceContext(lines[page-1]),documentMaintenanceContext:readers.maintenanceContext(documentLines),chamberScope:chamber,cassetteFeedContext:cassette};
   // Existing verifier independently requires current-context AND bundled
   // context-free deterministic agreement, and throws if inference invoked.
   if(await readers.verifyAutomaticRelation(source,target,termResolution.terms,context)!==true)return false;
   const nativePageLinesSHA=hash(lines[page-1]),adjacentPageLinesSHA=hash(context.nativeAdjacentPageLines),documentLinesSHA=hash(documentLines);
   return {termsSHA:termSHA,nativePageLinesSHA,adjacentPageLinesSHA,documentLinesSHA,profile,contextSHA:hash(['independent-native-reusable-context-v1',edition,page,ordinal,owner.anchor,owner.p.sourceNativeSHA,owner.p.sourceGeometrySHA,nativePageLinesSHA,adjacentPageLinesSHA,documentLinesSHA,termSHA,scope,profile])};
  }};
 }catch{return {scope:null,profile:null,verifyReusable:unbound};}
}
