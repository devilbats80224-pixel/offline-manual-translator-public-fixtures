// Source-bound observation of the existing logical-reading card only. The
// shipped card lacks original ordinal, current epoch and draft provenance;
// it cannot prove owner approval, held-owner vs other hold, or stale absence.
import {createHash} from 'node:crypto';
import {projectReconstructedGroups,validateReconstructedGroups} from './current-product-qa-reconstructed-group.mjs';
import {independentLogicalRole,projectReviewedLogicalRole,validateReviewedLogicalRole} from './current-product-qa-native-logical-role.mjs';
const sha=x=>createHash('sha256').update(x).digest('hex'),hash=x=>sha(JSON.stringify(x));
const hex=x=>typeof x==='string'&&/^[a-f0-9]{64}$/u.test(x);
const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const kinds=['damaged-ligature','overprint','multi-clip','split-clip'];
const states=['reading-screened-visible-origin-unknown','bundled-role-reviewed','manufacturer-literal-visible','incomplete-context-visible','reading-held-visible-origin-unknown','not-rendered-reason-unknown','observation-unbound'];
// Existing exact source helper results come from the very same original
// page/list read as the native source census. Never accept DOM text alone.
export function projectNativeLogical({edition,sourcePages,body,observed,saved,screen,maintenance=false,ownershipForPage}){
 const rows=[],pages=[],reconstructedGroups=[];let reconstructedObserved=false;
 for(const [i,p] of sourcePages.entries()){
  const page=i+1,pair=body[page],proofs=p.logicalSourceProofs;
  if(!Array.isArray(proofs)||!Number.isSafeInteger(p.logicalCandidateCount)||p.logicalCandidateCount<proofs.length)throw Error('logical source inventory');
  pages.push({page,structuralCandidates:p.logicalCandidateCount,independentlyProved:proofs.length,unproved:p.logicalCandidateCount-proofs.length});
  const before=observed?.[page],after=saved?.[page],withoutAdjacent=x=>Object.fromEntries(Object.entries(x).filter(([k])=>k!=='adjacent')),stable=!!before&&!!after&&same(withoutAdjacent(before),withoutAdjacent(after));
  if(Array.isArray(before?.adjacent)&&Array.isArray(after?.adjacent)){reconstructedObserved=true;reconstructedGroups.push(...projectReconstructedGroups({edition,page,p,pair,before,after,ownershipForPage}));}
  const rendered=stable&&before.state==='rendered'&&typeof before.source==='string'&&typeof before.target==='string'&&before.source.length<=100000&&before.target.length<=100000;
  const source=rendered?before.source.split('\n'):[],target=rendered?before.target.split('\n'):[];
  // No positional join unless every observed logical source is unique,
  // independently re-proved and appears in exact original member order.
  const roleProofs=new Map(proofs.map(q=>[q,independentLogicalRole({edition,page,q,p,ownershipForPage})]));
  const matched=source.map(s=>proofs.filter(q=>q.source===s||roleProofs.get(q)?.source===s));
  const pairs=rendered&&source.length===target.length&&matched.every(m=>m.length===1)&&
   matched.every((m,k)=>!k||m[0].ordinal>matched[k-1][0].ordinal);
  for(const q of proofs){
   const exact=pair?.source?.[q.ordinal-1]===q.originalSource;
   const physical=exact&&pair?.target?.[q.ordinal-1]===q.originalSource?'original-body-retained':'body-unknown';
   let state='observation-unbound',targetSHA=null,reviewedRole=null;
   if(exact&&stable){
    if(before.state==='not-rendered')state='not-rendered-reason-unknown';
    else if(pairs){
     const k=matched.findIndex(x=>x[0]===q);
     if(k<0)state='not-rendered-reason-unknown';
     else {
      const t=target[k];
      const role=roleProofs.get(q);
      if(role&&source[k]===role.source&&(reviewedRole=projectReviewedLogicalRole({role,markers:before.attempts,target:t,physical,pair}))){state='bundled-role-reviewed';targetSHA=reviewedRole.targetSHA;}
      else if(t==='中文草稿待核對')state='reading-held-visible-origin-unknown';
      else if(q.kind==='multi-clip'&&t==='原文片段未完整；待完整上下文核對')state='incomplete-context-visible';
      else if(q.kind==='overprint'&&q.manufacturerSource===true&&t===q.source+'（已核對製造商原文；原位待核對）'){state='manufacturer-literal-visible';targetSHA=sha(q.source);}
      else if(q.kind==='damaged-ligature'&&(!role||source[k]===q.source)&&screen(q.source,t,{maintenance})===true){state='reading-screened-visible-origin-unknown';targetSHA=sha(t);}
     }
    }
   }
   const raw={page,ordinal:q.ordinal,kind:q.kind,manufacturerSource:q.manufacturerSource===true,sourceNativeSHA:hash(p.items),sourceGeometrySHA:sha(p.geometry),originalSourceSHA:sha(q.originalSource),sourceSHA:sha(q.source),rawIndices:q.rawIndices,operators:q.operators};
   rows.push({...raw,sourceProofSHA:hash([edition,raw]),targetSHA,state,physical,...(reviewedRole?{reviewedRole}:{}),semanticAcceptance:'unknown',placementAcceptance:'unknown',automaticPromotion:false});
  }
 }
 return {schema:'native-logical-observation-v1',edition,pages,rows,...(reconstructedObserved?{reconstructedGroups}:{}),indexSHA:hash(reconstructedObserved?[pages,rows,reconstructedGroups]:[pages,rows])};
}
export function validateNativeLogicalProjection(v,d){
 try{
 if(v?.schema!=='native-logical-observation-v1'||v.edition!==d.sourceSha||!Array.isArray(v.rows)||v.rows.length>2000||!Array.isArray(v.pages)||v.pages.length!==d.pages||v.indexSHA!==hash(Object.hasOwn(v,'reconstructedGroups')?[v.pages,v.rows,v.reconstructedGroups]:[v.pages,v.rows])||Object.keys(v).length!==(Object.hasOwn(v,'reconstructedGroups')?6:5)||Object.hasOwn(v,'reconstructedGroups')&&!validateReconstructedGroups(v.reconstructedGroups,d))return false;
 if(v.pages.some((p,i)=>Object.keys(p).length!==4||p.page!==i+1||![p.structuralCandidates,p.independentlyProved,p.unproved].every(n=>Number.isSafeInteger(n)&&n>=0)||p.structuralCandidates!==p.independentlyProved+p.unproved||p.independentlyProved!==v.rows.filter(r=>r.page===p.page).length))return false;
 const seen=new Set(),ints=a=>Array.isArray(a)&&a.length>0&&a.length<=256&&new Set(a).size===a.length&&a.every(n=>Number.isSafeInteger(n)&&n>=0);
 return v.rows.every(r=>{
  const {page,ordinal,kind,manufacturerSource,sourceNativeSHA,sourceGeometrySHA,originalSourceSHA,sourceSHA,rawIndices,operators,sourceProofSHA,targetSHA,state,physical,semanticAcceptance,placementAcceptance,automaticPromotion}=r;
  if(Object.keys(r).length!==(state==='bundled-role-reviewed'?18:17)||typeof manufacturerSource!=='boolean'||manufacturerSource&&kind!=='overprint'||!Number.isSafeInteger(page)||page<1||page>d.pages||!Number.isSafeInteger(ordinal)||ordinal<1||seen.has(page+':'+ordinal)||!kinds.includes(kind)||![sourceNativeSHA,sourceGeometrySHA,originalSourceSHA,sourceSHA,sourceProofSHA].every(hex)||sourceSHA===originalSourceSHA||!ints(rawIndices)||!ints(operators)||!states.includes(state)||!['original-body-retained','body-unknown'].includes(physical)||semanticAcceptance!=='unknown'||placementAcceptance!=='unknown'||automaticPromotion!==false)return false;
  seen.add(page+':'+ordinal);const p=d.pagesObserved[page-1],row=p?.rows?.find(r=>r.kind==='body'&&r.ordinal===ordinal);
  if(p?.sourceNativeSHA!==sourceNativeSHA||p?.sourceGeometrySHA!==sourceGeometrySHA||hash([v.edition,{page,ordinal,kind,manufacturerSource,sourceNativeSHA,sourceGeometrySHA,originalSourceSHA,sourceSHA,rawIndices,operators}])!==sourceProofSHA)return false;
  if(state!=='observation-unbound'&&row?.sourceSHA!==originalSourceSHA||physical==='original-body-retained'&&(row?.sourceSHA!==originalSourceSHA||row?.targetSHA!==originalSourceSHA))return false;
  if(state==='bundled-role-reviewed')return validateReviewedLogicalRole(r,d,p);
  if(Object.hasOwn(r,'reviewedRole'))return false;
  if(state==='manufacturer-literal-visible')return kind==='overprint'&&manufacturerSource&&targetSHA===sourceSHA;
  if(state==='reading-screened-visible-origin-unknown')return kind==='damaged-ligature'&&hex(targetSHA)&&targetSHA!==sourceSHA;
  if(state==='incomplete-context-visible'&&kind!=='multi-clip')return false;
  return targetSHA===null;
 });
 }catch{return false;}
}
