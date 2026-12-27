// Exact independently extracted source-only ownership. Never used as a
// physical anchor, translation authority, or automatic association proof.
import {createHash} from 'node:crypto';
const sha=x=>createHash('sha256').update(x).digest('hex'),hash=x=>sha(JSON.stringify(x)),hex=x=>typeof x==='string'&&/^[a-f0-9]{64}$/u.test(x);
const exact=(o,keys)=>o&&Object.getPrototypeOf(o)===Object.prototype&&Reflect.ownKeys(o).length===keys.length&&keys.every(k=>{const d=Object.getOwnPropertyDescriptor(o,k);return d&&Object.hasOwn(d,'value');});
const dense=x=>Array.isArray(x)&&Object.getPrototypeOf(x)===Array.prototype&&Reflect.ownKeys(x).length===x.length+1&&Array.from({length:x.length},(_,i)=>Object.getOwnPropertyDescriptor(x,String(i))).every(d=>d&&Object.hasOwn(d,'value'));
const nat=x=>Number.isSafeInteger(x)&&x>=0;
const states=new Set(['unchanged-nonliteral-candidate','possible-protected-literal-review','target-present-review','partial-review']);
const roles=new Set(['native-extraction-source-items-only','native-oriented-extraction-source-items-only']);
const lineBytes=b=>JSON.stringify(['text','orig','x','y','w','h','noOverlay'].map(k=>b[k]));
// Independently recompute the source-only cardinal baseline/advance receipt
// from the original PDF.js run and original scale-one viewport. A frame
// measures source position, not an ink box or a physical replacement grant.
const own=(o,k)=>{const d=o&&Object.getOwnPropertyDescriptor(o,k);return d&&Object.hasOwn(d,'value')?d.value:undefined;};
const finiteArray=(x,n)=>dense(x)&&x.length===n&&x.every(Number.isFinite);
const cardinal=[[1,0],[0,1],[-1,0],[0,-1]],viewportAxes={0:[1,0,0,-1],90:[0,1,1,0],180:[-1,0,0,1],270:[0,-1,-1,0]};
const viewFields=['width','height','rotation','viewBox','transform'];
function readViewport(view,geometry){
 const [width,height,rotation,viewBox,transform]=viewFields.map(k=>own(view,k));
 if(![width,height].every(Number.isFinite)||width<=0||height<=0||!Number.isInteger(rotation)||!Object.hasOwn(viewportAxes,rotation)||!finiteArray(viewBox,4)||viewBox[2]<=viewBox[0]||viewBox[3]<=viewBox[1]||!finiteArray(transform,6)||JSON.stringify([viewBox,rotation])!==geometry)return null;
 const userUnit=own(view,'userUnit');
 if(own(view,'scale')!==1||!Number.isFinite(userUnit)||userUnit<=0||own(view,'offsetX')!==0||own(view,'offsetY')!==0)return null;
 const [a,b,c,d]=viewportAxes[rotation],cx=(viewBox[2]+viewBox[0])/2,cy=(viewBox[3]+viewBox[1])/2;
 const ox=Math.abs((a===0?cy:cx)-(a===0?viewBox[1]:viewBox[0]))*userUnit,oy=Math.abs((a===0?cx:cy)-(a===0?viewBox[0]:viewBox[1]))*userUnit;
 const expected=[a*userUnit,b*userUnit,c*userUnit,d*userUnit,ox-a*userUnit*cx-c*userUnit*cy,oy-b*userUnit*cx-d*userUnit*cy];
 if(!expected.every((x,i)=>x===transform[i])||width!==(viewBox[a===0?3:2]-viewBox[a===0?1:0])*userUnit||height!==(viewBox[a===0?2:3]-viewBox[a===0?0:1])*userUnit)return null;
 return {width,height,rotation,viewBox,transform,bytes:JSON.stringify([width,height,rotation,viewBox,transform])};
}
function orientedGeometry(box,r,v){
 const m=own(r,'transform'),w=own(r,'width'),h=own(r,'height');
 if(own(r,'dir')!=='ltr'||!finiteArray(m,6)||![w,h].every(Number.isFinite)||w<=0||h<=0||!viewportAxes[v.rotation].every((x,i)=>v.transform[i]===x))return null;
 const u=Math.hypot(m[0],m[1]),n=Math.hypot(m[2],m[3]);if(!u||!n)return null;
 const x=m[0]/u,y=m[1]/u,nx=m[2]/n,ny=m[3]/n,tol=1e-7;
 const direction=cardinal.findIndex(([a,b])=>Math.abs(x-a)<=tol&&Math.abs(y-b)<=tol);
 if(direction<0||Math.abs(nx+y)>tol||Math.abs(ny-x)>tol||v.rotation===0&&direction===0)return null;
 const [a,b]=cardinal[direction],start=[m[4],m[5]],end=[start[0]+w*a,start[1]+w*b],t=v.transform;
 const project=([px,py])=>[t[0]*px+t[2]*py+t[4],t[1]*px+t[3]*py+t[5]];
 const points=[project(start),project(end),project([start[0]-h*b,start[1]+h*a]),project([end[0]-h*b,end[1]+h*a])];
 if(points.some(([px,py])=>![px,py].every(Number.isFinite)||px<-.5||py<-.5||px>v.width+.5||py>v.height+.5))return null;
 const frame={rotation:v.rotation,direction:direction*90,baseline:[start,end],viewportAdvance:points};
 return hash([[lineBytes(box),frame,v.bytes]]);
}
const digest=(p,r)=>hash(['native-reading-owner-only-v1',p.edition,p.page,p.sourceNativeSHA,p.sourceGeometrySHA,r.ordinal,r.sourceSHA,r.targetSHA,r.readingState,r.geometrySHA,r.kind,r.memberIndices,r.memberSHA,r.lineItemSHAs]);
export function projectNativeReadingOwnership({edition,page,raw,section,native,geometry,source,target,physicalRows,ownershipForPage,lineProjection,literalReason}={}){
 try{
  if(!hex(edition)||!nat(page)||page<1||section?.p!==page||typeof geometry!=='string'||typeof ownershipForPage!=='function'||typeof lineProjection!=='function'||typeof literalReason!=='function'||!Array.isArray(raw?.items)||raw.items.length>20000||!Array.isArray(native)||!Array.isArray(section.units)||!Array.isArray(source)||!Array.isArray(physicalRows))return null;
  const viewport=readViewport(section.view,geometry);if(!viewport)return null;
  const units=section.units,owned=ownershipForPage(section);
  if(!owned||owned.itemCount!==raw.items.length||owned.rows.length!==units.length||source.length!==units.length||!Array.isArray(target)||target.length!==source.length||target.some(t=>typeof t!=='string')||source.some((s,i)=>typeof s!=='string'||s!==units[i].orig||s!==units[i].text))return null;
  const map=new Map();
  for(const [i,r] of raw.items.entries())if(typeof r.str==='string'&&r.str.trim())map.set(i,map.size);
  if(map.size!==native.length)return null;
  for(const [i,j] of map){const a=raw.items[i],b=native[j];if(!b||a.str!==b.text||a.transform[4]!==b.x||a.transform[5]!==b.y||a.width!==b.w||a.height!==b.h||![b.x,b.y,b.w,b.h].every(Number.isFinite)||b.w<0||b.h<=0)return null;}
  const physical=new Set(),seenOrdinals=new Map();
  for(const r of physicalRows){if(r.kind!=='body')continue;if(!nat(r.ordinal)||r.ordinal<1||r.ordinal>units.length||seenOrdinals.has(r.ordinal)||r.sourceSha!==sha(source[r.ordinal-1]))return null;seenOrdinals.set(r.ordinal,r);
   if(r.nativeWitness){const {start,end}=r.nativeWitness;if(!nat(start)||!nat(end)||end<start||end>=native.length||hash(native.slice(start,end+1))!==r.nativeWitness.itemsSha)return null;for(let j=start;j<=end;j++){if(physical.has(j))return null;physical.add(j);}}
  }
  if(seenOrdinals.size!==units.length)return null;
  const p={edition,page,sourceNativeSHA:hash(native),sourceGeometrySHA:sha(geometry)},rows=[],claims=new Map();
  for(const [i,g] of owned.rows.entries()){
   if(!g||!roles.has(g.role)||g.ordinal!==i||g.sourceSHA!==sha(source[i])||!hex(g.geometrySHA)||!Array.isArray(g.indices)||!g.indices.length||g.indices.length>256||!Array.isArray(g.lineItemSHAs)||g.lineItemSHAs.length!==units[i].boxes?.length||!g.lineItemSHAs.every(hex))continue;
   const memberIndices=g.indices.map(n=>map.get(n));if(memberIndices.some((n,k)=>!nat(n)||k&&n<=memberIndices[k-1]))continue;
   const oriented=g.role==='native-oriented-extraction-source-items-only';
   if(oriented&&(g.sourceOnly!==true||g.paintAuthority!==false||g.visualOwnership!=='unknown'||units[i].boxes.length!==1||g.indices.length!==1))continue;
   if(units[i].boxes.some(b=>b.noOverlay!==oriented)||units[i].boxes.map(b=>b.text).join(' ')!==source[i])continue;
   let at=0,valid=true;const lines=[];
   for(const b of units[i].boxes){const matches=[];for(let end=at+1;end<=g.indices.length;end++){const runs=g.indices.slice(at,end).map(n=>raw.items[n]);if(lineBytes({...lineProjection(runs),noOverlay:oriented})===lineBytes(b))matches.push({end,runs});}
    if(matches.length!==1){valid=false;break;}const {end,runs}=matches[0];lines.push(hash(runs.map(r=>[r.str,r.dir,r.transform,r.width,r.height,r.hasEOL,r.fontName])));at=end;}
   if(!valid||at!==g.indices.length||hash(lines)!==hash(g.lineItemSHAs)||(oriented?orientedGeometry(units[i].boxes[0],raw.items[g.indices[0]],viewport):hash(units[i].boxes.map(lineBytes)))!==g.geometrySHA)continue;
   const oldRow=seenOrdinals.get(i+1);
   if(!oldRow||oldRow.targetSha!==sha(target[i]))continue;
   const readingState=source[i]===target[i]?(literalReason(source[i],source)?'possible-protected-literal-review':'unchanged-nonliteral-candidate'):oldRow.category==='partialEnglishLeft'||oldRow.category==='qualityFlag'||!target[i].trim()||!(/\p{Script=Han}/u).test(target[i])?'partial-review':'target-present-review';
   const r={ordinal:i+1,sourceSHA:g.sourceSHA,targetSHA:oldRow.targetSha,readingState,geometrySHA:g.geometrySHA,kind:g.role,memberIndices,memberSHA:hash(memberIndices.map(n=>native[n])),lineItemSHAs:lines};r.ownerSHA=digest(p,r);rows.push(r);
   for(const n of memberIndices)claims.set(n,(claims.get(n)??0)+1);
  }
  const occurrences=new Map();for(const s of source)occurrences.set(s,(occurrences.get(s)??0)+1);
  const old=new Set(physicalRows.filter(r=>r.kind==='body'&&r.nativeWitness).map(r=>r.ordinal));
  const added=rows.filter(r=>!old.has(r.ordinal)&&occurrences.get(source[r.ordinal-1])===1&&r.memberIndices.every(n=>claims.get(n)===1&&!physical.has(n)));
  // This coverage denominator deliberately leaves all legacy physical counts unchanged.
  const distinct=new Set(added.flatMap(r=>r.memberIndices));
  return {schema:'native-reading-owner-only-v1',...p,sourceNativeItems:native.length,additionalItems:distinct.size,rows:added,physicalOwnerAcceptance:'unknown',semanticAcceptance:'unknown',visualAcceptance:'unknown'};
 }catch{return null;}
}
export function validateNativeReadingOwnership(q,p){
 if(!exact(q,['schema','edition','page','sourceNativeSHA','sourceGeometrySHA','sourceNativeItems','additionalItems','rows','physicalOwnerAcceptance','semanticAcceptance','visualAcceptance'])||q.schema!=='native-reading-owner-only-v1'||q.edition!==p.edition||q.page!==p.page||q.sourceNativeSHA!==p.sourceNativeSHA||q.sourceGeometrySHA!==p.sourceGeometrySHA||q.sourceNativeItems!==p.sourceNativeItems||!dense(q.rows)||q.rows.length>2500||q.physicalOwnerAcceptance!=='unknown'||q.semanticAcceptance!=='unknown'||q.visualAcceptance!=='unknown')return false;
 const used=new Set(),ord=new Set(),sourceOccurrences=new Map();
 if(!Array.isArray(p.rows)||p.rows.length>2500)return false;
 for(const x of p.rows)if(x?.kind==='body')sourceOccurrences.set(x.sourceSHA,(sourceOccurrences.get(x.sourceSHA)??0)+1);
 for(const r of q.rows){if(!exact(r,['ordinal','sourceSHA','targetSHA','readingState','geometrySHA','kind','memberIndices','memberSHA','lineItemSHAs','ownerSHA'])||!nat(r.ordinal)||r.ordinal<1||ord.has(r.ordinal)||!hex(r.sourceSHA)||!hex(r.targetSHA)||!states.has(r.readingState)||!hex(r.geometrySHA)||!roles.has(r.kind)||!hex(r.memberSHA)||!dense(r.lineItemSHAs)||!r.lineItemSHAs.length||r.lineItemSHAs.length>256||!r.lineItemSHAs.every(hex)||!dense(r.memberIndices)||!r.memberIndices.length||r.memberIndices.length>256||r.memberIndices.some((n,i)=>!nat(n)||n>=p.sourceNativeItems||i&&n<=r.memberIndices[i-1]||used.has(n))||r.ownerSHA!==digest(p,r))return false;
  const matched=p.rows?.filter(x=>x.kind==='body'&&x.ordinal===r.ordinal);
  if(matched?.length!==1||sourceOccurrences.get(r.sourceSHA)!==1||matched[0].sourceSHA!==r.sourceSHA||matched[0].targetSHA!==r.targetSHA||matched[0].sourceAnchorSHA!==null||(['unchanged-nonliteral-candidate','possible-protected-literal-review'].includes(r.readingState)!==(r.sourceSHA===r.targetSHA)))return false;
  ord.add(r.ordinal);for(const n of r.memberIndices)used.add(n);
 }
 return nat(q.additionalItems)&&q.additionalItems===used.size&&q.additionalItems<=p.sourceNativeUnboundItems;
}
