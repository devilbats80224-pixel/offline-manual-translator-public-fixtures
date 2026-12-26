// Original native source grouping, solely for association reading. It never
// changes native paint/placement observations or grants durable memory authority.
import {createHash} from 'node:crypto';
const H=x=>createHash('sha256').update(x).digest('hex'),hash=x=>H(JSON.stringify(x));
const hex=x=>typeof x==='string'&&/^[a-f0-9]{64}$/u.test(x);
const nat=x=>Number.isSafeInteger(x)&&x>=0;
const keys=(v,k)=>v&&Object.getPrototypeOf(v)===Object.prototype&&Reflect.ownKeys(v).length===k.length&&k.every(n=>{const d=Object.getOwnPropertyDescriptor(v,n);return d&&Object.hasOwn(d,'value');});
const evidence=new WeakMap();
const digest=(p,g)=>hash(['independent-native-reading-group-v1',p.edition,p.page,p.sourceNativeSHA,p.sourceGeometrySHA,g.ordinal,g.sourceSHA,g.geometrySHA,g.memberIndices,g.memberSHA,g.lineItemSHAs]);
// The raw source and its grouped section must be produced in the same native
// extraction call. The existing ownership reader is WeakMap backed. Capture
// only exact original raw-index members (not arbitrary DOM text or boxes).
export function captureNativeReadingGroups({raw,section,native,geometry,edition,page,ownershipForPage,lineProjection}){
 try{
  const owned=ownershipForPage(section),units=section.units,items=raw.items;
  if(typeof lineProjection!=='function'||!hex(edition)||!nat(page)||page<1||section.p!==page||!Array.isArray(items)||!Array.isArray(native)||!Array.isArray(units)||!owned||owned.itemCount!==items.length||owned.rows.length!==units.length)return null;
  const filtered=[];for(let i=0;i<items.length;i++)if(typeof items[i].str==='string'&&items[i].str.trim())filtered.push(i);
  if(filtered.length!==native.length||native.some(x=>!x||![x.x,x.y,x.w,x.h].every(Number.isFinite)||x.w<0||x.h<=0)||filtered.some((i,j)=>{const a=items[i],b=native[j];return a.str!==b.text||a.transform[4]!==b.x||a.transform[5]!==b.y||a.width!==b.w||a.height!==b.h;}))return null;
  const index=new Map(filtered.map((v,i)=>[v,i])),p={edition,page,sourceNativeSHA:hash(native),sourceGeometrySHA:H(geometry)},groups=[],counts=new Map();
  for(const [i,u] of units.entries()){
   const g=owned.rows[i];if(!g||g.role!=='native-extraction-source-items-only'||g.ordinal!==i||typeof u.text!=='string'||u.orig!==u.text||H(u.text)!==g.sourceSHA||!hex(g.geometrySHA)||!Array.isArray(g.indices)||!g.indices.length||g.indices.length>256||!Array.isArray(g.lineItemSHAs)||g.lineItemSHAs.length!==u.boxes?.length||!g.lineItemSHAs.every(hex))continue;
   const memberIndices=g.indices.map(n=>index.get(n));if(memberIndices.some((n,k)=>!nat(n)||k>0&&n!==memberIndices[k-1]+1))continue;
   const lineBytes=b=>JSON.stringify(['text','orig','x','y','w','h','noOverlay'].map(k=>b[k]));
   if(u.boxes.some(b=>b.noOverlay!==false)||u.boxes.map(b=>b.text).join(' ')!==u.text)continue;
   let at=0;const lineHashes=[];let proved=true;
   for(const box of u.boxes){const candidates=[];
    for(let end=at+1;end<=g.indices.length;end++){
     const runs=g.indices.slice(at,end).map(n=>items[n]);if(lineBytes({...lineProjection(runs),noOverlay:false})===lineBytes(box))candidates.push({end,runs});
    }
    if(candidates.length!==1){proved=false;break;}
    const {end,runs}=candidates[0];lineHashes.push(hash(runs.map(r=>[r.str,r.dir,r.transform,r.width,r.height,r.hasEOL,r.fontName])));at=end;
   }
   if(!proved||at!==g.indices.length||hash(lineHashes)!==hash(g.lineItemSHAs)||hash(u.boxes.map(lineBytes))!==g.geometrySHA)continue;
   const q={ordinal:i+1,sourceSHA:g.sourceSHA,geometrySHA:g.geometrySHA,memberIndices,memberSHA:hash(memberIndices.map(n=>native[n])),lineItemSHAs:Array.from(g.lineItemSHAs)};
   q.groupSHA=digest(p,q);groups.push(q);for(const n of memberIndices)counts.set(n,(counts.get(n)??0)+1);
  }
  const overlap=(a,b)=>Math.min(a.x+a.w,b.x+b.w)-Math.max(a.x,b.x)>.01&&Math.min(a.y+a.h,b.y+b.h)-Math.max(a.y,b.y)>.01;
  const unique=groups.filter(g=>{const memberSet=new Set(g.memberIndices);return g.memberIndices.every(n=>counts.get(n)===1)&&!groups.some(h=>h!==g&&h.sourceSHA===g.sourceSHA)&&!native.some((item,i)=>!memberSet.has(i)&&g.memberIndices.some(j=>overlap(item,native[j])));});
  const capability=Object.freeze({});evidence.set(capability,{p,groups:unique,sourceStrings:units.map(u=>u.text),native,nativeSHA:hash(native),geometry,raw,rawSHA:hash(items),section,ownershipForPage,ownershipSHA:hash(owned)});return capability;
 }catch{return null;}
}
export function readNativeReadingGroups(capability,{edition,page,native,geometry,source}){
 const x=evidence.get(capability);if(!x||x.p.edition!==edition||x.p.page!==page||x.native!==native||x.nativeSHA!==hash(native)||x.geometry!==geometry||x.rawSHA!==hash(x.raw.items)||x.ownershipSHA!==hash(x.ownershipForPage(x.section))||!Array.isArray(source)||source.length!==x.sourceStrings.length||!source.every((s,i)=>s===x.sourceStrings[i]))return null;
 return {sourceStrings:x.sourceStrings.slice(),groups:x.groups.map(g=>JSON.parse(JSON.stringify(g)))};
}
export function validNativeReadingGroup(g,p,r){
 return keys(g,['ordinal','sourceSHA','geometrySHA','memberIndices','memberSHA','lineItemSHAs','groupSHA'])&&g.ordinal===r.ordinal&&g.sourceSHA===r.sourceSHA&&hex(g.sourceSHA)&&hex(g.geometrySHA)&&hex(g.memberSHA)&&Array.isArray(g.memberIndices)&&g.memberIndices.length>0&&g.memberIndices.length<=256&&g.memberIndices.every((n,i)=>nat(n)&&n<p.sourceNativeItems&&(i===0||n===g.memberIndices[i-1]+1))&&Array.isArray(g.lineItemSHAs)&&g.lineItemSHAs.length>0&&g.lineItemSHAs.length<=256&&g.lineItemSHAs.every(hex)&&g.groupSHA===digest(p,g);
}

// Rebind an already pinned historical source-only occurrence to a fresh
// independent PDF.js extraction. Its process-local fontName-bearing owner
// digest is retained, never used as a cross-process identity or rewritten.
// The caller must already verify the historical receipt bytes. This return
// has no target, memory, placement, or paint authority.
export function rebindNativeReadingSource(capability,current,prior){
 try{
  const k=['edition','page','ordinal','sourceSHA','sourceNativeSHA','sourceGeometrySHA','memberSHA','memberCount','ownerSHA','receiptSHA'];
  if(!keys(prior,k)||!['edition','sourceSHA','sourceNativeSHA','sourceGeometrySHA','memberSHA','ownerSHA','receiptSHA'].every(n=>hex(prior[n]))||!nat(prior.page)||prior.page<1||!nat(prior.ordinal)||prior.ordinal<1||!nat(prior.memberCount)||prior.memberCount<1||prior.memberCount>256||current.edition!==prior.edition||current.page!==prior.page||hash(current.native)!==prior.sourceNativeSHA||H(current.geometry)!==prior.sourceGeometrySHA)return null;
  const fresh=readNativeReadingGroups(capability,current);
  if(!fresh)return null;
  const candidates=fresh.groups.filter(g=>g.ordinal===prior.ordinal&&g.sourceSHA===prior.sourceSHA);
  if(candidates.length!==1)return null;
  const g=candidates[0],p={edition:prior.edition,page:prior.page,sourceNativeSHA:prior.sourceNativeSHA,sourceGeometrySHA:prior.sourceGeometrySHA,sourceNativeItems:current.native.length};
  if(g.memberIndices.length!==prior.memberCount||g.memberSHA!==prior.memberSHA||!validNativeReadingGroup(g,p,prior))return null;
  const stableSourceSHA=hash(['native-reading-source-rebind-v1',p.edition,p.page,p.sourceNativeSHA,p.sourceGeometrySHA,g.ordinal,g.sourceSHA,g.geometrySHA,g.memberIndices,g.memberSHA]);
  return Object.freeze({schema:'native-reading-source-rebind-v1',edition:p.edition,page:p.page,ordinal:g.ordinal,sourceSHA:g.sourceSHA,sourceNativeSHA:p.sourceNativeSHA,sourceGeometrySHA:p.sourceGeometrySHA,memberSHA:g.memberSHA,memberCount:g.memberIndices.length,stableSourceSHA,historicalOwnerSHA:prior.ownerSHA,historicalReceiptSHA:prior.receiptSHA,currentGroupSHA:g.groupSHA,sourceOnly:true,targetAuthority:false,paintAuthority:false,automaticPromotion:false});
 }catch{return null;}
}
