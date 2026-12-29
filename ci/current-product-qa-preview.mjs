import {validCornellNativeOnlyVisualProof} from './current-product-qa-native-only-visual.mjs';
import {createHash} from 'node:crypto';
import {validateNativeReadingOwnership} from './current-product-qa-native-reading-owner.mjs';
const sha=b=>createHash('sha256').update(b).digest('hex');
// Browser-only, actual pair. Require product private current-generation
// witness twice with identical connected Canvas refs, dimensions and bytes.
export async function captureCurrentPreviewFrame({edition,page,diagnostic=false,traceVocabulary=null,bodyOnly=false,graphicCoverage=false}){
 const held=reason=>diagnostic===true?{held:reason}:null;
 try{
  const stage=document.getElementById('pdf-compare-stage'),before=document.getElementById('pdf-compare-before'),after=document.getElementById('pdf-compare-after');
  if(!stage||!before||!after||before===after)return held('frame-identity-held');
  const w=before.width,h=before.height;if(!Number.isSafeInteger(w)||!Number.isSafeInteger(h)||w<1||h<1||w*h>1440000||after.width!==w||after.height!==h)return held('frame-geometry-held');
  let groupSignature,adaptive=null,adaptiveGroups=null,damagedGroups=null,traceFirst=null,traceStable=true;
  const readTrace=()=>{
   if(!Array.isArray(traceVocabulary)||traceVocabulary.length>600+5||stage.dataset.adaptivePreviewTrace===undefined)return null;
   const raw=stage.dataset.adaptivePreviewTrace;if(typeof raw!=='string'||raw.length>8192)return null;
   try{const trace=JSON.parse(raw);if(!Array.isArray(trace)||trace.length>48||trace.some(x=>typeof x!=='string'))return null;
    const allowed=new Set(traceVocabulary);return trace.filter(s=>allowed.has(s)||(()=>{const m=/^ordinary-primary-resource-graph-count-(0|[1-9][0-9]{0,3})-ms-(0|[1-9][0-9]{0,5})$/u.exec(s);return m&&Number(m[1])<=1024&&Number(m[2])<=300000;})()||(/^asp-[a-f0-9]{64}$/u.test(s))||(()=>{const refused=/^asp-(?:l[1-5]|m[1-9]|s1|p[1-8]|r[1-9]|u[1-7]|n(?:0[1-9a-f]|[1-7][0-9a-f]))[go]-([1-9][0-9]{0,3})-[a-f0-9]{64}$/u.exec(s);if(refused)return Number(refused[1])<=6000; const owner=/^asp-owner-([1-9][0-9]{0,3})-[a-f0-9]{64}$/u.exec(s);if(owner)return Number(owner[1])<=6000;
 const probe=/^asp-probe-(?:probe-unavailable|reopen-unavailable|item-count|view|pages|run-count|mode-count|other|comparison-unavailable)$/u.test(s);if(probe)return true;
 const indexed=/^asp-probe-(?:item-(?:text|transform|width|height|shape)|run-(?:text|eligible|units|bounds|style|shape|order)|mode)-(0|[1-9][0-9]{0,4})$/u.exec(s);return !!indexed&&Number(indexed[1])<=20000;})()||(()=>{const m=/^asp-delta-(0|[1-9][0-9]{0,6})-(0|[1-9][0-9]{0,6})-(0|[1-9][0-9]{0,6})-(0|[1-9][0-9]{0,6})$/u.exec(s);return m&&m.slice(1).every(v=>Number(v)<=1440000);})());
   }catch{return null;}
  };
  const readGraphicCoverage=()=>{
   if(graphicCoverage!==true||page!==1||bodyOnly===true)return null;
   try{
    const raw=document.getElementById("count")?.dataset.sourceCoverage;
    if(typeof raw!=="string"||raw.length>65536)return null;
    const a=JSON.parse(raw),numeric=["imageObserved","imageOwnerBound","imageSourceUnknown","imageUncertain","imageUntranslated","imageUnplaced","graphicSourceUnknown"];
    if(!numeric.every(k=>Number.isSafeInteger(a[k])&&a[k]>=0&&a[k]<=100000)||a.imageOwnerBound>a.imageObserved)return null;
    const allowed=new Set(["reading-only","retained-reference","unverified","anchor-blocked","budget-deferred","candidate","preview-draft-candidate","existing-wordmark-reading","printed-literal-preserved","unplaced","unknown"]),states=new Set(["source-unknown","missing-target","unresolved-target","quality-screen","exact-printed-literal","unchanged-needs-role-review","target-needs-role-review","reading-screen-clear"]);
    const placementReasons=new Set(["low-confidence-observation","retained-reference","non-label-reading","untranslated-target","caution","no-trusted-label","confidence-below-placement","no-target-han","missing-source-anchor","source-label-length","target-label-length","candidate-budget","trusted-candidate","special-reading"]),previewReasons=new Set(["not-attempted","draft-role-held","draft-budget-held","draft-current-held","draft-semantic-held","draft-geometry-held","draft-candidate"]);
    const counts=(m,keys)=>m&&typeof m==="object"&&!Array.isArray(m)&&Object.keys(m).every(k=>keys.has(k)&&Number.isSafeInteger(m[k])&&m[k]>=0&&m[k]<=100000)&&Object.values(m).reduce((sum,n)=>sum+n,0)===a.imageObserved;
    if(!counts(a.imagePlacementCounts,allowed)||!counts(a.imageCounts,states)||!counts(a.imagePlacementReasonCounts,placementReasons)||!counts(a.imagePreviewReasonCounts,previewReasons))return null;
    const rows=a.imageReasonRows;
    if(rows!==null){
     if(!Array.isArray(rows)||rows.length!==a.imageObserved||rows.length>64||rows.some((r,i)=>!r||Object.keys(r).length!==6||r.ordinal!==i+1||typeof r.ownerBound!=="boolean"||!states.has(r.state)||!allowed.has(r.placement)||!placementReasons.has(r.placementReason)||!previewReasons.has(r.previewReason))||rows.filter(r=>r.ownerBound).length!==a.imageOwnerBound)return null;
     for(const [field,map] of [["state",a.imageCounts],["placement",a.imagePlacementCounts],["placementReason",a.imagePlacementReasonCounts],["previewReason",a.imagePreviewReasonCounts]]){
      const actual={};for(const row of rows)actual[row[field]]=(actual[row[field]]??0)+1;
      if(Object.keys(actual).length!==Object.keys(map).length||Object.entries(actual).some(([k,n])=>map[k]!==n))return null;
     }
    }

    return {...Object.fromEntries(numeric.map(k=>[k,a[k]])),imagePlacementCounts:a.imagePlacementCounts,imageCounts:a.imageCounts,imagePlacementReasonCounts:a.imagePlacementReasonCounts,imagePreviewReasonCounts:a.imagePreviewReasonCounts,imageReasonRows:rows};
   }catch{return null;}
  };
  const readGraphicDraftPhysical=()=>{
   if(graphicCoverage!==true||page!==1||bodyOnly===true)return null;
   try{const raw=stage.dataset.graphicDraftPhysical;if(typeof raw!=='string'||raw.length>4096)return null;return JSON.parse(raw);}catch{return null;}
  };
  const projectOwners=r=>{
   if(r===undefined)return null;
   const hex=x=>typeof x==='string'&&/^[a-f0-9]{64}$/u.test(x),keys=(o,ks)=>o&&Object.keys(o).length===ks.length&&ks.every(k=>Object.hasOwn(o,k)),seen=new Set();
   if(!keys(r,['schema','edition','page','rows'])||r.schema!=='adaptive-owner-preview-placement-v1'||r.edition!==edition||r.page!==page||!Array.isArray(r.rows)||r.rows.length<1||r.rows.length>w*h)throw Error('owner held');
   const rows=r.rows.map(g=>{
    const draft=g?.draftOnly===true,role=g?.sourceRole!==undefined,expected=['ordinal','sourceSha','targetSha','anchorSha','geometrySha','beforeRegionSha','afterRegionSha','changedPixels','sourceLines','targetLines','kind','previewOnly','saveVerified'];if(draft)expected.push('draftOnly','semanticApproved');if(role)expected.push('sourceRole');
    if(!keys(g,expected)||draft&&g.semanticApproved!==false||role&&g.sourceRole!=='native-run-in-celsius-complete-source'||
       !Number.isSafeInteger(g.ordinal)||g.ordinal<0||seen.has(g.ordinal)||![g.sourceSha,g.targetSha,g.anchorSha,g.geometrySha,g.beforeRegionSha,g.afterRegionSha].every(hex)||g.sourceSha===g.targetSha||g.beforeRegionSha===g.afterRegionSha||!Number.isSafeInteger(g.changedPixels)||g.changedPixels<1||g.changedPixels>w*h||
       ![g.sourceLines,g.targetLines].every(n=>Number.isSafeInteger(n)&&n>=1&&n<=(draft?w*h:24))||g.kind!=='adaptive-owner-region'||g.previewOnly!==true||g.saveVerified!==false)throw Error('owner held');
    seen.add(g.ordinal);return {...g};
   });if(rows.length>4&&!rows.some(g=>g.draftOnly===true)||rows.reduce((n,g)=>n+g.changedPixels,0)>w*h)throw Error('owner pixel bound held');return {schema:r.schema,edition,page,rows};
  };
  const projectGroups=r=>{
   if(r===undefined)return null;
   const hex=x=>typeof x==='string'&&/^[a-f0-9]{64}$/u.test(x);
   const keys=(o,ks)=>o&&Object.keys(o).length===ks.length&&ks.every(k=>Object.hasOwn(o,k));
   if(!keys(r,['schema','edition','page','groups'])||r.schema!=='adaptive-reviewed-paragraph-preview-placement-v1'||r.edition!==edition||r.page!==page||!Array.isArray(r.groups)||r.groups.length<1||r.groups.length>4)throw Error('group held');
   const groups=r.groups.map(g=>{
    if(!keys(g,['role','members','sourceSHA','targetSHA','geometrySha','beforeRegionSha','afterRegionSha','changedPixels','sourceLines','targetLines','kind','previewOnly','saveVerified'])||
      !['reviewed-native-paragraph-v1','native-reviewed-complete-reading'].includes(g.role)||!Array.isArray(g.members)||g.members.length<2||g.members.length>4||g.members.some((n,i)=>!Number.isSafeInteger(n)||n<0||i>0&&n!==g.members[i-1]+1)||
      ![g.sourceSHA,g.targetSHA,g.geometrySha,g.beforeRegionSha,g.afterRegionSha].every(hex)||g.beforeRegionSha===g.afterRegionSha||!Number.isSafeInteger(g.changedPixels)||g.changedPixels<1||g.changedPixels>w*h||
      ![g.sourceLines,g.targetLines].every(n=>Number.isSafeInteger(n)&&n>=1&&n<=24)||g.kind!=='adaptive-reviewed-paragraph-region'||g.previewOnly!==true||g.saveVerified!==false)throw Error('group held');
    return {role:g.role,members:g.members.slice(),sourceSHA:g.sourceSHA,targetSHA:g.targetSHA,geometrySha:g.geometrySha,beforeRegionSha:g.beforeRegionSha,afterRegionSha:g.afterRegionSha,changedPixels:g.changedPixels,sourceLines:g.sourceLines,targetLines:g.targetLines,kind:g.kind,previewOnly:true,saveVerified:false};
   });
   if(new Set(groups.flatMap(g=>g.members)).size!==groups.reduce((n,g)=>n+g.members.length,0))throw Error('group overlap held');
   return {schema:r.schema,edition,page,groups};
  };
  const projectDamaged=r=>{
   if(r===undefined)return null;
   const hex=x=>typeof x==='string'&&/^[a-f0-9]{64}$/u.test(x),keys=(o,ks)=>o&&Object.keys(o).length===ks.length&&ks.every(k=>Object.hasOwn(o,k)),seen=new Set(),rects=[];
   if(!keys(r,['schema','edition','page','groups'])||r.schema!=='reviewed-damaged-preview-placement-v1'||r.edition!==edition||r.page!==page||!Array.isArray(r.groups)||r.groups.length<1||r.groups.length>4)throw Error('damaged group held');
   const groups=r.groups.map(g=>{
    if(!keys(g,['ordinal','sourceSHA','targetSHA','rects','beforeRegionSha','afterRegionSha','changedPixels','previewOnly','saveVerified'])||!Number.isSafeInteger(g.ordinal)||g.ordinal<0||seen.has(g.ordinal)||![g.sourceSHA,g.targetSHA,g.beforeRegionSha,g.afterRegionSha].every(hex)||g.beforeRegionSha===g.afterRegionSha||!Number.isSafeInteger(g.changedPixels)||g.changedPixels<1||g.changedPixels>w*h||g.previewOnly!==true||g.saveVerified!==false||!Array.isArray(g.rects)||!g.rects.length||g.rects.length>24)throw Error('damaged owner held');
    seen.add(g.ordinal);for(const q of g.rects){if(!Array.isArray(q)||q.length!==4||!q.every(Number.isSafeInteger)||q[0]<0||q[1]<0||q[2]>w||q[3]>h||q[0]>=q[2]||q[1]>=q[3]||rects.some(b=>Math.min(q[2],b[2])>Math.max(q[0],b[0])&&Math.min(q[3],b[3])>Math.max(q[1],b[1])))throw Error('damaged rect held');rects.push(q);}
    return {...g,rects:g.rects.map(q=>q.slice())};
   });
   return {schema:r.schema,edition,page,groups};
  };
  const witness=()=>{
   stage.dispatchEvent(new Event('paperflow-preview-frame-observe'));
   const r=JSON.parse((bodyOnly===true?stage.dataset.bodyPreviewFrameObservation:stage.dataset.previewFrameObservation)??'null');
   const ordinary=projectOwners(r?.adaptive),observed=projectGroups(r?.adaptiveGroups),damaged=projectDamaged(r?.damagedGroups),signature=JSON.stringify([ordinary,observed,damaged]);
   if(groupSignature===undefined){groupSignature=signature;adaptive=ordinary;adaptiveGroups=observed;damagedGroups=damaged;}else if(groupSignature!==signature)return false;
   return (bodyOnly===true?r?.schema==='current-body-preview-frame-v1'&&r.nativeBodyOnly===true&&r.imagesReady===false&&stage.dataset.nativeBodyOnly==='true'&&stage.dataset.imagesReady==='false':r?.schema==='current-preview-frame-v1') &&r.edition===edition&&r.page===page&&r.width===w&&r.height===h&&r.current===true&&
    before===document.getElementById('pdf-compare-before')&&after===document.getElementById('pdf-compare-after')&&before.isConnected&&after.isConnected&&before.width===w&&before.height===h&&after.width===w&&after.height===h;
  };
  const route=stage.dataset.renderPath;traceFirst=readTrace();if(!['direct','pdf','reviewed-atlas','local-region-original'].includes(route))return held('frame-route-held');if(!witness())return held('frame-generation-held');
  const read=c=>c.getContext('2d').getImageData(0,0,w,h).data;
  const coverageBefore=readGraphicCoverage(),physicalBefore=readGraphicDraftPhysical();const a=read(before),b=read(after),digest=async x=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',x)),v=>v.toString(16).padStart(2,'0')).join('');
  const ah=await digest(a),bh=await digest(b);
  if(!witness()||stage.dataset.renderPath!==route||await digest(read(before))!==ah||await digest(read(after))!==bh||!witness())return held('frame-terminal-held');
  const encode=x=>{let raw='';for(let i=0;i<x.length;i+=8192)raw+=String.fromCharCode(...x.subarray(i,i+8192));return btoa(raw);};
  const coverageAfter=readGraphicCoverage(),coverageCurrent=coverageBefore!==null&&JSON.stringify(coverageBefore)===JSON.stringify(coverageAfter),physicalCurrent=coverageCurrent&&physicalBefore!==null&&JSON.stringify(physicalBefore)===JSON.stringify(readGraphicDraftPhysical());traceStable=JSON.stringify(traceFirst)===JSON.stringify(readTrace());return {w,h,route,...(coverageCurrent?{graphicCoverage:coverageBefore}:{}),...(physicalCurrent?{graphicDraftPhysical:physicalBefore}:{}),originalSHA:ah,targetSHA:bh,original:encode(a),target:encode(b),...(bodyOnly===true?{bodyOnly:true,edition,page}:{}),...(adaptive?{adaptive}:{}),...(adaptiveGroups?{adaptiveGroups}: {}),...(damagedGroups?{damagedGroups}:{}),...(traceStable&&traceFirst?{adaptiveTrace:traceFirst}:{})};
 }catch{return held('frame-capture-held');}
}
// Independent Node byte/opacity/geometry checks. Never persist raw
// frame data. Opaque actual canvas RGB is passed to existing visual OCR.
const decoderExceptionPhases=Object.freeze(['input','original-base64','original-buffer','original-hash','original-allocate','original-rgb','target-base64','target-buffer','target-hash','target-allocate','target-rgb','trace','adaptive','adaptivegroups','damagedgroups','changed-pixels','owner-overlap','receipt']);
const decoderExceptionClasses=Object.freeze(['range','type','reference','syntax','other']);
export function decodePreviewPair(value,onRefusal,{allowGraphicCoverage=false}={}){
 let phase='input';
 const hold=reason=>{try{onRefusal?.(reason);}catch{}return null;};
 try{
  const {w,h,route,originalSHA,targetSHA}=value;
  if(!Number.isSafeInteger(w)||!Number.isSafeInteger(h)||w<1||h<1||w*h>1440000)return hold('frame-decode-geometry-held');
  if(!['direct','pdf','reviewed-atlas','local-region-original'].includes(route))return hold('frame-decode-route-held');
  if(value.bodyOnly===true&&(!/^[a-f0-9]{64}$/u.test(value.edition??'')||!Number.isSafeInteger(value.page)||value.page<1||value.page>384))return hold('frame-decode-body-identity-held');
  const decode=(text,expected,side)=>{
   phase=side+'-base64';if(typeof text!=='string'||text.length!==Math.ceil(w*h*4/3)*4||! /^[a-zA-Z0-9+/]+={0,2}$/u.test(text))return hold('frame-decode-'+side+'-base64-held');
   phase=side+'-buffer';const raw=Buffer.from(text,'base64');if(raw.length!==w*h*4)return hold('frame-decode-'+side+'-length-held');phase=side+'-hash';if(sha(raw)!==expected)return hold('frame-decode-'+side+'-sha-held');
   phase=side+'-allocate';const pixels=Buffer.alloc(w*h*3);
   phase=side+'-rgb';for(let i=0,j=0;i<raw.length;i+=4,j+=3){if(raw[i+3]!==255)return hold('frame-decode-'+side+'-alpha-held');pixels[j]=raw[i];pixels[j+1]=raw[i+1];pixels[j+2]=raw[i+2];}
   return {width:w,height:h,pixels};
  };
  const source=decode(value.original,originalSHA,'original');if(!source)return null;const target=decode(value.target,targetSHA,'target');if(!target)return null;
  phase='trace';const adaptiveTrace=projectPreviewAdaptiveTrace(value.adaptiveTrace);
  phase='adaptive';const adaptive=value.adaptive===undefined?null:projectAdaptiveOwnerFrame(value.adaptive,{w,h});if(value.adaptive!==undefined&&!adaptive)return hold('frame-decode-adaptive-held');
  phase='adaptivegroups';const adaptiveGroups=value.adaptiveGroups===undefined?null:projectAdaptiveGroupFrame(value.adaptiveGroups,{w,h});if(value.adaptiveGroups!==undefined&&!adaptiveGroups)return hold('frame-decode-adaptivegroups-held');
  phase='damagedgroups';const damagedGroups=value.damagedGroups===undefined?null:projectDamagedGroupFrame(value.damagedGroups,{w,h,source:source.pixels,target:target.pixels});if(value.damagedGroups!==undefined&&!damagedGroups)return hold('frame-decode-damagedgroups-held');
  phase='changed-pixels';let changedPixels=0;for(let i=0;i<source.pixels.length;i+=3)if(!source.pixels.subarray(i,i+3).equals(target.pixels.subarray(i,i+3)))changedPixels++;
  phase='owner-overlap';if(adaptive&&(adaptive.rows.reduce((n,r)=>n+r.changedPixels,0)>changedPixels||adaptive.rows.some(r=>adaptiveGroups?.groups.some(g=>g.members.includes(r.ordinal))||damagedGroups?.groups.some(g=>g.ordinal===r.ordinal))))return hold('frame-decode-owner-overlap-held');
  phase='receipt';const graphicCoverage=allowGraphicCoverage===true&&value.bodyOnly!==true?projectCurrentGraphicCoverage(value.graphicCoverage):null,graphicDraftPhysical=graphicCoverage?projectCurrentGraphicDraftPhysical(value.graphicDraftPhysical,graphicCoverage):null;return {source,target,receipt:{...(graphicDraftPhysical?{passiveGraphicDraftPhysical:graphicDraftPhysical}:{}),...(graphicCoverage?{passiveGraphicCoverage:{...graphicCoverage,observationalOnly:true}}:{}),schema:value.bodyOnly===true?'actual-current-body-preview-canvas-v1':'actual-current-preview-canvas-v1',...(value.bodyOnly===true?{nativeBodyOnly:true,imagesReady:false,edition:value.edition,page:value.page}:{}),route,width:w,height:h,originalSHA,targetSHA,changedPixels,privateGenerationCurrent:true,saveVerified:false,...(adaptive?{adaptive}:{}),...(adaptiveGroups?{adaptiveGroups}:{}),...(damagedGroups?{damagedGroups}:{}),...(adaptiveTrace?{adaptiveTrace}:{})}};
 }catch(e){const kind=e instanceof RangeError?'range':e instanceof TypeError?'type':e instanceof ReferenceError?'reference':e instanceof SyntaxError?'syntax':'other';return hold('frame-decode-exception-'+phase+'-'+kind+'-held');}
}
// Independent actual frame RGB samples. The owner receipt must identify
// exact disjoint rectangles and target; ordinary pixels outside them never
// become damage-group placement credit.
export function projectDamagedGroupFrame(value,{w,h,source,target}={}){
 try{
  const keys=(o,ks)=>o&&Object.keys(o).length===ks.length&&ks.every(k=>Object.hasOwn(o,k)),hex=x=>typeof x==='string'&&/^[a-f0-9]{64}$/u.test(x),seen=new Set(),rects=[];
  if(!keys(value,['schema','edition','page','groups'])||value.schema!=='reviewed-damaged-preview-placement-v1'||!hex(value.edition)||!Number.isSafeInteger(value.page)||value.page<1||!Array.isArray(value.groups)||!value.groups.length||value.groups.length>4)return null;
  const out=[];
  for(const g of value.groups){
   if(!keys(g,['ordinal','sourceSHA','targetSHA','rects','beforeRegionSha','afterRegionSha','changedPixels','previewOnly','saveVerified'])||!Number.isSafeInteger(g.ordinal)||g.ordinal<0||seen.has(g.ordinal)||![g.sourceSHA,g.targetSHA,g.beforeRegionSha,g.afterRegionSha].every(hex)||g.beforeRegionSha===g.afterRegionSha||!Number.isSafeInteger(g.changedPixels)||g.changedPixels<1||g.changedPixels>w*h||g.previewOnly!==true||g.saveVerified!==false||!Array.isArray(g.rects)||!g.rects.length||g.rects.length>24)return null;
   seen.add(g.ordinal);let changed=0;const before=[],after=[];
   for(const q of g.rects){
    if(!Array.isArray(q)||q.length!==4||!q.every(Number.isSafeInteger)||q[0]<0||q[1]<0||q[2]>w||q[3]>h||q[0]>=q[2]||q[1]>=q[3]||rects.some(r=>Math.min(q[2],r[2])>Math.max(q[0],r[0])&&Math.min(q[3],r[3])>Math.max(q[1],r[1])))return null;
    rects.push(q);
    if(source&&target){const a=Buffer.alloc((q[2]-q[0])*(q[3]-q[1])*3),b=Buffer.alloc(a.length);let k=0;
     for(let y=q[1];y<q[3];y++)for(let x=q[0];x<q[2];x++){const i=(y*w+x)*3;if(source[i]!==target[i]||source[i+1]!==target[i+1]||source[i+2]!==target[i+2])changed++;for(let j=0;j<3;j++){a[k]=source[i+j];b[k++]=target[i+j];}}
     before.push([q,sha(a)]);after.push([q,sha(b)]);
    }
   }
   if(source&&target&&(changed!==g.changedPixels||sha(JSON.stringify(before))!==g.beforeRegionSha||sha(JSON.stringify(after))!==g.afterRegionSha))return null;
   out.push({...g,rects:g.rects.map(q=>q.slice())});
  }
  return {schema:value.schema,edition:value.edition,page:value.page,groups:out};
 }catch{return null;}
}
export function validateDamagedPreviewPlacement(value,d,p){
 if(value===undefined)return true;
 const exact=projectDamagedGroupFrame(value,{w:p.frame.width,h:p.frame.height});
 if(!exact||exact.edition!==d.sourceSha||exact.page!==p.page||!d.previewMainRelations?.groups)return false;
 return exact.groups.every(g=>d.previewMainRelations.groups.filter(r=>r.role==='reviewed-damaged-logical-reading'&&r.members.length===1&&r.members[0].page===p.page&&r.members[0].ordinal===g.ordinal+1&&r.members[0].originalSourceSHA===g.sourceSHA&&r.targetSHA===g.targetSHA).length===1);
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
  const expectedSeedCount=seeds.length;
 if(!Number.isSafeInteger(expectedSeedCount)||expectedSeedCount<1||expectedSeedCount>5000||new Set(seeds.map(r=>r.key)).size!==expectedSeedCount||seeds.some(r=>!hex(r.key)||!hex(r.targetSHA)||typeof r.translation!=='string'||sha(Buffer.from(r.translation))!==r.targetSHA)||prior.size!==expectedSeedCount||
   seeds.some(r=>prior.get(r.key)!==r.targetSHA||next.get(r.key)!==r.targetSHA)||!Number.isSafeInteger(before.revision)||before.revision<1||!Number.isSafeInteger(after.revision)||after.revision<before.revision||
   terminal.historySaved!==(after.records===1)||after.records>1||next.size>prior.size&&after.revision===before.revision)return null;
  return {schema:'actual-preview-association-v1',mode,expectedSeedCount,seedReadbackCount:expectedSeedCount,newUnverifiedCount:next.size-expectedSeedCount,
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

const decodeRefusals=new Set([...decoderExceptionPhases.flatMap(phase=>decoderExceptionClasses.map(kind=>'frame-decode-exception-'+phase+'-'+kind+'-held')),'frame-decode-geometry-held','frame-decode-route-held','frame-decode-body-identity-held','frame-decode-adaptive-held','frame-decode-adaptivegroups-held','frame-decode-damagedgroups-held','frame-decode-owner-overlap-held','frame-decode-exception-held',...['original','target'].flatMap(side=>['base64','length','sha','alpha'].map(kind=>'frame-decode-'+side+'-'+kind+'-held'))]);
const frameRefusals=new Set(['not-observed','frame-current-or-byte-held','frame-identity-held','frame-geometry-held','frame-route-held','frame-generation-held','frame-terminal-held','frame-capture-held','frame-decode-held',...decodeRefusals]);
const visualRefusals=new Set(['source-ocr-held','target-ocr-held','raster-comparison-held','graphic-observation-held']);
export function previewFrameRefusal(capture,decodeReason){
 return frameRefusals.has(capture?.held)?capture.held:capture===null?'frame-current-or-byte-held':decodeRefusals.has(decodeReason)?decodeReason:'frame-decode-held';
}
// A bounded passive current body frame is separate from completed figure/
// association/visual observation. Only hashes and closed owner evidence leave this helper.
// Optional passive evidence cannot replace the primary readiness outcome.
export async function observeBodyOnlyPreviewBestEffort({observe,deadline}={}){
 const now=Date.now(),cutoff=Math.min(deadline,now+1500),remaining=cutoff-now;
 if(!Number.isFinite(remaining)||remaining<=0||typeof observe!=='function')return null;
 let timer;
 try{
  const value=await Promise.race([Promise.resolve().then(()=>Date.now()<cutoff?observe():null),new Promise(resolve=>{timer=setTimeout(()=>resolve(null),remaining);})]);
  return Date.now()<cutoff?value:null;
 }catch{return null;}finally{clearTimeout(timer);}
}
export function projectBodyOnlyPreview({capture,edition,page,pages,elapsedMs}={}){
 if(!/^[a-f0-9]{64}$/u.test(edition??'')||!Number.isSafeInteger(pages)||pages<1||pages>384||!Number.isSafeInteger(page)||page<1||page>pages||!Number.isSafeInteger(elapsedMs)||elapsedMs<0||elapsedMs>3600000)return null;
 let reason;const pair=decodePreviewPair(capture,r=>reason=r),receipt=pair?.receipt;
 const exact=receipt?.schema==='actual-current-body-preview-canvas-v1'&&receipt.edition===edition&&receipt.page===page&&receipt.nativeBodyOnly===true&&receipt.imagesReady===false;
 return {elapsedMs,page,frame:exact?receipt:{schema:'actual-current-preview-held-v1',stage:pair?'frame-decode-body-identity-held':previewFrameRefusal(capture,reason),saveVerified:false},semanticAcceptance:'unknown',saveVerified:false,wholeDocumentSemanticAcceptance:false};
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
 return p?.frame?.schema==='actual-current-preview-canvas-v1'&&(p.visualStatus==='independent-ocr-and-raster-observed'||p.visualStatus==='independent-native-source-and-ocr-target-raster-observed'&&p.page===1&&p.edition==='00f31ba740ad48291f44630b04535e649f3be106ac801ed7151176736abeb042'&&validCornellNativeOnlyVisualProof(p.nativeOnlySourceProof))&&p.independentVisualRefusal===null&&
  Array.isArray(rows)&&rows.length<=1200&&!!c&&required.every(k=>Number.isSafeInteger(c[k])&&c[k]>=0)&&
  c.sourceVisualLines===c.unmatchedVisual+c.literalVisual+c.sameTextChangedPixels+rows.length;
}

const hex=x=>typeof x==='string'&&/^[a-f0-9]{64}$/u.test(x),exactKeys=(o,ks)=>o&&Object.keys(o).length===ks.length&&ks.every(k=>Object.hasOwn(o,k));
// Exact private ordinary owner frames: preserve hash-only current evidence
// separately from independent whole-frame raster and semantic row screening.
export function projectAdaptiveOwnerFrame(r,{w,h,edition,page}={}){
 if(!exactKeys(r,['schema','edition','page','rows'])||r.schema!=='adaptive-owner-preview-placement-v1'||!hex(r.edition)||!Number.isSafeInteger(r.page)||r.page<1||edition!==undefined&&r.edition!==edition||page!==undefined&&r.page!==page||!Array.isArray(r.rows)||r.rows.length<1||!Number.isSafeInteger(w)||!Number.isSafeInteger(h)||w<1||h<1||w*h>1440000)return null;
 if(r.rows.length>w*h)return null;
 const seen=new Set();
 for(const g of r.rows){
  const draft=g?.draftOnly===true,role=g?.sourceRole!==undefined,expected=['ordinal','sourceSha','targetSha','anchorSha','geometrySha','beforeRegionSha','afterRegionSha','changedPixels','sourceLines','targetLines','kind','previewOnly','saveVerified'];if(draft)expected.push('draftOnly','semanticApproved');if(role)expected.push('sourceRole');
  if(!exactKeys(g,expected)||draft&&g.semanticApproved!==false||role&&g.sourceRole!=='native-run-in-celsius-complete-source'||!Number.isSafeInteger(g.ordinal)||g.ordinal<0||seen.has(g.ordinal)||
    ![g.sourceSha,g.targetSha,g.anchorSha,g.geometrySha,g.beforeRegionSha,g.afterRegionSha].every(hex)||g.sourceSha===g.targetSha||g.beforeRegionSha===g.afterRegionSha||!Number.isSafeInteger(g.changedPixels)||g.changedPixels<1||g.changedPixels>w*h||
    ![g.sourceLines,g.targetLines].every(n=>Number.isSafeInteger(n)&&n>=1&&n<=(draft?w*h:24))||g.kind!=='adaptive-owner-region'||g.previewOnly!==true||g.saveVerified!==false)return null;
  seen.add(g.ordinal);
 }
 if(r.rows.length>4&&!r.rows.some(g=>g.draftOnly===true)||r.rows.reduce((n,g)=>n+g.changedPixels,0)>w*h)return null;
 return r;
}
export function validateAdaptivePreviewPlacement(value,document,page){
 if(value===undefined)return true;
 if(page?.frame?.schema!=='actual-current-preview-canvas-v1'||page.frame.privateGenerationCurrent!==true||!Array.isArray(page?.rows)||document?.sourceSha!==page.edition||
   !projectAdaptiveOwnerFrame(value,{w:page.frame.width,h:page.frame.height,edition:page.edition,page:page.page})||!Number.isSafeInteger(page.frame.changedPixels)||value.rows.reduce((n,r)=>n+r.changedPixels,0)>page.frame.changedPixels)return false;
 return value.rows.every(r=>page.rows.filter(q=>q.kind==='body'&&q.ordinal===r.ordinal+1&&q.sourceSHA===r.sourceSha&&q.targetSHA===r.targetSha).length===1&&
  !page.frame.adaptiveGroups?.groups?.some(g=>g.members.includes(r.ordinal))&&!page.frame.damagedGroups?.groups?.some(g=>g.ordinal===r.ordinal));
}
export function projectAdaptiveGroupFrame(r,{w,h,edition,page}={}){
 if(!exactKeys(r,['schema','edition','page','groups'])||r.schema!=='adaptive-reviewed-paragraph-preview-placement-v1'||!hex(r.edition)||!Number.isSafeInteger(r.page)||r.page<1||edition!==undefined&&r.edition!==edition||page!==undefined&&r.page!==page||!Array.isArray(r.groups)||r.groups.length<1||r.groups.length>4||!Number.isSafeInteger(w)||!Number.isSafeInteger(h)||w<1||h<1||w*h>1440000)return null;
 const all=[];
 for(const g of r.groups){
  if(!exactKeys(g,['role','members','sourceSHA','targetSHA','geometrySha','beforeRegionSha','afterRegionSha','changedPixels','sourceLines','targetLines','kind','previewOnly','saveVerified'])||!['reviewed-native-paragraph-v1','native-reviewed-complete-reading'].includes(g.role)||
    !Array.isArray(g.members)||g.members.length<2||g.members.length>4||g.members.some((n,i)=>!Number.isSafeInteger(n)||n<0||i>0&&n!==g.members[i-1]+1)||
    ![g.sourceSHA,g.targetSHA,g.geometrySha,g.beforeRegionSha,g.afterRegionSha].every(hex)||g.beforeRegionSha===g.afterRegionSha||!Number.isSafeInteger(g.changedPixels)||g.changedPixels<1||g.changedPixels>w*h||
    ![g.sourceLines,g.targetLines].every(n=>Number.isSafeInteger(n)&&n>=1&&n<=24)||g.kind!=='adaptive-reviewed-paragraph-region'||g.previewOnly!==true||g.saveVerified!==false)return null;
  all.push(...g.members);
 }
 return new Set(all).size===all.length?r:null;
}
const cornellEdition='00f31ba740ad48291f44630b04535e649f3be106ac801ed7151176736abeb042';
const cornellReviewedPins=Object.freeze([
 Object.freeze({page:6,members:[3,4],sourceSHA:'465c20450a8c89963b4e1fe31596bd59ad583b3196414c5ddcca8989d7457fdf',targetSHA:'cce0cfce794ea4d8004c8c976bbfdb90a4abaffde1b5fd53cdfaeecaba0b700c'}),
 Object.freeze({page:12,members:[6,7],sourceSHA:'23f12ecfc919ca36a59c4449ac10ce1237af029d961573589bce29c4691565ac',targetSHA:'32bceef62229eda41d59e6bd884054cf754a0058cb2171548a7c4af8edf4c3ea'}),
 Object.freeze({page:6,members:[7,8],sourceSHA:'1edce077d8e8ae0d4f8de2c5f238723fee981793966f000c009c47decf46b9c1',targetSHA:'292dd9f922ebf2b373ead505c02874402fa2d22bc7133884c9a41ab273b7dc9e',physicalRequired:true})
]);
export function projectCornellReviewedTarget(d){
 const held={semanticGroupsCurrent:false,physicalGroupCurrent:false,pagesCurrent:false,groups:[],saveVerified:false,wholeDocumentSemanticAcceptance:false};
 if(d?.id!=='asml-cornell-stepper-training'||d.sourceSha!==cornellEdition||d.pages!==14||d.mode!=='ordinary'||d.saveVerified!==false||d.wholeDocumentSemanticAcceptance!==false||!Array.isArray(d.previewPages)||d.previewPages.length!==14)return held;
 const pages=new Map(d.previewPages.map(p=>[p.page,p]));if(pages.size!==14||Array.from({length:14},(_,i)=>i+1).some(n=>pages.get(n)?.edition!==cornellEdition))return held;
 const groups=cornellReviewedPins.map(pin=>{
  const matches=(Array.isArray(d.nativeParagraphs?.rows)?d.nativeParagraphs.rows:[]).filter(g=>g.page===pin.page&&g.sourceSHA===pin.sourceSHA&&g.targetSHA===pin.targetSHA&&g.status==='whole-reading-screened'&&g.automaticPromotion===false&&g.placementAcceptance==='unknown'&&Array.isArray(g.members)&&g.members.length===pin.members.length&&g.members.every((m,i)=>m.page===pin.page&&m.ordinal===pin.members[i])&&(!pin.physicalRequired||g.priorReviewedParagraphRole==='reviewed-native-paragraph-v1'));
  const page=pages.get(pin.page),frame=page.frame,frameCurrent=frame?.schema==='actual-current-preview-canvas-v1'&&frame.privateGenerationCurrent===true&&hex(frame.originalSHA)&&hex(frame.targetSHA),receipt=frameCurrent&&projectAdaptiveGroupFrame(frame.adaptiveGroups,{w:frame.width,h:frame.height,edition:cornellEdition,page:pin.page});
  const physical=receipt?receipt.groups.filter(g=>g.sourceSHA===pin.sourceSHA&&g.targetSHA===pin.targetSHA&&g.members.length===pin.members.length&&g.members.every((m,i)=>m+1===pin.members[i])&&g.changedPixels<=frame.changedPixels&&frame.originalSHA!==frame.targetSHA&&(!pin.physicalRequired||g.role==='reviewed-native-paragraph-v1'&&g.sourceLines===9)):[];
  return {...pin,current:matches.length===1,frameCurrent:!!frameCurrent,physical:matches.length===1&&physical.length===1?physical[0]:null,placementAcceptance:matches.length===1&&physical.length===1?'actual-current-preview-only':'unknown'};
 });
 return {semanticGroupsCurrent:groups.every(g=>g.current&&g.frameCurrent),physicalGroupCurrent:groups.filter(g=>g.physicalRequired).every(g=>g.current&&g.physical!==null),pagesCurrent:d.observationsComplete===true&&d.outward===0&&[...pages.values()].every(previewIndependentVisualObserved),groups,saveVerified:false,wholeDocumentSemanticAcceptance:false};
}

const traceStages=new Set((
 'cover-selected cover-not-selected direct-adaptive-committed direct-other-committed direct-unavailable direct-error-typeerror direct-error-referenceerror direct-error-rangeerror direct-error-other '+
 'adaptive-hook-enter adaptive-hook-carrier-enter adaptive-hook-carrier-held adaptive-hook-current-held adaptive-hook-exception-other adaptive-hook-exception-referenceerror adaptive-hook-exception-typeerror adaptive-hook-precondition-held adaptive-hook-source-enter adaptive-hook-source-held adaptive-hook-unit-held '+
 'adaptive-owner-accepted adaptive-owner-already-placed adaptive-owner-competing-or-nondirect-held adaptive-owner-compose-current adaptive-owner-compose-held adaptive-owner-loop-enter adaptive-owner-prepare-current adaptive-owner-prepare-held '+
 'ordinary-phase-carry-current ordinary-phase-carry-held ordinary-primary-authored-font-operator-snapshot-held ordinary-primary-authored-font-selected-show-state-held ordinary-primary-authored-font-resource-witness-held ordinary-primary-authored-font-raw-show-order-held ordinary-primary-authored-font-selected-show-size-held ordinary-primary-authored-font-renderer-facts-missing ordinary-primary-authored-font-resource-face-held ordinary-primary-authored-font-role-current ordinary-primary-authored-font-boundary ordinary-primary-combined-omission ordinary-primary-current-target ordinary-primary-isolated-omission ordinary-primary-source-font-membership-held ordinary-primary-source-font-role-held ordinary-primary-source-line-membership-held ordinary-primary-source-line-show-ambiguous ordinary-primary-source-line-show-missing ordinary-primary-source-paint-operators-held ordinary-primary-source-protected-inventory-held ordinary-primary-source-protected-overlap-held ordinary-primary-source-rebind-held ordinary-primary-source-selected-items-held ordinary-primary-source-style ordinary-primary-source-style-semantic-held ordinary-primary-source-transcript-held ordinary-primary-omission-hash ordinary-primary-resource-graph-authored-ref-count-held ordinary-primary-resource-graph-candidate-binding-held ordinary-primary-resource-graph-chunked ordinary-primary-resource-graph-current ordinary-primary-resource-graph-current-held ordinary-primary-resource-graph-direct ordinary-primary-resource-graph-held '+
 'ordinary-primary-source-seal ordinary-primary-native-transcript ordinary-primary-raw-slot-probe ordinary-primary-numeric-omission ordinary-primary-numeric-omission-exact-advance ordinary-primary-native-omission-proved ordinary-primary-native-readback-drift ordinary-primary-native-transcript-unavailable ordinary-primary-raw-native-slot-count ordinary-primary-raw-slot-budget ordinary-primary-raw-slot-probe-unbound ordinary-primary-source-resource ordinary-primary-source-resource-scope ordinary-primary-source-style-held ordinary-primary-source-neighbor-in-scope ordinary-primary-adaptive-original-ref-count '+
 'adaptive-preview-isolated-source adaptive-preview-isolated-target adaptive-preview-optical-graph adaptive-preview-optical-graph-current adaptive-preview-optical-image-copy adaptive-preview-optical-image-copy-current adaptive-preview-physical adaptive-preview-prior-frame-drift adaptive-preview-reopen adaptive-preview-resource-current adaptive-preview-rollback adaptive-preview-source-clip adaptive-preview-source-clip-current adaptive-preview-source-paint-support-current adaptive-preview-source-paint-support-held adaptive-read-clean adaptive-read-original adaptive-source-filter-exterior-retained adaptive-source-readback adaptive-target-fit adaptive-target-fit-current adaptive-target-fit-held adaptive-target-line-contract-held adaptive-target-visible '+
 'adaptive-host-context-current adaptive-host-retained-frame-current adaptive-owner-host-context-held adaptive-host-input-held adaptive-host-current-held adaptive-host-context-held adaptive-host-scale-held adaptive-host-scratch-held adaptive-host-viewport-held adaptive-host-frame-geometry-held adaptive-host-frame-bytes-held adaptive-host-frame-current-held adaptive-host-original-sha-held adaptive-host-candidate-sha-held adaptive-host-frame-exception-held adaptive-host-frame-proof-held adaptive-host-clip-held adaptive-host-prior-delta-held adaptive-host-write-held adaptive-host-prior-protected-held adaptive-host-cleanup-held adaptive-host-scope-held adaptive-host-outside-owner-held adaptive-host-terminal-held adaptive-host-exception-held '+
 'adaptive-filtered-source-bound adaptive-filtered-source-crop-baseline adaptive-filtered-source-crop-context-held adaptive-filtered-source-crop-render-held adaptive-filtered-source-crop-mismatch-held adaptive-filtered-source-full-baseline adaptive-filtered-source-full-context-held adaptive-filtered-source-full-render-held adaptive-filtered-source-full-mismatch-held adaptive-filtered-source-full-current adaptive-filtered-source-retained-full-current adaptive-filtered-source-full-raw-exterior-held adaptive-filtered-source-crop-current adaptive-filtered-source-current adaptive-filtered-source-open adaptive-filtered-source-render adaptive-source-paint-operator-rebind adaptive-source-paint-recorded-bounds adaptive-target-filter-current adaptive-target-filter-full-baseline adaptive-target-filter-full-baseline-current adaptive-target-filter-image-bound adaptive-target-filter-open adaptive-target-filter-raw-exterior-held adaptive-target-filter-render adaptive-target-image-copies-current adaptive-target-image-current adaptive-target-image-operator-current adaptive-target-image-render adaptive-target-image-source-current'
).split(' '));
// The product's graph refusal observer emits only finite phase/reason enums,
 // followed by bounded decimal compared-object and elapsed counts. Preserve
 // these exact codes without opening the closed trace to arbitrary strings.
const graphPrefix='ordinary-primary-resource-graph-';
const graphPhases=['input','source-digest','derivative-load','document-load','inventory','content-closure','manifest','original-objects','fresh-objects','trailer','final-manifest'];
const graphReasons=['input','original-witness','source-current','source-digest','deadline','inventory','content-closure','chunk-count','chunk-membership','original-object-changed','stream-marker-coverage','chunk-coverage','candidate-coverage','trailer','preservation-bound','missing-ref','stream-bound','stream-content-changed','stream-marker','unknown-object-type','direct-cycle','graph-exception'];
const graphCodes=new Map(graphPhases.flatMap(phase=>graphReasons.map(reason=>[graphPrefix+phase+'-'+reason,{phase,reason}])));
function graphCounts(s){
 const m=/^ordinary-primary-resource-graph-count-(0|[1-9][0-9]{0,3})-ms-(0|[1-9][0-9]{0,5})$/u.exec(s);
 if(!m)return null;const compared=Number(m[1]),elapsedMs=Number(m[2]);
 return compared<=1024&&elapsedMs<=300000?{compared,elapsedMs}:null;
}

for(const t of ["direct-owner-composition-boundary", "adaptive-group-hook-enter", "adaptive-group-source-held", "adaptive-group-carrier-held"])traceStages.add(t);

for(const t of ["adaptive-cover-cache-current","adaptive-cover-document-held","adaptive-cover-exception-held","adaptive-cover-group-approved-role-held","adaptive-cover-group-commit-held","adaptive-cover-group-competing-owner-held","adaptive-cover-group-current-held","adaptive-cover-group-records-absent","adaptive-cover-group-records-current","adaptive-cover-group-reviewed-role-held","adaptive-cover-group-selected","adaptive-cover-lexical-held","adaptive-cover-no-owner-held","adaptive-cover-owner-count-held","adaptive-cover-surface-held","adaptive-cover-terminal-current-held","adaptive-group-source-binding-held","adaptive-group-source-current","adaptive-group-source-member-held","adaptive-group-source-multiline-held","adaptive-group-source-native-owner-held","adaptive-group-source-owner-held","adaptive-group-source-union-held"])traceStages.add(t);
for(const t of 'damaged-preview-subset-selected damaged-preview-cover-selected damaged-preview-cover-held damaged-preview-host-current damaged-preview-ordinary-current damaged-preview-ordinary-held damaged-preview-prior-incomplete-retained damaged-preview-selected-already-placed damaged-preview-retained-owner-protected damaged-preview-source-style damaged-preview-target-fit damaged-preview-visible damaged-preview-graph-visible damaged-preview-authored-witness damaged-preview-carrier-current damaged-preview-carrier-held damaged-preview-composed-current damaged-preview-compose-held damaged-preview-region-witness-current damaged-preview-region-witness-held'.split(' '))traceStages.add(t);
for(const t of 'source-held raw-held raw-current probe-held probe-current readback-held'.split(' '))traceStages.add('ordinary-primary-adaptive-owned-underline-'+t);
for(const t of ["carrier-input-held","carrier-omission-current-held","host-binding-held","host-carrier-held","host-current-held","host-exception-held","host-input-held","host-intent-held","host-omission-held","host-owner-retained","host-source-held","intent-current","intent-exception","intent-group","intent-input","intent-owner-page","intent-page","intent-raw-owner","omission-clean-candidate","omission-clean-transcript","omission-content","omission-current","omission-exception","omission-final-seal","omission-foreign-show","omission-hidden-probe","omission-hidden-raw-identity","omission-hidden-transcript","omission-input","omission-input-proof","omission-line-scope","omission-line-text-offset","omission-line-unique-show","omission-line-source-show-conflict","omission-operator-owner","omission-original-transcript","omission-overlapping-ranges","omission-owner-binding","omission-raw-identity","omission-slots","source-annotations","source-current","source-document","source-exception","source-final-current","source-geometry-correspondence","source-geometry-current","source-geometry-protected-conflict","source-geometry-unavailable","source-input","source-operator-owner","source-operators","source-owner","source-owner-page","source-page","source-page-identity","source-raw-items","source-reconstruction","source-seal"])traceStages.add('damaged-preview-'+t);
export const PREVIEW_DAMAGE_VISIBLE_TRACE_VOCABULARY=Object.freeze(['visible-authored-row-held', 'visible-carrier-held', 'visible-source-font-probe', 'visible-damaged-current-held', 'visible-damaged-punctuation-held', 'visible-damaged-segment-held', 'visible-damaged-row-held', 'visible-fit-floor', 'visible-damaged-bold-proof-held', 'visible-ink-boundary', 'visible-ink-density', 'visible-damaged-append-held', 'visible-damaged-painter-exception'].map(t=>'damaged-preview-'+t));
for(const t of PREVIEW_DAMAGE_VISIBLE_TRACE_VOCABULARY)traceStages.add(t);
export const PREVIEW_DAMAGE_AUTHORED_TRACE_VOCABULARY=Object.freeze(['authored-actual-decode', 'authored-actual-graph', 'authored-actual-graph-current', 'authored-reference-construction', 'authored-reference-decode', 'authored-reference-graph', 'authored-reference-current', 'preview-read-original', 'preview-read-clean', 'preview-read-combined-hidden', 'preview-read-visible', 'preview-read-visible-independent-repeat', 'preview-read-authored-color', 'preview-read-authored-mask', 'preview-pixel-proof-current'].map(t=>'damaged-preview-'+t));
for(const t of PREVIEW_DAMAGE_AUTHORED_TRACE_VOCABULARY)traceStages.add(t);
export const PREVIEW_DAMAGE_ADAPTIVE_FLOW_TRACE_VOCABULARY=Object.freeze(['original','clean','plan','current'].map(s=>'damaged-preview-adaptive-role-flow-'+s));
for(const t of PREVIEW_DAMAGE_ADAPTIVE_FLOW_TRACE_VOCABULARY)traceStages.add(t);
export const PREVIEW_DAMAGE_LAYER_TRACE_VOCABULARY=Object.freeze(['body-proof-reused','direct-canvas-glyph-layer','direct-canvas-glyph-layer-current','direct-canvas-layer-compose-held','direct-canvas-layer-mask-white-held','direct-canvas-layer-mask-owner-held','direct-canvas-layer-color-repeat-held','direct-canvas-layer-authored-color-held','direct-canvas-compositor-authored-compositor-delta','direct-canvas-compositor-visible-carrier-delta','direct-canvas-compositor-exterior-delta','direct-canvas-compositor-protected-delta','direct-canvas-compositor-scope-geometry','direct-canvas-compositor-source-ink-mixture','direct-canvas-compositor-target-clean-nonwhite','direct-canvas-compositor-target-original-nonwhite','direct-canvas-compositor-source-dark-count','direct-canvas-compositor-target-dark-count','direct-canvas-compositor-authored-mask-coverage','direct-canvas-layer-authored-opaque-color-held','direct-canvas-layer-authored-white-edge-held','direct-canvas-compositor-scope-overlap-ink','direct-canvas-glyph-layer-input-held','direct-canvas-glyph-layer-tile-held','direct-canvas-glyph-layer-independent-alpha-held','direct-canvas-glyph-layer-current-held','direct-canvas-glyph-layer-create-held','direct-canvas-glyph-layer-write-held','direct-canvas-glyph-layer-output-held','direct-canvas-glyph-layer-reopen-held','direct-canvas-glyph-layer-page-shape-held','direct-canvas-glyph-layer-image-raw-held','direct-canvas-glyph-layer-terminal-held','direct-canvas-glyph-layer-render-held'].map(t=>'damaged-preview-'+t));
for(const t of PREVIEW_DAMAGE_LAYER_TRACE_VOCABULARY)traceStages.add(t);
export const PREVIEW_DAMAGE_MERGE_TRACE_VOCABULARY=Object.freeze(['merge-input-held', 'merge-current-held', 'merge-scope-held', 'merge-frame-held', 'merge-original-proof-held', 'merge-base-delta-held', 'merge-protected-delta-held', 'merge-empty-delta-held', 'merge-region-shape-held', 'merge-region-overlap-ink-held', 'merge-region-prior-held', 'merge-region-exterior-held', 'merge-region-current-held', 'merge-post-commit-held', 'merge-terminal-held', 'merge-exception-held'].map(s=>'damaged-preview-'+s));
for(const t of PREVIEW_DAMAGE_MERGE_TRACE_VOCABULARY)traceStages.add(t);
for(const t of ['current','protected-delta-held','ambiguous-delta-held','empty-delta-held','protected-geometry-held','geometry-held'])traceStages.add('adaptive-preview-source-paint-measured-'+t);
function rawSlotProbeCode(s){const refused=/^asp-(?:l[1-5]|m[1-9]|s1|p[1-8]|r[1-9]|u[1-7]|n(?:0[1-9a-f]|[1-7][0-9a-f]))[go]-([1-9][0-9]{0,3})-[a-f0-9]{64}$/u.exec(s);if(refused)return Number(refused[1])<=6000; const owner=/^asp-owner-([1-9][0-9]{0,3})-[a-f0-9]{64}$/u.exec(s);if(owner)return Number(owner[1])<=6000;
 const probe=/^asp-probe-(?:probe-unavailable|reopen-unavailable|item-count|view|pages|run-count|mode-count|other|comparison-unavailable)$/u.test(s);if(probe)return true;
 const indexed=/^asp-probe-(?:item-(?:text|transform|width|height|shape)|run-(?:text|eligible|units|bounds|style|shape|order)|mode)-(0|[1-9][0-9]{0,4})$/u.exec(s);return !!indexed&&Number(indexed[1])<=20000;}
function measuredSupportCode(s){
 if(/^asp-[a-f0-9]{64}$/u.test(s)||rawSlotProbeCode(s))return true;
 const m=/^asp-delta-(0|[1-9][0-9]{0,6})-(0|[1-9][0-9]{0,6})-(0|[1-9][0-9]{0,6})-(0|[1-9][0-9]{0,6})$/u.exec(s);
 return !!m&&m.slice(1).every(v=>Number(v)<=1440000);
}
export const PREVIEW_STABLE_BODY_CARRY_TRACE=Object.freeze(['adaptive-owner-body-carry-prior-frame-held', 'adaptive-owner-body-carry-owner-held', 'adaptive-owner-body-carry-artifact-held', 'adaptive-owner-body-carry-source-current-held', 'adaptive-owner-body-carry-protected-delta-held', 'adaptive-owner-body-carry-region-held', 'adaptive-owner-body-carry-prior-token-held', 'adaptive-owner-body-carry-current', 'body-only-verified-no-figure-paint', 'body-only-figure-source-held']);
for(const phase of PREVIEW_STABLE_BODY_CARRY_TRACE)traceStages.add(phase);
const selectedCoverDeliveryStages=Object.freeze(["direct-cache-hit","direct-export-enter","direct-adaptive-cover-rebound","direct-adaptive-cover-current-held","direct-adaptive-cover-delivered"]);
for(const phase of selectedCoverDeliveryStages)traceStages.add(phase);
export const PREVIEW_ADAPTIVE_TRACE_VOCABULARY=Object.freeze([...traceStages,...graphCodes.keys()]);
export function projectCurrentGraphicCoverage(a){
 try{
 const numeric=["imageObserved","imageOwnerBound","imageSourceUnknown","imageUncertain","imageUntranslated","imageUnplaced","graphicSourceUnknown"];
 if(!a||Object.keys(a).length!==numeric.length+5||!numeric.every(k=>Number.isSafeInteger(a[k])&&a[k]>=0&&a[k]<=100000)||a.imageOwnerBound>a.imageObserved)return null;
 const allowed=new Set(["reading-only","retained-reference","unverified","anchor-blocked","budget-deferred","candidate","preview-draft-candidate","existing-wordmark-reading","printed-literal-preserved","unplaced","unknown"]),states=new Set(["source-unknown","missing-target","unresolved-target","quality-screen","exact-printed-literal","unchanged-needs-role-review","target-needs-role-review","reading-screen-clear"]);
    const placementReasons=new Set(["low-confidence-observation","retained-reference","non-label-reading","untranslated-target","caution","no-trusted-label","confidence-below-placement","no-target-han","missing-source-anchor","source-label-length","target-label-length","candidate-budget","trusted-candidate","special-reading"]),previewReasons=new Set(["not-attempted","draft-role-held","draft-budget-held","draft-current-held","draft-semantic-held","draft-geometry-held","draft-candidate"]);
 const counts=(m,keys)=>m&&typeof m==="object"&&!Array.isArray(m)&&Object.keys(m).every(k=>keys.has(k)&&Number.isSafeInteger(m[k])&&m[k]>=0&&m[k]<=100000)&&Object.values(m).reduce((sum,n)=>sum+n,0)===a.imageObserved;
 if(!counts(a.imagePlacementCounts,allowed)||!counts(a.imageCounts,states)||!counts(a.imagePlacementReasonCounts,placementReasons)||!counts(a.imagePreviewReasonCounts,previewReasons))return null;
    const rows=a.imageReasonRows;
    if(rows!==null){
     if(!Array.isArray(rows)||rows.length!==a.imageObserved||rows.length>64||rows.some((r,i)=>!r||Object.keys(r).length!==6||r.ordinal!==i+1||typeof r.ownerBound!=="boolean"||!states.has(r.state)||!allowed.has(r.placement)||!placementReasons.has(r.placementReason)||!previewReasons.has(r.previewReason))||rows.filter(r=>r.ownerBound).length!==a.imageOwnerBound)return null;
     for(const [field,map] of [["state",a.imageCounts],["placement",a.imagePlacementCounts],["placementReason",a.imagePlacementReasonCounts],["previewReason",a.imagePreviewReasonCounts]]){
      const actual={};for(const row of rows)actual[row[field]]=(actual[row[field]]??0)+1;
      if(Object.keys(actual).length!==Object.keys(map).length||Object.entries(actual).some(([k,n])=>map[k]!==n))return null;
     }
    }

 return {...Object.fromEntries(numeric.map(k=>[k,a[k]])),imagePlacementCounts:{...a.imagePlacementCounts},imageCounts:{...a.imageCounts},imagePlacementReasonCounts:{...a.imagePlacementReasonCounts},imagePreviewReasonCounts:{...a.imagePreviewReasonCounts},imageReasonRows:rows===null?null:rows.map(r=>({...r}))};
 }catch{return null;}
}
export function projectPreviewAdaptiveTrace(stages){
 if(!Array.isArray(stages)||stages.length>48||stages.some(x=>typeof x!=='string'||!traceStages.has(x)&&!graphCodes.has(x)&&graphCounts(x)===null&&!measuredSupportCode(x)))return null;
 return {schema:'current-preview-adaptive-trace-v1',stages:stages.slice(),traceSHA:sha(JSON.stringify(stages))};
}
export function validatePreviewAdaptiveTrace(value){
 const p=projectPreviewAdaptiveTrace(value?.stages);
 return !!p&&Object.keys(value).length===3&&value.schema===p.schema&&value.traceSHA===p.traceSHA;
}

// Passive actual bind/placement reasons joined to the existing exact current
// OCR coverage rows. No physical acceptance is inferred from a status.
export function projectCurrentGraphicDraftPhysical(a,coverage){
 try{
 const reasons=new Set(['placed','reviewed-control-preserve-original','budget-deferred','figure-mismatch','rotated-page','text-unverified','box-outside-figure','flat-backdrop','flat-draft-current-held','flat-draft-exterior-held','flat-draft-owner-held','flat-draft-protected-held','flat-draft-target-held','flat-font-fit','flat-owner-boundary','flat-pixel-size','flat-protected-overlap','flat-small-ink-color-held','flat-small-ink-geometry-held','flat-small-normalized-white-held','flat-small-owner-held','flat-small-proof-budget-held','flat-small-target-held','flat-small-white-held','flat-source-proof','flat-source-size','flat-stamp-held','flat-render-error','flat-protected-owner-held','flat-small-normalized-alpha','flat-small-normalized-dark-background','flat-small-normalized-detached-ink','flat-small-normalized-dimensions','flat-small-normalized-edge','flat-small-normalized-ink-density-or-contrast','flat-small-normalized-lighter-pigment','flat-small-normalized-mixed-pigment','flat-tight-source-held','flat-tight-host-held','flat-tight-target-held','flat-tight-exterior-held','flat-tight-current-held','other-held']);
 const backdrop=new Set(['alpha','dark-background','detached-ink','dimensions','edge','ink-density-or-contrast','lighter-pigment','mixed-pigment','foreign-background','background-unresolved','foreign-ink','ink-unresolved','connected-foreign','unowned-component','word-ink-unresolved']),outer=new Set(['committed','held','stale','invalid','cancelled']);
 if(!a||Object.keys(a).length!==5||a.observationalOnly!==true||!['bound','held'].includes(a.binding)||!['current','not-current'].includes(a.lease)||a.binding==='held'&&a.lease==='current'||!Array.isArray(coverage?.imageReasonRows)||!Array.isArray(a.ordinals)||!a.ordinals.length||a.ordinals.length>24||new Set(a.ordinals).size!==a.ordinals.length||a.ordinals.some(n=>!Number.isSafeInteger(n)||n<1||coverage.imageReasonRows[n-1]?.ordinal!==n||coverage.imageReasonRows[n-1]?.placement!=='preview-draft-candidate'||coverage.imageReasonRows[n-1]?.previewReason!=='draft-candidate')||!Array.isArray(a.attempts)||a.attempts.length>a.ordinals.length||a.lease!=='current'&&a.attempts.length)return null;
 const seen=new Set();
 for(const r of a.attempts){
  const fields=['ordinal','reason','backdrop','outer','conflictingStamp'];
  if(r?.sourceMask!==undefined)fields.push('sourceMask');
  if(!r||Object.keys(r).sort().join('|')!==fields.sort().join('|')||!a.ordinals.includes(r.ordinal)||seen.has(r.ordinal)||!reasons.has(r.reason)||r.backdrop!==null&&!backdrop.has(r.backdrop)||r.outer!==null&&!outer.has(r.outer)||typeof r.conflictingStamp!=='boolean')return null;
  if(r.sourceMask!==undefined&&(!(r.reason==='placed'&&r.sourceMask&&Object.keys(r.sourceMask).sort().join('|')==='kind|mode|pixels'&&['raster','vector'].includes(r.sourceMask.kind)&&['tight','varied'].includes(r.sourceMask.mode)&&Number.isSafeInteger(r.sourceMask.pixels)&&r.sourceMask.pixels>0&&r.sourceMask.pixels<=350000)))return null;
  seen.add(r.ordinal);
 }
 return {ordinals:a.ordinals.slice(),binding:a.binding,lease:a.lease,attempts:a.attempts.map(r=>({...r})),observationalOnly:true};
 }catch{return null;}
}

// Transport the already independently re-proved main reading relations;
// they are not side-card translations, physical owners, or automatic store.
export function projectPreviewMainRelations({edition,split,cross,sourcePages,body}={}){
 try{
  if(!hex(edition)||!Array.isArray(split)||!Array.isArray(cross)||!Array.isArray(sourcePages)||split.length+cross.length>2000)return null;
  const seen=new Set(),groups=[];
  for(const [role,markers] of [['reviewed-damaged-logical-reading',split],['reviewed-cross-page-reading',cross]])for(const g of markers){
   if(!hex(g.sourceSHA)||!hex(g.targetSHA)||!Array.isArray(g.members)||g.members.length<1||g.members.length>4||role==='reviewed-cross-page-reading'&&g.members.length!==2)return null;
   const members=[];
   for(const m of g.members){
    const {page,ordinal}=m,p=sourcePages[page-1],pair=body[page];if(!Number.isSafeInteger(page)||page<1||page>sourcePages.length||!Number.isSafeInteger(ordinal)||ordinal<1||seen.has(page+':'+ordinal)||!p||typeof pair?.source?.[ordinal-1]!=='string'||pair.target[ordinal-1]!==pair.source[ordinal-1])return null;
    seen.add(page+':'+ordinal);
    const originalSourceSHA=sha(pair.source[ordinal-1]),sourceNativeSHA=sha(JSON.stringify(p.items)),sourceGeometrySHA=sha(p.geometry);
    let logicalSourceSHA=originalSourceSHA,logicalProofSHA=null;
    if(role==='reviewed-damaged-logical-reading'){
     if(m.originalSourceSHA!==originalSourceSHA||!hex(m.logicalSourceSHA))return null;
     logicalSourceSHA=m.logicalSourceSHA;
     if(logicalSourceSHA!==originalSourceSHA){
      const matches=p.logicalSourceProofs?.filter(q=>q.ordinal===ordinal&&q.kind==='damaged-ligature'&&sha(q.source)===logicalSourceSHA&&sha(q.originalSource)===originalSourceSHA);
      if(matches?.length!==1)return null;const q=matches[0];
      const raw={page,ordinal,kind:q.kind,manufacturerSource:q.manufacturerSource===true,sourceNativeSHA,sourceGeometrySHA,originalSourceSHA,sourceSHA:logicalSourceSHA,rawIndices:q.rawIndices,operators:q.operators};logicalProofSHA=sha(JSON.stringify([edition,raw]));
     }
    }
    members.push({page,ordinal,sourceNativeSHA,sourceGeometrySHA,originalSourceSHA,logicalSourceSHA,logicalProofSHA});
   }
   if(role==='reviewed-damaged-logical-reading'&&!members.some(m=>m.logicalProofSHA!==null))return null;
   groups.push({role,sourceSHA:g.sourceSHA,targetSHA:g.targetSHA,members,mainReadingCurrent:true,physicalAcceptance:'unknown',automaticPromotion:false});
  }
  return {schema:'preview-current-main-relations-v1',edition,groups,indexSHA:sha(JSON.stringify(groups)),saveVerified:false,wholeDocumentSemanticAcceptance:false};
 }catch{return null;}
}
export function validatePreviewMainRelations(v,d){
 if(v===null)return true;
 if(!exactKeys(v,['schema','edition','groups','indexSHA','saveVerified','wholeDocumentSemanticAcceptance'])||v.schema!=='preview-current-main-relations-v1'||v.edition!==d.sourceSha||v.saveVerified!==false||v.wholeDocumentSemanticAcceptance!==false||!Array.isArray(v.groups)||v.groups.length>2000||v.indexSHA!==sha(JSON.stringify(v.groups)))return false;
 const seen=new Set();
 for(const g of v.groups){
  if(!exactKeys(g,['role','sourceSHA','targetSHA','members','mainReadingCurrent','physicalAcceptance','automaticPromotion'])||!['reviewed-damaged-logical-reading','reviewed-cross-page-reading'].includes(g.role)||!hex(g.sourceSHA)||!hex(g.targetSHA)||g.mainReadingCurrent!==true||g.physicalAcceptance!=='unknown'||g.automaticPromotion!==false||!Array.isArray(g.members)||g.members.length<1||g.members.length>4||g.role==='reviewed-cross-page-reading'&&g.members.length!==2)return false;
  for(const m of g.members){
   if(!exactKeys(m,['page','ordinal','sourceNativeSHA','sourceGeometrySHA','originalSourceSHA','logicalSourceSHA','logicalProofSHA'])||!Number.isSafeInteger(m.page)||m.page<1||m.page>d.pages||!Number.isSafeInteger(m.ordinal)||m.ordinal<1||seen.has(m.page+':'+m.ordinal)||![m.sourceNativeSHA,m.sourceGeometrySHA,m.originalSourceSHA,m.logicalSourceSHA].every(hex))return false;
   seen.add(m.page+':'+m.ordinal);const p=d.previewPages.find(p=>p.page===m.page),raw=p?.rows.filter(r=>r.kind==='body'&&r.ordinal===m.ordinal);
   if(p?.sourceNativeSHA!==m.sourceNativeSHA||p?.sourceGeometrySHA!==m.sourceGeometrySHA||raw?.length!==1||raw[0].sourceSHA!==m.originalSourceSHA||raw[0].targetSHA!==m.originalSourceSHA)return false;
   if(m.originalSourceSHA===m.logicalSourceSHA){if(m.logicalProofSHA!==null)return false;}
   else if(g.role!=='reviewed-damaged-logical-reading'||!hex(m.logicalProofSHA)||!d.nativeLogical?.rows?.some(q=>q.page===m.page&&q.ordinal===m.ordinal&&q.originalSourceSHA===m.originalSourceSHA&&q.sourceSHA===m.logicalSourceSHA&&q.sourceProofSHA===m.logicalProofSHA&&q.automaticPromotion===false&&q.placementAcceptance==='unknown'))return false;
  }
  if(g.role==='reviewed-damaged-logical-reading'&&!g.members.some(m=>m.logicalProofSHA!==null))return false;
 }
 return true;
}

// New actual TEL caption role is a complete current main reading, not paint.
// Require the independent exact damaged-source proof and active published
// main marker. Other TEL paragraphs and physical placement remain separate.
const telCaption=Object.freeze({edition:'74e5101041acbe79c79ffbb571f20b04756fec4f42e5b6223520d47c49321e03',page:1,ordinal:10,originalSourceSHA:'4d745a714164f1b46bfa8dccd3c471f32952b3eb781b9fc1d9119f4bf8dd3939',sourceSHA:'7b68fe5510851da3d89100c569d3265e044d8656d95750c376b7a0972dea7330',targetSHA:'ade39a88c14e55685a77f58f958227ed7d105394722293b106e8324979f5107b'});
export function projectTelReviewedTarget(d){
 const held={caption:telCaption,captionCurrent:false,pagesCurrent:false,physicalAcceptance:'unknown',saveVerified:false,wholeDocumentSemanticAcceptance:false};
 if(d?.id!=='tel-oxs-appnote'||d.sourceSha!==telCaption.edition||d.mode!=='ordinary'||d.pages!==7||d.saveVerified!==false||d.wholeDocumentSemanticAcceptance!==false||!Array.isArray(d.previewPages)||d.previewPages.length!==7)return held;
 const pages=new Map(d.previewPages.map(p=>[p.page,p]));if(pages.size!==7||Array.from({length:7},(_,i)=>i+1).some(n=>pages.get(n)?.edition!==telCaption.edition))return held;
 const p=pages.get(telCaption.page),frame=p.frame,frameCurrent=frame?.schema==='actual-current-preview-canvas-v1'&&frame.privateGenerationCurrent===true&&hex(frame.originalSHA)&&hex(frame.targetSHA);
 const v=d.previewMainRelations,valid=validatePreviewMainRelations(v,d),matches=valid&&v?.groups?.filter(g=>g.role==='reviewed-damaged-logical-reading'&&g.sourceSHA===telCaption.sourceSHA&&g.targetSHA===telCaption.targetSHA&&g.members.length===1&&g.members[0].page===telCaption.page&&g.members[0].ordinal===telCaption.ordinal&&g.members[0].originalSourceSHA===telCaption.originalSourceSHA&&g.members[0].logicalSourceSHA===telCaption.sourceSHA&&hex(g.members[0].logicalProofSHA));
 return {...held,captionCurrent:!!frameCurrent&&matches?.length===1,pagesCurrent:d.observationsComplete===true&&d.outward===0&&[...pages.values()].every(previewIndependentVisualObserved)};
}

// Exact passive phase vocabulary. Host keeps small timestamped events
// even if the final browser evaluate is busy. No user text, progress bar,
// frame pixels or acceptance is inferred from these events.
export const NATIVE_UI_PREVIEW_PHASES=Object.freeze(['ui-selected','ui-figure-start','ui-figure-end','ui-generation-start','ui-generation-end','ui-adaptive-cover-start','ui-adaptive-cover-end','ui-damaged-cover-start','ui-damaged-cover-end','ui-direct-request','ui-direct-queued','ui-direct-enter','ui-prior-retired','ui-background-drain-start','ui-background-drain-end','ui-active-drain-start','ui-active-drain-end','ui-direct-export-start','ui-direct-export-end','ui-layout-enter','ui-layout-host-admitted','ui-layout-legacy-start','ui-layout-legacy-end','ui-layout-admission-end','ui-layout-compose-start','ui-layout-original-ready','ui-layout-ordinary-start','ui-layout-ordinary-end','ui-layout-ordinary-begin-context-held','ui-layout-ordinary-begin-frame-held','ui-layout-ordinary-begin-current','ui-layout-ordinary-begin-exception-held','ui-layout-ordinary-seal-context-held','ui-layout-ordinary-seal-prefix-held','ui-layout-ordinary-seal-source-pixels-held','ui-layout-ordinary-seal-deferred-held','ui-layout-ordinary-seal-guard-held','ui-layout-ordinary-seal-footprint-held','ui-layout-ordinary-seal-exterior-held','ui-layout-ordinary-seal-empty-current-held','ui-layout-ordinary-seal-current','ui-layout-ordinary-seal-exception-held','ui-layout-ordinary-bind-current-held','ui-layout-ordinary-bind-final-frame-held','ui-layout-ordinary-bind-current','ui-layout-ordinary-bind-exception-held','ui-layout-ordinary-carry-base-unbound','ui-layout-ordinary-carry-context-held','ui-layout-ordinary-carry-pre-ledger-held','ui-layout-ordinary-carry-source-pixels-held','ui-layout-ordinary-carry-pre-pixels-held','ui-layout-ordinary-carry-prior-pixels-held','ui-layout-ordinary-carry-guard-held','ui-layout-ordinary-carry-commit-held','ui-layout-ordinary-carry-current','ui-layout-ordinary-carry-exception-held','ui-layout-ordinary-base-context-held','ui-layout-ordinary-carry-route-held','ui-ordinary-prior-current','ui-ordinary-prior-mount-held','ui-ordinary-prior-input-held','ui-layout-damaged-prepare-start','ui-layout-damaged-prepare-end','ui-layout-damaged-merge-start','ui-layout-damaged-merge-end','ui-layout-compose-end','ui-layout-damage-intent-start','ui-layout-damage-intent-end','ui-layout-damage-source-start','ui-layout-damage-source-end','ui-layout-damage-omission-start','ui-layout-damage-omission-end','ui-layout-damage-carrier-start','ui-layout-damage-carrier-end','ui-layout-damage-style','ui-layout-damage-fit','ui-layout-damage-flow-original','ui-layout-damage-flow-clean','ui-layout-damage-flow-plan','ui-layout-damage-flow-current','ui-layout-damage-visible','ui-layout-damage-layer','ui-layout-damage-layer-current','ui-direct-return','ui-fallback-queued','ui-fallback-export-start','ui-fallback-export-end','ui-frame-mount-start','ui-frame-mounted','ui-first-paint','ui-completion-audit-start','ui-completion-audit-end','ui-stale','ui-error','ui-finished','ui-layout-adaptive-owner-loop-enter','ui-layout-adaptive-source-readback','ui-layout-adaptive-read-original','ui-layout-adaptive-read-clean','ui-layout-adaptive-preview-source-clip-current','ui-layout-adaptive-target-fit','ui-layout-adaptive-target-fit-current','ui-layout-adaptive-target-visible','ui-layout-adaptive-preview-optical-graph','ui-layout-adaptive-preview-optical-graph-current','ui-layout-adaptive-preview-optical-image-copy-current','ui-layout-adaptive-preview-reopen','ui-layout-adaptive-preview-physical','ui-layout-adaptive-filtered-source-cohort-render','ui-layout-adaptive-filtered-source-cohort-current','ui-layout-adaptive-filtered-source-cohort-held','ui-layout-adaptive-preview-isolated-source','ui-layout-adaptive-preview-isolated-target','ui-layout-adaptive-target-image-operator-current','ui-layout-adaptive-target-image-render','ui-layout-adaptive-target-image-current','ui-layout-adaptive-preview-resource-current','ui-layout-adaptive-owner-prepare-current','ui-layout-adaptive-owner-prepare-held','ui-layout-adaptive-owner-compose-current','ui-layout-adaptive-owner-compose-held','ui-layout-adaptive-owner-accepted','ui-layout-adaptive-owner-body-carry-current','ui-layout-adaptive-owner-body-carry-prior-frame-held','ui-layout-adaptive-owner-body-carry-owner-held','ui-layout-adaptive-owner-body-carry-artifact-held','ui-layout-adaptive-owner-body-carry-source-current-held','ui-layout-adaptive-owner-body-carry-protected-delta-held','ui-layout-adaptive-owner-body-carry-region-held','ui-layout-adaptive-owner-body-carry-prior-token-held','ui-body-figure-no-paint-current','ui-body-figure-source-held','ui-layout-source-plane-cache-current','ui-layout-graphic-owner-reused','ui-layout-source-plane-cache-held','ui-layout-source-plane-white-current','ui-layout-source-plane-clean-current','ui-layout-source-plane-embedded-current','ui-layout-source-plane-retained','ui-layout-source-plane-direct-held','ui-layout-source-plane-page-held','ui-layout-source-plane-save-held','ui-layout-source-plane-generic-held','ui-layout-source-plane-lease-held','ui-layout-source-plane-viewport-held','ui-layout-source-plane-source-held','ui-layout-source-plane-route-current','ui-layout-source-plane-retain-held','ui-layout-source-plane-no-planes']);
export function projectNativeUiPreviewPhase(value,pages){
 if(!value||Object.getPrototypeOf(value)!==Object.prototype||Object.keys(value).sort().join('|')!=='at|page|phase|ticket'||!Number.isSafeInteger(pages)||pages<1||pages>384||!Number.isSafeInteger(value.page)||value.page<1||value.page>pages||!Number.isSafeInteger(value.ticket)||value.ticket<1||value.ticket>1000000||!NATIVE_UI_PREVIEW_PHASES.includes(value.phase)||!Number.isSafeInteger(value.at)||value.at<0||value.at>3600000)return null;
 return {page:value.page,ticket:value.ticket,phase:value.phase,at:value.at};
}
// Passive status only: the DOM stage may be pending, stale or not displayed.
// No event, render, selection or pixel reading occurs here. The sole current
// frame observation still requires captureCurrentPreviewFrame's private proof.
export function readProgressivePreviewStage(){
 try{
  const pane=document.getElementById('pdf-compare'),stage=document.getElementById('pdf-compare-stage'),select=document.getElementById('pdf-compare-page');
  if(!pane||!stage||!select||pane.hidden||!pane.isConnected||!stage.isConnected)return null;
  const page=Number(select.value),committedPage=Number(stage.dataset.page);
  if(!Number.isSafeInteger(page)||page<1||page>384)return null;
  const ready=stage.dataset.ready==='true',imagesReady=stage.dataset.imagesReady==='true',updating=stage.dataset.updating==='true',nativeBodyOnly=stage.dataset.nativeBodyOnly==='true';
  let trace=[];try{const raw=stage.dataset.adaptivePreviewTrace;if(typeof raw==='string'&&raw.length<=8192){const v=JSON.parse(raw);if(Array.isArray(v)&&v.length<=48&&v.every(x=>typeof x==='string'))trace=v;}}catch{}
  return {page,committedPage:Number.isSafeInteger(committedPage)&&committedPage>0?committedPage:null,ready,imagesReady,updating,...(nativeBodyOnly?{nativeBodyOnly:true}:{}),nativeProofDeferred:stage.dataset.nativeProofDeferred==='true',tracePage:Number(stage.dataset.adaptivePreviewTracePage)||null,trace};
 }catch{return null;}
}
export function projectProgressivePreviewStage(value,pages){
 if(!value||!Number.isSafeInteger(pages)||pages<1||!Number.isSafeInteger(value.page)||value.page<1||value.page>pages||
    value.committedPage!==null&&(!Number.isSafeInteger(value.committedPage)||value.committedPage<1||value.committedPage>pages)||
    !['ready','imagesReady','updating'].every(k=>typeof value[k]==='boolean')||!Array.isArray(value.trace)||value.trace.length>48||value.trace.some(x=>typeof x!=='string'))return null;
 // Never send arbitrary app text to artifact/log. Unknown stage names are omitted.
 const trace=projectPreviewAdaptiveTrace(value.trace.filter(x=>PREVIEW_ADAPTIVE_TRACE_VOCABULARY.includes(x)||measuredSupportCode(x))),nativeProofDeferred=value.nativeProofDeferred===true,bodyOnly=value.nativeBodyOnly===true,current=value.ready&&!value.updating&&value.committedPage===value.page;
 return {page:value.page,committedPage:value.committedPage,ready:value.ready,imagesReady:value.imagesReady,updating:value.updating,nativeProofDeferred,
  eligible:current&&value.imagesReady&&!nativeProofDeferred&&!bodyOnly,provisionalEligible:current&&!value.imagesReady&&nativeProofDeferred&&!bodyOnly,...(bodyOnly?{nativeBodyOnly:true,bodyOnlyEligible:value.ready&&value.committedPage===value.page&&!value.imagesReady&&!nativeProofDeferred}:{}),...(trace?{adaptiveTrace:trace}:{}),observationalOnly:true};
}

// The selected page may not have committed before a bounded observation
// deadline. Record this pending generation separately, never turn its
// existing previous-page Canvas or trace into a current physical witness.
export function projectSelectedPreviewAttempt({page,pages,elapsedMs,completed,value}={}){
 if(!Number.isSafeInteger(page)||!Number.isSafeInteger(pages)||page<1||page>pages||pages>384||!Number.isSafeInteger(elapsedMs)||elapsedMs<0||elapsedMs>300000||typeof completed!=='boolean')return null;
 const traceCurrent=value?.page===page&&value?.tracePage===page;
 const stage=projectProgressivePreviewStage(value&&traceCurrent?value:value&&{...value,trace:[]},pages),current=stage?.page===page?stage:null;
 if(completed&&(!current||!current.eligible))return null;
 return {page,elapsedMs,completed,status:current?'observed':'unavailable',stage:current,traceCurrent:!!current&&traceCurrent,observationalOnly:true,saveVerified:false};
}

// Observational browser hashes only: no pixel transport, OCR, placement
// credit or full acceptance. Verify exact private current provisional
// generation and both actual Canvas bytes twice.
export async function captureCurrentProvisionalPreview({edition,page}){
 try{
  const stage=document.getElementById('pdf-compare-stage'),before=document.getElementById('pdf-compare-before'),after=document.getElementById('pdf-compare-after');
  if(!stage||!before||!after||before===after)return null;
  const w=before.width,h=before.height,route=stage.dataset.renderPath;
  if(!Number.isSafeInteger(w)||!Number.isSafeInteger(h)||w<1||h<1||w*h>1440000||after.width!==w||after.height!==h||!['direct','pdf'].includes(route))return null;
  const witness=()=>{
   stage.dispatchEvent(new Event('paperflow-preview-frame-observe'));
   const r=JSON.parse(stage.dataset.provisionalFrameObservation??'null');
   return r?.schema==='current-provisional-frame-v1'&&r.edition===edition&&r.page===page&&r.width===w&&r.height===h&&r.current===true&&r.imagesReady===false&&r.nativeProofDeferred===true&&
    stage.dataset.previewFrameObservation===undefined&&stage.dataset.ready==='true'&&stage.dataset.page===String(page)&&stage.dataset.imagesReady==='false'&&stage.dataset.nativeProofDeferred==='true'&&stage.dataset.updating!=='true'&&stage.dataset.renderPath===route&&
    before===document.getElementById('pdf-compare-before')&&after===document.getElementById('pdf-compare-after')&&before.isConnected&&after.isConnected&&before.width===w&&before.height===h&&after.width===w&&after.height===h;
  };
  if(!witness())return null;
  const digest=async c=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',c.getContext('2d').getImageData(0,0,w,h).data)),v=>v.toString(16).padStart(2,'0')).join('');
  const originalSHA=await digest(before),targetSHA=await digest(after);
  if(!witness()||await digest(before)!==originalSHA||await digest(after)!==targetSHA||!witness())return null;
  return {schema:'actual-current-provisional-preview-v1',edition,page,width:w,height:h,route,originalSHA,targetSHA,current:true,imagesReady:false,nativeProofDeferred:true,observationalOnly:true,semanticAcceptance:'unknown',saveVerified:false,wholeDocumentSemanticAcceptance:false};
 }catch{return null;}
}
export function projectProvisionalPreview(value,{edition,page}={}){
 const hex=x=>typeof x==='string'&&/^[a-f0-9]{64}$/u.test(x),fields=['schema','edition','page','width','height','route','originalSHA','targetSHA','current','imagesReady','nativeProofDeferred','observationalOnly','semanticAcceptance','saveVerified','wholeDocumentSemanticAcceptance'];
 if(!value||Object.keys(value).length!==fields.length||fields.some(k=>!Object.hasOwn(value,k))||value.schema!=='actual-current-provisional-preview-v1'||value.edition!==edition||!hex(edition)||value.page!==page||!Number.isSafeInteger(page)||page<1||!Number.isSafeInteger(value.width)||!Number.isSafeInteger(value.height)||value.width<1||value.height<1||value.width*value.height>1440000||!['direct','pdf'].includes(value.route)||![value.originalSHA,value.targetSHA].every(hex)||value.current!==true||value.imagesReady!==false||value.nativeProofDeferred!==true||value.observationalOnly!==true||value.semanticAcceptance!=='unknown'||value.saveVerified!==false||value.wholeDocumentSemanticAcceptance!==false)return null;
 return {...value};
}

// Passive bounded numeric timing, never an acceptance gate. Validate inside
// browser before transfer, and on the receiving side again. The original
// page/word strings, OCR content and images never enter this receipt.
export function readOcrPipelineObservation({pages,raw}={}){
 try{
  if(!Number.isSafeInteger(pages)||pages<1||pages>256)return null;
  const int=(x,max=86400000)=>Number.isSafeInteger(x)&&x>=0&&x<=max;
  const exact=(x,keys)=>x&&Object.getPrototypeOf(x)===Object.prototype&&Reflect.ownKeys(x).length===keys.length&&keys.every(k=>{const d=Object.getOwnPropertyDescriptor(x,k);return d&&Object.hasOwn(d,'value');});
  const safeJson=(value,max)=>typeof value==='string'&&value.length<=max?JSON.parse(value):null;
  if(raw===undefined){
   const d=document.getElementById('progress')?.dataset;if(!d)return null;
   raw={timing:safeJson(d.ocrPipelineTiming,256000),lanes:['1','2'].includes(d.ocrLanes)?Number(d.ocrLanes):null,work:safeJson(d.ocrWork,300),phases:[safeJson(d.ocrPhase0,300),safeJson(d.ocrPhase1,300)],cropReuseHits:/^(?:0|[1-9][0-9]{0,5})$/u.test(d.ocrCropReuse??'')?Number(d.ocrCropReuse):null};
  }
  if(!exact(raw,['timing','lanes','work','phases'])&&!exact(raw,['timing','lanes','work','phases','cropReuseHits']))return null;
  const counters=['wholeImage','suspectCrop','imageCrop','other','completed'],phaseNames=new Set(['source-open','page-open','render','whole-image','crop-render','suspect-crop','image-crop','wordmark','ready','band-cleanup']);
  const times=['scanAt','scanLastAt','sourceReadyAt','sourceReadyLastAt','recognizeAt','recognizeLastAt','recognizeDoneAt','consumeAt','consumeLastAt','consumeDoneAt','commitAt','previewAt','previewLastAt','previewDoneAt'];
  const numbers=['scanPasses','renderMs','cropRenderMs','recognizeCalls','recognizeCompleted','recognizeMs','ownerCheckMs','consumeMs','readingMs','commitMs','previewAttempts','previewMs'];
  const extended=raw.timing?.schema==='ocr-pipeline-timing-v2',labelCounts=['dedupedLabelCount','dedupedWordCount','dedupedCharacterCount'];
  if(extended){times.push('sourceOpenAt','workerBootAt','workerBootDoneAt');numbers.push('pageOpenMs','workerBootCalls','workerBootCompleted','workerBootMs');}
  const keys=['page',...times,...numbers,...(extended?labelCounts:[])],rows=raw.timing?.rows;
  let timing=null;
  if(exact(raw.timing,['schema','rows'])&&(raw.timing.schema==='ocr-pipeline-timing-v1'||extended)&&Array.isArray(rows)&&rows.length<=pages&&rows.every((r,i)=>exact(r,keys)&&int(r.page,pages)&&r.page>0&&(!i||rows[i-1].page<r.page)&&times.every(k=>r[k]===null||int(r[k]))&&numbers.every(k=>int(r[k]))&&r.recognizeCompleted<=r.recognizeCalls&&(!extended||r.workerBootCompleted<=r.workerBootCalls&&(labelCounts.every(k=>r[k]===null)||labelCounts.every(k=>int(r[k],k==='dedupedLabelCount'?100000:1000000)))))){
   timing={schema:raw.timing.schema,rows:rows.map(r=>Object.fromEntries(keys.map(k=>[k,r[k]])))};
  }
  const work=exact(raw.work,counters)&&counters.every(k=>int(raw.work[k],1000000))?Object.fromEntries(counters.map(k=>[k,raw.work[k]])):null;
  const phases=Array.isArray(raw.phases)&&raw.phases.length===2?raw.phases.map(p=>Array.isArray(p)&&p.length===6&&phaseNames.has(p[0])&&int(p[1],pages)&&p[1]>0&&p.slice(2).every(x=>int(x))?p.slice():null):[null,null];
  const lanes=[1,2].includes(raw.lanes)?raw.lanes:null;
  const cropReuseHits=int(raw.cropReuseHits,1000000)?raw.cropReuseHits:null;
  return timing||work||lanes||phases.some(Boolean)||cropReuseHits!==null?{timing,lanes,work,phases,cropReuseHits}:null;
 }catch{return null;}
}

export function projectSelectedFigureTiming({raw,pages,page}={}){
 if(!Number.isSafeInteger(page)||page<1||page>pages)return null;
 const ob=raw&&readOcrPipelineObservation({pages,raw}),r=ob?.timing?.rows.find(x=>x.page===page);
 return r?{page,scanPasses:r.scanPasses,sourceReadyAt:r.sourceReadyAt,consumeAt:r.consumeAt,consumeDoneAt:r.consumeDoneAt,readingMs:r.readingMs,commitAt:r.commitAt,commitMs:r.commitMs,recognizeCalls:r.recognizeCalls,previewAttempts:r.previewAttempts,observationalOnly:true,
 ...(ob.timing.schema==='ocr-pipeline-timing-v2'?Object.fromEntries(['sourceOpenAt','scanAt','pageOpenMs','workerBootAt','workerBootDoneAt','workerBootCalls','workerBootCompleted','workerBootMs','renderMs','cropRenderMs','recognizeAt','recognizeDoneAt','recognizeCompleted','recognizeMs','ownerCheckMs','consumeMs','previewAt','previewDoneAt','previewMs','dedupedLabelCount','dedupedWordCount','dedupedCharacterCount'].map(k=>[k,r[k]])):{} )}:null;
}


// Browser-only passive wait, after the selected frame has already been
// independently captured. Observe the natural existing ledger publication,
// not the frame or another page. Finite original observation deadline.
export async function waitNaturalAssociationTerminal({edition,ms}){
 if(typeof edition!=='string'||!/^[a-f0-9]{64}$/u.test(edition)||!Number.isSafeInteger(ms)||ms<1||ms>600000)return false;
 const progress=document.getElementById('progress');if(!progress)return false;
 return await new Promise(resolve=>{
  let timer,observer,done=false;
  const finish=ok=>{if(done)return;done=true;clearTimeout(timer);observer?.disconnect();resolve(ok);};
  const check=()=>{try{if(document.getElementById('progress')!==progress){finish(false);return;}if(JSON.parse(progress.dataset.associationBatchTerminal??'null')?.edition===edition)finish(true);}catch{/* held until natural valid publication */}};
  try{observer=new MutationObserver(check);observer.observe(progress,{attributes:true,attributeFilter:['data-association-batch-terminal']});timer=setTimeout(()=>finish(false),ms);check();}catch{finish(false);}
 });
}

// The actual mounted full-image base can be observed before optional native
// proof. The synchronous copied pair is exact at its observation instant;
// it never becomes a full-generation or physical-placement receipt.
export async function captureCurrentBaseFrame({edition,page}={}){
 const held=reason=>({held:reason});
 try{
  const stage=document.getElementById('pdf-compare-stage'),before=document.getElementById('pdf-compare-before'),after=document.getElementById('pdf-compare-after'),w=before?.width,h=before?.height;
  if(!stage||!before||!after||before===after||!Number.isSafeInteger(page)||page<1||!/^[a-f0-9]{64}$/u.test(edition??'')||!Number.isSafeInteger(w)||!Number.isSafeInteger(h)||w<1||h<1||w*h>1440000||after.width!==w||after.height!==h)return held('base-identity-held');
  const route=stage.dataset.renderPath;
  const same=()=>stage===document.getElementById('pdf-compare-stage')&&stage.isConnected&&before===document.getElementById('pdf-compare-before')&&after===document.getElementById('pdf-compare-after')&&before.isConnected&&after.isConnected&&before.width===w&&before.height===h&&after.width===w&&after.height===h&&stage.dataset.page===String(page)&&stage.dataset.ready==='true'&&stage.dataset.imagesReady==='true'&&stage.dataset.nativeProofDeferred==='true'&&stage.dataset.nativeBodyOnly!=='true'&&stage.dataset.renderPath===route&&!document.getElementById('pdf-compare')?.hidden&&Number(document.getElementById('pdf-compare-page')?.value)===page;
  const witness=()=>{if(!same())return false;stage.dispatchEvent(new Event('paperflow-preview-frame-observe'));const v=JSON.parse(stage.dataset.basePreviewFrameObservation??'null');return same()&&v&&Object.keys(v).sort().join('|')==='current|edition|height|imagesReady|nativeProofDeferred|page|saveVerified|schema|width'&&v.schema==='current-base-preview-frame-v1'&&v.edition===edition&&v.page===page&&v.width===w&&v.height===h&&v.current===true&&v.imagesReady===true&&v.nativeProofDeferred===true&&v.saveVerified===false;};
  if(!['direct','pdf','reviewed-atlas','local-region-original'].includes(route)||!witness())return held('base-generation-held');
  const read=c=>new Uint8Array(c.getContext('2d').getImageData(0,0,w,h).data),eq=(a,b)=>a.length===b.length&&a.every((x,i)=>x===b[i]);
  const a=read(before),b=read(after);
  // No promise/yield between exact mounted witness and the double readback.
  // Hash the already copied immutable bytes after this atomic boundary.
  if(a.length!==w*h*4||b.length!==w*h*4||!witness()||!eq(a,read(before))||!eq(b,read(after))||!witness())return held('base-terminal-held');
  const digest=async x=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',x)),v=>v.toString(16).padStart(2,'0')).join(''),encode=x=>{let raw='';for(let i=0;i<x.length;i+=8192)raw+=String.fromCharCode(...x.subarray(i,i+8192));return btoa(raw);};
  const [originalSHA,targetSHA]=await Promise.all([digest(a),digest(b)]);
  return {schema:'atomic-current-base-preview-pair-v1',edition,page,w,h,route,originalSHA,targetSHA,original:encode(a),target:encode(b),nativeProofDeferred:true,atomicSnapshot:true,saveVerified:false};
 }catch{return held('base-capture-held');}
}
export function decodeCurrentBasePreviewPair(value,{edition,page}={}){
 try{
  const fields=['schema','edition','page','w','h','route','originalSHA','targetSHA','original','target','nativeProofDeferred','atomicSnapshot','saveVerified'];
  if(!value||Object.keys(value).sort().join('|')!==fields.sort().join('|')||value.schema!=='atomic-current-base-preview-pair-v1'||value.edition!==edition||value.page!==page||value.nativeProofDeferred!==true||value.atomicSnapshot!==true||value.saveVerified!==false)return null;
  const decoded=decodePreviewPair(value);if(!decoded)return null;
  const r=decoded.receipt;
  return {schema:'actual-current-base-preview-canvas-v1',edition,page,route:r.route,width:r.width,height:r.height,originalSHA:r.originalSHA,targetSHA:r.targetSHA,changedPixels:r.changedPixels,privateGenerationCurrentAtSnapshot:true,nativeProofDeferred:true,independentBaseSnapshot:true,semanticApproved:false,saveVerified:false};
 }catch{return null;}
}
