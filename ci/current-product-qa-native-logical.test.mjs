import test from 'node:test';import assert from 'node:assert/strict';import {createHash} from 'node:crypto';
import {projectNativeLogical,validateNativeLogicalProjection} from './current-product-qa-native-logical.mjs';
const H=x=>createHash('sha256').update(x).digest('hex'),hash=x=>H(JSON.stringify(x));
function fixture(){
 const edition=H('edition'),geometry='[view,0]',items=[{text:'A'},{text:'B'},{text:'C'}],proofs=[
  {ordinal:1,kind:'damaged-ligature',source:'Corrected sentence.',originalSource:'Corrected sen�ence.',rawIndices:[0],operators:[2]},
  {ordinal:2,kind:'overprint',source:'AMAT',originalSource:'AMATAMAT',rawIndices:[1],operators:[4],manufacturerSource:true},
  {ordinal:3,kind:'multi-clip',source:'Incomplete group',originalSource:'Incomplete groupIncomplete group',rawIndices:[2],operators:[6]}];
 const observed={1:{state:'rendered',source:proofs.map(q=>q.source).join('\n'),target:['中文草稿待核對','AMAT（已核對製造商原文；原位待核對）','原文片段未完整；待完整上下文核對'].join('\n')}};
 const args={edition,sourcePages:[{items,geometry,logicalSourceProofs:proofs,logicalCandidateCount:4}],body:{1:{source:proofs.map(q=>q.originalSource),target:proofs.map(q=>q.originalSource)}},observed,saved:structuredClone(observed),screen:(_s,t)=>t==='中文譯文。'};
 const d={sourceSha:edition,pages:1,pagesObserved:[{page:1,sourceNativeSHA:hash(items),sourceGeometrySHA:H(geometry),rows:proofs.map(q=>({kind:'body',ordinal:q.ordinal,sourceSHA:H(q.originalSource),targetSHA:H(q.originalSource)}))}]};
 return {args,d};
}
test('actual original logical source groups and stable page card permit only typed visible reading observation',()=>{
 const {args,d}=fixture();let r=projectNativeLogical(args);
 assert.deepEqual(r.rows.map(x=>x.state),['reading-held-visible-origin-unknown','manufacturer-literal-visible','incomplete-context-visible']);assert.equal(r.pages[0].unproved,1);assert.equal(r.rows[1].targetSHA,r.rows[1].sourceSHA);assert.ok(r.rows.every(x=>x.physical==='original-body-retained'&&x.semanticAcceptance==='unknown'&&!x.automaticPromotion));assert.equal(validateNativeLogicalProjection(r,d),true);
 args.observed[1].target=args.observed[1].target.replace('中文草稿待核對','中文譯文。');args.saved=structuredClone(args.observed);r=projectNativeLogical(args);assert.equal(r.rows[0].state,'reading-screened-visible-origin-unknown');assert.equal(r.rows[0].targetSHA,H('中文譯文。'));assert.equal(JSON.stringify(r).includes('中文譯文。'),false);
 const bad=structuredClone(r);bad.rows[0].ordinal=2;bad.indexSHA=hash([bad.pages,bad.rows]);assert.equal(validateNativeLogicalProjection(bad,d),false);
});
test('foreign, changed, duplicated, unbound or missing card does not invent approval or absence cause',()=>{
 for(const change of [a=>a.saved[1].target='foreign',a=>{a.observed[1].source='foreign';a.saved=structuredClone(a.observed);},a=>{a.observed[1].source='AMAT\nAMAT\nIncomplete group';a.saved=structuredClone(a.observed);},a=>{a.observed[1].source='AMAT\nCorrected sentence.\nIncomplete group';a.saved=structuredClone(a.observed);}]){
  const {args}=fixture();change(args);assert.ok(projectNativeLogical(args).rows.every(r=>r.state==='observation-unbound'));
 }
 const {args}=fixture();args.observed=args.saved={1:{state:'not-rendered'}};assert.ok(projectNativeLogical(args).rows.every(r=>r.state==='not-rendered-reason-unknown'));args.body[1].source[0]='foreign';assert.equal(projectNativeLogical(args).rows[0].state,'observation-unbound');
});

// Synthetic controlled pin boundary: actual projector/aggregate validators,
// not a public copy of any reviewed source or target.
test('bundled role needs independently proved complete native members and one stable exact marker plus target, not an app flag',async()=>{
 const {registerHooks}=await import('node:module');
 const edition=H('synthetic-role-edition'),page=1,ordinal=1,q={ordinal,kind:'damaged-ligature',source:'Preparation',originalSource:'Prepara�on',rawIndices:[0],operators:[2]};
 const lines=[q.originalSource,'Synthetic companion'],source=q.source+' '+lines[1],target='合成標題測試';
 const units=lines.map((text,i)=>({text,orig:text,boxes:[{x:10,y:700-i*15,w:100,h:12,noOverlay:false}]}));
 const members=units.map((u,i)=>({ordinal:i+1,originalSourceSHA:H(u.orig),logicalSourceSHA:H(i===0?q.source:u.orig),geometrySHA:H('geometry'+i),rawIndices:[i],boxes:u.boxes.map(b=>[b.x,b.y,b.w,b.h,false])}));
 const items=[{text:'fixture'}],geometry='fixture-geometry',raw={page,ordinal,kind:q.kind,manufacturerSource:false,sourceNativeSHA:hash(items),sourceGeometrySHA:H(geometry),originalSourceSHA:H(q.originalSource),sourceSHA:H(q.source),rawIndices:q.rawIndices,operators:q.operators};
 const pin={edition,page,ordinal,role:'atomic-running-title',sourceSHA:H(source),targetSHA:H(target),sourceProofSHA:hash([edition,raw]),sourceNativeSHA:raw.sourceNativeSHA,sourceGeometrySHA:raw.sourceGeometrySHA,pageSHA:hash(units.map(u=>[u.text,u.boxes.map(b=>[b.x,b.y,b.w,b.h].map(n=>Math.round(n*1000))),[false]])),neighbors:[null,null],members};
 const roleURL=new URL('./current-product-qa-native-logical-role.mjs?synthetic',import.meta.url).href,projectionURL=new URL('./current-product-qa-native-logical.mjs?synthetic',import.meta.url).href;
 const stub='data:text/javascript,'+encodeURIComponent('export const nativeLogicalRolePins='+JSON.stringify([pin]));
 const hook=registerHooks({resolve(spec,ctx,next){
  if(ctx.parentURL===roleURL&&spec==='./current-product-qa-native-logical-role-pins.mjs')return {url:stub,shortCircuit:true};
  if(ctx.parentURL===projectionURL&&spec==='./current-product-qa-native-logical-role.mjs')return {url:roleURL,shortCircuit:true};
  return next(spec,ctx);
 }});
 let controlled;try{controlled=await import(projectionURL);}finally{hook.deregister();}
 const owners=members.map(m=>({role:'native-extraction-source-items-only',sourceSHA:m.originalSourceSHA,geometrySHA:m.geometrySHA,indices:m.rawIndices}));
 const marker={state:'bundled-role-reviewed',edition,page,ordinal:0,ownerSHA:H('realm-specific-owner'),originalSourceSHA:H(q.originalSource),logicalSourceSHA:H(q.source)};
 const observed={1:{state:'rendered',source,target,attempts:[marker]}},args={edition,sourcePages:[{items,geometry,sourceSection:{p:1,view:{rotation:0},units},logicalSourceProofs:[q],logicalCandidateCount:1}],body:{1:{source:lines,target:lines.slice()}},observed,saved:structuredClone(observed),screen:()=>false,ownershipForPage:()=>({rows:owners})};
 const d={sourceSha:edition,pages:1,pagesObserved:[{page,sourceNativeSHA:raw.sourceNativeSHA,sourceGeometrySHA:raw.sourceGeometrySHA,rows:members.map(m=>({kind:'body',ordinal:m.ordinal,sourceSHA:m.originalSourceSHA,targetSHA:m.originalSourceSHA,sourceAnchorSHA:H('anchor'+m.ordinal)}))}]};
 assert.notEqual(projectNativeLogical(args).rows[0].state,'bundled-role-reviewed');
 let r=controlled.projectNativeLogical(args);assert.equal(r.rows[0].state,'bundled-role-reviewed');assert.equal(r.rows[0].targetSHA,H(target));assert.equal(r.rows[0].semanticAcceptance,'unknown');assert.equal(r.rows[0].placementAcceptance,'unknown');assert.equal(r.rows[0].automaticPromotion,false);assert.equal(controlled.validateNativeLogicalProjection(r,d),true);
 assert.equal(JSON.stringify(r).includes(source),false);assert.equal(JSON.stringify(r).includes(target),false);
 const changes=[
  a=>a.saved[1].attempts[0].ownerSHA=H('changed'),
  a=>{a.observed[1].attempts=[];a.saved=structuredClone(a.observed);},
  a=>{a.observed[1].attempts.push({...marker,state:'active-owner-known-held'});a.saved=structuredClone(a.observed);},
  a=>{a.observed[1].attempts[0].edition=H('foreign');a.saved=structuredClone(a.observed);},
  a=>{a.observed[1].target='wrong target';a.saved=structuredClone(a.observed);},
  a=>{a.observed[1].source=q.source;a.saved=structuredClone(a.observed);},
  a=>a.sourcePages[0].sourceSection.units.pop(),
  a=>a.sourcePages[0].sourceSection.units[1].boxes[0].x+=100,
  a=>a.body[1].target[0]='changed physical row',
  a=>a.body[1].source[1]='wrong companion',
 ];
 for(const change of changes){const a=structuredClone({...args,screen:null,ownershipForPage:null});a.screen=args.screen;a.ownershipForPage=args.ownershipForPage;change(a);assert.notEqual(controlled.projectNativeLogical(a).rows[0].state,'bundled-role-reviewed');}
 for(const change of [v=>v.rows[0].reviewedRole.memberSHA=H('foreign'),v=>v.rows[0].reviewedRole.wholeSourceSHA=H('foreign'),v=>v.rows[0].targetSHA=H('foreign')]){
  const bad=structuredClone(r);change(bad);bad.indexSHA=hash([bad.pages,bad.rows]);assert.equal(controlled.validateNativeLogicalProjection(bad,d),false);
 }
 const missing=structuredClone(d);missing.pagesObserved[0].rows.pop();assert.equal(controlled.validateNativeLogicalProjection(r,missing),false);
});
