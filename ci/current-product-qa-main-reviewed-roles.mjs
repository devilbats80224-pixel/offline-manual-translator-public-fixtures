// Independently remint a projected typed whole reading from actual retained
// original native owner and current approved target. DOM marker alone never
// grants source, semantic, physical or durable authority.
import {createHash} from 'node:crypto';
const sha=x=>createHash('sha256').update(x).digest('hex'),eq=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const roles=new Set(['closed-paragraph-v1','closed-standalone-v1','numbered-complete-v1','numbered-colon-v1','numbered-batch-field-v1','reviewed-native-singleton-v1','reviewed-typed-label-v1']);
const hex=v=>typeof v==='string'&&/^[a-f0-9]{64}$/u.test(v);
const ownData=(v,keys)=>v&&Object.getPrototypeOf(v)===Object.prototype&&Reflect.ownKeys(v).length===keys.length&&keys.every(k=>Object.hasOwn(Object.getOwnPropertyDescriptor(v,k)??{},'value'));
function markerSnapshot(marker,page){
 try{
  if(!marker||Object.getPrototypeOf(marker)!==Object.prototype)return null;
  const typed=['singleMemberMainRole','priorReviewedParagraphRole','closedFragmentRole'].filter(k=>Object.hasOwn(marker,k));
  if(typed.length>1||!ownData(marker,['members','sourceSHA','targetSHA',...typed])||!hex(marker.sourceSHA)||!hex(marker.targetSHA)||!Array.isArray(marker.members)||Object.getPrototypeOf(marker.members)!==Array.prototype||marker.members.length<1||marker.members.length>5||Reflect.ownKeys(marker.members).length!==marker.members.length+1)return null;
  const members=marker.members;for(let i=0;i<members.length;i++){const d=Object.getOwnPropertyDescriptor(members,String(i)),m=d?.value;if(!d||!Object.hasOwn(d,'value')||!ownData(m,['page','ordinal'])||m.page!==page||!Number.isSafeInteger(m.ordinal)||m.ordinal<1||i&&m.ordinal!==members[i-1].ordinal+1)return null;}
  return JSON.stringify(marker);
 }catch{return null;}
}
// Prior pinned paragraphs independently remint native source ownership. A
// reconstructed registry token is neither their prerequisite nor authority.
// Every other complete/single marker still requires its genuine registry.
export function reconstructedMainProofRequired(markers,page){
 try{
  if(!Array.isArray(markers)||!markers.length)return null;
  let required=false;
  for(const marker of markers){
   if(markerSnapshot(marker,page)===null)return null;
   if(Object.hasOwn(marker,'priorReviewedParagraphRole')){
    if(marker.priorReviewedParagraphRole!=='reviewed-native-paragraph-v1'||marker.members.length<2||marker.members.length>4)return null;
   }else required=true;
  }
  return required;
 }catch{return null;}
}
const canonicalMarker=stamp=>{const m=JSON.parse(stamp);m.members=Object.freeze(m.members.map(x=>Object.freeze(x)));return Object.freeze(m);};
const reviewedWholeProofs=new WeakMap();
export async function reproveReviewedMainMarker({doc,page,marker,completeGroups,profile,scope,terms,current,blocked,context,readers}={}){
 try{
  const {reviewedNativeSingletonGroupsForPage,reviewedPinnedParagraphCandidatesForPage,reviewedNativeCompleteGroupTarget,nativeSemanticGroupCurrent,translateNativeContinuedParagraph,commitContinuedParagraphReading,currentApprovedCommittedParagraphReading,acceptsApprovedEtchText,acceptsApprovedBrandText}=readers;
  const stamp=markerSnapshot(marker,page);if(stamp===null||!current()||markerSnapshot(marker,page)!==stamp)return null;
  const single=marker.singleMemberMainRole??null,prior=marker.priorReviewedParagraphRole??null,closed=marker.closedFragmentRole??null;
  if([single,prior,closed].filter(Boolean).length>1||single&&(!roles.has(single)||marker.members.length!==1)||prior&&(prior!=='reviewed-native-paragraph-v1'||marker.members.length<2||marker.members.length>4))return null;
  const groups=single==='reviewed-native-singleton-v1'?reviewedNativeSingletonGroupsForPage(doc,page-1,{profile,scope}):prior?reviewedPinnedParagraphCandidatesForPage(doc,page-1):completeGroups;
  const matches=groups.filter(g=>nativeSemanticGroupCurrent(g,doc)&&eq(g.members.map(m=>({page:m.page,ordinal:m.ordinal+1})),marker.members)&&sha(g.source)===marker.sourceSHA);
  if(matches.length!==1)return null;const group=matches[0],native=doc.sections[page-1],members=group.members.map(m=>native.units[m.ordinal]);
  let valid=true;const live=()=>{if(!valid)return false;try{return valid=current()&&markerSnapshot(marker,page)===stamp&&nativeSemanticGroupCurrent(group,doc)&&!blocked(group.source)&&members.every(u=>!blocked(u.text))&&markerSnapshot(marker,page)===stamp;}catch{return valid=false;}};
  if(!live())return null;
  if(!single&&!prior){
   const target=reviewedNativeCompleteGroupTarget(group,doc);
   if(!target||!target.current()||sha(target.text)!==marker.targetSHA||(target.closedFragmentRole??null)!==closed||target.singleMemberMainRole)return null;
   if(closed==='raised-celsius-native-v1'){
    if(typeof readers.prepareReviewedClosedFragmentGroup!=='function')return null;
    const fragments=await readers.prepareReviewedClosedFragmentGroup({doc,group,context,terms,current:live});
    if(!fragments?.current()||!live())return null;
    return {group,marker:canonicalMarker(stamp),current:()=>live()&&fragments.current()&&live()};
   }
   if(!live())return null;
   const proof=Object.freeze({group,marker:canonicalMarker(stamp),current:live});
   if(!closed&&group.role==='native-reviewed-complete-reading'&&group.members.length>=2&&group.members.length<=4)reviewedWholeProofs.set(proof,{doc,page,group});
   return proof;
  }
  let requests=0;const reading=await translateNativeContinuedParagraph(group,doc,{current:live,translate:()=>{requests++;throw Error('observer may not request inference');},maintenance:!!context.maintenanceContext,reviewedTerms:terms,reviewedProfile:profile,reviewedScope:scope,reviewedContext:context,accept:text=>acceptsApprovedEtchText(group.source,text)&&acceptsApprovedBrandText(group.source,text),...(prior?{reviewedPinnedOnly:true}:{})});
  if(requests||!reading||!live()||reading.sourceOnly!==true||reading.paintAuthority!==false||reading.automaticMemory!==false||sha(reading.text)!==marker.targetSHA||prior&&reading.reviewedPinnedParagraph!==true||!commitContinuedParagraphReading(reading,doc,live))return null;
  const proof=currentApprovedCommittedParagraphReading(reading,doc,page);
  if(!proof?.current()||sha(proof.source)!==marker.sourceSHA||sha(proof.text)!==marker.targetSHA||(proof.singleMemberMainRole??null)!==single||(proof.priorReviewedParagraphRole??null)!==prior||!eq(proof.ordinals,marker.members.map(m=>m.ordinal-1)))return null;
  return live()?{group,marker:canonicalMarker(stamp),current:()=>live()&&proof.current()&&live()}:null;
 }catch{return null;}
}

// Independent reviewed whole-source witness; never a missing physical proof.
export function readReviewedWholeSourceProof(proof,{doc,page,group,sourcePage,ownershipForPage,pair}={}){
 try{
  const seal=reviewedWholeProofs.get(proof),section=doc.sections[page-1],marker=proof?.marker;
  if(!seal||seal.doc!==doc||seal.page!==page||seal.group!==group||sourcePage.sourceSection!==section||typeof ownershipForPage!=='function'||!proof.current()||
   !Array.isArray(pair.source)||!Array.isArray(pair.target)||!Array.isArray(sourcePage.sourceRaw?.items)||!Array.isArray(sourcePage.items))return null;
  const raw=sourcePage.sourceRaw.items,owners=ownershipForPage(section);
  if(!owners||owners.itemCount!==raw.length||owners.rows.length!==section.units.length)return null;
  const ownerStamp=JSON.stringify(owners),rawStamp=JSON.stringify(raw),nativeStamp=JSON.stringify(sourcePage.items),geometry=sourcePage.geometry,pairStamp=JSON.stringify([pair.source,pair.target]);
  const indices=[],memberOwnerSHAs=[],memberSourceSHAs=[];
  for(const m of group.members){
   const u=section.units[m.ordinal],r=owners.rows[m.ordinal],source=pair.source[m.ordinal];
   if(m.page!==page||!u||typeof source!=='string'||u.orig!==source||u.text!==source||pair.target[m.ordinal]!==source||r?.role!=='native-extraction-source-items-only'||r.ordinal!==m.ordinal||r.sourceSHA!==sha(source)||
    !Array.isArray(r.indices)||!r.indices.length||r.indices.some(n=>!Number.isSafeInteger(n)||n<0||n>=raw.length))return null;
   indices.push(...r.indices);memberOwnerSHAs.push(sha(JSON.stringify(r)));memberSourceSHAs.push(r.sourceSHA);
  }
  if(indices.some((n,i)=>i>0&&n<=indices[i-1])||group.source!==group.members.map(m=>pair.source[m.ordinal]).join(' ')||sha(group.source)!==marker.sourceSHA||!proof.current()||JSON.stringify(ownershipForPage(section))!==ownerStamp||JSON.stringify(owners)!==ownerStamp||JSON.stringify(raw)!==rawStamp||JSON.stringify(sourcePage.items)!==nativeStamp||sourcePage.geometry!==geometry||JSON.stringify([pair.source,pair.target])!==pairStamp)return null;
  const value={schema:'reviewed-whole-source-evidence-v1',sourceNativeSHA:sha(JSON.stringify(sourcePage.items)),sourceGeometrySHA:sha(sourcePage.geometry),memberSourceSHAs,memberOwnerSHAs,sourceOnly:true,paintAuthority:false,automaticPromotion:false};
  return Object.freeze({...value,proofSHA:sha(JSON.stringify([doc.fileDigest,page,marker.sourceSHA,marker.targetSHA,marker.members,value]))});
 }catch{return null;}
}
