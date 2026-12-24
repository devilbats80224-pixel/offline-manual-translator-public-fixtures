import {test} from 'node:test';
import assert from 'node:assert/strict';
import {fixedShards,SHARDS} from './current-product-qa-shards.mjs';
test('fixed 51 / 384 exact manifest group partition',()=>{
 const pageCounts=[8,4,9,11,5,6,17,18,3,7,1,7,6,8,4,7,4,5,7,7,8,7,9,5,8,7,7,5,10,6,4,6,13,10,4,2,11,8,7,4,8,7,17,7,3,4,9,7,14,8,15];
 const rows=Array.from({length:51},(_,i)=>({id:'synthetic-'+i,sha256:i.toString(16).padStart(64,'0'),pages:pageCounts[i],bytes:i===50?87013468-50*1700000:1700000}));
 const m={schema:1,rows},g=fixedShards(m);
 assert.equal(g.length,SHARDS);assert.equal(g.reduce((n,x)=>n+x.pages,0),384);assert.equal(new Set(g.flatMap(g=>g.rows.map(x=>x.id))).size,51);
 assert.deepEqual(fixedShards(m),g);assert.throws(()=>fixedShards({...m,rows:[...rows.slice(0,50),rows[0]]}));
 assert.throws(()=>fixedShards({...m,rows:rows.map((r,i)=>i===0?{...r,pages:9}:r)}));
});
