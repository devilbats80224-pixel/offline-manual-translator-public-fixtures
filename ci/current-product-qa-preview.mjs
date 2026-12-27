import {createHash} from 'node:crypto';
import {validateNativeReadingOwnership} from './current-product-qa-native-reading-owner.mjs';
const sha=b=>createHash('sha256').update(b).digest('hex');
// Browser-only, actual pair. Require product private current-generation
// witness twice with identical connected Canvas refs, dimensions and bytes.
export async function captureCurrentPreviewFrame({edition,page,diagnostic=false}){
 const held=reason=>diagnostic===true?{held:reason}:null;
 try{
  const stage=document.getElementById('pdf-compare-stage'),before=document.getElementById('pdf-compare-before'),after=document.getElementById('pdf-compare-after');
  if(!stage||!before||!after||before===after)return held('frame-identity-held');
  const w=before.width,h=before.height;if(!Number.isSafeInteger(w)||!Number.isSafeInteger(h)||w<1||h<1||w*h>1440000||after.width!==w||after.height!==h)return held('frame-geometry-held');
  const witness=()=>{
   stage.dispatchEvent(new Event('paperflow-preview-frame-observe'));
   const r=JSON.parse(stage.dataset.previewFrameObservation??'null');
   return r?.schema==='current-preview-frame-v1'&&r.edition===edition&&r.page===page&&r.width===w&&r.height===h&&r.current===true&&
    before===document.getElementById('pdf-compare-before')&&after===document.getElementById('pdf-compare-after')&&before.isConnected&&after.isConnected&&before.width===w&&before.height===h&&after.width===w&&after.height===h;
  };
  const route=stage.dataset.renderPath;if(!['direct','pdf','reviewed-atlas','local-region-original'].includes(route))return held('frame-route-held');if(!witness())return held('frame-generation-held');
  const read=c=>c.getContext('2d').getImageData(0,0,w,h).data;
  const a=read(before),b=read(after),digest=async x=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',x)),v=>v.toString(16).padStart(2,'0')).join('');
  const ah=await digest(a),bh=await digest(b);
  if(!witness()||stage.dataset.renderPath!==route||await digest(read(before))!==ah||await digest(read(after))!==bh||!witness())return held('frame-terminal-held');
  const encode=x=>{let raw='';for(let i=0;i<x.length;i+=8192)raw+=String.fromCharCode(...x.subarray(i,i+8192));return btoa(raw);};
  return {w,h,route,originalSHA:ah,targetSHA:bh,original:encode(a),target:encode(b)};
 }catch{return held('frame-capture-held');}
}
// Independent Node byte/opacity/geometry checks. Never persist raw
// frame data. Opaque actual canvas RGB is passed to existing visual OCR.
export function decodePreviewPair(value){
 try{
  const {w,h,route,originalSHA,targetSHA}=value;
  if(!Number.isSafeInteger(w)||!Number.isSafeInteger(h)||w<1||h<1||w*h>1440000||!['direct','pdf','reviewed-atlas','local-region-original'].includes(route))return null;
  const decode=(text,expected)=>{
   if(typeof text!=='string'||text.length!==Math.ceil(w*h*4/3)*4||! /^[a-zA-Z0-9+/]+={0,2}$/u.test(text))return null;
   const raw=Buffer.from(text,'base64');if(raw.length!==w*h*4||sha(raw)!==expected)return null;
   const pixels=Buffer.alloc(w*h*3);
   for(let i=0,j=0;i<raw.length;i+=4,j+=3){if(raw[i+3]!==255)return null;pixels[j]=raw[i];pixels[j+1]=raw[i+1];pixels[j+2]=raw[i+2];}
   return {width:w,height:h,pixels};
  };
  const source=decode(value.original,originalSHA),target=decode(value.target,targetSHA);if(!source||!target)return null;
  let changedPixels=0;for(let i=0;i<source.pixels.length;i+=3)if(!source.pixels.subarray(i,i+3).equals(target.pixels.subarray(i,i+3)))changedPixels++;
  return {source,target,receipt:{schema:'actual-current-preview-canvas-v1',route,width:w,height:h,originalSHA,targetSHA,changedPixels,privateGenerationCurrent:true,saveVerified:false}};
 }catch{return null;}
}
export const previewPpm=frame=>Buffer.concat([Buffer.from('P6\n'+frame.width+' '+frame.height+'\n255\n'),frame.pixels]);

// Separate Preview observation only: current static verified seed exact
// key/target hash, independently read actual durable stores. New keys are
// observed, never automatically called approved or linked to source rows.
export function projectPreviewAssociation({mode,edition,seeds,before,after,terminal}={}){
 try{
  const hex=x=>typeof x==='string'&&/^[a-f0-9]{64}$/u.test(x),rows=s=>{
   if(!Array.isArray(s)||s.length>5000||s.some(r=>!hex(r?.key)||r.targetSHA!==null&&!hex(r.targetSHA))||new Set(s.map(r=>r.key)).size!==s.length)return null;
   return new Map(s.map(r=>[r.key,r.targetSHA]));
  };
  if(!['ordinary','sop'].includes(mode)||!hex(edition)||terminal?.edition!==edition||typeof terminal.historySaved!=='boolean'||before?.records!==0||!Array.isArray(seeds))return null;
  const prior=rows(before.memoryRows),next=rows(after?.memoryRows);if(!prior||!next)return null;
  if(mode==='sop')return seeds.length===0&&prior.size===0&&next.size===0&&after.records===0&&terminal.historySaved===false?{schema:'actual-preview-association-v1',mode,expectedSeedCount:0,seedReadbackCount:0,newUnverifiedCount:0,historyReadback:false,automaticPromotion:false,saveVerified:false}:null;
  if(seeds.length!==418||new Set(seeds.map(r=>r.key)).size!==418||seeds.some(r=>!hex(r.key)||!hex(r.targetSHA)||typeof r.translation!=='string'||sha(Buffer.from(r.translation))!==r.targetSHA)||prior.size!==418||
   seeds.some(r=>prior.get(r.key)!==r.targetSHA||next.get(r.key)!==r.targetSHA)||!Number.isSafeInteger(before.revision)||before.revision<1||!Number.isSafeInteger(after.revision)||after.revision<before.revision||
   terminal.historySaved!==(after.records===1)||after.records>1||next.size>prior.size&&after.revision===before.revision)return null;
  return {schema:'actual-preview-association-v1',mode,expectedSeedCount:418,seedReadbackCount:418,newUnverifiedCount:next.size-418,
   baselineSHA:sha(JSON.stringify([...prior].sort())),finalSHA:sha(JSON.stringify([...next].sort())),beforeRevision:before.revision,afterRevision:after.revision,historyReadback:terminal.historySaved,automaticPromotion:false,saveVerified:false};
 }catch{return null;}
}

// The SOP bridge intentionally disables durable memory. Independent native
// paragraph source remint must verify that exact isolation, not require the
// ordinary UI memory toggle. No source, target or placement gate changes.
export function paragraphObserverMemoryPolicy({previewOnly,mode,memoryEnabled,edition,seeds,before,after,terminal}={}){
 if(previewOnly!==true||mode==='ordinary')return memoryEnabled===true;
 if(mode!=='sop'||memoryEnabled!==false)return false;
 const isolated=projectPreviewAssociation({mode,edition,seeds,before,after,terminal});
 return isolated?.schema==='actual-preview-association-v1'&&isolated.mode==='sop'&&isolated.expectedSeedCount===0&&isolated.seedReadbackCount===0&&isolated.newUnverifiedCount===0&&isolated.historyReadback===false&&isolated.automaticPromotion===false&&isolated.saveVerified===false;
}

// Preserve the already independently computed source-only ownership in
// the Preview DTO. The exact serialized rows remain unclassified for
// physical placement and unknown for semantic acceptance.
export function validatePreviewNativeSourceEvidence(p){
 const names=['sourceNativeItems','sourceNativeBoundItems','sourceNativeUnboundItems','nativeReadingOwnership'];
 if(!p||!names.every(k=>Object.hasOwn(p,k))||!Array.isArray(p.rows)||p.rows.length>2500)return false;
 const [items,bound,unbound,ownership]=names.map(k=>p[k]);
 if(items===null||bound===null||unbound===null)return items===null&&bound===null&&unbound===null&&ownership===null&&p.bodyPaired===false&&p.observedPairIdentityComplete===false&&p.rows.length===0;
 if(![items,bound,unbound].every(n=>Number.isSafeInteger(n)&&n>=0&&n<=20000)||bound+unbound!==items)return false;
 return ownership===null||validateNativeReadingOwnership(ownership,p);
}
export function projectPreviewNativeSourceEvidence(p){
 const evidence={sourceNativeItems:p.sourceNativeItems??null,sourceNativeBoundItems:p.sourceNativeBoundItems??null,sourceNativeUnboundItems:p.sourceNativeUnboundItems??null,nativeReadingOwnership:p.nativeReadingOwnership??null};
 const bound={...p,...evidence,rows:p.rows??[],bodyPaired:p.bodyPaired??false,observedPairIdentityComplete:p.observedPairIdentityComplete??false};
 if(!validatePreviewNativeSourceEvidence(bound))throw Error('preview-source-only-ownership-held');
 return evidence;
}

const frameRefusals=new Set(['not-observed','frame-current-or-byte-held','frame-identity-held','frame-geometry-held','frame-route-held','frame-generation-held','frame-terminal-held','frame-capture-held','frame-decode-held']);
const visualRefusals=new Set(['source-ocr-held','target-ocr-held','raster-comparison-held','graphic-observation-held']);
export function previewFrameRefusal(capture){
 return frameRefusals.has(capture?.held)?capture.held:capture===null?'frame-current-or-byte-held':'frame-decode-held';
}
export function validatePreviewRefusal(p){
 return (p.frame?.schema==='actual-current-preview-canvas-v1'||frameRefusals.has(p.frame?.stage))&&
  (p.independentVisualRefusal===null||p.frame?.schema==='actual-current-preview-canvas-v1'&&visualRefusals.has(p.independentVisualRefusal));
}

// Complete observation requires the independent visual sample, not merely
// a paired current Canvas. Zero residuals are not evidence if OCR was held.
export function previewIndependentVisualObserved(p){
 const c=p?.independentVisualCounts,rows=p?.visibleResiduals;
 const required=['sourceVisualLines','targetVisualLines','unmatchedVisual','literalVisual','sameTextChangedPixels'];
 return p?.frame?.schema==='actual-current-preview-canvas-v1'&&p.visualStatus==='independent-ocr-and-raster-observed'&&p.independentVisualRefusal===null&&
  Array.isArray(rows)&&rows.length<=1200&&!!c&&required.every(k=>Number.isSafeInteger(c[k])&&c[k]>=0)&&
  c.sourceVisualLines===c.unmatchedVisual+c.literalVisual+c.sameTextChangedPixels+rows.length;
}
