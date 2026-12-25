// Counts/hash-only projection for the existing native/output observer. Run
// inside its fixed fixture CI process with retained source/target DOM pairs.
// Never serialize raw text, snippets, rendered PDFs, or correction contents.
import {createHash} from 'node:crypto';
import {screenPair} from './current-product-qa-screen.mjs';
import {printedLiteralPolicy,verifiedInstitutionHeaderLiteral} from '../src/printed-literal-policy.mjs';
import {exactNativeSpan} from './private-fixture-output-observation.mjs';
import {maintenanceContext} from '../src/translation-quality.mjs';
import {placementFailureReader} from './current-product-qa-placement.mjs';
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
const own=(o,k)=>{const d=Object.getOwnPropertyDescriptor(o,k);return d&&Object.hasOwn(d,'value')?d.value:undefined;};
const record=(o,keys)=>o!==null&&typeof o==='object'&&Object.getPrototypeOf(o)===Object.prototype&&Reflect.ownKeys(o).length===keys.length&&keys.every(k=>own(o,k)!==undefined);
const dense=(a,n)=>Array.isArray(a)&&Object.getPrototypeOf(a)===Array.prototype&&own(a,'length')===n&&Reflect.ownKeys(a).length===n+1&&Array.from({length:n},(_,i)=>own(a,String(i))!==undefined).every(Boolean);
function sourceWitness(r,p){
 try{
  const n=r.nativeWitness,v=r.visualWitness;
  let native=false,visual=false;
  if(n!==undefined&&n!==null){
   if(r.kind!=='body'||!record(n,['start','end','itemsSha','boxes']))return false;
   const start=own(n,'start'),end=own(n,'end'),size=end-start+1,boxes=own(n,'boxes');
   if(!int(start)||!int(end)||end<start||end>=p.sourceNativeItems||size>32||size>p.sourceNativeBoundItems||!hex(own(n,'itemsSha'))||!dense(boxes,size))return false;
   for(let i=0;i<size;i++){const b=own(boxes,String(i));if(!dense(b,4))return false;const q=Array.from({length:4},(_,j)=>own(b,String(j)));if(!q.every(Number.isFinite)||q[2]<0||q[3]<=0)return false;}
   native=true;
  }
  if(v!==undefined&&v!==null){
   if(!record(v,['box','confidence']))return false;
   const b=own(v,'box'),c=own(v,'confidence');if(!dense(b,4)||!Number.isFinite(c)||c<85||c>100)return false;
   const q=Array.from({length:4},(_,j)=>own(b,String(j)));if(!q.every(int)||q[2]<=q[0]||q[3]<=q[1])return false;
   visual=true;
  }
  return native||visual;
 }catch{return false;}
}
// The edition-bound header has exactly three independent source anchors.
// Unrelated fragmented prose cannot invalidate their source role, but does
// not gain native authority. The output header must also remain unchanged
// at the exact original native geometry and independent same-pixel OCR box.
function institutionHeaderContext({r,p,body,bodyRows,edition,page,sourceNative,outputNative,sourceNativeSHA,outputNativeSHA,sourceGeometrySHA,outputGeometrySHA,outputSHA}){
 try{
  if(r.kind!=='body'||r.ordinal!==1||!p.bodyPaired||p.omittedRows!==0||bodyRows.length!==body.source.length||
     !hex(outputSHA)||sourceGeometrySHA!==outputGeometrySHA||!Array.isArray(sourceNative)||!Array.isArray(outputNative)||
     sourceNative.length!==p.sourceNativeItems||sourceNative.length>20000||outputNative.length>20000||
     sha(JSON.stringify(sourceNative))!==sourceNativeSHA||sha(JSON.stringify(outputNative))!==outputNativeSHA)return null;
  const context={documentDigest:edition,sourcePage:page,sourceOrdinal:0,nativePageLines:body.source};
  if(body.source[0]!==body.target[0]||!verifiedInstitutionHeaderLiteral(body.source[0],context))return null;
  const used=new Set();
  for(const ordinal of [1,2,page===1?9:6]){
   const found=bodyRows.filter(q=>q.ordinal===ordinal);
   if(found.length!==1||found[0].sourceSha!==sha(body.source[ordinal-1])||!found[0].nativeWitness||!sourceWitness(found[0],p))return null;
   const witness=exactNativeSpan(sourceNative,body.source[ordinal-1]);
   if(!witness||JSON.stringify(witness)!==JSON.stringify(found[0].nativeWitness))return null;
   for(let i=witness.start;i<=witness.end;i++){if(used.has(i))return null;used.add(i);}
  }
  const original=exactNativeSpan(sourceNative,body.source[0]),output=exactNativeSpan(outputNative,body.target[0]);
  if(!output||original.start!==original.end||output.start!==output.end)return null;
  const a=sourceNative[original.start],b=outputNative[output.start];
  const pixelBox=q=>dense(q,4)&&q.every(x=>typeof x==='number'&&Number.isFinite(x)&&x>=0)&&q[2]>q[0]&&q[3]>q[1];
  if(a.text!==body.source[0]||b.text!==body.target[0]||
     !['x','y','w','h'].every(k=>a[k]===b[k])||!pixelBox(a.pixelBox)||!pixelBox(b.pixelBox)||
     JSON.stringify(a.pixelBox)!==JSON.stringify(b.pixelBox))return null;
  if(p.visible?.status!=='independent-ocr-and-raster-observed'||!Array.isArray(p.visible.rows))return null;
  const matching=p.visible.rows.filter(v=>v.kind==='independent-visible-unchanged-english'&&v.sourceSha===r.sourceSha&&v.targetSha===r.targetSha);
  if(matching.length!==1)return null;
  const v=matching[0],q=v.sourceBox,w=r.visualWitness;
  if(!dense(q,4)||!q.every(int)||q[2]<=q[0]||q[3]<=q[1]||
     JSON.stringify(q)!==JSON.stringify(v.targetBox)||!dense(v.confidence,2)||!v.confidence.every(c=>Number.isFinite(c)&&c>=85&&c<=100)||
     !record(w,['box','confidence'])||JSON.stringify(w.box)!==JSON.stringify(q)||w.confidence!==v.confidence[0]||
     !(Math.min(q[2],a.pixelBox[2])>Math.max(q[0],a.pixelBox[0])&&Math.min(q[3],a.pixelBox[3])>Math.max(q[1],a.pixelBox[1])))return null;
  return context;
 }catch{return null;}
}
export function projectCurrentPageQA({document,page,edition,packageSHA,outputSHA,sourceNativeSHA,outputNativeSHA,sourceGeometrySHA,outputGeometrySHA,sourceNative=null,outputNative=null,graphicObservation=null,body,ocr,layout=null,observation:p}){
 need(/^[a-z0-9][a-z0-9-]{0,100}$/.test(document)&&Number.isInteger(page)&&page>0&&hex(edition)&&hex(packageSHA)&&(outputSHA===null||hex(outputSHA))&&hex(sourceNativeSHA)&&hex(sourceGeometrySHA)&&(outputNativeSHA===null||hex(outputNativeSHA))&&(outputGeometrySHA===null||hex(outputGeometrySHA)),'invalid current fixture identity');
 need(p?.page===page&&p.sourceNativeItems===p.sourceNativeBoundItems+p.sourceNativeUnboundItems&&[p.sourceNativeItems,p.sourceNativeBoundItems,p.sourceNativeUnboundItems,p.omittedRows].every(int)&&Array.isArray(p.rows)&&p.rows.length<=2500&&p.counts&&counters.every(k=>int(p.counts[k])),'invalid observer page totals');
 need(p.bodyPaired===(pairValid(body)===true)&&p.ocrPaired===(pairValid(ocr)===true),'observer pair witness mismatch');
 const bodySourceNonemptyCount=p.bodyPaired?body.source.filter(x=>x.trim()).length:0;
 const total=(p.bodyPaired?body.source.length:0)+(p.ocrPaired?ocr.source.length:0);
 need(categories.reduce((n,k)=>n+p.counts[k],0)===total&&placements.reduce((n,k)=>n+p.counts[k],0)===total&&p.rows.length+p.omittedRows===total,'incomplete observer counts');
 const seen=new Set(),rows=[],count=countsOf(counters);
 const failureFor=placementFailureReader({layout,page,edition,body,ocr,omittedRows:p.omittedRows});
 const delta=countsOf(categories),bodyRows=p.rows.filter(r=>r.kind==='body');
 const nativePageLines=p.bodyPaired&&p.omittedRows===0&&bodyRows.length===body.source.length&&bodyRows.every(r=>Number.isSafeInteger(r.ordinal)&&r.ordinal>0&&r.ordinal<=body.source.length&&sha(body.source[r.ordinal-1])===r.sourceSha&&!!r.nativeWitness&&sourceWitness(r,p))?body.source:null;
 const maintenance=!!nativePageLines&&maintenanceContext(nativePageLines);
 for(const r of p.rows){
  const pair=r.kind==='body'?body:r.kind==='ocr'?ocr:null,key=r.kind+':'+r.ordinal;
  need(pairValid(pair)&&Number.isSafeInteger(r.ordinal)&&r.ordinal>0&&r.ordinal<=pair.source.length&&!seen.has(key)&&categories.includes(r.category)&&placements.includes(r.placement)&&typeof r.procedureRelation==='boolean','invalid or duplicate current row');
  const s=pair.source[r.ordinal-1],t=pair.target[r.ordinal-1];need(sha(s)===r.sourceSha&&sha(t)===r.targetSha,'current displayed pair changed');
  seen.add(key);count[r.category]++;count[r.placement]++;count.verifiedProcedureRelation+=Number(r.procedureRelation);
  // The original observer is a historical witness, not literal authority.
  // Both previously approved and definite unchanged rows must earn the exact
  // current shared role; normalized equality or incomplete table data cannot.
  let category=r.category;const flags=screenPair(s,t,'actual-displayed-pair').flags;
  const exactBound=p.omittedRows===0&&sourceWitness(r,p)&&s===t;
  // Do not extend contextual table/maintenance authority. Only the shared,
  // exact edition-bound institution header role can use its three native
  // anchors plus an independently preserved output witness.
  const institutionContext=exactBound&&s==='RIT'?institutionHeaderContext({r,p,body,bodyRows,edition,page,sourceNative,outputNative,sourceNativeSHA,outputNativeSHA,sourceGeometrySHA,outputGeometrySHA,outputSHA}):null;
  const policy=exactBound?printedLiteralPolicy(s,{maintenanceContext:r.kind==='body'&&maintenance,nativePageLines:r.kind==='body'?nativePageLines:null,...institutionContext}):null;
  if(r.category==='approvedLiteral'&&!policy?.approved){
   category='other';flags.push('legacy-approved-literal-unconfirmed');
   flags.push(s!==t?'printed-literal-source-target-drift':policy?.role==='part-number-form'?'printed-identity-role-review':'printed-literal-role-review');
  }else if(r.category==='definiteTextUntranslated'&&policy?.approved)category='approvedLiteral';
  else if(r.category==='definiteTextUntranslated'&&policy?.role==='part-number-form'){category='other';flags.push('printed-identity-role-review');}
  else if(r.category==='definiteTextUntranslated'&&policy?.role==='unscoped-symbol'){category='other';flags.push('printed-symbol-role-review');}
  if(category!==r.category){delta[r.category]--;delta[category]++;}
  rows.push({kind:r.kind,ordinal:r.ordinal,sourceSHA:r.sourceSha,targetSHA:r.targetSha,sourceAnchorSHA:r.nativeWitness?sha(JSON.stringify(r.nativeWitness)):null,visualAnchorSHA:r.visualWitness?sha(JSON.stringify(r.visualWitness)):null,category,placement:r.placement,...failureFor({placement:r.placement,kind:r.kind,ordinal:r.ordinal,sourceSHA:r.sourceSha,targetSHA:r.targetSha,source:s,target:t}),procedureRelation:r.procedureRelation,qaFlags:[...new Set(flags)].sort()});
 }
 for(const k of counters)need(count[k]<=p.counts[k]&&(p.omittedRows>0||count[k]===p.counts[k]),'observer row totals mismatch');
 const projectedCounts=Object.fromEntries(counters.map(k=>[k,p.counts[k]]));
 for(const k of categories)projectedCounts[k]+=delta[k];
 const v=p.visible;need(v&&typeof v.status==='string'&&Array.isArray(v.rows)&&v.rows.length<=1200,'invalid independent visual result');
 const visualRows=v.rows.map(r=>{need(r.kind==='independent-visible-unchanged-english'&&hex(r.sourceSha)&&hex(r.targetSha),'invalid independent residual identity');return {sourceSHA:r.sourceSha,targetSHA:r.targetSha,sourceBoxSHA:sha(JSON.stringify(r.sourceBox)),targetBoxSHA:sha(JSON.stringify(r.targetBox))};});
 const visualStatus=['not-observed','geometry-mismatch','independent-ocr-and-raster-observed','output-geometry-or-output-unavailable','independent-ocr-or-raster-held'].includes(v.status)?v.status:'unknown';
 const graphic=graphicObservation===null?null:projectGraphicObservation(graphicObservation);
 const visualCounts={};for(const k of ['sourceVisualLines','targetVisualLines','nativeOverlapVisual','visualOnlySourceCandidates','unmatchedVisual','literalVisual','sameTextChangedPixels']){
  const n=v[k];need(n===undefined||int(n),'invalid independent visual count');visualCounts[k]=n??null;
 }
 return {schema:'actual-current-page-qa-projection-v1',document,page,edition,packageSHA,outputSHA,sourceNativeSHA,outputNativeSHA,sourceGeometrySHA,outputGeometrySHA,bodySourceNonemptyCount,bodyPaired:p.bodyPaired,ocrPaired:p.ocrPaired,sourceNativeItems:p.sourceNativeItems,sourceNativeBoundItems:p.sourceNativeBoundItems,sourceNativeUnboundItems:p.sourceNativeUnboundItems,omittedRows:p.omittedRows,counts:projectedCounts,rows,visualStatus,sourceGraphicObservation:graphic,independentVisualCounts:visualCounts,visibleResiduals:visualRows,observedPairIdentityComplete:p.bodyPaired&&p.omittedRows===0&&(p.sourceNativeItems===0||bodySourceNonemptyCount>0),sourceRegionAcceptance:'unknown',semanticAcceptance:'unknown',visualAcceptance:'unknown'};
}
