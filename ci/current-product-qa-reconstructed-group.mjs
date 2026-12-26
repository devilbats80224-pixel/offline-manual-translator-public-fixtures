// Whole reconstructed reading observation only. Never invent individual targets,
// semantic approval, TM or physical replacement from a separate reading card.
import {createHash} from 'node:crypto';
import {reconstructedGroupPins} from './current-product-qa-reconstructed-group-pins.mjs';
const sha=x=>createHash('sha256').update(x).digest('hex'),hash=x=>sha(JSON.stringify(x)),same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const hex=x=>typeof x==='string'&&/^[a-f0-9]{64}$/u.test(x);
const keys=x=>x&&Object.getPrototypeOf(x)===Object.prototype&&Object.keys(x).length===2&&typeof x.source==='string'&&typeof x.target==='string'&&x.source.length<=4096&&x.target.length<=4096;
const expected=new Set(reconstructedGroupPins.map(p=>hash(p)));
export function projectReconstructedGroups({edition,page,p,pair,before,after,ownershipForPage}){
 try{
  const a=before?.adjacent,b=after?.adjacent;
  if(!Array.isArray(a)||!Array.isArray(b)||a.length>32||!a.every(keys)||!b.every(keys)||!same(a,b)||typeof ownershipForPage!=='function')return [];
  const units=p.sourceSection?.units,owners=ownershipForPage(p.sourceSection)?.rows;
  if(p.sourceSection?.p!==page||p.sourceSection.view?.rotation!==0||!Array.isArray(units)||!Array.isArray(owners)||!Array.isArray(p.logicalSourceProofs))return [];
  const rows=[];
  for(const pin of reconstructedGroupPins){
   const [ed,pg,first,sourceSHA,targetSHA,members]=pin;
   if(ed!==edition||pg!==page)continue;
   const hits=a.filter(x=>sha(x.source)===sourceSHA&&sha(x.target)===targetSHA);
   if(hits.length!==1||a.filter(x=>sha(x.source)===sourceSHA).length!==1)continue;
   const parts=[],indices=[];let corrected=0,valid=true;
   for(const [i,m] of members.entries()){
    const [ordinal,originalSHA,logicalSHA,geometrySHA]=m,u=units[ordinal],o=owners[ordinal];
    if(ordinal!==first+i||!u||u.orig!==u.text||sha(u.orig)!==originalSHA||o?.role!=='native-extraction-source-items-only'||o.sourceSHA!==originalSHA||o.geometrySHA!==geometrySHA||!Array.isArray(o.indices)||!o.indices.length||o.indices.some(n=>!Number.isSafeInteger(n)||n<0)||o.indices.some((n,k)=>k>0&&n<=o.indices[k-1]||k===0&&indices.length&&n<=indices.at(-1))||pair?.source?.[ordinal]!==u.orig||pair?.target?.[ordinal]!==u.orig){valid=false;break;}
    indices.push(...o.indices);let source=u.orig;
    if(originalSHA!==logicalSHA){
     const proofs=p.logicalSourceProofs.filter(q=>q.ordinal===ordinal+1&&q.kind==='damaged-ligature'&&q.originalSource===u.orig&&sha(q.source)===logicalSHA&&Array.isArray(q.rawIndices)&&q.rawIndices.length&&q.rawIndices.every(n=>o.indices.includes(n)));
     if(proofs.length!==1){valid=false;break;}source=proofs[0].source;corrected++;
    }
    if(sha(source)!==logicalSHA||source.includes('\ufffd')){valid=false;break;}parts.push(source);
   }
   if(!valid||!corrected||parts.join(' ')!==hits[0].source)continue;
   const row={page,first,sourceSHA,targetSHA,members,sourceNativeSHA:hash(p.items),sourceGeometrySHA:sha(p.geometry),pinSHA:hash(pin),state:'bundled-reconstructed-group-visible',physical:'original-body-retained',semanticAcceptance:'unknown',placementAcceptance:'unknown',automaticPromotion:false};
   rows.push({...row,proofSHA:hash([edition,row])});
  }
  // Multiple exact cards may not claim the same physical member.
  return rows.filter(r=>rows.every(x=>x===r||!r.members.some(m=>x.members.some(n=>n[0]===m[0]))));
 }catch{return [];}
}
export function validateReconstructedGroups(groups,d){
 try{
  if(!Array.isArray(groups)||groups.length>reconstructedGroupPins.length)return false;
  const seen=new Set();return groups.every(r=>{
   const {proofSHA,...raw}=r;
   const pin=[d.sourceSha,r.page,r.first,r.sourceSHA,r.targetSHA,r.members];
   if(Object.keys(r).length!==14||!expected.has(hash(pin))||r.pinSHA!==hash(pin)||proofSHA!==hash([d.sourceSha,raw])||r.state!=='bundled-reconstructed-group-visible'||r.physical!=='original-body-retained'||r.semanticAcceptance!=='unknown'||r.placementAcceptance!=='unknown'||r.automaticPromotion!==false)return false;
   const p=d.pagesObserved[r.page-1];if(p?.sourceNativeSHA!==r.sourceNativeSHA||p?.sourceGeometrySHA!==r.sourceGeometrySHA)return false;
   return r.members.every(m=>{const k=r.page+':'+m[0];if(seen.has(k))return false;seen.add(k);const rows=p.rows?.filter(x=>x.kind==='body'&&x.ordinal===m[0]+1);return rows?.length===1&&rows[0].sourceSHA===m[1]&&rows[0].targetSHA===m[1]&&hex(rows[0].sourceAnchorSHA);});
  });
 }catch{return false;}
}
