import {validRetainedFilenameProof} from "./current-product-qa-repeated-filename.mjs";
import {validCornellNativeOnlyVisualProof} from './current-product-qa-native-only-visual.mjs';
// Counts/hash-only projection for the existing native/output observer. Run
// inside its fixed fixture CI process with retained source/target DOM pairs.
// Never serialize raw text, snippets, rendered PDFs, or correction contents.
import {createHash} from 'node:crypto';
import {screenPair} from './current-product-qa-screen.mjs';
import {printedLiteralPolicy,verifiedInstitutionHeaderLiteral} from '../src/printed-literal-policy.mjs';
import {publicFilenameFooterSource} from '../src/native-filename-footer.mjs';
import {exactNativeSpan} from './private-fixture-output-observation.mjs';
import {maintenanceContext} from '../src/translation-quality.mjs';
import {placementFailureReader,sourceRotationProof} from './current-product-qa-placement.mjs';
import phrasePack from '../src/public-technical-phrase-pack.json' with {type:'json'};
import {validateNativeReadingOwnership} from './current-product-qa-native-reading-owner.mjs';
import {projectGraphicObservation,bindGraphicCropRows} from './current-product-qa-graphics.mjs';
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
// Exact source/paired body witnesses for four independently reviewed raised-degree
// groups in the public product pack. A changed typographic component is not
// standalone unchanged literal approval, and its placement remains separate.
const raisedDegreeWitnesses=Object.freeze([{"document":"foamtec-34","edition":"cdbbb2b056c4b96c6743f881d3f8bfde0c1ede949a8d6f70f1948b507b293178","page":2,"nativeSHA":"df83cefbc2317299629d06f97831cedbe0399eda1f508ccfc2b8f7b9e635b6b4","geometrySHA":"55630935be0587d2d56311968320628f7c071f53fe4243c0735e9f9a362946a9","group":"foamtec-34-role-v8-2-9","groupSHA":"c3ba8ccec0e5e3c6cae6d810220e867a6c3e3b2ffc55d275337147b6959e5a40","anchors":{"13":"e941c44b92efb82e8ec23588cfe9f5af4f3707b78e76e11dc20fa5675993ecee"}},{"document":"amat-p5000-rit-teos","edition":"5b3e3c74885d505247a36a98916158e555458e61ebc71aae0d40313e8023fbe7","page":4,"nativeSHA":"5e3691bfcca3d76774d9a9669021125d02e8ebd78e3ffd27099867d3e1cd3868","geometrySHA":"55630935be0587d2d56311968320628f7c071f53fe4243c0735e9f9a362946a9","group":"amat-p5000-rit-teos-role-v8-4-9","groupSHA":"81d71792f4992f0fcfa8a468bc3869521309c90b3ca0f12e0c6c84889b4ffd21","anchors":{"10":"081c80b6407893dab7090da815e145d55d6ed2346584442385db0f3b5465e289","11":"6d00714d53a343675b7f65b8ce31622355658d488dbb8267cea99ee9b0361018"}},{"document":"foamtec-32","edition":"3b4c5d049ec50a503afe9a433796409d278b45cea4843f46334073a5c8fe1db4","page":2,"nativeSHA":"6b5feaeaac97c177d53966a5d80e7b7407adb5c5c7ddf71a5d8fc7a24510fac0","geometrySHA":"55630935be0587d2d56311968320628f7c071f53fe4243c0735e9f9a362946a9","group":"foamtec-32-role-v8-2-9","groupSHA":"9e63400b4a9d1a759f29cf92eed9f14373f87fbfdf314bde96142f8aa215a23e","anchors":{"13":"751644c5297276e0bde22362dfcdafed446fdac54e29c74a5faefc2046efb4d1"}},{"document":"foamtec-31","edition":"d2285e0fd8031c9102a7ea459e99b65864cef64b176aa470b36d1b3aad61e5e3","page":2,"nativeSHA":"3b983819cc1e0497b5f53868f921ca64b009a3d5638cde7c1a3c1921e4209c5f","geometrySHA":"55630935be0587d2d56311968320628f7c071f53fe4243c0735e9f9a362946a9","group":"foamtec-31-role-v8-2-9","groupSHA":"0220e39258fda39c0c813b78a3d23497a3762b63885fe44ff77116c97b89f246","anchors":{"13":"72a8418207cffdbef004d0eb1e87cf15df89f5ebcc1754c17acdb5381a0c8d4e"}}]);
function reviewedRaisedDegreeComponent({r,p,body,bodyRows,document,edition,page,sourceNative,sourceNativeSHA,sourceGeometrySHA}){
 try{
  if(r.kind!=='body'||r.category!=='noChineseBound'||!p.bodyPaired||p.omittedRows!==0||bodyRows.length!==body.source.length||!sourceWitness(r,p)||!r.nativeWitness)return false;
  const proof=raisedDegreeWitnesses.find(v=>v.document===document&&v.edition===edition&&v.page===page&&v.nativeSHA===sourceNativeSHA&&v.geometrySHA===sourceGeometrySHA&&Object.hasOwn(v.anchors,r.ordinal));
  if(!proof||!Array.isArray(sourceNative)||sourceNative.length!==p.sourceNativeItems||sourceNative.length>20000||sha(JSON.stringify(sourceNative))!==sourceNativeSHA||sha(JSON.stringify(r.nativeWitness))!==proof.anchors[r.ordinal])return false;
  const matches=phrasePack.filter(g=>g.edition===edition&&g.page===page&&g.group===proof.group&&g.raisedDegree===true);
  if(matches.length!==1||sha(JSON.stringify(matches[0]))!==proof.groupSHA)return false;
  const group=matches[0];
  for(const m of group.rows){
   const found=bodyRows.filter(q=>q.ordinal===m.index+1);
   if(found.length!==1||sha(body.source[m.index])!==m.sourceSHA||sha(body.target[m.index])!==m.targetSHA||found[0].sourceSha!==m.sourceSHA||found[0].targetSha!==m.targetSHA)return false;
  }
  const witness=exactNativeSpan(sourceNative,body.source[r.ordinal-1]);
  return !!witness&&JSON.stringify(witness)===JSON.stringify(r.nativeWitness);
 }catch{return false;}
}

// An unchanged complete printed filename must have the product's exact
// reviewed source role plus this independent native observer's full pinned
// raw page, geometry and selected unique witness. No placement promotion.
function verifiedFilenameFooterContext({r,p,body,bodyRows,document,edition,page,sourceNative,sourceNativeSHA,sourceGeometrySHA}){
 try{
  if(r.kind!=='body'||!p.bodyPaired||p.omittedRows!==0||bodyRows.length!==body.source.length||!r.nativeWitness||!sourceWitness(r,p)||
     body.source[r.ordinal-1]!==body.target[r.ordinal-1]||!Array.isArray(sourceNative)||sourceNative.length!==p.sourceNativeItems||sourceNative.length>20000)return false;
  const found=publicFilenameFooterSource(body.source[r.ordinal-1],{documentDigest:edition,sourcePage:page,sourceOrdinal:r.ordinal-1,nativePageLines:body.source});
  if(!found||found.document!==document||found.sourceNativeSHA!==sourceNativeSHA||found.sourceGeometrySHA!==sourceGeometrySHA||
     sha(JSON.stringify(sourceNative))!==sourceNativeSHA||sha(JSON.stringify(r.nativeWitness))!==found.sourceAnchorSHA)return false;
  const witness=exactNativeSpan(sourceNative,body.source[r.ordinal-1]);
  return !!witness&&JSON.stringify(witness)===JSON.stringify(r.nativeWitness);
 }catch{return false;}
}

export function projectCurrentPageQA({document,page,edition,packageSHA,outputSHA,sourceNativeSHA,outputNativeSHA,sourceGeometrySHA,outputGeometrySHA,sourceNative=null,outputNative=null,sourceGeometry=null,graphicObservation=null,body,ocr,layout=null,observation:p,nativeReadingOwnership=null,retainedFilenameProofs=[],retainedFilenameDocument=null,retainedFilenameReceipt=null}){
 need(/^[a-z0-9][a-z0-9-]{0,100}$/.test(document)&&Number.isInteger(page)&&page>0&&hex(edition)&&hex(packageSHA)&&(outputSHA===null||hex(outputSHA))&&hex(sourceNativeSHA)&&hex(sourceGeometrySHA)&&(outputNativeSHA===null||hex(outputNativeSHA))&&(outputGeometrySHA===null||hex(outputGeometrySHA)),'invalid current fixture identity');
 need(p?.page===page&&p.sourceNativeItems===p.sourceNativeBoundItems+p.sourceNativeUnboundItems&&[p.sourceNativeItems,p.sourceNativeBoundItems,p.sourceNativeUnboundItems,p.omittedRows].every(int)&&Array.isArray(p.rows)&&p.rows.length<=2500&&p.counts&&counters.every(k=>int(p.counts[k])),'invalid observer page totals');
 need(p.bodyPaired===(pairValid(body)===true)&&p.ocrPaired===(pairValid(ocr)===true),'observer pair witness mismatch');
 const bodySourceNonemptyCount=p.bodyPaired?body.source.filter(x=>x.trim()).length:0;
 const total=(p.bodyPaired?body.source.length:0)+(p.ocrPaired?ocr.source.length:0);
 need(categories.reduce((n,k)=>n+p.counts[k],0)===total&&placements.reduce((n,k)=>n+p.counts[k],0)===total&&p.rows.length+p.omittedRows===total,'incomplete observer counts');
 const seen=new Set(),rows=[],count=countsOf(counters);
 const failureFor=placementFailureReader({layout,page,edition,body,ocr,omittedRows:p.omittedRows,sourceGeometrySHA,sourceRotation:sourceRotationProof(sourceGeometry,sourceGeometrySHA)});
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
  const footer=exactBound&&verifiedFilenameFooterContext({r,p,body,bodyRows,document,edition,page,sourceNative,sourceNativeSHA,sourceGeometrySHA});
  const repeatedFilename=exactBound&&r.kind==='body'&&retainedFilenameProofs.filter(v=>validRetainedFilenameProof(v,{doc:retainedFilenameDocument,edition,page,body,receipt:retainedFilenameReceipt,ordinal:r.ordinal,sourceSHA:r.sourceSha,targetSHA:r.targetSha})).length===1;
  const policy=footer?{role:'verified-public-filename-footer',approved:true,preserve:true}:repeatedFilename?{role:'verified-repeated-native-filename',approved:true,preserve:true}:exactBound?printedLiteralPolicy(s,{maintenanceContext:r.kind==='body'&&maintenance,nativePageLines:r.kind==='body'?nativePageLines:null,...institutionContext}):null;
  if(footer||repeatedFilename){
   if(r.category==='definiteTextUntranslated'||r.category==='approvedLiteral'){category='approvedLiteral';flags.push(footer?'reviewed-native-filename-footer':'verified-repeated-native-filename');}
  }else if(reviewedRaisedDegreeComponent({r,p,body,bodyRows,document,edition,page,sourceNative,sourceNativeSHA,sourceGeometrySHA})){
   category='other';flags.push('reviewed-raised-degree-component');
  }else if(r.category==='approvedLiteral'&&!policy?.approved){
   category='other';flags.push('legacy-approved-literal-unconfirmed');
   flags.push(s!==t?'printed-literal-source-target-drift':policy?.role==='part-number-form'?'printed-identity-role-review':'printed-literal-role-review');
  }else if(r.category==='definiteTextUntranslated'&&policy?.approved)category='approvedLiteral';
  else if(r.category==='definiteTextUntranslated'&&policy?.role==='part-number-form'){category='other';flags.push('printed-identity-role-review');}
  else if(r.category==='definiteTextUntranslated'&&policy?.role==='unscoped-symbol'){category='other';flags.push('printed-symbol-role-review');}
  if(category!==r.category){delta[r.category]--;delta[category]++;}
  rows.push({kind:r.kind,ordinal:r.ordinal,sourceSHA:r.sourceSha,targetSHA:r.targetSha,sourceAnchorSHA:r.nativeWitness?sha(JSON.stringify(r.nativeWitness)):null,visualAnchorSHA:r.visualWitness?sha(JSON.stringify(r.visualWitness)):null,category,placement:r.placement,...failureFor({placement:r.placement,kind:r.kind,ordinal:r.ordinal,sourceSHA:r.sourceSha,targetSHA:r.targetSha,source:s,target:t,sourceAnchorSHA:r.nativeWitness?sha(JSON.stringify(r.nativeWitness)):null,visualAnchorSHA:r.visualWitness?sha(JSON.stringify(r.visualWitness)):null}),procedureRelation:r.procedureRelation,qaFlags:[...new Set(flags)].sort()});
 }
 for(const k of counters)need(count[k]<=p.counts[k]&&(p.omittedRows>0||count[k]===p.counts[k]),'observer row totals mismatch');
 const projectedCounts=Object.fromEntries(counters.map(k=>[k,p.counts[k]]));
 for(const k of categories)projectedCounts[k]+=delta[k];
 const v=p.visible;need(v&&typeof v.status==='string'&&Array.isArray(v.rows)&&v.rows.length<=1200,'invalid independent visual result');
 const visualRows=v.rows.map(r=>{need(r.kind==='independent-visible-unchanged-english'&&hex(r.sourceSha)&&hex(r.targetSha),'invalid independent residual identity');return {sourceSHA:r.sourceSha,targetSHA:r.targetSha,sourceBoxSHA:sha(JSON.stringify(r.sourceBox)),targetBoxSHA:sha(JSON.stringify(r.targetBox))};});
 const nativeOnlySourceProof=v.status==='independent-native-source-and-ocr-target-raster-observed'&&validCornellNativeOnlyVisualProof(v.nativeOnlySourceProof)?v.nativeOnlySourceProof:null;
 const visualStatus=nativeOnlySourceProof?v.status:['not-observed','geometry-mismatch','independent-ocr-and-raster-observed','output-geometry-or-output-unavailable','independent-ocr-or-raster-held'].includes(v.status)?v.status:'unknown';
 const graphic=graphicObservation===null?null:projectGraphicObservation(bindGraphicCropRows(graphicObservation,p.rows,rows,visualRows),rows,{edition,page,sourceNativeSHA,sourceGeometrySHA,outputSHA,visibleResiduals:visualRows});
 const visualCounts={};for(const k of ['sourceVisualLines','targetVisualLines','nativeOverlapVisual','visualOnlySourceCandidates','unmatchedVisual','literalVisual','sameTextChangedPixels']){
  const n=v[k];need(n===undefined||int(n),'invalid independent visual count');visualCounts[k]=n??null;
 }
 const readingPage={edition,page,sourceNativeSHA,sourceGeometrySHA,sourceNativeItems:p.sourceNativeItems,sourceNativeUnboundItems:p.sourceNativeUnboundItems,rows};
 if(nativeReadingOwnership!==null)need(validateNativeReadingOwnership(nativeReadingOwnership,readingPage),'reading source-only ownership projection');
 return {schema:'actual-current-page-qa-projection-v1',...(nativeReadingOwnership!==null?{nativeReadingOwnership}:{}),document,page,edition,packageSHA,outputSHA,sourceNativeSHA,outputNativeSHA,sourceGeometrySHA,outputGeometrySHA,bodySourceNonemptyCount,bodyPaired:p.bodyPaired,ocrPaired:p.ocrPaired,sourceNativeItems:p.sourceNativeItems,sourceNativeBoundItems:p.sourceNativeBoundItems,sourceNativeUnboundItems:p.sourceNativeUnboundItems,omittedRows:p.omittedRows,counts:projectedCounts,rows,visualStatus,...(nativeOnlySourceProof?{nativeOnlySourceProof}:{}),sourceGraphicObservation:graphic,independentVisualCounts:visualCounts,visibleResiduals:visualRows,observedPairIdentityComplete:p.bodyPaired&&p.omittedRows===0&&(p.sourceNativeItems===0||bodySourceNonemptyCount>0),sourceRegionAcceptance:'unknown',semanticAcceptance:'unknown',visualAcceptance:'unknown'};
}
