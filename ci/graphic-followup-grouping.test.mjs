import test from 'node:test';
import assert from 'node:assert/strict';
import {groupTinyRegions,observeRemainingGraphicPage,selectRemainingGraphicScope} from './graphic-followup-grouping.mjs';
import {readFileSync} from 'node:fs';
import {planSourceGraphics} from './current-product-qa-graphics.mjs';
const tiny=(n,b)=>({operatorIndex:n,boundOrdinal:0,pixelBox:b,withinPage:true,category:'unscreened-tiny-fragment'});
test('exact 2px connected components retain coincident distinct owner occurrences and distant fragments',()=>{
 const rows=[tiny(0,[0,0,4,2]),tiny(1,[0,0,4,2]),tiny(2,[6,3,8,4]),tiny(3,[11,3,13,4])],g=groupTinyRegions(rows);
 assert.deepEqual(g.map(x=>x.members.map(m=>m.operatorIndex)),[[0,1,2],[3]]);
 assert.deepEqual(g[0].pixelBox,[0,0,8,4]);assert.equal(g[0].members.length,3);assert.equal(groupTinyRegions(rows)[0].groupSHA,g[0].groupSHA);
 assert.throws(()=>groupTinyRegions([...rows,rows[0]]));assert.throws(()=>groupTinyRegions([{...rows[0],category:'remaining-negative'}]));
});
test('one source frame, exact group member crop hashes; one grouped context result never each member approval',async()=>{
 const ops={save:1,restore:2,transform:3,paintImageXObjectRepeat:4};
 const view={width:30,height:30,convertToViewportPoint:(x,y)=>[x,30-y]};
 const graph=planSourceGraphics({fnArray:[4],argsArray:[['x',4,2,[0,0,6,0,20,20]]]},ops,view,0);
 const selected=graph.regions.map(r=>({...r,category:'unscreened-tiny-fragment'}));
 const census=Object.fromEntries(['operatorSequenceSHA','operatorCount','rasterOperatorCount','rasterRegionCount','annotationCount','vectorPaint','unboundRaster','needsGraphicScan','noGraphicPaintObserved','operatorReceipts'].map(k=>[k,graph[k]]));census.regions=graph.regions.map(r=>[r.operatorIndex,r.boundOrdinal,r.pixelBox,r.withinPage]);
 const edition='a'.repeat(64),sourceNativeSHA='b'.repeat(64),sourceGeometrySHA='c'.repeat(64);
 const scope={document:'fake',page:1,edition,sourceNativeSHA,sourceGeometrySHA,census,negativeRegions:census.regions,selected,priorOcrSourceSHA:[]};
 const frame={width:30,height:30,pixels:Buffer.alloc(2700,255)};frame.pixels[(29*30+1)*3]=0;
 const current={document:'fake',page:1,edition,sourceNativeSHA,sourceGeometrySHA,graphicPlan:graph,operatorNames:['paintImageXObjectRepeat'],frame};
 const header='level\tpage_num\tblock_num\tpar_num\tline_num\tword_num\tleft\ttop\twidth\theight\tconf\ttext\n';
 let calls=0;const got=await observeRemainingGraphicPage(scope,current,{recognize:async()=>{calls++;return header+'5\t1\t1\t1\t1\t1\t0\t0\t1\t1\t93\tX\n';}});
 assert.equal(got.originalMemberCount,3);assert.equal(got.cropGroupCount,2);assert.equal(got.tinyGroupCount,2);assert.equal(calls,2);
 assert.equal(got.results[0].state,'positive-group-context-review');assert.equal(got.results[0].members.length,2);assert(got.results[0].members.every(x=>x.cropSHA&&x.memberSourceAcceptance==='unknown'));
 assert.equal(got.results[1].state,'blank-group-rendered-pixels-only');assert.equal(got.acceptance,false);
 assert(!JSON.stringify(got).includes('"X"'));
 await assert.rejects(observeRemainingGraphicPage(scope,{...current,operatorNames:['showText']},{recognize:async()=>header}));
});
test('actual exact nine typed receipts, source-only geometry grouping without PDF extraction',{skip:!process.env.EXACT_PRIOR_TYPED_RECEIPTS&&!process.env.EXACT_PRIOR_TYPED_RECEIPT},()=>{
 const plan=JSON.parse(readFileSync(new URL('./remaining615-unscreened2779-scope.json',import.meta.url))),d=process.env.EXACT_PRIOR_TYPED_RECEIPTS;let total=0,tiny=0,groups=0;
 const single=process.env.EXACT_PRIOR_TYPED_RECEIPT,selected=single?plan.shards.filter(r=>r.shard===Number(process.env.SHARD)):plan.shards;assert(selected.length>0);
 for(const r of selected){const scope=selectRemainingGraphicScope(plan,readFileSync(single??d+'/shard-'+r.shard+'.receipt.json'),r.shard);for(const p of scope.pages){total+=p.selected.length;const rows=p.selected.filter(x=>x.category==='unscreened-tiny-fragment');tiny+=rows.length;groups+=groupTinyRegions(rows).length;}}
 if(single){const r=selected[0],expectedGroup=({1:67,6:1,11:2})[r.shard]??0;assert.deepEqual([total,tiny,groups],[Object.values(r.counts).reduce((n,x)=>n+x,0),r.counts['unscreened-tiny-fragment']??0,expectedGroup]);}else assert.deepEqual([total,tiny,groups],[3394,2738,70]);
});
