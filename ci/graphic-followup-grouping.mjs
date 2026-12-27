// Second cohort source-only selection and physical grouping. No OCR source
// or translation authorization is inferred from membership in a group.
import {createHash} from 'node:crypto';
import {projectGraphicObservation,cropSourceFrame} from './current-product-qa-graphics.mjs';
import {bindGraphicNegativePage,scaledCrop,projectTsvSignals,MAX_CROP_PIXELS} from './graphic-negative-pass.mjs';
const sha=x=>createHash('sha256').update(x).digest('hex'),hex=x=>typeof x==='string'&&/^[a-f0-9]{64}$/u.test(x),need=(v,s)=>{if(!v)throw Error(s)},equal=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const FIRST=new Set([0,1,2,3,5]),GAP=2;
const int=(x,a,b)=>Number.isSafeInteger(x)&&x>=a&&x<=b;
const keys=x=>[x.operatorIndex,x.boundOrdinal,x.pixelBox,x.withinPage];
function census(g){return {operatorSequenceSHA:g.operatorSequenceSHA,operatorCount:g.operatorCount,rasterOperatorCount:g.rasterOperatorCount,rasterRegionCount:g.rasterRegionCount,annotationCount:g.annotationCount,vectorPaint:g.vectorPaint,unboundRaster:g.unboundRaster,needsGraphicScan:g.needsGraphicScan,noGraphicPaintObserved:g.noGraphicPaintObserved,operatorReceipts:g.operatorReceipts,regions:g.regions.map(keys)};}
const categories=['remaining-negative','unscreened-ordinary','unscreened-tiny-fragment'];
export function selectRemainingGraphicScope(plan,receiptBytes,shard){
 need(plan?.schema==='graphic-followup-remaining615-and-unscreened2779-scope-v1'&&plan.acceptance===false&&plan.priorCompletedCount===467&&hex(plan.priorCompletedIndexSHA)&&Array.isArray(plan.shards)&&plan.shards.length===9,'followup plan');
 const r=plan.shards.filter(x=>x.shard===shard);need(r.length===1&&Buffer.isBuffer(receiptBytes)&&receiptBytes.length<=32*1024*1024&&sha(receiptBytes)===r[0].receiptSHA,'exact prior receipt');const m=r[0],a=JSON.parse(receiptBytes);
 for(const [k,v] of Object.entries({schema:4,run:plan.run,attempt:plan.attempt,shard,manifestSha:plan.manifestSHA,packageSha:m.packageSHA,publicCommit:m.publicCommit,fixtureCheckoutSHA:m.fixtureCheckoutSHA,prHeadSHA:m.prHeadSHA,prBaseSHA:m.prBaseSHA}))need(a[k]===v,'prior receipt header');
 const seen=new Set(),cohorts=Object.fromEntries(categories.map(k=>[k,[]])),pages=[];
 for(const d of a.receipts){
  need(hex(d.sourceSha)&&d.packageSha===m.packageSHA&&Array.isArray(d.pagesObserved)&&d.pagesObserved.length===d.pages,'document census');
  for(const p of d.pagesObserved){
   need(p.schema==='actual-current-page-qa-projection-v1'&&p.document===d.id&&p.edition===d.sourceSha&&hex(p.sourceNativeSHA)&&hex(p.sourceGeometrySHA)&&p.packageSHA===m.packageSHA,'page identity');
   if(!p.sourceGraphicObservation)continue;
   const g=projectGraphicObservation(p.sourceGraphicObservation,p.rows??null,p),selected=[];
   for(const x of g.regions){
    let cat;
    if(x.state==='negative-source-region-unverified'&&!FIRST.has(shard)){
     need(x.withinPage&&x.sourceCropCompleted&&x.sourceEnglishLines===0&&!x.targetCropCompleted,'prior negative state');cat='remaining-negative';
    }else if(x.state==='not-scanned-bounded-or-unavailable'){
     need(x.withinPage&&!x.sourceCropCompleted&&!x.targetCropCompleted&&x.sourceEnglishLines===null,'prior unscreened state');
     const [l,t,r,b]=x.pixelBox;cat=Math.min(r-l,b-t)<12?'unscreened-tiny-fragment':'unscreened-ordinary';
    }else continue;
    const id=[d.id,p.page,x.operatorIndex,x.boundOrdinal].join(':');need(!seen.has(id),'duplicate ROI');seen.add(id);
    const row=[d.id,p.edition,p.page,p.sourceNativeSHA,p.sourceGeometrySHA,g.operatorSequenceSHA,x.operatorIndex,x.boundOrdinal,x.pixelBox,x.state];cohorts[cat].push(row);selected.push({...x,category:cat});
   }
   if(selected.length)pages.push({document:d.id,edition:d.sourceSha,page:p.page,packageSHA:m.packageSHA,sourceNativeSHA:p.sourceNativeSHA,sourceGeometrySHA:p.sourceGeometrySHA,census:census(g),negativeRegions:selected.map(keys),selected,priorOcrSourceSHA:p.rows.filter(x=>x.kind==='ocr'&&hex(x.sourceSHA)).map(x=>x.sourceSHA)});
  }
 }
 const counts=Object.fromEntries(categories.filter(k=>cohorts[k].length).map(k=>[k,cohorts[k].length]));
 need(Object.keys(counts).length===Object.keys(m.counts).length&&Object.entries(counts).every(([k,n])=>m.counts[k]===n&&m.selectionSHA[k]===sha(JSON.stringify(cohorts[k]))),'exact cohort selection');
 return {shard,counts,pages};
}
// Exact connected components of tiny painted-region bounding boxes with <=2px
// axis gap; no fuzzy text grouping, no overlap suppression, every original
// operator+ordinal and box retained even for coincident boxes.
export function groupTinyRegions(rows){
 need(Array.isArray(rows)&&rows.length<=3000,'tiny scope size');
 const parent=rows.map((_,i)=>i),seen=new Set();
 const find=i=>{while(parent[i]!==i){parent[i]=parent[parent[i]];i=parent[i];}return i;};
 for(let i=0;i<rows.length;i++){
  const r=rows[i],b=r.pixelBox,id=r.operatorIndex+':'+r.boundOrdinal;
  need(r.category==='unscreened-tiny-fragment'&&r.withinPage&&Array.isArray(b)&&b.length===4&&b.every(Number.isSafeInteger)&&b[2]>b[0]&&b[3]>b[1]&&Math.min(b[2]-b[0],b[3]-b[1])<12&&!seen.has(id),'tiny ROI identity');seen.add(id);
  for(let j=0;j<i;j++){const a=rows[j].pixelBox;if(Math.max(b[0]-a[2],a[0]-b[2],0)<=GAP&&Math.max(b[1]-a[3],a[1]-b[3],0)<=GAP)parent[find(j)]=find(i);}
 }
 const groups=new Map();for(let i=0;i<rows.length;i++){const k=find(i),a=groups.get(k)??[];a.push(rows[i]);groups.set(k,a);}
 return [...groups.values()].map(a=>{
  const pixelBox=[Math.min(...a.map(x=>x.pixelBox[0])),Math.min(...a.map(x=>x.pixelBox[1])),Math.max(...a.map(x=>x.pixelBox[2])),Math.max(...a.map(x=>x.pixelBox[3]))];
  const members=a.map(x=>({operatorIndex:x.operatorIndex,boundOrdinal:x.boundOrdinal,pixelBox:x.pixelBox}));
  return {groupSHA:sha(JSON.stringify(members)),pixelBox,members,kind:'tiny-physical-adjacency-group'};
 });
}
function uniform(c){const b=c.pixels;for(let i=3;i<b.length;i+=3)if(b[i]!==b[0]||b[i+1]!==b[1]||b[i+2]!==b[2])return false;return true;}
const typedUnknown={sourceRegionAcceptance:'unknown',semanticAcceptance:'unknown',visualAcceptance:'unknown'};
const rasterKind=new Set(['paintImageXObject','paintInlineImageXObject','paintImageMaskXObject','paintImageXObjectRepeat','paintInlineImageXObjectGroup','paintImageMaskXObjectGroup','paintImageMaskXObjectRepeat']);
const nameSafe=x=>rasterKind.has(x);
// One exact current source frame; crop all member extents for hash/physical
// citation, but call OCR only on each individual ordinary ROI or group union.
export async function observeRemainingGraphicPage(scope,current,{recognize}={}){
 bindGraphicNegativePage(scope,current);need(typeof recognize==='function'&&Array.isArray(current.operatorNames),'current OCR/operation witness');
 const tiny=scope.selected.filter(x=>x.category==='unscreened-tiny-fragment'),groups=groupTinyRegions(tiny);
 const singles=scope.selected.filter(x=>x.category!=='unscreened-tiny-fragment').map(x=>({kind:x.category,pixelBox:x.pixelBox,members:[{operatorIndex:x.operatorIndex,boundOrdinal:x.boundOrdinal,pixelBox:x.pixelBox}]}));
 const crops=[...singles,...groups];need(crops.length<=100,'bounded page crop groups');
 const results=[],seen=new Set();let attempted=0;
 for(let offset=0;offset<crops.length;offset+=16){
  const began=Date.now();
  for(const roi of crops.slice(offset,offset+16)){
   const grouped=roi.kind==='tiny-physical-adjacency-group';
   const members=roi.members.map(m=>{
    const id=m.operatorIndex+':'+m.boundOrdinal;need(!seen.has(id)&&scope.selected.some(x=>x.operatorIndex===m.operatorIndex&&x.boundOrdinal===m.boundOrdinal&&equal(x.pixelBox,m.pixelBox)),'foreign grouped member');seen.add(id);
    const type=current.operatorNames[m.operatorIndex];need(nameSafe(type),'unbound actual source operator kind');
    let cropSHA=null;try{cropSHA=sha(cropSourceFrame(current.frame,m.pixelBox).pixels);}catch{}
    return {...m,operatorKind:type,cropSHA,memberSourceAcceptance:'unknown'};
   });
   let c=null;try{c=cropSourceFrame(current.frame,roi.pixelBox);}catch{}
   const base={kind:roi.kind,pixelBox:roi.pixelBox,...(grouped?{groupSHA:roi.groupSHA}:{}),members,cropSHA:c?sha(c.pixels):null,...typedUnknown};
   if(!c||members.some(m=>!m.cropSHA)){results.push({...base,state:'crop-held'});continue;}
   if(Date.now()-began>=30_000||c.width*c.height>MAX_CROP_PIXELS){results.push({...base,state:'bounded-not-run'});continue;}
   if(uniform(c)){results.push({...base,state:grouped?'blank-group-rendered-pixels-only':'blank-rendered-crop-only',attempts:[]});continue;}
   const scale=Math.min(c.width,c.height)<180&&c.width*c.height*4<=MAX_CROP_PIXELS?2:1;
   const modes=roi.kind==='remaining-negative'?(scale===2?[6,11]:[6,7]):[11,6];
   const attempts=[];let failed=0;const found=new Set();
   for(const psm of modes){
    const remaining=30_000-(Date.now()-began);if(remaining<=0)break;
    const input=scaledCrop(c,scale);attempted++;
    try{const tsv=await recognize(input.ppm,input,{psm,timeoutMs:Math.min(5000,remaining)}),q=projectTsvSignals(tsv,input);attempts.push({psm,scale,...q});for(const h of q.strongEnglishLineSHA)found.add(h);}catch{failed++;}
   }
   const signal=attempts.some(a=>a.weakWords||a.nonLatinWords||a.malformedWords||a.strongWords);
   const state=found.size?(grouped?'positive-group-context-review':'positive-source-region-review'):signal?(grouped?'weak-group-context-review':'weak-or-unreadable-region-review'):attempts.length?(grouped?'nonuniform-group-negative-unverified':'nonuniform-ocr-negative-unverified'):'ocr-held';
   results.push({...base,state,attempts,failedAttempts:failed,strongEnglishLineSHA:[...found].sort()});
  }
 }
 need(seen.size===scope.selected.length,'incomplete exact member census');
 return {schema:'graphic-remaining-followup-page-v1',document:scope.document,page:scope.page,edition:scope.edition,sourceNativeSHA:scope.sourceNativeSHA,sourceGeometrySHA:scope.sourceGeometrySHA,operatorSequenceSHA:scope.census.operatorSequenceSHA,originalMemberCount:seen.size,cropGroupCount:crops.length,tinyGroupCount:groups.length,attempted,results,acceptance:false};
}
