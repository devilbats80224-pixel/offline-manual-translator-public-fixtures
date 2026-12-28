import test from 'node:test';import assert from 'node:assert/strict';
import {generatedImageStatusRows,generatedImageStatusFlags} from './current-product-qa-generated-image-status.mjs';
const coverage={observationalOnly:true,imageObserved:9,imageSourceUnknown:0,imageUncertain:3,imageUntranslated:1,graphicSourceUnknown:1};
const pair={source:[...Array(9).fill("native image reading"),"另有 2 段辨識不確定。","圖像或向量來源範圍尚未完整核對。","另有 1 段圖中文字尚未譯出。"],target:[...Array(9).fill("圖字閱讀"),"辨識未確認；已保留原圖。","仍待核對來源範圍；不能視為全部翻譯完成。","圖中文字尚未確認；已保留原圖。"]};
test('actual generated trailing image status is not a translated numeric row, uncertainty stays explicit',()=>{
 const rows=generatedImageStatusRows(pair,coverage);assert.deepEqual([...rows],[[10,"uncertain-recognition"],[11,"source-coverage-held"],[12,"untranslated-image-reading"]]);
 const flags=["number-mismatch","printed-numeric-order-screen","some-other-issue"];
 assert.deepEqual(generatedImageStatusFlags(flags,rows.get(10)),["some-other-issue","generated-image-status","uncertain-recognition"]);
 assert.equal(generatedImageStatusFlags(flags,rows.get(9)),flags);
});
test('missing, foreign, changed, interposed and inconsistent status rows stay ordinary evidence',()=>{
 for(const c of [{...coverage,observationalOnly:false},{...coverage,imageObserved:8},{...coverage,imageSourceUnknown:1},{...coverage,imageUncertain:2},{...coverage,imageUntranslated:2}])assert.equal(generatedImageStatusRows(pair,c),null);
 for(const p of [{...pair,target:pair.target.map((v,i)=>i===9?"不同譯文":v)},{...pair,source:pair.source.map((v,i)=>i===9?"另有 3 段辨識不確定。":v)},{source:[...pair.source.slice(0,10),"extra",...pair.source.slice(10)],target:[...pair.target.slice(0,10),"外來",...pair.target.slice(10)]}])assert.equal(generatedImageStatusRows(p,coverage),null);
});
