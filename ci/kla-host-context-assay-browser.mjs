// Test-only module copied into the isolated exact product checkout. Never a production hook.
import {prepareNativeRasterLabelOmission,readNativeRasterLabelAdaptiveSource,nativeRasterLabelOmissionCurrent} from './native-reviewed-raster-label-omission.mjs';
import {captureOrdinaryAdaptiveSourceBytes} from './native-ordinary-primary-adaptive-source.mjs';
import {bindAdaptiveCarrierSourceCurrent} from './pdf-adaptive-paragraph-carrier.mjs';
import {readRetainedAdaptiveAuthoredSourcePageAtScale,releaseRetainedAdaptiveAuthoredReadback} from './pdf-native-display-replacement.mjs';
import {reviewedFixedBytes,copyReviewedFixedBytes,equalReviewedFixedBytes} from './native-reviewed-fixed-bytes.mjs';
import {boundedSourceSHA256 as sha} from './bounded-source-sha.mjs';
export const reasons=Object.freeze(['mixed-prior-held','host-frame-held','selected-source-held','retained-original-held','host-drift-held','host-geometry-held','host-context-held','source-alpha-held','original-alpha-held','after-alpha-held','host-source-byte-mismatch','same-host-source-current']);
const edition='762f9b40602d95fa60be69bd7094c1480b1be0c69bebaa07485eb61db71a16d3',sourceSHA='d2a6f40d71362d37e2a5e24ca9eaa374bebcb546f554f6e1bb355afd32e10992',targetSHA='f379c00cd7443a2e33b950b167d480a837a5ed9bd4d89aab30cfdea4be212cb3';
const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b),opaque=p=>reviewedFixedBytes(p)&&p.length%4===0&&p.every((n,i)=>i%4!==3||n===255);
let busy=false;
export async function observeExactMixedHost({doc,section,row,source,before,after,viewport,mixed,priorPlacements,priorCurrent,current,open,OPS,createCanvas,signal}={}){
 if(busy||globalThis.__klaMixedHostResult||globalThis.__klaHostAssayOcrAttempt||globalThis.__klaHostAssayRenderHeld||globalThis.__klaHostAssayModelAttempt)return;
 // Do not consume the selected source lease on provisional/foreign native base.
 if(!mixed||!priorPlacements?.length||typeof priorCurrent!=='function'||typeof current!=='function'||signal?.aborted)return;
 busy=true;let retained=null,phase='mixed-prior-held';
 const result={schema:'selected-native-mixed-host-context-v1',reason:phase,mixedCurrent:false,priorCurrent:false,selectedSourceCurrent:false,retainedOriginalCurrent:false,sameGeometry:false,sourceOpaque:false,originalOpaque:false,afterOpaque:false,samePixels:false,beforeSrgb:false,afterSrgb:false,beforeAlphaEnabled:false,beforeAlphaDisabled:false,afterAlphaEnabled:false,afterAlphaDisabled:false,sourceOnly:true,selectedTargetPaint:false,previewMounted:false,saveVerified:false};
 let seal=()=>false,sourceFence=()=>false,fixedHost=()=>false;
 const finish=()=>{const host=seal();if(result.selectedSourceCurrent){let sourceCurrent=false;try{sourceCurrent=sourceFence()===true;}catch{}if(!sourceCurrent){result.selectedSourceCurrent=false;result.retainedOriginalCurrent=false;result.samePixels=false;phase='host-drift-held';}}let terminalHost=false;try{terminalHost=host&&fixedHost()===true;}catch{}if(!terminalHost){result.priorCurrent=false;result.mixedCurrent=false;result.samePixels=false;result.retainedOriginalCurrent=false;phase=phase==='mixed-prior-held'||phase==='host-frame-held'?phase:'host-drift-held';}result.reason=reasons.includes(phase)?phase:'host-drift-held';globalThis.__klaMixedHostResult=Object.freeze(result);};
 try{
  phase='host-frame-held';if(!before||!after||before===after||before.width!==after.width||before.height!==after.height||before.width*before.height>1440000)return;
  const w=before.width,h=before.height,scale=viewport.scale,transform=viewport.transform.slice(),a=before.getContext('2d'),b=after.getContext('2d');
  if(!a||!b||a===b||!Number.isSafeInteger(w)||!Number.isSafeInteger(h)||w<1||h<1||!Number.isFinite(scale)||!Array.isArray(transform)||transform.length!==6||!transform.every(Number.isFinite))return;
  const read=c=>copyReviewedFixedBytes(c.getImageData(0,0,w,h).data,true),original=read(a),base=read(b),attrs=c=>{const q=c.getContextAttributes?.();return [q?.alpha,q?.colorSpace];},aa=attrs(a),ba=attrs(b),members=priorPlacements.slice();
  const fixed=()=>before.width===w&&after.width===w&&before.height===h&&after.height===h&&viewport.scale===scale&&same(viewport.transform,transform)&&before.getContext('2d')===a&&after.getContext('2d')===b&&same(attrs(a),aa)&&same(attrs(b),ba)&&priorPlacements.length===members.length&&members.every((p,i)=>priorPlacements[i]===p)&&equalReviewedFixedBytes(read(a),original)&&equalReviewedFixedBytes(read(b),base);
  fixedHost=fixed;let valid=true;const live=()=>{try{return valid=valid&&!signal?.aborted&&!globalThis.__klaHostAssayOcrAttempt&&!globalThis.__klaHostAssayRenderHeld&&!globalThis.__klaHostAssayModelAttempt&&current()===true;}catch{return valid=false;}};
  seal=()=>{try{return valid=valid&&fixed()&&live()&&priorCurrent()===true&&live()&&fixed();}catch{return valid=false;}};
  phase='mixed-prior-held';if(!seal())return;result.mixedCurrent=true;result.priorCurrent=true;
  result.beforeSrgb=aa[1]==='srgb';result.afterSrgb=ba[1]==='srgb';result.beforeAlphaEnabled=aa[0]===true;result.beforeAlphaDisabled=aa[0]===false;result.afterAlphaEnabled=ba[0]===true;result.afterAlphaDisabled=ba[0]===false;
  result.originalOpaque=opaque(original);result.afterOpaque=opaque(base);
  phase='selected-source-held';
  const unit=section?.units?.[4];if(doc?.fileDigest!==edition||section?.p!==6||row?.ordinal!==4||!row.reviewedRasterLabel||sha(row.source)!==sourceSHA||sha(row.target)!==targetSHA||sha(unit?.orig)!==sourceSHA||sha(unit?.tr)!==targetSHA||priorPlacements.some(p=>(p.rowId===4||p.rowId==='4')||p.memberOrdinals?.includes(4)||p.memberOrdinals?.includes('4'))||!live())return;
  const token=await row.readRasterLabel(live);if(!token||!live())return;
  const input=await prepareNativeRasterLabelOmission({token,doc,unit,source,open,OPS,current:live});
  const proof=readNativeRasterLabelAdaptiveSource(input,{doc,unit}),sourceLease=captureOrdinaryAdaptiveSourceBytes(source),originalBytes=sourceLease?.read();
  if(!proof||!originalBytes||proof.sourceOnly!==true||proof.paintAuthority!==false||proof.sourceSha!==edition||proof.sourceRowSha!==sourceSHA||proof.canonicalTargetSha!==targetSHA||!nativeRasterLabelOmissionCurrent(input,{doc,unit})||!seal())return;
  const cleanBytes=copyReviewedFixedBytes(proof.cleanPdf),guard=bindAdaptiveCarrierSourceCurrent({source,sourceLease,sourceProof:proof,originalBytes,cleanBytes});
  const currentSource=()=>live()&&guard?.()===true&&nativeRasterLabelOmissionCurrent(input,{doc,unit})&&live();
  if(!currentSource())return;sourceFence=currentSource;result.selectedSourceCurrent=true;
  phase='retained-original-held';
  retained=await readRetainedAdaptiveAuthoredSourcePageAtScale(data=>open(data,{disableFontFace:false,fontExtraProperties:true}),originalBytes,6,createCanvas,signal,scale,proof,currentSource);
  if(!retained||!currentSource()||!seal())return;
  const frame=retained.renders?.[0];if(!frame||!reviewedFixedBytes(frame.pixels,true))return;
  const pixels=copyReviewedFixedBytes(frame.pixels,true);result.retainedOriginalCurrent=true;
  result.sameGeometry=frame.w===w&&frame.h===h&&same(frame.viewportTransform,transform);
  result.sourceOpaque=opaque(pixels);result.samePixels=equalReviewedFixedBytes(pixels,original);
  phase=!result.sameGeometry?'host-geometry-held':!result.beforeSrgb||!result.afterSrgb||!result.beforeAlphaEnabled&&!result.beforeAlphaDisabled||!result.afterAlphaEnabled&&!result.afterAlphaDisabled?'host-context-held':!result.sourceOpaque?'source-alpha-held':!result.originalOpaque?'original-alpha-held':!result.afterOpaque?'after-alpha-held':!result.samePixels?'host-source-byte-mismatch':'same-host-source-current';
  if(!currentSource()||!seal()||!equalReviewedFixedBytes(copyReviewedFixedBytes(frame.pixels,true),pixels)){result.retainedOriginalCurrent=false;result.samePixels=false;if(!currentSource())result.selectedSourceCurrent=false;phase='host-drift-held';return;}
 }catch{if(result.retainedOriginalCurrent||!reasons.includes(phase))phase='host-drift-held';result.retainedOriginalCurrent=false;result.samePixels=false;}
 finally{if(retained)try{await releaseRetainedAdaptiveAuthoredReadback(retained);}catch{result.retainedOriginalCurrent=false;result.samePixels=false;phase='host-drift-held';}finish();}
}
