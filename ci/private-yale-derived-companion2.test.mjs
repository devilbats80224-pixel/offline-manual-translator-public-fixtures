import {test} from 'node:test';import assert from 'node:assert/strict';
import {readExactDerivedYaleCompanion as read} from '../src/approved-derived-yale-companion-relations.mjs';
const ctx={documentDigest:'74d40a3588a7d5680a89357920155c187bb904dede174113593b8ba2abbe0a7c',sourcePage:7};
const lines=Array(18).fill('other').concat(['step height will update on the left side of the screen.','3. Press STATS','to view any parameters checked in the recipe dialogue.','a. Press CALC','to update STATS after the cursors have been moved.','4. To save your data, use the “File” menu to save the scan to the computer. The file cannot']);
test('both original companion positions only, 22 rejection controls',()=>{
 for(const [i,target] of [[20,'查看配方對話框所勾選的任何參數。'],[22,'在游標移動後更新統計（STATS）。']]){
  const s=lines[i];assert.equal(read(s,lines,ctx),target);
  for(const [a,b,c] of [[s,lines,{...ctx,documentDigest:'0'}],[s,lines,{...ctx,sourcePage:6}],[s,['prepend',...lines],ctx],[s,[...lines,s],ctx],[s+'x',lines,ctx]])assert.equal(read(a,b,c),null);
  for(let j=18;j<24;j++){const bad=lines.slice();bad[j]+='x';assert.equal(read(s,bad,ctx),null)}
 }
});
