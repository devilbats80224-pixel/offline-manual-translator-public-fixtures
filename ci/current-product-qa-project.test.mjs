import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {projectCurrentPageQA} from './current-product-qa-project.mjs';
import {observePrivatePage} from './private-fixture-output-observation.mjs';
const sha=s=>createHash('sha256').update(s).digest('hex');
const body={source:['Use 10 nm'],target:['使用 10 mm']};
function args(){
 const counts=Object.fromEntries(['approvedLiteral','definiteTextUntranslated','unboundIdenticalEnglish','partialEnglishLeft','noChineseBound','emptyBound','qualityFlag','chineseScreenClear','unboundSource','other','duplicateRecognizedSource','actualUnplacedReport','originalNativeStillSearchable','nativeTargetAtAnchor','placementUnknown','verifiedProcedureRelation'].map(k=>[k,0]));
 counts.qualityFlag=1;counts.placementUnknown=1;
 const row={kind:'body',ordinal:1,sourceSha:sha(body.source[0]),targetSha:sha(body.target[0]),category:'qualityFlag',placement:'placementUnknown',procedureRelation:false,sourceSnippet:'secret raw',targetSnippet:'hidden target',near:['private raw']};
 return {document:'synthetic',page:1,edition:'a'.repeat(64),packageSHA:'b'.repeat(64),outputSHA:'c'.repeat(64),sourceNativeSHA:'d'.repeat(64),outputNativeSHA:'e'.repeat(64),sourceGeometrySHA:'f'.repeat(64),outputGeometrySHA:'f'.repeat(64),body,ocr:null,observation:{page:1,sourceNativeItems:1,sourceNativeBoundItems:1,sourceNativeUnboundItems:0,bodyPaired:true,ocrPaired:false,omittedRows:0,counts,rows:[row],visible:{status:'not-observed',rows:[]}}};
}
test('actual observer pair hash checked and raw snippets stripped; missing OCR stays unknown',()=>{
 const x=projectCurrentPageQA(args()),raw=JSON.stringify(x);assert.equal(x.observedPairIdentityComplete,true);assert.equal(x.ocrPaired,false);assert.equal(x.visualAcceptance,'unknown');assert(!raw.includes('secret raw'));assert(!raw.includes('private raw'));assert(!raw.includes(body.target[0]));assert(x.rows[0].qaFlags.some(s=>s.includes('unit')||s.includes('measurement')));
});
test('altered pair, incorrect count, duplicate row and omitted row distinguished',()=>{
 const a=args();assert.throws(()=>projectCurrentPageQA({...a,body:{source:body.source,target:['foreign']}}));
 const x=args();x.observation.counts.other=1;assert.throws(()=>projectCurrentPageQA(x));
 const y=args();y.observation.rows=[];y.observation.omittedRows=1;assert.equal(projectCurrentPageQA(y).observedPairIdentityComplete,false);
 const z=args();z.observation.rows.push(z.observation.rows[0]);assert.throws(()=>projectCurrentPageQA(z));
});
test('native source without nonempty displayed body cannot pass paired-output completeness',()=>{
 const a=args();a.body={source:[''],target:['']};a.observation.rows[0].sourceSha=sha('');a.observation.rows[0].targetSha=sha('');
 const r=projectCurrentPageQA(a);assert.equal(r.bodyPaired,true);assert.equal(r.bodySourceNonemptyCount,0);assert.equal(r.observedPairIdentityComplete,false);
});

test('only source-bound byte-identical standalone URL is an immutable literal; mixed and ordinary words remain untranslated',()=>{
 const cases=[['https://example.com/a?part=10',true],['www.example.com',true],['HTTP://example.com',true],['www.example.com Clean valve',false],['Read https://example.com',false],['Clean valve',false],['AMAT WxP',false]];
 for(const [source,legal] of cases){
  const a=args();a.body={source:[source],target:[source]};const r=a.observation.rows[0];r.sourceSha=r.targetSha=sha(source);r.category='definiteTextUntranslated';r.nativeWitness={start:0,end:0,itemsSha:'a'.repeat(64),boxes:[[0,0,20,10]]};a.observation.counts.qualityFlag=0;a.observation.counts.definiteTextUntranslated=1;
  const x=projectCurrentPageQA(a);assert.equal(x.rows[0].category,legal?'approvedLiteral':'definiteTextUntranslated');assert.equal(x.counts.approvedLiteral,Number(legal));assert.equal(x.counts.definiteTextUntranslated,Number(!legal));assert.equal(x.rows[0].placement,'placementUnknown');assert.equal(x.counts.placementUnknown,1);assert.equal(x.observedPairIdentityComplete,true);assert.equal(x.visualAcceptance,'unknown');
  if(legal){
   const native=r.nativeWitness;delete r.nativeWitness;assert.equal(projectCurrentPageQA(a).rows[0].category,'definiteTextUntranslated');r.nativeWitness=native;
   a.body.target[0]=source+' ';r.targetSha=sha(a.body.target[0]);assert.equal(projectCurrentPageQA(a).rows[0].category,'definiteTextUntranslated');a.body.target[0]=source;r.targetSha=sha(source);
   a.body.source.push('Clean valve');a.body.target.push('Clean valve');a.observation.omittedRows=1;a.observation.counts.definiteTextUntranslated++;a.observation.counts.placementUnknown++;assert.equal(projectCurrentPageQA(a).rows[0].category,'definiteTextUntranslated');assert.equal(projectCurrentPageQA(a).observedPairIdentityComplete,false);
  }
 }
});

test('reclassification requires actual typed native or visual source witness, not a truthy object',async()=>{
 const a=args(),source='www.example.com',it={text:source,x:2,y:4,w:20,h:10,upright:true};a.body={source:[source],target:[source]};
 a.observation=await observePrivatePage({page:1,sourceSha:a.edition,body:a.body,native:[it]});const r=a.observation.rows[0],valid=r.nativeWitness;assert.equal(r.category,'definiteTextUntranslated');assert.equal(projectCurrentPageQA(a).rows[0].category,'approvedLiteral');
 for(const bad of [{},{...valid,itemsSha:'bad'},{...valid,end:1},{...valid,start:-1},{...valid,boxes:[]},{...valid,boxes:[[0,0,20,0]]},{...valid,boxes:[[0,0,NaN,2]]},{...valid,boxes:[new Array(4)]},{...valid,foreign:true}]){r.nativeWitness=bad;assert.equal(projectCurrentPageQA(a).rows[0].category,'definiteTextUntranslated');}
 a.observation=await observePrivatePage({page:1,sourceSha:a.edition,body:a.body,native:[],visualSourceLines:[{text:source,box:[2,4,22,14],confidence:95}]});const v=a.observation.rows[0],visual=v.visualWitness;assert.equal(projectCurrentPageQA(a).rows[0].category,'approvedLiteral');
 for(const bad of [{},{...visual,confidence:84},{...visual,confidence:101},{...visual,box:[2,4,2,14]},{...visual,box:[2,4,Infinity,14]},{...visual,foreign:true}]){v.visualWitness=bad;assert.equal(projectCurrentPageQA(a).rows[0].category,'definiteTextUntranslated');}
 a.ocr=a.body;a.body=null;a.observation=await observePrivatePage({page:1,sourceSha:a.edition,ocr:a.ocr,native:[it],visualSourceLines:[{text:source,box:[2,4,22,14],confidence:95}]});const o=a.observation.rows[0];o.visualWitness=null;o.nativeWitness=valid;assert.equal(projectCurrentPageQA(a).rows[0].category,'definiteTextUntranslated');
});
