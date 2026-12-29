import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {registerHooks} from 'node:module';
import {reproveReviewedMainMarker as prior,reconstructedMainProofRequired as priorRequired} from './current-product-qa-main-reviewed-roles-prior.mjs';
import {reproveReviewedMainMarker as fixed,reconstructedMainProofRequired} from './current-product-qa-main-reviewed-roles.mjs';
// Invented source-only current owner; real parser, reviewed data, native
// association registry, semantic reading and commit seals. No render/model.
test('reviewed typed label independent marker reproof: actual prior fails and current exact approved role succeeds',async()=>{
 const H=s=>createHash('sha256').update(s).digest('hex'),original=Uint8Array.of(5,8,0,4),edition=H(original);
 const source='Alignment reference mark',target='對準參考標記',role='reviewed-typed-label-v1',lines=['P5000 Chamber A TEOS SOP',source,'Complete the maintenance record.'];
 let reviewed=null;const sourceCatalogue=new URL('../src/reviewed-complete-native-source-groups.json',import.meta.url).href;
 const hook=registerHooks({load(url,context,next){if(url===sourceCatalogue){assert.ok(reviewed);return {format:'json',source:JSON.stringify(reviewed),shortCircuit:true};}return next(url,context);}});
 try{
  const {recordNativeItemOwnership,nativeLineSourceProjection,bindNativeItemOwnershipDocument,nativeItemOwnershipForPage}=await import('../src/native-item-ownership.mjs');
  const {detectDocumentProfile}=await import('../src/document-profile.mjs');
  const {detectAutomaticMemoryScopeForDocument,automaticRenderingScope}=await import('../src/automatic-translation-memory.mjs');
  const {parseGlossary}=await import('../src/core.mjs'),{defaultTerms}=await import('../src/glossary.mjs'),{maintenanceContext}=await import('../src/translation-quality.mjs');
  const makeNative=()=>{
   const items=lines.map((str,i)=>({str,dir:'ltr',transform:[10,0,0,10,40,700-i*25],width:Math.min(500,str.length*5),height:10,hasEOL:true,fontName:'F1'})),raw={items};
   const boxes=items.map(item=>({...nativeLineSourceProjection([item]),noOverlay:false})),units=boxes.map((b,i)=>({text:lines[i],orig:lines[i],boxes:[b],tr:null,put(v){this.tr=v;}}));
   const view={width:600,height:800,rotation:0,viewBox:[0,0,600,800],transform:[1,0,0,-1,0,800]},section={p:1,view,units};
   recordNativeItemOwnership(raw,section,new Map(boxes.map((b,i)=>[b,[i]])));
   const doc={fileDigest:edition,sections:[section],scannedPages:[],renderComparison(){throw Error('source-only fixture must not render');}};
   doc.nativeSourceItemAt=bindNativeItemOwnershipDocument(doc.sections,edition);
   return {raw,section,doc,units,view};
  };
  const first=makeNative(),p=first.section,owner=nativeItemOwnershipForPage(p).rows[1];
  const rawRows=first.raw.items.map(x=>[x.str,x.dir,x.transform,x.width,x.height,x.hasEOL]),nativeRows=p.units.map(u=>[u.text,u.orig,u.boxes.map(b=>[b.x,b.y,b.w,b.h,b.noOverlay===true])]);
  assert.equal(owner.role,'native-extraction-source-items-only');assert.deepEqual(owner.indices,[1]);
  reviewed={ownerProofVersion:2,pages:[{edition,page:1,pageCount:1,rotation:0,rawCount:rawRows.length,rawSHA:H(JSON.stringify(rawRows)),nativeSHA:H(JSON.stringify([1,0,nativeRows])),fontPartitionSHA:H(JSON.stringify([0,0,0])),
   groups:[{sourceSHA:H(source),targetSHA:H(target),target,previousSHA:H(lines[0]),nextSHA:H(lines[2]),rows:[{index:1,sourceSHA:H(source),ownerSHA:H(JSON.stringify([owner.ordinal,owner.sourceSHA,owner.geometrySHA,owner.indices,owner.role,[1]]))}],singleMemberMainRole:role}]}],crossPageGroups:[]};
  const {preparePublicReconstructedBodyReading,readPublicReconstructedBodyReading}=await import('../src/public-reconstructed-body-reading.mjs');
  const semantic=await import('../src/source-semantic-group.mjs');
  const {acceptsApprovedEtchText}=await import('../src/etch-equipment-terms.mjs'),{acceptsApprovedBrandText}=await import('../src/approved-consumable-brands.mjs');
  const readers={...semantic,acceptsApprovedEtchText,acceptsApprovedBrandText};
  const marker=()=>({members:[{page:1,ordinal:2}],sourceSHA:H(source),targetSHA:H(target),singleMemberMainRole:role});
  async function setup(){
   const x=makeNative(),{doc,raw,section,units,view}=x,profile=detectDocumentProfile(doc.sections),scope=detectAutomaticMemoryScopeForDocument(doc,profile),terms=parseGlossary(defaultTerms(profile));let live=true;
   const current=()=>live,blocked=()=>false;
   const tok=await preparePublicReconstructedBodyReading({source:original,edition,pageCount:1,raw,section,sections:doc.sections});assert.ok(tok,'exact current compiled source pin');
   doc.publicReconstructedBodyReadingAt=()=>readPublicReconstructedBodyReading(tok);
   const associations=semantic.prepareReviewedCompleteNativeAssociations(doc,0,{profile,scope,terms,current,blocked});
   const completeGroups=semantic.reviewedNativeCompleteGroupsForPage(doc,0,associations);
   assert.equal(completeGroups.length,1,'actual private complete typed group');
   const priorTarget=semantic.reviewedNativeCompleteGroupTarget(completeGroups[0],doc);
   assert.equal(priorTarget.singleMemberMainRole,role);assert.equal(priorTarget.text,target);assert.equal(priorTarget.current(),true);
   const context={profile,documentScope:automaticRenderingScope(scope),automaticMemoryScope:scope,documentDigest:edition,sourcePage:1,nativeDocumentRef:doc,nativeSectionRef:section,nativePageUnits:units,nativePageView:view,nativePageRotation:0,nativePageLines:lines.slice(),nativeDocumentLines:lines.slice(),nativeAdjacentPageLines:{prev:null,next:null},maintenanceContext:maintenanceContext(lines),documentMaintenanceContext:maintenanceContext(lines)};
   return {args:{doc,page:1,marker:marker(),completeGroups,profile,scope,terms,current,blocked,context,readers},retire:()=>{live=false;}};
  }
  const a=await setup(); assert.equal(priorRequired([a.args.marker],1),true);assert.equal(reconstructedMainProofRequired([a.args.marker],1),true);
  assert.equal(await prior(a.args),null,'old independent marker rejects genuine approved typed role');
  const proof=await fixed(a.args);assert.ok(proof?.current(),'new reproof crosses existing actual private approved commit');
  assert.equal(proof.group.role,'native-reviewed-complete-reading');assert.equal(proof.marker.singleMemberMainRole,role);assert.equal(proof.marker.sourceSHA,H(source));assert.equal(proof.marker.targetSHA,H(target));
  assert.deepEqual(Object.keys(proof).sort(),['current','group','marker']);assert.equal(proof.paintAuthority,undefined);assert.equal(proof.saveVerified,undefined);
  a.retire();assert.equal(proof.current(),false);
  for(const mutate of [m=>m.singleMemberMainRole='arbitrary',m=>m.singleMemberMainRole='numbered-complete-v1',m=>m.sourceSHA=H('other source'),m=>m.targetSHA=H('other target'),m=>m.members[0].ordinal=1,m=>m.members.push({page:1,ordinal:3})]){
   const x=await setup();mutate(x.args.marker);assert.equal(await fixed(x.args),null,'foreign role/source/target/member must not pass');
  }
  const b=await setup(),c=await setup();assert.equal(await fixed({...b.args,completeGroups:c.args.completeGroups}),null);
  const d=await setup();assert.equal(await fixed({...d.args,blocked:()=>true}),null);
 }finally{hook.deregister();}
});