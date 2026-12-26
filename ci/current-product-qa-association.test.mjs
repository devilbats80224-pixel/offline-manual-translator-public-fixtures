import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {projectAssociation,validateAssociationProjection} from './current-product-qa-association.mjs';
const sha=x=>createHash('sha256').update(x).digest('hex');
const make=()=>{
 const edition=sha('edition'),source='Synthetic verified operation example',target='合成已核對操作範例',scope='fab:amat-p5000-pecvd';
 const row={kind:'body',ordinal:1,sourceSHA:sha(source),targetSHA:sha(target),sourceAnchorSHA:sha('anchor'),category:'chineseScreenClear',qaFlags:[],procedureRelation:true};
 const p={schema:'actual-current-page-qa-projection-v1',edition,page:1,sourceNativeSHA:sha('native'),sourceGeometrySHA:sha('geometry'),bodyPaired:true,omittedRows:0,observedPairIdentityComplete:true,rows:[row]};
 const prior={records:0,pages:null,revision:1,memoryRows:[]};
 const live={ordinal:0,sourceSHA:row.sourceSHA,targetSHA:row.targetSHA,storedTargetSHA:row.targetSHA,state:'verified-current-relation'};
 const key=sha(JSON.stringify(['verified-automatic-phrase-v1',scope,source]));
 const after={records:1,revision:2,memoryRows:[{key,targetSHA:row.targetSHA}],pages:[{edition,page:1,pageSHA:sha('app graph'),automaticStore:false,paintAuthority:false,rows:[live]}]};
 const batch={input:1,eligible:1,alreadyBound:0,duplicateOrHeld:0,reproofRejected:0,capacityHeld:0,newPairs:1,conflictBlocked:0,durableReadback:true,changed:true};
 const terminal={edition,historySaved:true,state:'readback-confirmed',batch};
 const args={edition,terminal,before:prior,after,pages:[p],body:{1:{source:[source],target:[target]}},pins:[],scope:'fab:amat-p5000-pecvd',profile:'fab',verifyReusable:async()=>{const termsSHA=sha('terms'),nativePageLinesSHA=sha('lines'),adjacentPageLinesSHA=sha('adjacent'),documentLinesSHA=sha('document'),profile='fab';return {termsSHA,nativePageLinesSHA,adjacentPageLinesSHA,documentLinesSHA,profile,contextSHA:sha(JSON.stringify(['independent-native-reusable-context-v1',edition,1,1,row.sourceAnchorSHA,p.sourceNativeSHA,p.sourceGeometrySHA,nativePageLinesSHA,adjacentPageLinesSHA,documentLinesSHA,termsSHA,scope,profile]))};}};
 return {args,row,p,live,after,terminal,d:{sourceSha:edition,pagesObserved:[p]}};
};
test('fresh independent source/target and actual new durable readback; not promotion',async()=>{
 const {args,d}=make(),result=await projectAssociation(args);
 assert.equal(result.rows[0].state,'new-context-review-input');assert.equal(result.rows[0].memoryState,'new-durable-readback');assert.equal(result.automaticPromotion,false);assert.equal(validateAssociationProjection(result,d),true);assert.equal(JSON.stringify(result).includes(args.body[1].source[0]),false);assert.equal(JSON.stringify(result).includes(args.after.memoryRows[0].key),false);
});
test('screen clear, unbound, withheld or missing live identity never candidates',async()=>{
 for(const change of [x=>{x.row.procedureRelation=false;x.args.verifyReusable=async()=>false;},x=>x.row.sourceAnchorSHA=null,x=>x.live.state='review-required',x=>x.row.qaFlags=['issue'],x=>x.after.pages=[]]){
  const x=make();change(x);const r=await projectAssociation(x.args);assert.equal(r.rows[0].state,'held');assert.notEqual(r.rows[0].memoryState,'new-durable-readback');
 }
});
test('wrong edition/ordinal/current/stored target, forged commit or non-fresh baseline held',async()=>{
 for(const change of [x=>x.terminal.edition=sha('other'),x=>x.live.ordinal=1,x=>x.live.storedTargetSHA=sha('wrong'),x=>x.live.targetSHA=sha('wrong'),x=>x.after.revision=1,x=>x.args.before.memoryRows=x.after.memoryRows,x=>x.after.memoryRows=[]]){
  const x=make();change(x);await assert.rejects(projectAssociation(x.args));
 }
});
test('existing exact reviewed context distinct from new, no generic admission',async()=>{
 const x=make();x.live.state='existing-reviewed-context';x.terminal.state='not-eligible';x.terminal.batch=null;x.after.memoryRows=[];
 x.args.pins=[{edition:x.p.edition,page:1,ordinal:1,sourceSHA:x.row.sourceSHA,targetSHA:x.row.targetSHA,nativeAnchorSHA:x.row.sourceAnchorSHA,sourceNativeSHA:x.p.sourceNativeSHA,sourceGeometrySHA:x.p.sourceGeometrySHA,contextSHA:sha('context'),reviewEvidenceSHA:sha('review'),state:'verified-relation'}];
 const r=await projectAssociation(x.args);assert.equal(r.rows[0].state,'already-pinned');assert.equal(r.rows[0].memoryState,'not-applicable');assert.equal(validateAssociationProjection(r,x.d),true);
 x.p.bodyPaired=false;assert.equal(validateAssociationProjection(r,x.d),false);x.p.bodyPaired=true;
 x.p.rows.push({...x.row,ordinal:2});r.rows.push({...r.rows[0],ordinal:2});assert.equal(validateAssociationProjection(r,x.d),false);x.p.rows.pop();r.rows.pop();
 x.args.pins[0].state='source-only';assert.equal((await projectAssociation(x.args)).rows[0].state,'held');
});
test('generic authority independently denied even with observed memory key',async()=>{
 const x=make();x.args.verifyReusable=async()=>false;const r=await projectAssociation(x.args);assert.equal(r.rows[0].memoryState,'stored-context-held');assert.equal(r.rows[0].state,'new-context-review-input');
});
test('aggregate rejects mismatched native/target/ordinal and raw extras',async()=>{
 for(const change of [r=>r.rows[0].sourceSHA=sha('other'),r=>r.rows[0].ordinal=2,r=>r.rows[0].nativeAnchorSHA=null,r=>r.rows[0].context.previousSHA=sha('foreign neighbor'),r=>r.rows[0].context.contextSHA=sha('foreign context'),r=>r.rows[0].memoryProofSHA=sha('foreign readback'),r=>r.rows[0].raw='source',r=>r.automaticPromotion=true]){
  const x=make(),r=await projectAssociation(x.args);change(r);assert.equal(validateAssociationProjection(r,x.d),false);
 }
});

test('old procedure screen may be held while fresh exact generic proof independently succeeds; no flag-only admission',async()=>{
 const x=make();x.row.procedureRelation=false;const r=await projectAssociation(x.args);assert.equal(r.rows[0].state,'held');assert.equal(r.rows[0].memoryState,'new-durable-readback');assert.equal(validateAssociationProjection(r,x.d),true);
 x.args.verifyReusable=async()=>true;const held=await projectAssociation(x.args);assert.equal(held.rows[0].memoryState,'stored-context-held');assert.equal(validateAssociationProjection(held,x.d),true);
 x.row.sourceAnchorSHA=null;const unbound=await projectAssociation(x.args);assert.equal(unbound.rows[0].memoryState,'stored-source-or-quality-held');assert.equal(validateAssociationProjection(unbound,x.d),true);
});

test('exact original group is a separate reading-only witness; durable target still independently reproofed',async()=>{
 const x=make();x.row.sourceAnchorSHA=null;x.row.category='unboundSource';x.row.procedureRelation=false;x.p.sourceNativeItems=2;
 const group={ordinal:1,sourceSHA:x.row.sourceSHA,geometrySHA:sha('group geometry'),memberIndices:[0,1],memberSHA:sha('members'),lineItemSHAs:[sha('line')]};group.groupSHA=sha(JSON.stringify(['independent-native-reading-group-v1',x.p.edition,1,x.p.sourceNativeSHA,x.p.sourceGeometrySHA,1,group.sourceSHA,group.geometrySHA,group.memberIndices,group.memberSHA,group.lineItemSHAs]));
 x.args.readingGroups=new Map([['1:1',group]]);x.args.verifyReusable=async()=>{const termsSHA=sha('terms'),nativePageLinesSHA=sha('lines'),adjacentPageLinesSHA=sha('adjacent'),documentLinesSHA=sha('document'),profile='fab';return {termsSHA,nativePageLinesSHA,adjacentPageLinesSHA,documentLinesSHA,profile,contextSHA:sha(JSON.stringify(['independent-native-reusable-context-v1',x.p.edition,1,1,group.groupSHA,x.p.sourceNativeSHA,x.p.sourceGeometrySHA,nativePageLinesSHA,adjacentPageLinesSHA,documentLinesSHA,termsSHA,x.args.scope,profile]))};};
 const r=await projectAssociation(x.args);assert.equal(r.rows[0].state,'held');assert.equal(r.rows[0].nativeAnchorSHA,null);assert.equal(r.rows[0].memoryState,'new-durable-readback');assert.equal(r.automaticPromotion,false);assert.equal(validateAssociationProjection(r,x.d),true);
 const forged=structuredClone(r);forged.rows[0].nativeReadingGroup.memberIndices=[1];assert.equal(validateAssociationProjection(forged,x.d),false);
 x.args.verifyReusable=async()=>false;const hold=await projectAssociation(x.args);assert.equal(hold.rows[0].memoryState,'stored-context-held');assert.equal(validateAssociationProjection(hold,x.d),true);
 x.row.qaFlags=['number-mismatch'];assert.equal((await projectAssociation(x.args)).rows[0].memoryState,'stored-source-or-quality-held');
});
