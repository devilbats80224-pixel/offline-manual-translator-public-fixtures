// Independent original-source role check, separate from placement or TM.
// Marker owner hash is opaque realm-specific identity; we reprove stable
// native member/geometry/indices independently instead of comparing font aliases.
import {createHash} from 'node:crypto';
import {nativeLogicalRolePins} from './current-product-qa-native-logical-role-pins.mjs';
const sha=x=>createHash('sha256').update(x).digest('hex'),hash=x=>sha(JSON.stringify(x)),same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const hex=x=>typeof x==='string'&&/^[a-f0-9]{64}$/u.test(x);
const exact=(o,keys)=>o&&Object.getPrototypeOf(o)===Object.prototype&&Reflect.ownKeys(o).length===keys.length&&keys.every(k=>Object.hasOwn(Object.getOwnPropertyDescriptor(o,k)??{},'value'));
const box=b=>[b.x,b.y,b.w,b.h,b.noOverlay===true];
const pins=new Map(nativeLogicalRolePins.map(p=>[[p.edition,p.page,p.ordinal].join(':'),p]));
const markerKeys=['state','edition','page','ordinal','ownerSHA','originalSourceSHA','logicalSourceSHA'];
export function independentLogicalRole({edition,page,q,p,ownershipForPage}){
 try{
  const pin=pins.get([edition,page,q.ordinal].join(':')),section=p.sourceSection;
  if(!pin||q.kind!=='damaged-ligature'||typeof ownershipForPage!=='function'||section?.p!==page||section.view?.rotation!==0||hash(p.items)!==pin.sourceNativeSHA||sha(p.geometry)!==pin.sourceGeometrySHA)return null;
  const raw={page,ordinal:q.ordinal,kind:q.kind,manufacturerSource:q.manufacturerSource===true,sourceNativeSHA:hash(p.items),sourceGeometrySHA:sha(p.geometry),originalSourceSHA:sha(q.originalSource),sourceSHA:sha(q.source),rawIndices:q.rawIndices,operators:q.operators};
  if(hash([edition,raw])!==pin.sourceProofSHA||raw.originalSourceSHA!==pin.members[0].originalSourceSHA||raw.sourceSHA!==pin.members[0].logicalSourceSHA)return null;
  const units=section.units,owners=ownershipForPage(section)?.rows;
  if(!owners||hash(units.map(u=>[u.text,u.boxes.map(b=>box(b).slice(0,4).map(n=>Math.round(n*1000))),u.boxes.map(b=>b.noOverlay===true)]))!==pin.pageSHA)return null;
  const parts=[],indices=[];
  for(const [i,m] of pin.members.entries()){
   const u=units[m.ordinal-1],owner=owners[m.ordinal-1];
   if(m.ordinal!==q.ordinal+i||!u||u.text!==u.orig||sha(u.orig)!==m.originalSourceSHA||owner?.role!=='native-extraction-source-items-only'||owner.sourceSHA!==m.originalSourceSHA||owner.geometrySHA!==m.geometrySHA||
      !same(owner.indices,m.rawIndices)||!same(u.boxes.map(box),m.boxes)||u.boxes.some(b=>b.noOverlay!==false)||owner.indices.some(n=>indices.length&&n<=indices.at(-1)))return null;
   indices.push(...owner.indices);const logical=i===0?q.source:u.orig;
   if(logical.includes('\ufffd')||sha(logical)!==m.logicalSourceSHA)return null;parts.push(logical);
  }
  if(q.rawIndices.some(n=>!pin.members[0].rawIndices.includes(n)))return null;
  const prev=units[q.ordinal-2],next=units[q.ordinal-1+pin.members.length],neighbors=[prev?sha(prev.orig):null,next?sha(next.orig):null],source=parts.join(' ');
  if(!same(neighbors,pin.neighbors)||sha(source)!==pin.sourceSHA)return null;
  return {pin,source};
 }catch{return null;}
}
export function projectReviewedLogicalRole({role,markers,target,physical,pair}){
 try{
  const {pin,source}=role??{};
  if(!pin||physical!=='original-body-retained'||typeof target!=='string'||sha(target)!==pin.targetSHA||
     pin.members.some(m=>typeof pair?.source?.[m.ordinal-1]!=='string'||sha(pair.source[m.ordinal-1])!==m.originalSourceSHA)||
     !Array.isArray(markers)||markers.length>2000||markers.some(m=>!exact(m,markerKeys)))return null;
  const hits=markers.filter(m=>m?.ordinal===pin.ordinal-1);
  if(hits.length!==1)return null;const m=hits[0];
  if(!exact(m,markerKeys)||m.state!=='bundled-role-reviewed'||m.edition!==pin.edition||m.page!==pin.page||m.originalSourceSHA!==pin.members[0].originalSourceSHA||m.logicalSourceSHA!==pin.members[0].logicalSourceSHA||!hex(m.ownerSHA))return null;
  return {role:pin.role,wholeSourceSHA:sha(source),memberSHA:hash(pin.members),pageSHA:pin.pageSHA,observedOwnerSHA:m.ownerSHA,ownerAttribution:'stable-marker-independent-native-owner',targetSHA:pin.targetSHA};
 }catch{return null;}
}
export function validateReviewedLogicalRole(r,d,p){
 try{
  const pin=pins.get([d.sourceSha,r.page,r.ordinal].join(':')),v=r.reviewedRole;
  if(!pin||!exact(v,['role','wholeSourceSHA','memberSHA','pageSHA','observedOwnerSHA','ownerAttribution','targetSHA'])||
    r.kind!=='damaged-ligature'||r.physical!=='original-body-retained'||r.sourceProofSHA!==pin.sourceProofSHA||r.sourceNativeSHA!==pin.sourceNativeSHA||r.sourceGeometrySHA!==pin.sourceGeometrySHA||r.originalSourceSHA!==pin.members[0].originalSourceSHA||r.sourceSHA!==pin.members[0].logicalSourceSHA||
    v.role!==pin.role||v.wholeSourceSHA!==pin.sourceSHA||v.memberSHA!==hash(pin.members)||v.pageSHA!==pin.pageSHA||v.targetSHA!==pin.targetSHA||r.targetSHA!==pin.targetSHA||!hex(v.observedOwnerSHA)||v.ownerAttribution!=='stable-marker-independent-native-owner')return false;
  return pin.members.every(m=>{const rows=p?.rows?.filter(x=>x.kind==='body'&&x.ordinal===m.ordinal);return rows?.length===1&&rows[0].sourceSHA===m.originalSourceSHA&&hex(rows[0].sourceAnchorSHA);});
 }catch{return false;}
}
