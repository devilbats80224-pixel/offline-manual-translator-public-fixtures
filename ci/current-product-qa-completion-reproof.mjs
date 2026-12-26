// Existing exact source/context executor: bounded deterministic approved
// reading reproof only. No raw source/target in receipt and no provider call,
// memory import, or paint authority.
import {createHash} from 'node:crypto';
const hash=x=>createHash('sha256').update(JSON.stringify(x)).digest('hex'),H=x=>createHash('sha256').update(x).digest('hex');
const hex=x=>typeof x==='string'&&/^[a-f0-9]{64}$/u.test(x);
const categories=new Set(['definiteTextUntranslated','partialEnglishLeft','noChineseBound','emptyBound','qualityFlag']);
function selectedRows(p){
 if(p.schema!=='actual-current-page-qa-projection-v1'||!p.bodyPaired||!p.observedPairIdentityComplete||p.omittedRows!==0||!Array.isArray(p.rows))return [];
 const owners=new Map();for(const r of p.rows)if(r.kind==='body'&&hex(r.sourceAnchorSHA))owners.set(r.sourceAnchorSHA,(owners.get(r.sourceAnchorSHA)??0)+1);
 return p.rows.filter(r=>r.kind==='body'&&categories.has(r.category)&&owners.get(r.sourceAnchorSHA)===1);
}
function knownGroups(paragraphs,logical){
 const keys=new Set();
 for(const g of paragraphs?.rows??[])if(g.status==='whole-reading-screened'&&g.physicalMemberState==='all-original'&&hex(g.targetSHA))for(const m of g.members)if(hex(m.sourceSHA)&&hex(m.proof?.groupSHA))keys.add([m.page,m.ordinal,m.sourceSHA].join(':'));
 for(const g of logical?.rows??[])if(['reading-screened-visible-origin-unknown','bundled-role-reviewed','manufacturer-literal-visible'].includes(g.state)&&g.physical==='original-body-retained'&&hex(g.targetSHA)&&hex(g.sourceProofSHA))keys.add([g.page,g.ordinal,g.originalSourceSHA].join(':'));
 return keys;
}
export async function reproveCompletionResiduals({edition,pages,body,context,paragraphs,logical}){
 const rows=[],grouped=knownGroups(paragraphs,logical);
 for(const p of pages)for(const r of selectedRows(p)){
  const base={page:p.page,ordinal:r.ordinal,sourceSHA:r.sourceSHA,priorTargetSHA:r.targetSHA,sourceNativeSHA:p.sourceNativeSHA,sourceGeometrySHA:p.sourceGeometrySHA,nativeAnchorSHA:r.sourceAnchorSHA};
  let proof={state:'source-context-held',attempts:0,candidateTargetSHA:null,contextSHA:null};
  const s=body[p.page]?.source?.[r.ordinal-1],t=body[p.page]?.target?.[r.ordinal-1];
  if(grouped.has([p.page,r.ordinal,r.sourceSHA].join(':')))proof={...proof,state:'whole-reading-already-observed'};
  else if(typeof s==='string'&&typeof t==='string'&&H(s)===r.sourceSHA&&H(t)===r.targetSHA&&typeof context?.resolveResidual==='function'){
   try{proof=await context.resolveResidual(s,t,p.page,r.ordinal);}catch{}
  }
  if(!['source-context-held','whole-reading-already-observed','deterministic-held','existing-approved-reading-available','same-current-reading'].includes(proof?.state)||!Number.isSafeInteger(proof.attempts)||proof.attempts<0||proof.attempts>16||(['existing-approved-reading-available','same-current-reading'].includes(proof.state)?!hex(proof.candidateTargetSHA)||!hex(proof.contextSHA)||proof.attempts!==0:proof.candidateTargetSHA!==null||proof.contextSHA!==null))proof={state:'source-context-held',attempts:0,candidateTargetSHA:null,contextSHA:null};
  rows.push({...base,state:proof.state,blockedProviderAttempts:proof.attempts,candidateTargetSHA:proof.candidateTargetSHA,contextSHA:proof.contextSHA});
 }
 return {schema:'actual-current-residual-deterministic-reproof-v1',edition,rows,indexSHA:hash(rows),modelCalls:0,automaticPromotion:false};
}
export function validateCompletionResiduals(v,d){
 try{
  if(v?.schema!=='actual-current-residual-deterministic-reproof-v1'||Object.keys(v).length!==6||v.edition!==d.sourceSha||v.modelCalls!==0||v.automaticPromotion!==false||!Array.isArray(v.rows)||v.indexSHA!==hash(v.rows))return false;
  const expected=d.pagesObserved.flatMap(p=>selectedRows(p).map(r=>({p,r}))),groups=knownGroups(d.nativeParagraphs,d.nativeLogical);
  if(v.rows.length!==expected.length)return false;
  return expected.every(({p,r},i)=>{
   const q=v.rows[i],state=q?.state,known=groups.has([p.page,r.ordinal,r.sourceSHA].join(':')),candidate=['existing-approved-reading-available','same-current-reading'].includes(state);
   return q&&Object.keys(q).length===11&&q.page===p.page&&q.ordinal===r.ordinal&&q.sourceSHA===r.sourceSHA&&q.priorTargetSHA===r.targetSHA&&q.nativeAnchorSHA===r.sourceAnchorSHA&&q.sourceNativeSHA===p.sourceNativeSHA&&q.sourceGeometrySHA===p.sourceGeometrySHA&&Number.isSafeInteger(q.blockedProviderAttempts)&&q.blockedProviderAttempts>=0&&q.blockedProviderAttempts<=16&&
    (known?state==='whole-reading-already-observed':candidate||['source-context-held','deterministic-held'].includes(state))&&
    (candidate?hex(q.candidateTargetSHA)&&q.candidateTargetSHA!==q.sourceSHA&&hex(q.contextSHA)&&q.blockedProviderAttempts===0&&(state==='same-current-reading'?q.candidateTargetSHA===q.priorTargetSHA:q.candidateTargetSHA!==q.priorTargetSHA):q.candidateTargetSHA===null&&q.contextSHA===null);
  });
 }catch{return false;}
}
