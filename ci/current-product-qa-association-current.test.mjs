import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {projectPreviewAssociation} from './current-product-qa-preview.mjs';
const sha=x=>createHash('sha256').update(x).digest('hex');
test('actual exact current bundled 421 seed rows are verified by identity, not stale 418 count',()=>{
 const seeds=Array.from({length:421},(_,i)=>({key:sha('key'+i),translation:'row '+i,targetSHA:sha('row '+i)})),edition=sha('edition');
 const before={records:0,memoryRows:seeds.map(({key,targetSHA})=>({key,targetSHA})),revision:1};
 const after={records:1,memoryRows:[...before.memoryRows,{key:sha('new'),targetSHA:sha('new target')}],revision:2},terminal={edition,historySaved:true},v={mode:'ordinary',edition,seeds,before,after,terminal};
 assert.equal(projectPreviewAssociation(v).expectedSeedCount,421);assert.equal(projectPreviewAssociation(v).seedReadbackCount,421);assert.equal(projectPreviewAssociation(v).newUnverifiedCount,1);
 assert.equal(projectPreviewAssociation({...v,before:{...before,memoryRows:before.memoryRows.slice(1)}}),null);
 assert.equal(projectPreviewAssociation({...v,after:{...after,memoryRows:after.memoryRows.map((r,i)=>i?r:{...r,targetSHA:sha('tamper')})}}),null);
 assert.equal(projectPreviewAssociation({...v,seeds:[...seeds.slice(0,-1),seeds[0]]}),null);
 assert.equal(projectPreviewAssociation({...v,after:{...after,revision:1}}),null);
});
