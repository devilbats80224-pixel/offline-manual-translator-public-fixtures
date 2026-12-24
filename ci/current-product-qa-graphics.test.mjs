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
