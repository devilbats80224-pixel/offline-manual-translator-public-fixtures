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

import {bindGraphicCropRows} from './current-product-qa-graphics.mjs';
const cropContext={edition:'1'.repeat(64),page:2,sourceNativeSHA:'2'.repeat(64),sourceGeometrySHA:'3'.repeat(64),outputSHA:'4'.repeat(64)};
function cropLineFixture({overlap=false,annotation=false,duplicate=false}={}){
 const list={fnArray:[4],argsArray:[['synthetic',30,20,overlap?[10,20,10,20]:[10,20]]]};
 const p=planSourceGraphics(list,ops,view,Number(annotation)),source=frame(p);
 const line={text:'Synthetic private-like line',box:[2,3,12,8],confidence:95},line2={...line,box:[3,3,13,8]};
 let calls=0;
 const regions=observeGraphicRegions(p,source,source,()=>{calls++;return duplicate?[line,line2]:[line];},()=>({rows:duplicate?[]:[{sourceSha:H(line.text),targetSha:H(line.text),sourceBox:line.box,targetBox:line.box}]}),cropContext);
 const graphic={...p,regions,sourceGroupContexts:observeGraphicGroupContexts(p,source)};
 const [l,t]=p.regions[0].pixelBox,visualWitness={box:[l+2,t+3,l+12,t+8],confidence:95};
 const raw={kind:'body',ordinal:1,sourceSha:H(line.text),visualWitness},row={kind:'body',ordinal:1,sourceSHA:raw.sourceSha,targetSHA:raw.sourceSha,sourceAnchorSHA:'5'.repeat(64),visualAnchorSHA:H(JSON.stringify(visualWitness)),category:'approvedLiteral'};
 return {graphic,raw,row,calls,line};
}
test('positive crop retains exact line hashes, page boxes, unique current row and only already-proven literal; no raw payload or extra OCR',()=>{
 const {graphic,raw,row,calls,line}=cropLineFixture();assert.equal(calls,2);
 const result=projectGraphicObservation(bindGraphicCropRows(graphic,[raw],[row]),[row],cropContext);
 const r=result.regions[0],e=r.cropLineEvidence;
 assert.equal(r.sourceEnglishLines,1);assert.equal(r.targetEnglishLines,1);assert.equal(r.visibleResidualCount,1);
 assert.deepEqual(e.residualPairs,[[0,0]]);assert.equal(e.source[0].lineSHA,H(line.text));assert.deepEqual(e.source[0].box,raw.visualWitness.box);assert.equal(e.source[0].boxSHA,H(JSON.stringify(raw.visualWitness.box)));
 assert.equal(e.source[0].row.sourceAnchorSHA,row.sourceAnchorSHA);assert.equal(e.source[0].row.protectedLiteral,'verified-current-row-literal');assert.equal(result.sourceCoverageAcceptance,'unknown');
 assert.ok(!JSON.stringify(result).includes(line.text));assert.deepEqual(projectGraphicObservation(result,[row],cropContext),result);
 const notLiteral={...row,category:'chineseScreenClear',targetSHA:'6'.repeat(64)};
 assert.equal(projectGraphicObservation(bindGraphicCropRows(graphic,[raw],[notLiteral]),[notLiteral],cropContext).regions[0].cropLineEvidence.source[0].row.protectedLiteral,null);
});
test('duplicate source rows, near duplicate crop lines, overlapping raster owners, annotation or absent visual anchor never acquire row authority',()=>{
 const {graphic,raw,row}=cropLineFixture();
 for(const [rr,tt] of [[[],[]],[[raw,raw],[row]],[[{...raw,visualWitness:{...raw.visualWitness,box:[1,1,2,2]}}],[row]]]){
  assert.equal(projectGraphicObservation(bindGraphicCropRows(graphic,rr,tt),tt,cropContext).regions[0].cropLineEvidence.source[0].row,null);
 }
 for(const opts of [{overlap:true},{annotation:true},{duplicate:true}]){
  const x=cropLineFixture(opts),r=projectGraphicObservation(bindGraphicCropRows(x.graphic,[x.raw],[x.row]),[x.row],cropContext);
  assert.ok(r.regions.every(q=>q.cropLineEvidence.source.every(l=>l.row===null)));
  if(opts.overlap)assert.equal(r.regions[0].cropLineEvidence.source[0].owner,'overlapping-graphic-regions-held');
  if(opts.annotation)assert.equal(r.regions[0].cropLineEvidence.source[0].owner,'source-owner-held');
 }
});
test('crop receipt rejects foreign physical scope, changed page/output, forged protected role, duplicate residual, raw fields, and invalid line geometry',()=>{
 const {graphic,raw,row}=cropLineFixture(),x=projectGraphicObservation(bindGraphicCropRows(graphic,[raw],[row]),[row],cropContext);
 const mutators=[
  q=>q.regions[0].cropLineEvidence.scopeSHA='a'.repeat(64),
  q=>q.regions[0].cropLineEvidence.source[0].box[0]=0,
  q=>q.regions[0].cropLineEvidence.source[0].owner='owner-approved',
  q=>q.regions[0].cropLineEvidence.source[0].row.targetSHA='b'.repeat(64),
  q=>q.regions[0].cropLineEvidence.source[0].row.protectedLiteral='unknown',
  q=>q.regions[0].cropLineEvidence.source[0].rawText='forbidden',
  q=>q.regions[0].cropLineEvidence.residualPairs.push([0,0]),
  q=>q.regions[0].cropLineEvidence.source[0].row.visualAnchorSHA='c'.repeat(64),
 ];
 for(const mutate of mutators){const q=structuredClone(x);mutate(q);assert.throws(()=>projectGraphicObservation(q,[row],cropContext));}
 for(const context of [{...cropContext,page:3},{...cropContext,edition:'d'.repeat(64)},{...cropContext,outputSHA:'d'.repeat(64)}])assert.throws(()=>projectGraphicObservation(x,[row],context));
 assert.throws(()=>projectGraphicObservation(x,[{...row,category:'other'}],cropContext));
 assert.throws(()=>projectGraphicObservation(x,[row,row],cropContext));
 let reads=0;const q=structuredClone(x);Object.defineProperty(q.regions[0].cropLineEvidence.source[0],'box',{get(){reads++;return [1,2,3,4]}});assert.throws(()=>projectGraphicObservation(q,[row],cropContext));assert.equal(reads,0);
 const old=structuredClone(x);delete old.regions[0].cropLineEvidence;assert.deepEqual(projectGraphicObservation(old),old);
});
test('independent page residual join needs exact source and target SHA and both absolute boxes; duplicates or foreign geometry remain held',()=>{
 const {graphic,raw,row}=cropLineFixture(),e=graphic.regions[0].cropLineEvidence;
 const v={sourceSHA:e.source[0].lineSHA,targetSHA:e.target[0].lineSHA,sourceBoxSHA:e.source[0].boxSHA,targetBoxSHA:e.target[0].boxSHA},ctx={...cropContext,visibleResiduals:[v]};
 const q=projectGraphicObservation(bindGraphicCropRows(graphic,[raw],[row],[v]),[row],ctx);
 assert.deepEqual(q.regions[0].cropLineEvidence.source[0].pageResidual,{targetSHA:v.targetSHA,targetBoxSHA:v.targetBoxSHA});
 assert.throws(()=>projectGraphicObservation(q,[row],{...ctx,visibleResiduals:[v,v]}));
 assert.throws(()=>projectGraphicObservation(q,[row],{...ctx,visibleResiduals:[{...v,targetBoxSHA:'f'.repeat(64)}]}));
 for(const visible of [[],[v,v],[{...v,sourceBoxSHA:'f'.repeat(64)}]]){
  const x=projectGraphicObservation(bindGraphicCropRows(graphic,[raw],[row],visible),[row],{...ctx,visibleResiduals:visible});
  assert.equal(x.regions[0].cropLineEvidence.source[0].pageResidual,null);assert.equal(x.regions[0].visibleResidualCount,1);
 }
});

test('crop evidence positive source state and complete actual operator custody are mandatory',()=>{
 const {graphic,raw,row}=cropLineFixture(),x=projectGraphicObservation(bindGraphicCropRows(graphic,[raw],[row]),[row],cropContext);
 delete x.sourceGroupContexts;
 for(const change of [q=>q.regions[0].withinPage=false,q=>q.regions[0].state='crop-held',q=>q.operatorReceipts[0].malformed=true,q=>q.operatorReceipts[0].expected++]){const q=structuredClone(x);change(q);assert.throws(()=>projectGraphicObservation(q,[row],cropContext));}
});

test('current uncovered graphic continuation preserves first 16, never repeats group/attempted rows and holds beyond bounded batches',async()=>{
 const {observeGraphicRegionsWithContinuation}=await import('./current-product-qa-graphics.mjs');
 const context={edition:H('edition'),page:1,sourceNativeSHA:H('native'),sourceGeometrySHA:H('geometry'),outputSHA:H('output')};
 const list={fnArray:[4],argsArray:[['synthetic',20,20,Array.from({length:60},(_,i)=>[20+25*i,40]).flat()]]};
 const p=planSourceGraphics(list,ops,{width:1600,height:100,convertToViewportPoint:(x,y)=>[x,100-y]},0),source=frame(p);
 let calls=0;const continued=observeGraphicRegionsWithContinuation(p,source,null,()=>{calls++;return [];},()=>({rows:[]}),context);
 assert.equal(calls,48);assert.equal(continued.regions.filter(r=>r.sourceCropCompleted).length,48);
 assert.equal(continued.regions.filter(r=>r.state==='not-scanned-bounded-or-unavailable').length,12);
 assert.deepEqual(projectGraphicObservation({...p,...continued}).regions,continued.regions);
 const group=fragments(22);calls=0;const grouped=observeGraphicRegionsWithContinuation(group,frame(group),null,()=>{calls++;return [];},()=>({rows:[]}),context);
 assert.equal(calls,16);assert.equal(grouped.sourceGroupContexts.completedMemberContexts,22);
 calls=0;const stopped=observeGraphicRegionsWithContinuation(p,source,null,()=>{calls++;return [];},()=>({rows:[]}),context,{current:()=>calls<17});
 assert.equal(calls,17);assert.equal(stopped.regions.filter(r=>r.sourceCropCompleted).length,16);
 calls=0;const drift=observeGraphicRegionsWithContinuation(p,source,null,()=>{calls++;if(calls===17)source.pixels[0]++;return [];},()=>({rows:[]}),context);
 assert.equal(calls,17);assert.equal(drift.regions.filter(r=>r.sourceCropCompleted).length,16);
 calls=0;const failed=observeGraphicRegionsWithContinuation(p,source,null,()=>{calls++;if(calls===1||calls===17)throw Error('held');return [];},()=>({rows:[]}),context);
 assert.equal(calls,48);assert.equal(failed.regions.filter(r=>r.state==='crop-held').length,2);
});

test('continuation per-call deadline is the actual remaining batch allowance, not a fresh 10s',async t=>{
 const {observeGraphicRegionsWithContinuation}=await import('./current-product-qa-graphics.mjs');
 let now=0;t.mock.method(Date,'now',()=>now);
 const context={edition:H('edition'),page:1,sourceNativeSHA:H('native'),sourceGeometrySHA:H('geometry'),outputSHA:H('output')};
 const list={fnArray:[4],argsArray:[['synthetic',20,20,Array.from({length:60},(_,i)=>[20+25*i,40]).flat()]]};
 const p=planSourceGraphics(list,ops,{width:1600,height:100,convertToViewportPoint:(x,y)=>[x,100-y]},0),source=frame(p);
 const timeouts=[];const result=observeGraphicRegionsWithContinuation(p,source,null,(_ppm,_frame,timeout)=>{
  timeouts.push(timeout);if(timeouts.length===17||timeouts.length===19)now+=29900;else if(timeouts.length===18||timeouts.length===20)now+=100;
  return [];
 },()=>({rows:[]}),context);
 assert.equal(timeouts.length,20);assert.deepEqual(timeouts.slice(0,16),Array(16).fill(10000));assert.deepEqual(timeouts.slice(16),[10000,100,10000,100]);
 assert.equal(result.regions.filter(r=>r.sourceCropCompleted).length,20);assert.equal(result.regions.filter(r=>r.state==='not-scanned-bounded-or-unavailable').length,40);
});
