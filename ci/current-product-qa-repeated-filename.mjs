// Independent selected actual Canvas literal proof. Source and target text
// and pixels remain in this process. A current owner is not semantic paint.
import {createHash} from 'node:crypto';
import {verifiedRepeatedNativeFilenameLiteral} from '../src/native-filename-footer.mjs';
import {viewportPixelBox} from './private-fixture-output-observation.mjs';
const actualProofs=new WeakMap();
const sha=s=>createHash('sha256').update(s).digest('hex');
export function exactRetainedFilenamePixels(source,target,rect){
 if(!source||!target||source.width!==target.width||source.height!==target.height||!Number.isSafeInteger(source.width)||!Number.isSafeInteger(source.height)||source.width<1||source.height<1||source.pixels?.length!==source.width*source.height*3||target.pixels?.length!==source.pixels.length||!Array.isArray(rect)||rect.length!==4||!rect.every(Number.isSafeInteger))return false;
 const [l,t,r,b]=rect,w=source.width,h=source.height;if(l<0||t<0||r>w||b>h||l>=r||t>=b)return false;
 let ink=0;for(let y=t;y<b;y++)for(let x=l;x<r;x++){const i=(y*w+x)*3;if(source.pixels[i]!==target.pixels[i]||source.pixels[i+1]!==target.pixels[i+1]||source.pixels[i+2]!==target.pixels[i+2])return false;if(Math.min(source.pixels[i],source.pixels[i+1],source.pixels[i+2])<180)ink++;}
 return ink>=9;
}
function captureFramePixels(pair){
 const source=pair.source,target=pair.target,sourcePixels=source.pixels,targetPixels=target.pixels,receipt=pair.receipt;
 if(!receipt||!ArrayBuffer.isView(sourcePixels)||!ArrayBuffer.isView(targetPixels))return null;
 const width=source.width,height=source.height,sourceSHA=sha(sourcePixels),targetSHA=sha(targetPixels),originalSHA=receipt.originalSHA,translatedSHA=receipt.targetSHA;
 return ()=>pair.source===source&&pair.target===target&&pair.receipt===receipt&&receipt.originalSHA===originalSHA&&receipt.targetSHA===translatedSHA&&source.width===width&&source.height===height&&target.width===width&&target.height===height&&source.pixels===sourcePixels&&target.pixels===targetPixels&&sha(sourcePixels)===sourceSHA&&sha(targetPixels)===targetSHA;
}
export function observeRepeatedFilenameLiterals({doc,page,body,pair}={}){
 try{
  const section=doc?.sections?.[page-1],units=section?.units,view=section?.view;
  if(section?.p!==page||view?.rotation!==0||typeof view.clone!=='function'||!Array.isArray(units)||!Array.isArray(body?.source)||!Array.isArray(body?.target)||body.source.length!==units.length||body.target.length!==units.length)return [];
  const vp=view.clone({scale:Math.min(1.8,1200/Math.max(view.width,view.height))});if(!vp||Math.abs(pair.source.width-vp.width)>1||Math.abs(pair.source.height-vp.height)>1)return [];
  const out=[],lines=units.map(u=>u.orig);
  for(let i=0;i<units.length;i++){
   const u=units[i],source=u.orig,context={documentDigest:doc.fileDigest,sourcePage:page,sourceOrdinal:i,nativePageLines:lines,nativePageUnits:units,nativePageRotation:view.rotation,nativePageView:view,nativeDocumentRef:doc,nativeSectionRef:section};
   if(body.source[i]!==source||body.target[i]!==source||!verifiedRepeatedNativeFilenameLiteral(source,context)||u.boxes.length!==1)continue;
   const b=u.boxes[0],q=viewportPixelBox(vp,b.x,b.y-b.h*.23,b.w,b.h*1.23),rect=[Math.floor(q[0])-1,Math.floor(q[1])-1,Math.ceil(q[2])+1,Math.ceil(q[3])+1];
   if(exactRetainedFilenamePixels(pair.source,pair.target,rect)&&verifiedRepeatedNativeFilenameLiteral(source,context)){const frameCurrent=captureFramePixels(pair);if(!frameCurrent?.())continue;const token=Object.freeze({});actualProofs.set(token,{doc,edition:doc.fileDigest,page,body,pair,receipt:pair.receipt,ordinal:i+1,sourceSHA:sha(source),targetSHA:sha(source),current:()=>frameCurrent()&&body.source[i]===source&&body.target[i]===source&&verifiedRepeatedNativeFilenameLiteral(source,context)&&exactRetainedFilenamePixels(pair.source,pair.target,rect)&&verifiedRepeatedNativeFilenameLiteral(source,context)&&frameCurrent(),valid:true});out.push(token);}
  }
  return out;
 }catch{return [];}
}

export function validRetainedFilenameProof(token,{doc,edition,page,body,receipt,ordinal,sourceSHA,targetSHA}={}){
 const proof=actualProofs.get(token);if(!proof?.valid)return false;
 if(!receipt||proof.doc!==doc||proof.edition!==edition||proof.page!==page||proof.body!==body||proof.receipt!==receipt||proof.ordinal!==ordinal||proof.sourceSHA!==sourceSHA||proof.targetSHA!==targetSHA)return false;
 try{if(proof.pair.receipt!==receipt||proof.doc.fileDigest!==edition||!proof.current())return proof.valid=false;return true;}catch{return proof.valid=false;}
}
