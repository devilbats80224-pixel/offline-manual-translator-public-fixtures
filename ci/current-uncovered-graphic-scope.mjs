// Diagnostic source-only scope from exact current typed region receipts.
// No captured group context becomes an individual OCR or owner approval.
import {createHash} from 'node:crypto';
import {projectGraphicObservation} from './current-product-qa-graphics.mjs';
const H=x=>createHash('sha256').update(x).digest('hex'),hex=x=>typeof x==='string'&&/^[a-f0-9]{64}$/u.test(x),commit=x=>typeof x==='string'&&/^[a-f0-9]{40}$/u.test(x),need=(v,s)=>{if(!v)throw Error(s)};
const key=r=>[r.operatorIndex,r.boundOrdinal,r.pixelBox,r.withinPage];
const owner=r=>r.operatorIndex+':'+r.boundOrdinal;
const sort=(a,b)=>a[0].localeCompare(b[0])||a[2]-b[2]||a[6]-b[6]||a[7]-b[7];
function census(g){return {operatorSequenceSHA:g.operatorSequenceSHA,operatorCount:g.operatorCount,rasterOperatorCount:g.rasterOperatorCount,rasterRegionCount:g.rasterRegionCount,annotationCount:g.annotationCount,vectorPaint:g.vectorPaint,unboundRaster:g.unboundRaster,needsGraphicScan:g.needsGraphicScan,noGraphicPaintObserved:g.noGraphicPaintObserved,operatorReceipts:g.operatorReceipts,regions:g.regions.map(key)};}
export function currentUncoveredSelection(receipt){
 const selected=[],pages=[],seen=new Set();
 for(const d of receipt.receipts){
  need(hex(d.sourceSha)&&d.packageSha===receipt.packageSha&&d.successful===true&&d.stage==='observed'&&Array.isArray(d.pagesObserved)&&d.pagesObserved.length===d.pages,'document scope');
  for(const p of d.pagesObserved){
   need(p.schema==='actual-current-page-qa-projection-v1'&&p.document===d.id&&p.edition===d.sourceSha&&p.packageSHA===receipt.packageSha&&hex(p.sourceNativeSHA)&&hex(p.sourceGeometrySHA)&&p.page>=1&&p.page<=d.pages,'page scope');
   if(!p.sourceGraphicObservation)continue;
   const g=projectGraphicObservation(p.sourceGraphicObservation,p.rows??null,p);
   need(g.sourceGroupContexts,'current group context required');
   const covered=new Set(g.sourceGroupContexts.groups.filter(x=>x.state==='context-crop-only-unverified').flatMap(x=>x.members.map(owner)));
   const rows=[];
   for(const r of g.regions){
    if(r.state!=='not-scanned-bounded-or-unavailable'||covered.has(owner(r)))continue;
    need(r.withinPage&&!r.sourceCropCompleted&&!r.targetCropCompleted&&r.sourceEnglishLines===null,'source work state');
    const id=[d.id,p.page,r.operatorIndex,r.boundOrdinal].join(':');need(!seen.has(id),'duplicate current owner');seen.add(id);
    const [l,t,x,b]=r.pixelBox,category=Math.min(x-l,b-t)<12?'unscreened-tiny-fragment':'unscreened-ordinary';
    selected.push([d.id,p.edition,p.page,p.sourceNativeSHA,p.sourceGeometrySHA,g.operatorSequenceSHA,r.operatorIndex,r.boundOrdinal,r.pixelBox,r.state]);
    rows.push({...r,category});
   }
   if(rows.length)pages.push({document:d.id,edition:d.sourceSha,page:p.page,packageSHA:receipt.packageSha,sourceNativeSHA:p.sourceNativeSHA,sourceGeometrySHA:p.sourceGeometrySHA,census:census(g),negativeRegions:rows.map(key),selected:rows,priorOcrSourceSHA:p.rows.filter(x=>x.kind==='ocr'&&hex(x.sourceSHA)).map(x=>x.sourceSHA)});
  }
 }
 selected.sort(sort);
 return {selected,pages,selectionSHA:H(JSON.stringify(selected))};
}
export function selectCurrentUncoveredGraphicScope(plan,receiptBytes,shard){
 need(plan?.schema==='graphic-uncovered-current-scope-v1'&&plan.acceptance===false&&hex(plan.manifestSHA)&&hex(plan.packageSHA)&&[plan.publicCommit,plan.publicTree,plan.fixtureCheckoutSHA,plan.prHeadSHA,plan.prBaseSHA].every(commit)&&Array.isArray(plan.shards),'exact current plan');
 const m=plan.shards.filter(x=>x.shard===shard);need(m.length===1&&Buffer.isBuffer(receiptBytes)&&receiptBytes.length<=25_000_000&&H(receiptBytes)===m[0].receiptSHA,'exact current artifact');
 const r=JSON.parse(receiptBytes);
 for(const [k,v] of Object.entries({schema:4,run:plan.run,attempt:plan.attempt,shard,manifestSha:plan.manifestSHA,packageSha:plan.packageSHA,publicCommit:plan.publicCommit,fixtureCheckoutSHA:plan.fixtureCheckoutSHA,prHeadSHA:plan.prHeadSHA,prBaseSHA:plan.prBaseSHA}))need(r[k]===v,'receipt identity');
 const scope=currentUncoveredSelection(r);need(scope.selected.length===m[0].selectedCount&&scope.selectionSHA===m[0].selectionSHA&&scope.pages.length===m[0].pages,'exact current uncovered selection');
 return scope;
}
