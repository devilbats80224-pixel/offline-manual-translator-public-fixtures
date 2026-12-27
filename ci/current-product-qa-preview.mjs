import {createHash} from 'node:crypto';
const sha=b=>createHash('sha256').update(b).digest('hex');
// Browser-only, actual pair. Require product private current-generation
// witness twice with identical connected Canvas refs, dimensions and bytes.
export async function captureCurrentPreviewFrame({edition,page}){
 try{
  const stage=document.getElementById('pdf-compare-stage'),before=document.getElementById('pdf-compare-before'),after=document.getElementById('pdf-compare-after');
  if(!stage||!before||!after||before===after)return null;
  const w=before.width,h=before.height;if(!Number.isSafeInteger(w)||!Number.isSafeInteger(h)||w<1||h<1||w*h>1440000||after.width!==w||after.height!==h)return null;
  const witness=()=>{
   stage.dispatchEvent(new Event('paperflow-preview-frame-observe'));
   const r=JSON.parse(stage.dataset.previewFrameObservation??'null');
   return r?.schema==='current-preview-frame-v1'&&r.edition===edition&&r.page===page&&r.width===w&&r.height===h&&r.current===true&&
    before===document.getElementById('pdf-compare-before')&&after===document.getElementById('pdf-compare-after')&&before.isConnected&&after.isConnected&&before.width===w&&before.height===h&&after.width===w&&after.height===h;
  };
  const route=stage.dataset.renderPath;if(!['direct','pdf','reviewed-atlas','local-region-original'].includes(route)||!witness())return null;
  const read=c=>c.getContext('2d').getImageData(0,0,w,h).data;
  const a=read(before),b=read(after),digest=async x=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',x)),v=>v.toString(16).padStart(2,'0')).join('');
  const ah=await digest(a),bh=await digest(b);
  if(!witness()||stage.dataset.renderPath!==route||await digest(read(before))!==ah||await digest(read(after))!==bh||!witness())return null;
  const encode=x=>{let raw='';for(let i=0;i<x.length;i+=8192)raw+=String.fromCharCode(...x.subarray(i,i+8192));return btoa(raw);};
  return {w,h,route,originalSHA:ah,targetSHA:bh,original:encode(a),target:encode(b)};
 }catch{return null;}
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
