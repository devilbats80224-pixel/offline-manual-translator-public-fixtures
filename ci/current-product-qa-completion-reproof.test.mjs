import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {reproveCompletionResiduals,validateCompletionResiduals} from './current-product-qa-completion-reproof.mjs';
const h=x=>createHash('sha256').update(typeof x==='string'?x:JSON.stringify(x)).digest('hex');
test('one exact unresolved body reproof per source owner, never repeat observed whole reading or unbound OCR',async()=>{
 const source=['Synthetic whole group one','Synthetic complete source two','Synthetic OCR fragment'],target=[source[0],'未完成',source[2]],edition=h('edition');
 const rows=source.map((s,i)=>({kind:i===2?'ocr':'body',ordinal:i+1,category:'partialEnglishLeft',sourceSHA:h(s),targetSHA:h(target[i]),sourceAnchorSHA:i===2?null:h('anchor'+i)}));
 const p={schema:'actual-current-page-qa-projection-v1',page:1,bodyPaired:true,observedPairIdentityComplete:true,omittedRows:0,sourceNativeSHA:h('native'),sourceGeometrySHA:h('geometry'),rows};
 const paragraphs={rows:[{status:'whole-reading-screened',physicalMemberState:'all-original',targetSHA:h('reviewed whole'),members:[{page:1,ordinal:1,sourceSHA:rows[0].sourceSHA,proof:{groupSHA:h('proof')}}]}]};
 let calls=0;const context={resolveResidual:async(s,t,page,ordinal)=>{calls++;assert.equal(ordinal,2);assert.equal(s,source[1]);return {state:'existing-approved-reading-available',attempts:0,candidateTargetSHA:h('完整譯文'),contextSHA:h('context')};}};
 const actual=await reproveCompletionResiduals({edition,pages:[p],body:{1:{source,target}},context,paragraphs});
 assert.equal(calls,1);assert.deepEqual(actual.rows.map(r=>r.state),['whole-reading-already-observed','existing-approved-reading-available']);assert.equal(actual.modelCalls,0);assert.equal(actual.automaticPromotion,false);
 const doc={sourceSha:edition,pagesObserved:[p],nativeParagraphs:paragraphs};assert.equal(validateCompletionResiduals(actual,doc),true);
 const wrong=structuredClone(actual);wrong.rows[1].priorTargetSHA=h('other');wrong.indexSHA=h(wrong.rows);assert.equal(validateCompletionResiduals(wrong,doc),false);
 assert.ok(!JSON.stringify(actual).includes(source[1]));
});
