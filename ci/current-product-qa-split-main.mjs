// Independently reconstructed corrected logical source in the retained native
// page, never infer it from the DOM marker. Raw physical rows remain held.
import {createHash} from 'node:crypto';
import {nativeItemOwnershipForPage} from '../src/native-item-ownership.mjs';
import {reviewedReconstructedSingle,reviewedReconstructedGroup,currentReviewedReconstructedCatalogue} from '../src/reviewed-reconstructed-reading.mjs';
import {compatibleReviewedParagraphTerms} from '../src/source-semantic-group.mjs';
import {captureReviewedReconstructedTermIntent} from '../src/reconstructed-history-reading.mjs';
const sha=x=>createHash('sha256').update(x).digest('hex');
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
   if(!relation)return false;
   if(!compatibleReviewedParagraphTerms(terms,profile,source))relation=currentReviewedReconstructedCatalogue(relation,{doc,source,terms,current});
   if(!relation||relation.kind!=='bundled-reviewed-complete-reading'||relation.sourceOnly!==true||relation.paintAuthority!==false||relation.automaticStore!==false||relation.sourceSHA!==marker.sourceSHA||relation.targetSHA!==marker.targetSHA||sha(relation.text)!==marker.targetSHA||pair.projection.results[first.ordinal-1]!==relation.text||!intent()||current()!==true)return false;
  }
  return true;
 }catch{return false;}
}
