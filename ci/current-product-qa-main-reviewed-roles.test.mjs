import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {reproveReviewedMainMarker} from './current-product-qa-main-reviewed-roles.mjs';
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
