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

test('whole reconstructed reading is counted once, independent exact original owners and both stable cards only',async()=>{
 const {readFile}=await import('node:fs/promises');
 const edition=H('group edition'),source='The corrected sentence continues here.',target='修正後的句子在此繼續。',original=['The correc�ed sentence','continues here.'],logical=['The corrected sentence','continues here.'];
 const members=original.map((s,i)=>[i,H(s),H(logical[i]),H('geometry'+i)]),pin=[edition,1,0,H(source),H(target),members];
 const code=await readFile(new URL('./current-product-qa-reconstructed-group.mjs',import.meta.url),'utf8');
 const url=s=>'data:text/javascript;base64,'+Buffer.from(s).toString('base64');
 const m=await import(url(code.replace('./current-product-qa-reconstructed-group-pins.mjs',url('export const reconstructedGroupPins='+JSON.stringify([pin])))));
 const section={p:1,view:{rotation:0},units:original.map(orig=>({orig,text:orig}))};
 const owners=members.map((x,i)=>({role:'native-extraction-source-items-only',sourceSHA:x[1],geometrySHA:x[3],indices:[i]}));
 const items=[{text:original[0]},{text:original[1]}],geometry='exact geometry';
 const a={edition,page:1,p:{items,geometry,sourceSection:section,logicalSourceProofs:[{ordinal:1,kind:'damaged-ligature',originalSource:original[0],source:logical[0],rawIndices:[0]}]},pair:{source:original.slice(),target:original.slice()},before:{adjacent:[{source,target}]},after:{adjacent:[{source,target}]},ownershipForPage:s=>s===section?{rows:owners}:null};
 const groups=m.projectReconstructedGroups(a);assert.equal(groups.length,1);assert.equal(groups[0].members.length,2);assert.equal(groups[0].targetSHA,H(target));assert.equal(groups[0].physical,'original-body-retained');assert.equal(groups[0].automaticPromotion,false);assert.ok(!JSON.stringify(groups).includes(source)&&!JSON.stringify(groups).includes(target));
 const d={sourceSha:edition,pagesObserved:[{sourceNativeSHA:hash(items),sourceGeometrySHA:H(geometry),rows:members.map(x=>({kind:'body',ordinal:x[0]+1,sourceSHA:x[1],targetSHA:x[1],sourceAnchorSHA:H('anchor'+x[0])}))}]};
 assert.equal(m.validateReconstructedGroups(groups,d),true);
 for(const v of [{...a,after:{adjacent:[]}},{...a,before:{adjacent:[{source,target},{source,target}]},after:{adjacent:[{source,target},{source,target}]}},{...a,after:{adjacent:[{source,target:target+'不同'}]}},{...a,pair:{source:original,target:[target,original[1]]}},{...a,ownershipForPage:()=>({rows:[owners[0],{...owners[1],geometrySHA:H('foreign')}]})},{...a,p:{...a.p,logicalSourceProofs:[]}},{...a,ownershipForPage:()=>({rows:[owners[0],{...owners[1],indices:[0]}]})}])assert.deepEqual(m.projectReconstructedGroups(v),[]);
 const forged=structuredClone(groups);forged[0].members[1][3]=H('changed');forged[0].proofSHA=hash([edition,Object.fromEntries(Object.entries(forged[0]).filter(([k])=>k!=='proofSHA'))]);assert.equal(m.validateReconstructedGroups(forged,d),false);
 assert.equal(m.validateReconstructedGroups(groups,{...d,pagesObserved:[{...d.pagesObserved[0],rows:d.pagesObserved[0].rows.slice(0,1)}]}),false);
});

test('new group-card observation does not alter existing per-member classification when group visibility changes',()=>{
 const {args}=fixture();const old=projectNativeLogical(args);args.observed[1].adjacent=[{source:'other source',target:'other target'}];args.saved[1].adjacent=[];const current=projectNativeLogical(args);assert.deepEqual(current.rows,old.rows);assert.deepEqual(current.reconstructedGroups,[]);
});

test('real DOM witness captures separate group aside once, never per-member placeholder or hidden card',async()=>{
 const {domWitness}=await import('./current-product-qa-dom-witness.mjs');
 const rect=[{left:1,top:2,width:100,height:12}],element=(textContent,parentElement=null)=>({isConnected:true,hidden:false,parentElement,textContent,rect,style:{display:'block',visibility:'visible',opacity:'1'},getClientRects(){return this.rect;}});
 const ancestor=element(''),node=element('',ancestor),target=element('完整譯文',node),source=element('Whole source',node);node.querySelectorAll=()=>[target,source];
 const card={querySelector:k=>k==='h3'?{textContent:'PDF 第 1 頁'}:{textContent:'original'},querySelectorAll:k=>k.includes('data-native-adjacent-logical-reading')?[node]:[]};
 const previous=[globalThis.document,globalThis.getComputedStyle];
 try{globalThis.document={querySelectorAll:k=>k==='#results > section'?[card]:[],getElementById:()=>null,querySelector:()=>null};globalThis.getComputedStyle=e=>e.style;assert.deepEqual(domWitness().nativeLogical[1].adjacent,[{source:'Whole source',target:'完整譯文'}]);
 for(const [e,k,v] of [[node,'hidden',true],[target,'hidden',true],[source,'hidden',true],[ancestor,'hidden',true],[target,'rect',[]],[source,'rect',[{left:1,top:2,width:0,height:12}]],[node,'rect',[{left:Infinity,top:2,width:100,height:12}]],[ancestor,'style',{...ancestor.style,opacity:'0'}],[target,'style',{...target.style,visibility:'hidden'}],[source,'style',{...source.style,display:'none'}]]){const old=e[k];e[k]=v;assert.deepEqual(domWitness().nativeLogical[1].adjacent,[null]);e[k]=old;}}
 finally{[globalThis.document,globalThis.getComputedStyle]=previous;}
});
