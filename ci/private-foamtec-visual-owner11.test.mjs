import {exclusiveChanged,exclusiveOwnerInk} from './private-foamtec-visual-owner11-pixels.mjs';
import {test} from 'node:test';import assert from 'node:assert/strict';import {readFile} from 'node:fs/promises';import {createHash} from 'node:crypto';import {join} from 'node:path';
const h=b=>createHash('sha256').update(b).digest('hex'),root=process.env.PRIVATE_FIXTURE_ROOT;
test('exact 11 native source owner preflights across 10 pages, four disjoint shards, no new paint authority',async()=>{const b=await readFile(join(root,'ci','foamtec-visual-owner11-plan.json'));assert.equal(h(b),'5a23c206b0ddc6c7f163b1b1548da1a1623e9d9d407d5779f1b5f79a73258a99');const p=JSON.parse(b),r=p.rows;assert.equal(r.length,11);assert.equal(new Set(r.map(x=>x.sourceSHA)).size,11);assert.equal(new Set(r.map(x=>x.document+':'+x.page)).size,10);assert.deepEqual([0,1,2,3].map(s=>r.filter(x=>x.shard===s).length),[3,2,2,4]);assert.deepEqual([0,1,2,3].map(s=>new Set(r.filter(x=>x.shard===s).map(x=>x.document+':'+x.page)).size),[3,2,2,3]);assert(r.every(x=>x.rotation===0&&h(x.source)===x.sourceSHA&&h(x.target)===x.targetSHA&&x.sourceOnlyPrior===true&&x.boxes.length>0&&x.boxes.every(b=>!b.noOverlay&&typeof b.text==='string'&&b.text.length&&[b.x,b.y,b.w,b.h].every(Number.isFinite)&&b.w>0&&b.h>0)&&!['foamtec-14','foamtec-22'].includes(x.document)));const pp=new Map();for(const x of r){const k=x.document+':'+x.page;if(pp.has(k))assert.equal(pp.get(k),x.shard);else pp.set(k,x.shard);}assert.equal(r.filter(x=>x.document==='foamtec-24'&&x.page===3).length,2);});

test('prior overlap-only false-positive cannot substantiate each box, exclusive ink and no exterior required',()=>{
 const frame=()=>({w:4,height:1,v:{convertToViewportPoint:(x,y)=>[x,1-y]},pixels:new Uint8Array(16).fill(255)}),a=frame(),b=frame(),scopes=[[0,0,2,1],[1,0,3,1]];
 b.pixels[4]=0;
 // Previous rule counted x=1 for each owner and would falsely pass.
 const overlap=exclusiveChanged(a,b,scopes);assert.deepEqual(overlap,{counts:[0,0],exterior:0,sharedOverlap:1});assert(!exclusiveOwnerInk(overlap));
 b.pixels[0]=0;b.pixels[8]=0;const both=exclusiveChanged(a,b,scopes);assert.deepEqual(both,{counts:[1,1],exterior:0,sharedOverlap:1});assert(exclusiveOwnerInk(both));
 b.pixels[12]=0;assert(!exclusiveOwnerInk(exclusiveChanged(a,b,scopes)));
});
