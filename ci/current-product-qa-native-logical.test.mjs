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
