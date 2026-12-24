import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {projectCurrentPageQA} from './current-product-qa-project.mjs';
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
