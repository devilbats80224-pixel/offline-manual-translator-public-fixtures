// Independent original-source group observation, separate from physical rows.
// No word or target text enters the receipt.
import {createHash} from 'node:crypto';
import {readReviewedWholeSourceProof} from './current-product-qa-main-reviewed-roles.mjs';
import {readNativeReadingGroups,validNativeReadingGroup} from './current-product-qa-native-reading-groups.mjs';
const sha=x=>createHash('sha256').update(x).digest('hex'),hash=x=>sha(JSON.stringify(x));
const hex=x=>typeof x==='string'&&/^[a-f0-9]{64}$/u.test(x);
const eq=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const failureStages=new Set(['source-plan','local-renderer','whole-source-qa']);
const failureIssues=new Set(['other','draft-empty','draft-source-echo','draft-no-target-script','protected-anchor-unmatched','english-clause-left','changed-trademark','printed-numeric-order-screen','number-mismatch','number-unit-binding','printed-measurement-changed','missing-condition','missing-prohibition','printed-model-prose-echo','data-intent-unverified','whole-source-instruction-unverified','whole-source-group-unproved','marian-input-token-limit','marian-output-token-limit','source-context-conflict','inconsistent-procedure-source','mirawipe-material-role','native-continued-paragraph-reading-only']);
function validFailure(v){
 if(!v||Object.getPrototypeOf(v)!==Object.prototype||Reflect.ownKeys(v).length!==2)return false;
 const stage=Object.getOwnPropertyDescriptor(v,'stage'),issue=Object.getOwnPropertyDescriptor(v,'issue');
 return !!stage&&!!issue&&Object.hasOwn(stage,'value')&&Object.hasOwn(issue,'value')&&failureStages.has(stage.value)&&failureIssues.has(issue.value);
}
// Closed role length is not a generic extension. The independent original
// source proof is still required; the aggregate only accepts exact pins.
const closedPins=Object.freeze({
 'duration-label-v1':{edition:'7aa52f4996f7c78b6d61d3768cba3408fa5bb1f2b7af23d18c473ad967b6c451',first:18,count:3,sourceSHA:'db98199da8c2c3117e3ae156af27980001427025a3bfc19294775dede7a03ce6',targetSHA:'f98107532e7d1d6465d3537cf1b918e2d2f8ae8968637bd760af178b55549cd9'},
 'raised-degree-procedure-v1':{edition:'055856c92056b76851d49f2ca0d54e52104967bdfb3f41f4062098bb4cd91e39',first:10,count:5,sourceSHA:'22623f38ad925d8f019cd76221c054e1f577ed335683721c3be3b1c3bb5a814b',targetSHA:'8cfb5ce7b339e04d83531b854769a2551215631c45c28cc13b23a489c079f592',memberSHAs:['912a2c95fa2368e4a7d37786eff8aed2cdbe5c1eb679c9aae794494c17c202c9','face3176375387ae38947ea9b982533a6132d8429d2e1a702431665704aa4da7','65c74c15a686187bb6bbf9958f494fc6b80068034a659a9ad44991b08c58f2d2','39d9f40b96edc23c863e999a482f71a7269b18a00734f83262471ce40426b8ec','33ca1e3f8660bab00a2989bd836e79a9b599bca1a7a00957bbe5bf107f7586ad']}
});
const teosRaisedPins=Object.freeze({"2":{"edition":"5b3e3c74885d505247a36a98916158e555458e61ebc71aae0d40313e8023fbe7","first":8,"count":3,"sourceSHA":"e80cb169631ad815f19898bce54dcee39c46a4dd334ef503032b63597e96cbc9","targetSHA":"548d4f60647554dc09930e92d96dd4c8bf7e15c3d1194d3841fa40ecbd7c70c1","memberSHAs":["b8b05d46aa16b023c43b6b9bb231d12d8f92e8796afe29e6a76e5404b0d30a5a","65c74c15a686187bb6bbf9958f494fc6b80068034a659a9ad44991b08c58f2d2","a8db011957739db6e4e80655856b4598dba8310ad702d7bbead60c95ce9c453b"]},"5":{"edition":"5b3e3c74885d505247a36a98916158e555458e61ebc71aae0d40313e8023fbe7","first":15,"count":4,"sourceSHA":"af515f0b4db8d1e906a13cdb1ab895135f4cccf42c2433d1f061c4cec3b24e8d","targetSHA":"6e3dded45458c89b5f4275d810931547ff2c5424600ed25ef7cd6a2121cda547","memberSHAs":["b6cf710fcd8ce50fae92c61fc9fe5e60a185aaee9128a2869ed45dfbaa25aa5e","65c74c15a686187bb6bbf9958f494fc6b80068034a659a9ad44991b08c58f2d2","266c5d16bd2f3189c33feda85dcb266daa7aba37a16f794b23edf3e6db31be7d","82572ba304d24123a6f392fbfdd7a31c8b9329aa0a75b71932c6e9f851a0bf87"]}});
const closedPin=(role,page)=>role==='raised-celsius-native-v1'?teosRaisedPins[page]:page===1?closedPins[role]:null;
function exactClosed(role,edition,page,members,sourceSHA,targetSHA=null){
 const p=closedPin(role,page);return !!p&&edition===p.edition&&sourceSHA===p.sourceSHA&&(targetSHA===null||targetSHA===p.targetSHA)&&Array.isArray(members)&&members.length===p.count&&members.every((m,i)=>m.page===page&&m.ordinal===p.first+i);
}
const singleRoles=new Set(['closed-paragraph-v1','closed-standalone-v1','numbered-complete-v1','numbered-colon-v1','numbered-batch-field-v1','reviewed-native-singleton-v1']);
const priorRole='reviewed-native-paragraph-v1';
const statuses=['whole-reading-screened','whole-reading-held','whole-reading-stale','whole-reading-absent','whole-reading-unbound'];
export function projectNativeParagraphs({edition,sourcePages,body,observed,saved,live,savedLive,doc,groupsForPage,approvedGroupsForPage=()=>[],closedRoleForGroup=()=>null,singleRoleForGroup=()=>null,priorRoleForGroup=()=>null,approvedProofForGroup=()=>null,ownershipForPage,screen,maintenance=false}){
 const rows=[],closedRoles=new WeakMap(),singles=new WeakMap(),priors=new WeakMap();
 const current=Array.isArray(live)&&eq(live,savedLive)&&eq(observed,saved);
 for(let i=0;i<sourcePages.length;i++){
  const p=sourcePages[i],page=i+1,pair=body[page];
  let sourceGroups=groupsForPage(doc,i).filter(g=>g.role==='native-continued-paragraph');
  // Only independently minted reviewed whole groups may replace an exact
  // strict subset in the visible semantic projection. Never suppress a
  // sibling, shared member or unproved source group.
  for(const g of approvedGroupsForPage(doc,i)){
   const role=closedRoleForGroup(g),single=singleRoleForGroup(g),prior=priorRoleForGroup(g);
   if(!Array.isArray(g?.members)||[role,single,prior].filter(Boolean).length>1||
      (single?(!singleRoles.has(single)||g.members.length!==1||g.role!==(single==='reviewed-native-singleton-v1'?'native-reviewed-singleton':'native-reviewed-complete-reading')):
       prior?(prior!==priorRole||g.role!=='native-continued-paragraph'||g.members.length<2||g.members.length>4):
       g.role!=='native-reviewed-complete-reading'||g.members.length<2||(!role?g.members.length>4:!exactClosed(role,edition,page,g.members.map(m=>({page:m.page,ordinal:m.ordinal+1})),sha(g.source)))))throw Error('foreign approved group');
   if(role)closedRoles.set(g,role);if(single)singles.set(g,single);if(prior)priors.set(g,prior);
   const overlap=sourceGroups.filter(x=>x.members.some(m=>g.members.some(n=>n.page===m.page&&n.ordinal===m.ordinal)));
   if(overlap.some(x=>x.role!=='native-continued-paragraph'||x.members.length>g.members.length||!x.members.every(m=>g.members.some(n=>n.page===m.page&&n.ordinal===m.ordinal))))throw Error('competing native group');
   sourceGroups=sourceGroups.filter(x=>!overlap.includes(x));sourceGroups.push(g);
  }
  const exact=readNativeReadingGroups(p.readingGroups,{edition,page,native:p.items,geometry:p.geometry,source:pair?.source});
  const o=observed?.[page],local=o?.groups;
  const rendered=Array.isArray(local)?local.filter(g=>g?.status==='whole-reading-screened'):null;
  const memberKeys=sourceGroups.map(g=>JSON.stringify(g.members.map(m=>({page:m.page,ordinal:m.ordinal+1}))));
  const visible=rendered&&local.every(x=>x&&memberKeys.includes(JSON.stringify(x.members)))&&new Set(local.map(x=>JSON.stringify(x.members))).size===local.length&&(!rendered.length?o.visible===null:!!o.visible&&o.visible.source===rendered.map(g=>g.source).join('\n')&&o.visible.target===rendered.map(g=>g.target).join('\n'));
  for(const g of sourceGroups){
   const members=g.members.map(m=>({page:m.page,ordinal:m.ordinal+1}));
   const memberSources=members.map(m=>exact?.groups.find(x=>x.ordinal===m.ordinal));
   const physicalBound=!!exact&&Array.isArray(pair?.source)&&members.every((m,k)=>m.page===page&&typeof pair.source[m.ordinal-1]==='string'&&memberSources[k]?.sourceSHA===sha(pair.source[m.ordinal-1]))&&g.source===members.map(m=>pair.source[m.ordinal-1]).join(' ');
   // The exact raised superscript whole was independently authenticated by
   // the current reviewed source role, while its overlapping individual
   // native glyph geometries do NOT have independent physical row receipts.
   // This grants only a whole source reading, never a physical-member proof.
   const raised=['raised-degree-procedure-v1','raised-celsius-native-v1'].includes(closedRoles.get(g))&&exactClosed(closedRoles.get(g),edition,page,members,sha(g.source))&&Array.isArray(pair?.source)&&Array.isArray(pair.target)&&members.every((m,k)=>{const u=doc.sections[page-1]?.units[m.ordinal-1],x=pair.source[m.ordinal-1];return typeof x==='string'&&u?.orig===x&&u.text===x&&pair.target[m.ordinal-1]===x&&sha(x)===closedPin(closedRoles.get(g),page).memberSHAs[k];})&&g.source===members.map(m=>pair.source[m.ordinal-1]).join(' ');
   const wholeProof=exact&&!physicalBound&&!raised&&memberSources.some(x=>!x)?approvedProofForGroup(g):null;
   const candidate=wholeProof?readReviewedWholeSourceProof(wholeProof,{doc,page,group:g,sourcePage:p,ownershipForPage,pair}):null;
   const reviewed=candidate&&memberSources.every((v,k)=>!v||v.sourceSHA===candidate.memberSourceSHAs[k])?candidate:null;
   const independentlyBound=physicalBound||raised||!!reviewed;
   const matched=Array.isArray(local)?local.filter(x=>eq(x?.members,members)):[];
   const now=Array.isArray(live)?live.filter(x=>eq(x?.members,members)):[];
   let status='whole-reading-unbound',targetSHA=null,failure=null;
   if(independentlyBound&&current&&visible){
    if(!matched.length&&!now.length)status='whole-reading-absent';
    else if(matched.length===1&&now.length===1&&eq(matched[0],now[0])&&matched[0].source===g.source){
     const x=matched[0];
     if(['whole-reading-held','whole-reading-stale'].includes(x.status)&&x.target===null){
      if(!Object.hasOwn(x,'failure'))status=x.status;
      else if(x.status==='whole-reading-held'&&validFailure(x.failure)){status=x.status;failure={stage:x.failure.stage,issue:x.failure.issue};}
     }
     if(x.status==='whole-reading-screened'&&!Object.hasOwn(x,'failure')&&typeof x.target==='string'&&screen(g,doc,{text:x.target},{maintenance})?.reading==='whole-reading-screened'){
      if(closedRoles.has(g)&&!exactClosed(closedRoles.get(g),edition,page,members,sha(g.source),sha(x.target)))throw Error('closed fragment target mismatch');
      if(!reviewed||approvedProofForGroup(g)===wholeProof&&sha(x.target)===wholeProof.marker.targetSHA&&eq(reviewed,readReviewedWholeSourceProof(wholeProof,{doc,page,group:g,sourcePage:p,ownershipForPage,pair}))){status='whole-reading-screened';targetSHA=sha(x.target);}
     }
    }
   }
   if(reviewed&&status!=='whole-reading-screened'){status='whole-reading-unbound';targetSHA=null;failure=null;}
   const wholeEvidence=reviewed&&status==='whole-reading-screened'?reviewed:null;
   const memberRows=members.map((m,k)=>({page:m.page,ordinal:m.ordinal,sourceSHA:memberSources[k]?.sourceSHA??(raised?closedPin(closedRoles.get(g),page).memberSHAs[k]:wholeEvidence?.memberSourceSHAs[k]??null),proof:memberSources[k]??null}));
   rows.push({page,members:memberRows,sourceSHA:sha(g.source),targetSHA,status,...(wholeEvidence?{reviewedWholeSourceEvidence:wholeEvidence}:{}),...(failure?{failure}:{}),...(closedRoles.has(g)?{closedFragmentRole:closedRoles.get(g)}:{}),...(singles.has(g)?{singleMemberMainRole:singles.get(g)}:{}),...(priors.has(g)?{priorReviewedParagraphRole:priors.get(g)}:{}),physicalMemberState:physicalBound&&members.every(m=>pair.target?.[m.ordinal-1]===pair.source[m.ordinal-1])?'all-original':'not-all-original-or-unknown',semanticAcceptance:'unknown',placementAcceptance:'unknown',automaticPromotion:false});
  }
 }
 return {schema:'native-paragraph-observation-v1',edition,rows,indexSHA:hash(rows)};
}
function validReviewedWholeSourceEvidence(r,d){
 const e=r.reviewedWholeSourceEvidence,p=d.pagesObserved[r.page-1],members=r.members.map(({page,ordinal})=>({page,ordinal}));
 if(!e||Object.getPrototypeOf(e)!==Object.prototype||Object.keys(e).length!==9||e.schema!=='reviewed-whole-source-evidence-v1'||e.sourceNativeSHA!==p?.sourceNativeSHA||e.sourceGeometrySHA!==p?.sourceGeometrySHA||
  e.sourceOnly!==true||e.paintAuthority!==false||e.automaticPromotion!==false||!Array.isArray(e.memberSourceSHAs)||!Array.isArray(e.memberOwnerSHAs)||e.memberSourceSHAs.length!==members.length||e.memberOwnerSHAs.length!==members.length||
  !e.memberSourceSHAs.every(hex)||!e.memberOwnerSHAs.every(hex)||!r.members.some(m=>m.proof===null)||r.status!=='whole-reading-screened'||r.physicalMemberState!=='not-all-original-or-unknown')return false;
 const {proofSHA,...value}=e;
 return hex(proofSHA)&&proofSHA===sha(JSON.stringify([d.sourceSha,r.page,r.sourceSHA,r.targetSHA,members,value]));
}
export function validateNativeParagraphProjection(v,d){
 try{
 if(v?.schema!=='native-paragraph-observation-v1'||v.edition!==d.sourceSha||!Array.isArray(v.rows)||v.rows.length>2000||v.indexSHA!==hash(v.rows)||Object.keys(v).length!==4)return false;
 const seen=new Set();
 return v.rows.every(r=>Object.keys(r).length===(Object.hasOwn(r,'failure')?10:9)+['closedFragmentRole','singleMemberMainRole','priorReviewedParagraphRole','reviewedWholeSourceEvidence'].filter(k=>Object.hasOwn(r,k)).length&&(!Object.hasOwn(r,'failure')||r.status==='whole-reading-held'&&validFailure(r.failure))&&Number.isSafeInteger(r.page)&&r.page>=1&&r.page<=d.pages&&hex(r.sourceSHA)&&statuses.includes(r.status)&&
  (r.status==='whole-reading-screened'?hex(r.targetSHA):r.targetSHA===null)&&['all-original','not-all-original-or-unknown'].includes(r.physicalMemberState)&&r.semanticAcceptance==='unknown'&&r.placementAcceptance==='unknown'&&r.automaticPromotion===false&&
  Array.isArray(r.members)&&['closedFragmentRole','singleMemberMainRole','priorReviewedParagraphRole','reviewedWholeSourceEvidence'].filter(k=>Object.hasOwn(r,k)).length<=1&&
  (Object.hasOwn(r,'singleMemberMainRole')?singleRoles.has(r.singleMemberMainRole)&&r.members.length===1&&r.members[0]?.sourceSHA===r.sourceSHA:
   Object.hasOwn(r,'priorReviewedParagraphRole')?r.priorReviewedParagraphRole===priorRole&&r.members.length>=2&&r.members.length<=4:
   r.members.length>=2&&(Object.hasOwn(r,'closedFragmentRole')?exactClosed(r.closedFragmentRole,d.sourceSha,r.page,r.members,r.sourceSHA,r.targetSHA):r.members.length<=4))&&(!Object.hasOwn(r,'reviewedWholeSourceEvidence')||validReviewedWholeSourceEvidence(r,d))&&r.members.every((m,i)=>{
   if(Object.keys(m).length!==4||m.page!==r.page||!Number.isSafeInteger(m.ordinal)||m.ordinal<1||i&&m.ordinal!==r.members[i-1].ordinal+1||seen.has(m.page+':'+m.ordinal))return false;
   seen.add(m.page+':'+m.ordinal);const p=d.pagesObserved[m.page-1],row=p?.rows?.find(x=>x.kind==='body'&&x.ordinal===m.ordinal);
   if(r.reviewedWholeSourceEvidence)return m.sourceSHA===r.reviewedWholeSourceEvidence.memberSourceSHAs[i]&&row?.sourceSHA===m.sourceSHA&&row?.targetSHA===m.sourceSHA&&(m.proof===null||validNativeReadingGroup(m.proof,p,row));
   if(r.status==='whole-reading-unbound')return (m.sourceSHA===null||hex(m.sourceSHA))&&(m.proof===null||validNativeReadingGroup(m.proof,p,{ordinal:m.ordinal,sourceSHA:m.sourceSHA}));
   if(['raised-degree-procedure-v1','raised-celsius-native-v1'].includes(r.closedFragmentRole)&&r.physicalMemberState==='not-all-original-or-unknown')return m.sourceSHA===closedPin(r.closedFragmentRole,r.page).memberSHAs[i]&&row?.sourceSHA===m.sourceSHA&&row?.targetSHA===m.sourceSHA&&(m.proof===null||validNativeReadingGroup(m.proof,p,row));
   return hex(m.sourceSHA)&&validNativeReadingGroup(m.proof,p,row)&&row?.sourceSHA===m.sourceSHA&&(r.physicalMemberState!=='all-original'||row.targetSHA===row.sourceSHA);
  }));
 }catch{return false;}
}

// The aggregate receives only independently validated group projections.
export function nativeParagraphFailureReport(documents){
 const rows=[];
 for(const d of documents){
  const projection=d.nativeParagraphs;if(!projection||!validateNativeParagraphProjection(projection,d))continue;
  for(const r of projection.rows)if(r.status==='whole-reading-held'&&validFailure(r.failure))rows.push({document:d.id,edition:d.sourceSha,page:r.page,ordinals:r.members.map(m=>m.ordinal),sourceSHA:r.sourceSHA,stage:r.failure.stage,issue:r.failure.issue});
 }
 return rows.length?{rows,sourceOnly:true,semanticAcceptance:'unknown',paintAuthority:false,automaticPromotion:false}:undefined;
}
