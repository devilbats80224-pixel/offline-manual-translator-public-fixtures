import {test} from 'node:test';
import assert from 'node:assert/strict';
import {planSourceGraphics,observeGraphicRegions,cropSourceFrame,MAX_REGION_CROPS} from './current-product-qa-graphics.mjs';
const ops={save:1,restore:2,transform:3,paintImageXObjectRepeat:4,paintImageXObject:5,showText:6,constructPath:7,fill:8,clip:9};
const view={width:100,height:100,convertToViewportPoint:(x,y)=>[x,100-y]};
test('native-only operator census distinguishes vector, raster, annotation and degenerate owner',()=>{
 const native=planSourceGraphics({fnArray:[6],argsArray:[[]]},ops,view,0);
 assert.equal(native.noGraphicPaintObserved,true);assert.equal(native.rasterRegionCount,0);
 const vector=planSourceGraphics({fnArray:[7],argsArray:[[8]]},ops,view,0);assert.equal(vector.vectorPaint,true);assert.equal(vector.needsGraphicScan,true);
 const annotation=planSourceGraphics({fnArray:[6],argsArray:[[]]},ops,view,1);assert.equal(annotation.needsGraphicScan,true);assert.equal(annotation.noGraphicPaintObserved,false);
 const list={fnArray:[1,4,2,3,5],argsArray:[[],['first',10,10,[0,0,20,20]],[],[0,0,0,0,0,0],['bad',1,1]]},p=planSourceGraphics(list,ops,view,0);
 assert.equal(p.rasterRegionCount,2);assert.equal(p.unboundRaster,true);assert.equal(p.operatorReceipts[1].bound,0);assert.equal(p.regions[1].operatorIndex,1);
});
test('actual crop byte slicing, negative remains unverified, bounded extra regions unknown',()=>{
 const frame={width:100,height:100,pixels:Buffer.alloc(100*100*3,12)};
 const a=cropSourceFrame(frame,[0,0,10,10]);assert.equal(a.pixels.length,300);assert.equal(a.pixels[0],12);
 const r={operatorIndex:1,boundOrdinal:0,pixelBox:[0,0,10,10],withinPage:true},plan={regions:Array.from({length:MAX_REGION_CROPS+1},(_,i)=>({...r,boundOrdinal:i}))};
 let calls=0;const rows=observeGraphicRegions(plan,frame,frame,()=>{calls++;return [];},()=>({rows:[]}));
 assert.equal(calls,MAX_REGION_CROPS);assert.equal(rows[0].state,'negative-source-region-unverified');assert.equal(rows[0].targetCropCompleted,false);assert.equal(rows.at(-1).state,'not-scanned-bounded-or-unavailable');
 const positive=observeGraphicRegions({regions:[r]},frame,frame,()=>[{text:'synthetic'}],()=>({rows:[{}]}));
 assert.equal(positive[0].sourceCropCompleted,true);assert.equal(positive[0].targetCropCompleted,true);assert.equal(positive[0].visibleResidualCount,1);
});

import {observeGraphicGroupContexts,observeGraphicGroupContextFields,projectGraphicObservation} from './current-product-qa-graphics.mjs';
import {createHash} from 'node:crypto';
const H=x=>createHash('sha256').update(x).digest('hex');
function fragments(n=12){
 const list={fnArray:[4],argsArray:[['synthetic',4,6,Array.from({length:n},(_,i)=>[10+4*i,20]).flat()]]};
 return planSourceGraphics(list,ops,{width:Math.max(100,20+4*n),height:100,convertToViewportPoint:(x,y)=>[x,100-y]},0);
}
function frame(p){return {width:p.sourceWidth,height:p.sourceHeight,pixels:Buffer.alloc(p.sourceWidth*p.sourceHeight*3,27)};}
test('independent source context crop preserves exact physical membership without a single additional OCR call',()=>{
 const p=fragments(22),source=frame(p);let calls=0;
 const rows=observeGraphicRegions(p,source,source,()=>{calls++;return [];},()=>({rows:[]}));assert.equal(calls,MAX_REGION_CROPS);
 const context=observeGraphicGroupContexts(p,source);assert.equal(calls,MAX_REGION_CROPS);assert.equal(context.groups.length,1);assert.equal(context.completedMemberContexts,22);assert.equal(context.groups[0].contextCropSHA,H(cropSourceFrame(source,context.groups[0].pixelBox).pixels));
 assert.equal(context.groups[0].state,'context-crop-only-unverified');assert.equal(context.sourceCoverageAcceptance,'unknown');assert.equal(rows.filter(r=>r.sourceCropCompleted).length,16);assert.equal(rows.filter(r=>r.state==='not-scanned-bounded-or-unavailable').length,6);assert.equal(rows.filter(r=>r.targetCropCompleted).length,0);
 const r=projectGraphicObservation({...p,regions:rows,sourceGroupContexts:context});assert.deepEqual(r.sourceGroupContexts,context);assert.equal(r.sourceWidth,p.sourceWidth);assert.equal(r.sourceHeight,p.sourceHeight);assert.deepEqual(projectGraphicObservation(r),r);assert.deepEqual(r.regions,rows);assert.equal(r.sourceCoverageAcceptance,'unknown');
});
test('group context stale source identity, duplicate/foreign member, invented completion and unsafe getters fail closed',()=>{
 const p=fragments(),source=frame(p),rows=observeGraphicRegions(p,source,null,()=>[],()=>({rows:[]})),ctx=observeGraphicGroupContexts(p,source),valid={...p,regions:rows,sourceGroupContexts:ctx};assert.ok(projectGraphicObservation(valid));
 for(const mutate of [
  q=>q.operatorSequenceSHA='a'.repeat(64),q=>q.regions[0].pixelBox[0]++,q=>q.sourceGroupContexts.width++,q=>q.sourceGroupContexts.groups[0].members[0].boundOrdinal++,q=>q.sourceGroupContexts.groups[0].members.push(q.sourceGroupContexts.groups[0].members[0]),q=>q.sourceGroupContexts.groups[0].contextCropSHA=null,q=>q.sourceGroupContexts.groups[0].state='negative-source-region-unverified',q=>q.sourceGroupContexts.completedMemberContexts++,q=>q.sourceGroupContexts.sourceCoverageAcceptance='accepted',q=>q.sourceGroupContexts.groups[0].extra='raw'
 ]){const q=structuredClone(valid);mutate(q);assert.throws(()=>projectGraphicObservation(q));}
 const canonical=projectGraphicObservation(valid),drift=structuredClone(canonical);drift.sourceGroupContexts.width++;for(const group of drift.sourceGroupContexts.groups)group.groupSHA=H(JSON.stringify([drift.operatorSequenceSHA,drift.sourceGroupContexts.width,drift.sourceGroupContexts.height,group.pixelBox,group.members]));assert.throws(()=>projectGraphicObservation(drift),/source dimensions/u);
 const missing=structuredClone(canonical);delete missing.sourceWidth;assert.throws(()=>projectGraphicObservation(missing),/source dimensions/u);
 const malformed={...p,sourceWidth:Number.MAX_SAFE_INTEGER+1};assert.throws(()=>observeGraphicGroupContexts(malformed,source));const fields=observeGraphicGroupContextFields(malformed,source);assert.deepEqual(fields,{});const old=projectGraphicObservation({...malformed,regions:rows,...fields});assert.deepEqual(old.regions,rows);assert.equal(old.sourceCoverageAcceptance,'unknown');assert.equal(old.sourceGroupContexts,undefined);
 const getter=structuredClone(valid);let reads=0;Object.defineProperty(getter.sourceGroupContexts.groups[0].members[0],'pixelBox',{get(){reads++;return [1,2,3,4]}});assert.throws(()=>projectGraphicObservation(getter));assert.equal(reads,0);
 const held=observeGraphicGroupContexts(p,null);assert.equal(held.completedMemberContexts,0);assert.equal(held.heldMemberContexts,12);assert.equal(held.groups[0].contextCropSHA,null);assert.equal(held.groups[0].state,'context-crop-held');assert.ok(projectGraphicObservation({...p,regions:rows,sourceGroupContexts:held}));
 const foreign=observeGraphicGroupContexts(p,{...source,width:source.width-1});assert.equal(foreign.completedMemberContexts,0);
 const oversized={...p,sourceWidth:50000};const boundedFrame=observeGraphicGroupContexts(oversized,null);assert.equal(boundedFrame.heldMemberContexts,12);assert.ok(projectGraphicObservation({...oversized,regions:rows,sourceGroupContexts:boundedFrame}));
 const annotation=observeGraphicGroupContexts({...p,annotationCount:1},source);assert.equal(annotation.status,'context-plan-held');assert.equal(annotation.eligibleTinyRegions,12);assert.equal(annotation.ungroupedMemberCount,12);
});
test('coincident physical ordinals remain distinct; bounded over-cap group is explicit, not no-text',()=>{
 const p=planSourceGraphics({fnArray:[4],argsArray:[['synthetic',4,6,[10,20,10,20,14,20]]]},ops,view,0);const c=observeGraphicGroupContexts(p,frame(p));assert.equal(c.groups[0].members.length,3);assert.equal(new Set(c.groups[0].members.map(x=>x.boundOrdinal)).size,3);
 const bounded=observeGraphicGroupContexts(fragments(3000),null);assert.equal(bounded.status,'context-plan-observed');assert.equal(bounded.groupedMemberCount,3000);assert.equal(bounded.heldMemberContexts,3000);
 const huge=fragments(3001),x=observeGraphicGroupContexts(huge,null);assert.equal(x.status,'context-plan-held');assert.equal(x.eligibleTinyRegions,3001);assert.equal(x.ungroupedMemberCount,3001);assert.equal(x.completedMemberContexts,0);
});
