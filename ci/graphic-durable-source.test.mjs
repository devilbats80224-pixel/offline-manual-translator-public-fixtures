import test from 'node:test';import assert from 'node:assert/strict';import {readFileSync} from 'node:fs';import {createHash} from 'node:crypto';
import {readDurableGraphicPlan,durableGraphicScope,sourceGraphicCensusSHA,rebindDurableGraphicPage} from './graphic-durable-source.mjs';
const H=x=>createHash('sha256').update(x).digest('hex'),bytes=readFileSync(new URL('./graphic-durable-source-plan.json',import.meta.url)),pin='1775ed06da7224a7f92594bbdd248ccb1dd1ef1e35ca67d76822eca0d22103f0';
test('actual retained historical crop custody exact 3861/1193 and disjoint scope, no expired artifact retrieval',()=>{
 const p=readDurableGraphicPlan(bytes,pin),all=[];
 for(const [run,shards] of [['51520311114',[0,1,2,3,5]],['51523701843',[1,4,5,6,7,8,9,10,11]]])for(const shard of shards){const q=durableGraphicScope(p,run,shard);for(const a of q.pages)for(const c of a.contexts)for(const m of c.members)all.push([a.document,a.page,m[0],m[1]].join(':'));}
 assert.equal(all.length,3861);assert.equal(new Set(all).size,3861);assert.equal(p.historicalCropContexts,1193);assert.equal(p.acceptance,false);assert.equal(p.visualAcceptance,'unknown');
 assert.throws(()=>readDurableGraphicPlan(bytes,H('expired or foreign plan')),/digest/);
 for(const mutate of [p=>p.pages[0].contexts.pop(),p=>p.pages[0].contexts[0].cropSHA='unknown',p=>p.pages[0].contexts[0].members.push(p.pages[0].contexts[0].members[0]),p=>p.historicalArtifacts.pop(),p=>p.semanticAcceptance='approved']){
  const x=JSON.parse(bytes);mutate(x);const b=Buffer.from(JSON.stringify(x));assert.throws(()=>readDurableGraphicPlan(b,H(b)));
 }
});
test('actual source scope cannot be rebound by metadata alone; all source geometry/operator/region bytes exact',()=>{
 const h=H('identity'),graphicPlan={operatorSequenceSHA:h,operatorCount:2,rasterOperatorCount:1,rasterRegionCount:2,annotationCount:0,vectorPaint:false,unboundRaster:false,needsGraphicScan:true,noGraphicPaintObserved:false,operatorReceipts:[{operatorIndex:0,expected:2,bound:2,malformed:false}],regions:[{operatorIndex:0,boundOrdinal:0,pixelBox:[0,0,2,2],withinPage:true},{operatorIndex:0,boundOrdinal:1,pixelBox:[2,0,4,2],withinPage:true}]};
 const current={document:'example',edition:h,page:1,sourceNativeSHA:h,sourceGeometrySHA:h,graphicPlan},prior={...current,operatorSequenceSHA:h,sourceCensusSHA:sourceGraphicCensusSHA(graphicPlan),contexts:[{run:'51520311114',shard:0,cropSHA:h,box:[0,0,2,2],members:[[0,0,[0,0,2,2],h]]}]};
 const r=rebindDurableGraphicPage(prior,current);assert.equal(r.historicalMembers,1);assert.equal(r.currentOCR,false);assert.equal(r.acceptance,false);
 for(const mutate of [x=>x.edition=H('foreign'),x=>x.sourceNativeSHA=H('native changed'),x=>x.sourceGeometrySHA=H('geometry changed'),x=>x.graphicPlan.operatorSequenceSHA=H('operator changed'),x=>x.graphicPlan.regions[0].pixelBox[2]++,x=>x.graphicPlan.regions[1].pixelBox[2]++,x=>x.graphicPlan.regions.pop(),x=>delete x.graphicPlan,x=>x.graphicPlan.annotationCount=1]){
  const x=structuredClone(current);mutate(x);assert.throws(()=>rebindDurableGraphicPage(prior,x));
 }
});
