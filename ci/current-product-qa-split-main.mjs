// Independently reconstructed corrected logical source in the retained native
// page, never infer it from the DOM marker. Raw physical rows remain held.
import {createHash} from 'node:crypto';
import {nativeItemOwnershipForPage} from '../src/native-item-ownership.mjs';
import {reviewedReconstructedSingle,reviewedReconstructedGroup,currentReviewedReconstructedCatalogue,reviewedReconstructedSingleTargetCompatible} from '../src/reviewed-reconstructed-reading.mjs';
import {compatibleReviewedParagraphTerms} from '../src/source-semantic-group.mjs';
import {captureReviewedReconstructedTermIntent} from '../src/reconstructed-history-reading.mjs';
import {captureScopedLexicalResultCurrent} from '../src/scoped-lexical-resolution.mjs';
import technicalPhrases from '../src/public-technical-phrase-pack.json' with {type:'json'};
const sha=x=>createHash('sha256').update(x).digest('hex');
// Independent fixture proof: derive the whole exact original page seal from
// retained native rows, not the app's private relation/DOM marker.
function comparisonCaptionRelation({doc,section,pair,owner,page,members,source,terms,profile,current,blocked,marker}){
 if(members.length!==1||!['Before','After'].includes(source)||section.view?.rotation!==0)return null;
 const lexicalCurrent=captureScopedLexicalResultCurrent(terms);if(!lexicalCurrent?.())return null;
 const snapshotTerms=new Map(Map.prototype.entries.call(terms));
 const target=source==='Before'?'之前':'之後',m=members[0],i=m.ordinal,units=section.units,mateIndex=i+(source==='Before'?1:-1),u=units[i],mate=units[mateIndex],other=source==='Before'?'After':'Before';
 const pin=technicalPhrases.filter(g=>g.edition===doc.fileDigest&&g.page===page&&g.pageCount===doc.sections.length&&g.rotation===0&&g.rows?.length===1&&g.rows[0].index===i&&g.rows[0].sourceSHA===m.sourceSHA&&g.rows[0].target===target&&g.rows[0].targetSHA===sha(target));
 if(pin.length!==1||!reviewedReconstructedSingleTargetCompatible({edition:doc.fileDigest,page,ordinal:i,originalSourceSHA:m.sourceSHA,source,targetSHA:sha(target)}))return null;
 if(!mate||mate.text!==other||mate.orig!==other||pair.source[mateIndex]!==other||units.filter(v=>v.orig===u.orig).length!==1||units.filter(v=>v.orig===other).length!==1||units.some(v=>v!==u&&v.orig===source)||blocked(other))return null;
 const a=owner.rows[i],b=owner.rows[mateIndex];
 if(a?.role!=='native-extraction-source-items-only'||b?.role!=='native-extraction-source-items-only'||a.sourceSHA!==m.sourceSHA||b.sourceSHA!==sha(other)||!a.indices.length||!b.indices.length||a.indices.some(n=>b.indices.includes(n)))return null;
 const left=source==='Before'?u:mate,right=source==='Before'?mate:u;
 if(left.boxes?.length!==1||right.boxes?.length!==1)return null;
 const l=left.boxes[0],r=right.boxes[0],h=Math.min(l.h,r.h),gap=r.x-l.x-l.w;
 if(![l,r].every(q=>['x','y','w','h'].every(k=>Number.isFinite(q[k]))&&q.w>0&&q.h>0)||Math.max(l.h,r.h)>h*1.25||Math.abs(l.y-r.y)>h*.25||gap<Math.max(l.w,r.w)||gap>h*64)return null;
 if(!Array.isArray(units)||units.length>1500)return null;
 const pageSeal=()=>{
  const values=[];
  for(const row of units){
   if(typeof row.text!=='string'||row.text.length>2000||!Array.isArray(row.boxes)||!row.boxes.length||row.boxes.length>8)return null;
   const boxes=row.boxes.map(q=>[q.x,q.y,q.w,q.h]);
   if(boxes.some(v=>!v.every(n=>typeof n==='number'&&Number.isFinite(n)&&Math.abs(n)<=16384)||v[2]<=0||v[3]<=0))return null;
   values.push([row.text,boxes.map(v=>v.map(n=>Math.round(n*1000))),row.boxes.map(q=>q.noOverlay===true)]);
  }
  return sha(JSON.stringify(values));
 };
 const intent=captureReviewedReconstructedTermIntent(terms,other),ownerStamp=JSON.stringify([a,b]),mateSource=pair.source[mateIndex],rowSource=pair.source[i];
 const sealed=()=>{const now=nativeItemOwnershipForPage(section);return doc.sections[page-1]===section&&section.units===units&&units[i]===u&&units[mateIndex]===mate&&u.orig===rowSource&&u.text===rowSource&&mate.orig===mateSource&&mate.text===mateSource&&pair.source[i]===rowSource&&pair.source[mateIndex]===mateSource&&JSON.stringify([now?.rows?.[i],now?.rows?.[mateIndex]])===ownerStamp&&pageSeal()===pin[0].pageSHA&&intent?.()&&lexicalCurrent()&&marker.targetSHA===sha(target);};
 if(!compatibleReviewedParagraphTerms(snapshotTerms,profile,source)||!compatibleReviewedParagraphTerms(snapshotTerms,profile,other)||!sealed()||current()!==true||!sealed())return null;
 return {kind:'bundled-reviewed-comparison-caption',sourceOnly:true,paintAuthority:false,automaticStore:false,sourceSHA:sha(source),targetSHA:sha(target),text:target,current:sealed};
}
export function reproveSplitMainGroups({markers,body,doc,sourcePages,terms,profile,current,blocked}={}){
 try{
  if(!Array.isArray(markers)||typeof current!=='function'||typeof blocked!=='function'||current()!==true)return false;
  for(const marker of markers){
   const first=marker.members[0],page=first.page,p=sourcePages[page-1],section=doc.sections[page-1],pair=body[page],owner=nativeItemOwnershipForPage(section);
   if(!p||p.sourceSection!==section||!owner||!pair||!Array.isArray(p.logicalSourceProofs))return false;
   const members=[],parts=[];let damaged=0;
   for(const m of marker.members){
    const i=m.ordinal-1,u=section.units[i],o=owner.rows[i],source=pair.source[i],candidates=p.logicalSourceProofs.filter(x=>x.ordinal===m.ordinal);
    if(m.page!==page||!u||u.orig!==source||u.text!==source||pair.target[i]!==source||sha(source)!==m.originalSourceSHA||o?.role!=='native-extraction-source-items-only'||o.sourceSHA!==m.originalSourceSHA||blocked(source))return false;
    let logical=source;
    if(m.originalSourceSHA!==m.logicalSourceSHA){
     const q=candidates.length===1?candidates[0]:null;
     if(!q||q.kind!=='damaged-ligature'||q.originalSource!==source||typeof q.source!=='string'||q.source.includes('�')||sha(q.source)!==m.logicalSourceSHA||!Array.isArray(q.rawIndices)||!q.rawIndices.length||q.rawIndices.some(n=>!o.indices.includes(n))||!Array.isArray(q.operators)||!q.operators.length||blocked(q.source))return false;
     logical=q.source;damaged++;
    }else if(source.includes('�')||candidates.length)return false;
    parts.push(logical);members.push({page,ordinal:i,sourceSHA:m.originalSourceSHA,logicalSourceSHA:m.logicalSourceSHA,geometrySHA:o.geometrySHA});
   }
   const source=parts.join(' '),intent=captureReviewedReconstructedTermIntent(terms,source);
   if(!damaged||sha(source)!==marker.sourceSHA||!intent?.()||blocked(source)||current()!==true)return false;
   let relation=members.length===1?reviewedReconstructedSingle({edition:doc.fileDigest,page,ordinal:members[0].ordinal,originalSourceSHA:members[0].sourceSHA,source}):reviewedReconstructedGroup({edition:doc.fileDigest,page,first:members[0].ordinal,group:{source,members}});
   if(!relation)relation=comparisonCaptionRelation({doc,section,pair,owner,page,members,source,terms,profile,current,blocked,marker});
   if(!relation)return false;
   if(relation.kind!=='bundled-reviewed-comparison-caption'&&!compatibleReviewedParagraphTerms(terms,profile,source))relation=currentReviewedReconstructedCatalogue(relation,{doc,source,terms,current});
   if(!relation||!['bundled-reviewed-complete-reading','bundled-reviewed-comparison-caption'].includes(relation.kind)||relation.sourceOnly!==true||relation.paintAuthority!==false||relation.automaticStore!==false||relation.sourceSHA!==marker.sourceSHA||relation.targetSHA!==marker.targetSHA||sha(relation.text)!==marker.targetSHA||pair.projection.results[first.ordinal-1]!==relation.text||!intent()||current()!==true||relation.kind==='bundled-reviewed-comparison-caption'&&relation.current()!==true)return false;
  }
  return true;
 }catch{return false;}
}
