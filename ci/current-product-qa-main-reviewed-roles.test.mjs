import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {reproveReviewedMainMarker,reconstructedMainProofRequired} from './current-product-qa-main-reviewed-roles.mjs';
const H=x=>createHash('sha256').update(x).digest('hex');
function fixture(role){
 const singleton=role==='reviewed-native-singleton-v1',prior=role==='reviewed-native-paragraph-v1',members=singleton||!prior?[{page:1,ordinal:0}]:[{page:1,ordinal:0},{page:1,ordinal:1}],source=prior?'A B':'A',target='中文';
 const group={role:singleton?'native-reviewed-singleton':prior?'native-continued-paragraph':'native-reviewed-complete-reading',members,source},doc={sections:[{units:[{text:'A'},{text:'B'}]}]},marker={members:members.map(m=>({page:m.page,ordinal:m.ordinal+1})),sourceSHA:H(source),targetSHA:H(target),...(prior?{priorReviewedParagraphRole:role}:{singleMemberMainRole:role})};
 const reading={sourceOnly:true,paintAuthority:false,automaticMemory:false,text:target,...(prior?{reviewedPinnedParagraph:true}:{})};
 let live=true,committed=false,requests=0;
 const readers={reviewedNativeSingletonGroupsForPage:()=>singleton?[group]:[],reviewedPinnedParagraphCandidatesForPage:()=>prior?[group]:[],reviewedNativeCompleteGroupTarget:()=>null,nativeSemanticGroupCurrent:(g,d)=>live&&g===group&&d===doc,
  translateNativeContinuedParagraph:async(g,d,o)=>{if(g!==group||d!==doc||!o.current()||prior&&!o.reviewedPinnedOnly)return null;return reading;},
  commitContinuedParagraphReading:(r,d,c)=>committed=r===reading&&d===doc&&c(),currentApprovedCommittedParagraphReading:(r,d)=>committed&&r===reading&&d===doc?{source,text:target,ordinals:members.map(m=>m.ordinal),current:()=>live,...(prior?{priorReviewedParagraphRole:role}:{singleMemberMainRole:role})}:null,
  acceptsApprovedEtchText:()=>true,acceptsApprovedBrandText:()=>true};
 const args={doc,page:1,marker,completeGroups:singleton||prior?[]:[group],profile:'fab',scope:null,terms:new Map(),current:()=>live,blocked:()=>false,context:{maintenanceContext:true},readers};
 return {args,reading,group,marker,readers,stop:()=>{live=false;},request:()=>{requests++;},requests:()=>requests};
}
test('typed marker evaluator requires actual source reader, current private target proof, no provider or wrong scope',async()=>{
 for(const role of ['reviewed-native-singleton-v1','closed-paragraph-v1','reviewed-native-paragraph-v1']){
  const f=fixture(role),r=await reproveReviewedMainMarker(f.args);assert.ok(r?.current());assert.deepEqual(r.marker,f.marker);assert.ok(Object.isFrozen(r.marker));f.stop();assert.equal(r.current(),false);
  const bad=fixture(role);bad.args.marker.targetSHA=H('forged');assert.equal(await reproveReviewedMainMarker(bad.args),null);
  const no=fixture(role);no.readers.currentApprovedCommittedParagraphReading=()=>null;assert.equal(await reproveReviewedMainMarker(no.args),null);
  const provider=fixture(role);provider.readers.translateNativeContinuedParagraph=async(_g,_d,o)=>{try{o.translate();}catch{}return provider.reading;};assert.equal(await reproveReviewedMainMarker(provider.args),null);
  const blocked=fixture(role);blocked.args.blocked=()=>true;assert.equal(await reproveReviewedMainMarker(blocked.args),null);
  const forged=fixture(role);forged.readers.nativeSemanticGroupCurrent=()=>false;assert.equal(await reproveReviewedMainMarker(forged.args),null);
 }
});
test('marker mutation, accessor and source owner substitution are refused without reading descriptor',async()=>{
 const a=fixture('reviewed-native-singleton-v1');let reads=0;Object.defineProperty(a.marker,'sourceSHA',{get(){reads++;return H('A');}});assert.equal(await reproveReviewedMainMarker(a.args),null);assert.equal(reads,0);
 const b=fixture('reviewed-native-paragraph-v1');b.args.current=()=>{b.marker.members[0].ordinal=2;return true;};assert.equal(await reproveReviewedMainMarker(b.args),null);
 const c=fixture('reviewed-native-singleton-v1');const r=await reproveReviewedMainMarker(c.args);assert.ok(r?.current());c.marker.targetSHA=H('foreign');assert.equal(r.current(),false);c.marker.targetSHA=H('中文');assert.equal(r.current(),false);
});

// Exact source/target/member identities from the retained Cornell stepper
// paragraph registry, pages 2 and 5: neither page has a reconstructed token.
test('prior-only native pages do not fabricate a reconstructed registry token; mixed/other groups still require one',()=>{
 const exact=(page,ordinals,sourceSHA,targetSHA)=>({members:ordinals.map(ordinal=>({page,ordinal})),sourceSHA,targetSHA,priorReviewedParagraphRole:'reviewed-native-paragraph-v1'});
 const p2=[exact(2,[2,3],'f6a16a6cf37d1dfbb83278450345c639e587407dbe7b40ed15737632652d6039','09e6ec2fdf98f5f3cf49f411e0e385e8663e6197663df1675d9360a7c99e7b74'),exact(2,[5,6],'f18d1bb97519ec669a5a54fb44473c0df33640a8a317face78172107a359d9bd','636346311b86f951e13bad9be2d105db771d6484c7081f0dd5b6bdd7913cf8a3')];
 const p5=[exact(5,[4,5],'30b81a8d6430992430e53745bc016d15612f53c60766350000b54dab87c6c356','e83aaaae209303eb26ef0b80ef7606cdf8972b0a34a227c42b60476bbc5a534a')];
 assert.equal(reconstructedMainProofRequired(p2,2),false);assert.equal(reconstructedMainProofRequired(p5,5),false);
 const ordinary={members:[{page:2,ordinal:9},{page:2,ordinal:10}],sourceSHA:H('other'),targetSHA:H('其他')};
 const singleton={members:[{page:5,ordinal:9}],sourceSHA:H('one'),targetSHA:H('單一'),singleMemberMainRole:'reviewed-native-singleton-v1'};
 assert.equal(reconstructedMainProofRequired([...p2,ordinary],2),true);assert.equal(reconstructedMainProofRequired([...p5,singleton],5),true);
 assert.equal(reconstructedMainProofRequired([ordinary],2),true);assert.equal(reconstructedMainProofRequired([singleton],5),true);
 assert.equal(reconstructedMainProofRequired(p2,5),null);assert.equal(reconstructedMainProofRequired([],2),null);
 assert.equal(reconstructedMainProofRequired([{...p2[0],singleMemberMainRole:'closed-paragraph-v1'}],2),null);
 assert.equal(reconstructedMainProofRequired([{...p2[0],priorReviewedParagraphRole:'unverified'}],2),null);
});

test('raised Celsius typed main target requires independent live dependent-chain reader, not marker or target alone',async()=>{
 const source='At 390 o C.',target='於 390°C。',members=Array.from({length:3},(_,ordinal)=>({page:1,ordinal})),group={role:'native-reviewed-complete-reading',members,source},doc={sections:[{units:[{text:'At 390'},{text:'o'},{text:'C.'}]}]},marker={members:members.map(m=>({page:1,ordinal:m.ordinal+1})),sourceSHA:H(source),targetSHA:H(target),closedFragmentRole:'raised-celsius-native-v1'};
 let live=true,fragmentLive=true,calls=0;
 const readers={nativeSemanticGroupCurrent:(g,d)=>g===group&&d===doc&&live,reviewedNativeCompleteGroupTarget:()=>({text:target,closedFragmentRole:'raised-celsius-native-v1',current:()=>live}),prepareReviewedClosedFragmentGroup:async args=>{calls++;assert.equal(args.doc,doc);assert.equal(args.group,group);return fragmentLive?{current:()=>fragmentLive}:null;}};
 const args={doc,page:1,marker,completeGroups:[group],profile:'fab',scope:'fab:test',terms:new Map(),current:()=>live,blocked:()=>false,context:{maintenanceContext:true},readers};
 assert.equal(await reproveReviewedMainMarker({...args,readers:{...readers,prepareReviewedClosedFragmentGroup:undefined}}),null);
 const result=await reproveReviewedMainMarker(args);assert.ok(result?.current());assert.equal(calls,1);fragmentLive=false;assert.equal(result.current(),false);assert.equal(await reproveReviewedMainMarker(args),null);
});
