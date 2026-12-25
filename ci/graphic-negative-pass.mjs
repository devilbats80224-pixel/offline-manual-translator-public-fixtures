// Diagnostic-only source crop follow-up. The original per-page/source operator
// projection is mandatory; no first-pass positives, unscanned or held regions.
import {createHash} from 'node:crypto';
import {cropSourceFrame,projectGraphicObservation} from './current-product-qa-graphics.mjs';
const sha=x=>createHash('sha256').update(x).digest('hex');
const hex=x=>typeof x==='string'&&/^[a-f0-9]{64}$/u.test(x);
const need=(v,s)=>{if(!v)throw Error(s)};
const equal=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const within=(v,min,max)=>Number.isSafeInteger(v)&&v>=min&&v<=max;
const keys=r=>[r.operatorIndex,r.boundOrdinal,r.pixelBox,r.withinPage];
const census=g=>({operatorSequenceSHA:g.operatorSequenceSHA,operatorCount:g.operatorCount,rasterOperatorCount:g.rasterOperatorCount,rasterRegionCount:g.rasterRegionCount,annotationCount:g.annotationCount,vectorPaint:g.vectorPaint,unboundRaster:g.unboundRaster,needsGraphicScan:g.needsGraphicScan,noGraphicPaintObserved:g.noGraphicPaintObserved,operatorReceipts:g.operatorReceipts,regions:g.regions.map(keys)});
export const MAX_CROP_PIXELS=4_000_000,MAX_PAGE_REGIONS=16,MAX_SECOND_PASS_CALLS=32,MAX_PAGE_MS=30_000;
const validPage=p=>p?.schema==='actual-current-page-qa-projection-v1'&&typeof p.document==='string'&&/^[a-z0-9][a-z0-9-]{0,100}$/u.test(p.document)&&within(p.page,1,120)&&hex(p.edition)&&hex(p.packageSHA)&&hex(p.sourceNativeSHA)&&hex(p.sourceGeometrySHA)&&p.sourceRegionAcceptance==='unknown';
export function selectGraphicNegatives({receiptBytes,receiptSHA,manifestSHA,packageSHA,expectedNegativeCount}){
 need(Buffer.isBuffer(receiptBytes)&&receiptBytes.length<=32*1024*1024&&hex(receiptSHA)&&sha(receiptBytes)===receiptSHA&&hex(manifestSHA)&&hex(packageSHA)&&within(expectedNegativeCount,1,2000),'prior receipt identity');
 const r=JSON.parse(receiptBytes);need(r.schema===4&&r.manifestSha===manifestSHA&&r.packageSha===packageSHA&&Array.isArray(r.receipts)&&r.receipts.length<=6,'prior receipt schema');
 const seenDocs=new Set(),pages=[],all=new Set();let count=0;
 for(const d of r.receipts){
  need(typeof d.id==='string'&&!seenDocs.has(d.id)&&hex(d.sourceSha)&&d.packageSha===packageSHA&&within(d.pages,1,120)&&Array.isArray(d.pagesObserved)&&d.pagesObserved.length===d.pages,'prior document census');seenDocs.add(d.id);
  const seenPages=new Set();
  for(const p of d.pagesObserved){
   need(validPage(p)&&p.document===d.id&&p.edition===d.sourceSha&&p.packageSHA===packageSHA&&p.page<=d.pages&&!seenPages.has(p.page),'prior page identity');seenPages.add(p.page);
   if(p.sourceGraphicObservation===null)continue;
   const g=projectGraphicObservation(p.sourceGraphicObservation,p.rows??null,p);
   const negatives=g.regions.filter(x=>x.state==='negative-source-region-unverified');
   if(!negatives.length)continue;
   need(negatives.length<=MAX_PAGE_REGIONS&&negatives.every(x=>x.withinPage&&x.sourceCropCompleted&&x.sourceEnglishLines===0&&!x.targetCropCompleted&&x.targetEnglishLines===null&&x.visibleResidualCount===null),'prior negative region state');
   for(const x of negatives){const id=[d.id,p.page,x.operatorIndex,x.boundOrdinal].join(':');need(!all.has(id),'duplicate negative region');all.add(id);}
   count+=negatives.length;
   pages.push({document:d.id,edition:d.sourceSha,page:p.page,packageSHA,sourceNativeSHA:p.sourceNativeSHA,sourceGeometrySHA:p.sourceGeometrySHA,census:census(g),negativeRegions:negatives.map(keys),priorOcrSourceSHA:p.rows.filter(x=>x.kind==='ocr'&&hex(x.sourceSHA)).map(x=>x.sourceSHA)});
  }
 }
 need(count===expectedNegativeCount,'exact negative total changed');
 return {schema:'graphic-negative-followup-scope-v1',receiptSHA,manifestSHA,packageSHA,negativeCount:count,pages};
}
export function bindGraphicNegativePage(scope,current){
 need(scope.document===current.document&&scope.edition===current.edition&&scope.page===current.page&&scope.sourceNativeSHA===current.sourceNativeSHA&&scope.sourceGeometrySHA===current.sourceGeometrySHA&&equal(scope.census,census(current.graphicPlan)),'current source/operator geometry changed');
 const f=current.frame;need(f&&within(f.width,1,16000)&&within(f.height,1,16000)&&f.width*f.height<=16_000_000&&Buffer.isBuffer(f.pixels)&&f.pixels.length===f.width*f.height*3,'current source raster missing');
 const ids=new Set();for(const k of scope.negativeRegions){need(scope.census.regions.some(r=>equal(r,k))&&k[3]===true&&!ids.has(k[0]+':'+k[1]),'foreign region');ids.add(k[0]+':'+k[1]);}
 return true;
}
// PPM nearest-neighbor integer upscale of only the exact crop, never rescan
// other regions. Scale2 is chosen for low-size crops; capped physical pixels.
export function scaledCrop(crop,scale){
 need([1,2,3].includes(scale)&&crop.width*crop.height*scale*scale<=MAX_CROP_PIXELS,'bounded crop scale');
 if(scale===1)return crop;
 const width=crop.width*scale,height=crop.height*scale,pixels=Buffer.alloc(width*height*3);
 for(let y=0;y<height;y++)for(let x=0;x<width;x++){const a=(Math.floor(y/scale)*crop.width+Math.floor(x/scale))*3,b=(y*width+x)*3;crop.pixels.copy(pixels,b,a,a+3);}
 return {width,height,pixels,ppm:Buffer.concat([Buffer.from('P6\n'+width+' '+height+'\n255\n'),pixels])};
}
function uniformRgb(crop){
 const b=crop.pixels;for(let i=3;i<b.length;i+=3)if(b[i]!==b[0]||b[i+1]!==b[1]||b[i+2]!==b[2])return false;return true;
}
// Preserve weak/non-Latin evidence rather than the existing English-only
// >=85 line filter. Discard strings after deriving hashes and typed counts.
// Strong lines are manual review candidates only, not accepted translations.
export function projectTsvSignals(tsv,frame){
 need(typeof tsv==='string'&&tsv.length<=2_000_000,'bounded OCR TSV');
 const lines=tsv.split(/\r?\n/u);need(lines[0]==='level\tpage_num\tblock_num\tpar_num\tline_num\tword_num\tleft\ttop\twidth\theight\tconf\ttext','OCR TSV schema');
 const groups=new Map();let weak=0,nonLatin=0,strong=0,malformed=0,words=0;
 for(const line of lines.slice(1)){
  if(!line)continue;const a=line.split('\t');if(a[0]!=='5')continue;
  if(a.length!==12){malformed++;if(a.length>=5){const k=a.slice(1,5).join('/'),q=groups.get(k)??{bad:false,words:[]};q.bad=true;groups.set(k,q);}continue;}
  const box=a.slice(6,10).map(Number),conf=Number(a[10]),text=a[11].trim();
  if(!text||text.length>200||!box.every(v=>within(v,0,16000))||!box[2]||!box[3]||box[0]+box[2]>frame.width||box[1]+box[3]>frame.height||!Number.isFinite(conf)||conf<0||conf>100){malformed++;const k=a.slice(1,5).join('/'),q=groups.get(k)??{bad:false,words:[]};q.bad=true;groups.set(k,q);continue;}
  need(++words<=1200,'bounded OCR words');const key=a.slice(1,5).join('/'),q=groups.get(key)??{bad:false,words:[]};
  if(conf<85){weak++;q.bad=true;}else strong++;
  if(!/[A-Za-z]/u.test(text)){nonLatin++;q.bad=true;}
  q.words.push(text);groups.set(key,q);
 }
 const lineHashes=[...groups.values()].filter(q=>!q.bad&&q.words.length).map(q=>sha(q.words.join(' ').normalize('NFKC').replace(/\s+/gu,' ').trim()));
 return {strongWords:strong,weakWords:weak,nonLatinWords:nonLatin,malformedWords:malformed,strongEnglishLineSHA:[...new Set(lineHashes)].sort()};
}
const blankState='blank-rendered-crop-only';
export async function observeBoundGraphicNegatives(scope,current,{recognize,expectedLabels=[]}={}){
 bindGraphicNegativePage(scope,current);need(typeof recognize==='function'&&Array.isArray(expectedLabels)&&expectedLabels.length<=128,'scope OCR reader');
 // Expected labels are independently source-bound by caller's reviewed registry,
 // never inferred from absence of a first-pass OCR row. Exact source SHA only.
 const expected=new Map();for(const e of expectedLabels){const k=e.operatorIndex+':'+e.boundOrdinal;need(hex(e.sourceSHA)&&scope.negativeRegions.some(x=>x[0]+':'+x[1]===k),'expected label not in approved region scope');const s=expected.get(k)??new Set();need(!s.has(e.sourceSHA),'duplicate expected label');s.add(e.sourceSHA);expected.set(k,s);}
 const results=[],started=Date.now();let calls=0;
 for(const k of scope.negativeRegions){
  const [operatorIndex,boundOrdinal,pixelBox]=k,key=operatorIndex+':'+boundOrdinal,base={operatorIndex,boundOrdinal,pixelBox,sourceRegionAcceptance:'unknown',semanticAcceptance:'unknown',visualAcceptance:'unknown'};
  const hold=(state,extra={})=>results.push({...base,state,...extra});
  if(Date.now()-started>=MAX_PAGE_MS||calls>=MAX_SECOND_PASS_CALLS){hold('bounded-not-run');continue;}
  let crop;try{crop=cropSourceFrame(current.frame,pixelBox);}catch{hold('crop-held');continue;}
  const cropSHA=sha(crop.pixels),labels=expected.get(key)??new Set();
  if(uniformRgb(crop)){
   hold(labels.size?'expected-label-unrecovered':blankState,{cropSHA,sourceBlankRenderedPixels:true,expectedLabels:labels.size,expectedRecovered:0,attempts:[]});continue;
  }
  if(crop.width*crop.height>MAX_CROP_PIXELS){hold('bounded-not-run',{cropSHA});continue;}
  const s=(Math.min(crop.width,crop.height)<180&&crop.width*crop.height*4<=MAX_CROP_PIXELS)?2:1;
  const attempts=[],found=new Set();let failed=0;
  // Distinct existing Tesseract segmentation conventions; 11 is repeated only
  // at a different raster scale on small regions, never exact same operation.
  for(const mode of (s===2?[6,11]:[6,7])){
   if(calls>=MAX_SECOND_PASS_CALLS||Date.now()-started>=MAX_PAGE_MS)break;
   const input=scaledCrop(crop,s);calls++;
   try{
    const remaining=MAX_PAGE_MS-(Date.now()-started);if(remaining<=0)break;
    const tsv=await recognize(input.ppm,input,{psm:mode,timeoutMs:Math.min(5000,remaining)});
    const q=projectTsvSignals(tsv,input);attempts.push({psm:mode,scale:s,...q});for(const h of q.strongEnglishLineSHA)found.add(h);
   }catch{failed++;}
  }
  const expectedRecovered=[...labels].filter(h=>found.has(h)).length;
  const signal=attempts.some(a=>a.weakWords||a.nonLatinWords||a.malformedWords||a.strongWords);
  const state=labels.size>expectedRecovered?'expected-label-unrecovered':found.size?'positive-source-region-review':signal?'weak-or-unreadable-region-review':attempts.length?'nonuniform-ocr-negative-unverified':'ocr-held';
  hold(state,{cropSHA,sourceBlankRenderedPixels:false,expectedLabels:labels.size,expectedRecovered,strongEnglishLineSHA:[...found].sort(),novelComparedWithPriorOcrSHA:[...found].filter(x=>!scope.priorOcrSourceSHA.includes(x)).length,attempts,failedAttempts:failed});
 }
 return {schema:'graphic-negative-source-diagnostic-v1',document:scope.document,edition:scope.edition,page:scope.page,sourceNativeSHA:scope.sourceNativeSHA,sourceGeometrySHA:scope.sourceGeometrySHA,operatorSequenceSHA:scope.census.operatorSequenceSHA,regionCount:results.length,calls,results,acceptance:false};
}
