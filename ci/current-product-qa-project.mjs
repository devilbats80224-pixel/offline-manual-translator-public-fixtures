// Counts/hash-only projection for the existing native/output observer. Run
// inside its fixed fixture CI process with retained source/target DOM pairs.
// Never serialize raw text, snippets, rendered PDFs, or correction contents.
import {createHash} from 'node:crypto';
import {screenPair} from './current-product-qa-screen.mjs';
import {projectGraphicObservation} from './current-product-qa-graphics.mjs';
const sha=x=>createHash('sha256').update(x).digest('hex');
const hex=x=>typeof x==='string'&&/^[a-f0-9]{64}$/.test(x);
const int=x=>Number.isSafeInteger(x)&&x>=0;
const need=(v,s)=>{if(!v)throw Error(s);};
const categories=['approvedLiteral','definiteTextUntranslated','unboundIdenticalEnglish','partialEnglishLeft','noChineseBound','emptyBound','qualityFlag','chineseScreenClear','unboundSource','other','duplicateRecognizedSource'];
const placements=['actualUnplacedReport','originalNativeStillSearchable','nativeTargetAtAnchor','placementUnknown'];
const counters=[...categories,...placements,'verifiedProcedureRelation'];
const pairValid=p=>p&&Array.isArray(p.source)&&Array.isArray(p.target)&&p.source.length===p.target.length&&p.source.length<=20000&&p.source.every(x=>typeof x==='string')&&p.target.every(x=>typeof x==='string');
const countsOf=(keys)=>Object.fromEntries(keys.map(k=>[k,0]));
export function projectCurrentPageQA({document,page,edition,packageSHA,outputSHA,sourceNativeSHA,outputNativeSHA,sourceGeometrySHA,outputGeometrySHA,graphicObservation=null,body,ocr,observation:p}){
 need(/^[a-z0-9][a-z0-9-]{0,100}$/.test(document)&&Number.isInteger(page)&&page>0&&hex(edition)&&hex(packageSHA)&&(outputSHA===null||hex(outputSHA))&&hex(sourceNativeSHA)&&hex(sourceGeometrySHA)&&(outputNativeSHA===null||hex(outputNativeSHA))&&(outputGeometrySHA===null||hex(outputGeometrySHA)),'invalid current fixture identity');
 need(p?.page===page&&p.sourceNativeItems===p.sourceNativeBoundItems+p.sourceNativeUnboundItems&&[p.sourceNativeItems,p.sourceNativeBoundItems,p.sourceNativeUnboundItems,p.omittedRows].every(int)&&Array.isArray(p.rows)&&p.rows.length<=2500&&p.counts&&counters.every(k=>int(p.counts[k])),'invalid observer page totals');
 need(p.bodyPaired===(pairValid(body)===true)&&p.ocrPaired===(pairValid(ocr)===true),'observer pair witness mismatch');
 const bodySourceNonemptyCount=p.bodyPaired?body.source.filter(x=>x.trim()).length:0;
 const total=(p.bodyPaired?body.source.length:0)+(p.ocrPaired?ocr.source.length:0);
 need(categories.reduce((n,k)=>n+p.counts[k],0)===total&&placements.reduce((n,k)=>n+p.counts[k],0)===total&&p.rows.length+p.omittedRows===total,'incomplete observer counts');
 const seen=new Set(),rows=[],count=countsOf(counters);
 for(const r of p.rows){
  const pair=r.kind==='body'?body:r.kind==='ocr'?ocr:null,key=r.kind+':'+r.ordinal;
  need(pairValid(pair)&&Number.isSafeInteger(r.ordinal)&&r.ordinal>0&&r.ordinal<=pair.source.length&&!seen.has(key)&&categories.includes(r.category)&&placements.includes(r.placement)&&typeof r.procedureRelation==='boolean','invalid or duplicate current row');
  const s=pair.source[r.ordinal-1],t=pair.target[r.ordinal-1];need(sha(s)===r.sourceSha&&sha(t)===r.targetSha,'current displayed pair changed');
  seen.add(key);count[r.category]++;count[r.placement]++;count.verifiedProcedureRelation+=Number(r.procedureRelation);
  // Preserve ordinary witness category; extra language checks are review
  // triggers, not replacements for independently verified literal/geometry.
  rows.push({kind:r.kind,ordinal:r.ordinal,sourceSHA:r.sourceSha,targetSHA:r.targetSha,sourceAnchorSHA:r.nativeWitness?sha(JSON.stringify(r.nativeWitness)):null,visualAnchorSHA:r.visualWitness?sha(JSON.stringify(r.visualWitness)):null,category:r.category,placement:r.placement,procedureRelation:r.procedureRelation,qaFlags:screenPair(s,t,'actual-displayed-pair').flags});
 }
 for(const k of counters)need(count[k]<=p.counts[k]&&(p.omittedRows>0||count[k]===p.counts[k]),'observer row totals mismatch');
 const v=p.visible;need(v&&typeof v.status==='string'&&Array.isArray(v.rows)&&v.rows.length<=1200,'invalid independent visual result');
 const visualRows=v.rows.map(r=>{need(r.kind==='independent-visible-unchanged-english'&&hex(r.sourceSha)&&hex(r.targetSha),'invalid independent residual identity');return {sourceSHA:r.sourceSha,targetSHA:r.targetSha,sourceBoxSHA:sha(JSON.stringify(r.sourceBox)),targetBoxSHA:sha(JSON.stringify(r.targetBox))};});
 const visualStatus=['not-observed','geometry-mismatch','independent-ocr-and-raster-observed','output-geometry-or-output-unavailable','independent-ocr-or-raster-held'].includes(v.status)?v.status:'unknown';
 const graphic=graphicObservation===null?null:projectGraphicObservation(graphicObservation);
 const visualCounts={};for(const k of ['sourceVisualLines','targetVisualLines','nativeOverlapVisual','visualOnlySourceCandidates','unmatchedVisual','literalVisual','sameTextChangedPixels']){
  const n=v[k];need(n===undefined||int(n),'invalid independent visual count');visualCounts[k]=n??null;
 }
 return {schema:'actual-current-page-qa-projection-v1',document,page,edition,packageSHA,outputSHA,sourceNativeSHA,outputNativeSHA,sourceGeometrySHA,outputGeometrySHA,bodySourceNonemptyCount,bodyPaired:p.bodyPaired,ocrPaired:p.ocrPaired,sourceNativeItems:p.sourceNativeItems,sourceNativeBoundItems:p.sourceNativeBoundItems,sourceNativeUnboundItems:p.sourceNativeUnboundItems,omittedRows:p.omittedRows,counts:Object.fromEntries(counters.map(k=>[k,p.counts[k]])),rows,visualStatus,sourceGraphicObservation:graphic,independentVisualCounts:visualCounts,visibleResiduals:visualRows,observedPairIdentityComplete:p.bodyPaired&&p.omittedRows===0&&(p.sourceNativeItems===0||bodySourceNonemptyCount>0),sourceRegionAcceptance:'unknown',semanticAcceptance:'unknown',visualAcceptance:'unknown'};
}
