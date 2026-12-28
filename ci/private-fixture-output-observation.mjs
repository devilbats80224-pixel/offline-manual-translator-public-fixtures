import {createHash} from 'node:crypto';
import {translationIssues,maintenanceContext} from '../src/translation-quality.mjs';
import {isStandalonePrintedNotation} from '../src/operation-bindings.mjs';
import {readPublisherLiteralTable} from '../src/publisher-literal-table.mjs';
import {verifySavedProcedure,parseGlossary} from '../src/core.mjs';
import {fabGlossary} from '../src/glossary.mjs';
export const sha=b=>createHash('sha256').update(b).digest('hex');
const norm=x=>x.normalize('NFC').replace(/\s+/gu,' ').trim(),latin=x=>/[A-Za-z]/u.test(x),han=x=>/\p{Script=Han}/u.test(x);
const approvedIdentifierNames=new Set(['amat','pvd','cvd','txz','centura','lam research','endura','sabre','asml','yieldstar','kla']);
const packagedGlossary=parseGlossary(fabGlossary);
const numeric=/^(?:[-+−±]?(?:\d+(?:\.\d+)?|\.\d+)(?:\s*[%°℃″′])?)(?:\s*[-–/,.:]\s*\d+(?:\.\d+)?)*$/u;
const reject=x=>{if(!x)throw Error('private fixture observation guard');};
const short=(s,n=200)=>[...s].slice(0,n).join('');
export function literalReason(s,lines){
 const t=norm(s);
 if(numeric.test(t))return 'printed-number';
 if(isStandalonePrintedNotation(t))return 'package-printed-notation';
 const key=t.toLowerCase();if(approvedIdentifierNames.has(key)&&packagedGlossary.get(key)?.toLowerCase()===key)return 'package-approved-exact-identifier';
 if(/^Chamber$/iu.test(t))return 'owner-approved-standalone-term';
 if(readPublisherLiteralTable(t,lines)===t)return 'package-bound-literal-table';
 return null;
}
const validNative=x=>x&&typeof x.text==='string'&&x.text.length<=20000&&[x.x,x.y,x.w,x.h].every(Number.isFinite)&&x.w>=0&&x.h>0;
const near=(a,b)=>Math.abs(a.x-b.x)<=2&&Math.abs(a.y-b.y)<=2;
const sameLine=(a,b)=>Math.abs(a.y-b.y)<=1.25;
function exactNativeMatches(items,source){
 const needle=norm(source),matches=[];
 if(!needle)return [];
 for(let i=0;i<items.length;i++){
  const start=items[i];if(!validNative(start)||start.upright!==true||!norm(start.text))continue;
  let joined='',lineStart=start; // actual complete native source/item order, no fixed line quota
  for(let j=i;j<items.length;j++){
   const v=items[j],last=items[j-1];if(!validNative(v)||v.upright!==true)break;
   if(j>i){
    if(sameLine(v,last)){
     if(v.x<last.x-.3||v.x>last.x+last.w+Math.max(8,last.h))break;
    }else{
     const down=last.y-v.y;
     if(down<last.h*.45||down>Math.max(last.h,v.h)*2.4||Math.abs(v.x-lineStart.x)>Math.max(12,start.h*2))break;
     lineStart=v;
    }
   }
   joined=norm(joined+' '+v.text);
   if(!needle.startsWith(joined))break;
   if(joined===needle){
    const span=items.slice(i,j+1);
    matches.push({start:i,end:j,itemsSha:sha(JSON.stringify(span)),boxes:span.map(({x,y,w,h})=>[x,y,w,h])});break;
   }
  }
 }
 return matches;
}
export function exactNativeSpan(items,source){const a=exactNativeMatches(items,source);return a.length===1?a[0]:null;
}
// PDF.js 6 removed convertToViewportRectangle; use the retained point
// API on all four physical corners, including rotated page viewports.
export function viewportPixelBox(viewport,x,y,w,h){
 reject(typeof viewport?.convertToViewportPoint==='function'&&[x,y,w,h].every(Number.isFinite));
 const points=[[x,y],[x+w,y],[x,y+h],[x+w,y+h]].map(([a,b])=>viewport.convertToViewportPoint(a,b));
 reject(points.every(p=>Array.isArray(p)&&p.length===2&&p.every(Number.isFinite)));
 return [Math.min(...points.map(p=>p[0])),Math.min(...points.map(p=>p[1])),Math.max(...points.map(p=>p[0])),Math.max(...points.map(p=>p[1]))];
}
export function parsePpm(bytes){
 const m=bytes.subarray(0,100).toString('ascii').match(/^P6\s+(\d+)\s+(\d+)\s+255\n/u);
 reject(m);const width=Number(m[1]),height=Number(m[2]);
 reject(Number.isSafeInteger(width)&&Number.isSafeInteger(height)&&width>0&&height>0&&width*height<=16_000_000);
 const pixels=bytes.subarray(m[0].length);reject(pixels.length===width*height*3);
 return {width,height,pixels};
}
export function ocrLines(tsv,frame){
 reject(typeof tsv==='string'&&tsv.length<=2_000_000);const groups=new Map();
 for(const line of tsv.split(/\r?\n/u).slice(1)){
  const a=line.split('\t');if(a.length!==12||a[0]!=='5')continue;
  const key=a.slice(1,5).join('/'),q=groups.get(key)??{words:[],bad:false};
  const box=a.slice(6,10).map(Number),conf=Number(a[10]),text=norm(a[11]);
  if(!text||!Number.isFinite(conf)||conf<85||box.some(v=>!Number.isSafeInteger(v)||v<0)||!box[2]||!box[3]||box[0]+box[2]>frame.width||box[1]+box[3]>frame.height)q.bad=true;
  else q.words.push({text,box,conf});
  groups.set(key,q);
 }
 const out=[];
 for(const q of groups.values()){
  if(q.bad||!q.words.length)continue;
  const text=q.words.map(w=>w.text).join(' ');if(!latin(text)||text.length>200)continue;
  const L=Math.min(...q.words.map(w=>w.box[0])),T=Math.min(...q.words.map(w=>w.box[1]));
  const R=Math.max(...q.words.map(w=>w.box[0]+w.box[2])),B=Math.max(...q.words.map(w=>w.box[1]+w.box[3]));
  out.push({text,box:[L,T,R,B],confidence:Math.min(...q.words.map(w=>w.conf))});
 }
 reject(out.length<=1200);return out;
}
const sameBox=(a,b)=>a.every((v,i)=>Math.abs(v-b[i])<=3);
function pixelSame(a,b,box){
 if(a.width!==b.width||a.height!==b.height)return false;
 const [l,t,r,bb]=box;let ink=0;
 for(let y=t;y<bb;y++){
  const start=(y*a.width+l)*3,end=(y*a.width+r)*3;
  if(!a.pixels.subarray(start,end).equals(b.pixels.subarray(start,end)))return false;
  for(let x=start;x<end;x+=3)if(Math.min(a.pixels[x],a.pixels[x+1],a.pixels[x+2])<180)ink++;
 }
 return ink>=10;
}
export function visibleResiduals({sourceFrame,targetFrame,sourceLines,targetLines}){
 reject(Array.isArray(sourceLines)&&Array.isArray(targetLines));
 if(sourceFrame.width!==targetFrame.width||sourceFrame.height!==targetFrame.height)return {status:'geometry-mismatch',rows:[],sourceVisualLines:sourceLines.length,targetVisualLines:targetLines.length};
 const out=[];let literalVisual=0,unmatchedVisual=0,sameTextChangedPixels=0;
 for(const [i,s] of sourceLines.entries()){
  const text=norm(s.text),literal=literalReason(text,sourceLines.map(x=>x.text));
  const candidates=targetLines.filter(t=>norm(t.text)===text&&sameBox(s.box,t.box));
  const sourceUnique=sourceLines.filter(q=>norm(q.text)===text&&sameBox(q.box,s.box)).length===1;
  if(literal){literalVisual++;continue;}
  if(!sourceUnique||candidates.length!==1){unmatchedVisual++;continue;}
  const t=candidates[0];
  if(!pixelSame(sourceFrame,targetFrame,s.box)){sameTextChangedPixels++;continue;}
  out.push({kind:'independent-visible-unchanged-english',sourceSha:sha(s.text),targetSha:sha(t.text),sourceBox:s.box,targetBox:t.box,
   confidence:[s.confidence,t.confidence],sourceSnippet:short(s.text),targetSnippet:short(t.text),near:[sourceLines[i-1]?.text,sourceLines[i+1]?.text].filter(Boolean).map(x=>short(x,80))});
 }
 return {status:'independent-ocr-and-raster-observed',dpi:144,width:sourceFrame.width,height:sourceFrame.height,rows:out,sourceVisualLines:sourceLines.length,targetVisualLines:targetLines.length,literalVisual,unmatchedVisual,sameTextChangedPixels};
}
const layoutBad=new Set(['overflow','image-overlap','style-unresolved','unsupported-layout','native-paper-safety-unplaced','image-caption-unplaced','manual-image-caption-unplaced']);
const validPair=p=>p&&Array.isArray(p.source)&&Array.isArray(p.target)&&p.source.length===p.target.length&&p.source.length<=20000&&[...p.source,...p.target].every(x=>typeof x==='string'&&x.length<=20000);
const count=(keys)=>Object.fromEntries(keys.map(k=>[k,0]));
export async function observePrivatePage({page,sourceSha,body,ocr,native,output,layout=[],samePageGeometry=false,visualSourceLines=[],visible=null}){
 reject(Number.isInteger(page)&&page>0&&/^[a-f0-9]{64}$/u.test(sourceSha)&&Array.isArray(native)&&native.length<=20000&&Array.isArray(layout)&&layout.length<=20000);
 const result={page,sourceNativeItems:native.length,sourceNativeBoundItems:0,sourceNativeUnboundItems:native.length,bodyPaired:validPair(body)===true,ocrPaired:validPair(ocr)===true,rows:[],omittedRows:0,
  counts:count(['approvedLiteral','definiteTextUntranslated','unboundIdenticalEnglish','partialEnglishLeft','noChineseBound','emptyBound','qualityFlag','chineseScreenClear','unboundSource','other','actualUnplacedReport','originalNativeStillSearchable','nativeTargetAtAnchor','placementUnknown','verifiedProcedureRelation','duplicateRecognizedSource']),visible:visible??{status:'not-observed',rows:[]}};
 const used=new Set(),claimedVisual=new Set();
 for(const [kind,pair] of [['body',body],['ocr',ocr]]){
  if(!validPair(pair))continue;
  const occur=new Map();for(const s of pair.source)occur.set(norm(s),(occur.get(norm(s))??0)+1);
  const candidates=kind==='body'?pair.source.map(s=>occur.get(norm(s))===1?exactNativeSpan(native,s):null):pair.source.map(()=>null),shared=new Map();
  for(const span of candidates)if(span)for(let j=span.start;j<=span.end;j++)shared.set(j,(shared.get(j)??0)+1);
  const maintenance=maintenanceContext(pair.source);
  for(let i=0;i<pair.source.length;i++){
   const s=pair.source[i],t=pair.target[i],unique=occur.get(norm(s))===1;
   const proposed=candidates[i],nativeWitness=proposed&&Array.from({length:proposed.end-proposed.start+1},(_,j)=>proposed.start+j).every(j=>shared.get(j)===1)?proposed:null;
   const matches=unique?visualSourceLines.filter(q=>norm(q.text)===norm(s)):[];
   const visualWitness=matches.length===1?{box:matches[0].box,confidence:matches[0].confidence}:null;
   if(nativeWitness)for(let j=nativeWitness.start;j<=nativeWitness.end;j++)used.add(j);
   const visualKey=visualWitness?JSON.stringify([norm(s),visualWitness.box]):null;
   const duplicate=kind==='ocr'&&visualKey&&claimedVisual.has(visualKey);
   if(kind==='body'&&visualKey)claimedVisual.add(visualKey);
   const bound=!!nativeWitness||!!visualWitness,known=bound&&norm(s)===norm(t)?literalReason(s,pair.source):null;
   const issues=latin(s)&&han(t)?translationIssues(s,t,maintenance):[];
   let category='other';
   if(duplicate)category='duplicateRecognizedSource';
   else if(known)category='approvedLiteral';
   else if(latin(s)&&norm(s)===norm(t))category=bound?'definiteTextUntranslated':'unboundIdenticalEnglish';
   else if(latin(s)&&!t.trim())category=bound?'emptyBound':'unboundSource';
   else if(latin(s)&&!han(t))category=bound?'noChineseBound':'unboundSource';
   else if(issues.includes('english-clause-left'))category='partialEnglishLeft';
   else if(issues.length)category='qualityFlag';
   else if(latin(s)&&han(t))category=bound?'chineseScreenClear':'unboundSource';
   result.counts[category]++;
   const lm=layout.filter(x=>x?.page===page&&typeof x.source==='string'&&typeof x.translation==='string'&&norm(x.source)===norm(s)&&norm(x.translation)===norm(t));
   let placement='placementUnknown';
   if(unique&&lm.length===1&&layoutBad.has(lm[0].state))placement='actualUnplacedReport';
   else if(nativeWitness&&output&&samePageGeometry&&norm(s)!==norm(t)&&han(t)){
    const target=exactNativeSpan(output,t),old=exactNativeMatches(output,s),origin=native[nativeWitness.start];
    if(old.some(x=>near(output[x.start],origin)))placement='originalNativeStillSearchable';
    else if(target&&!old.length&&near(output[target.start],origin))placement='nativeTargetAtAnchor';
   }
   result.counts[placement]++;
   let procedureRelation=false;
   if(nativeWitness&&category==='chineseScreenClear')procedureRelation=await verifySavedProcedure(s,t,new Map(),{documentDigest:sourceSha,sourcePage:page,nativePageLines:pair.source,maintenanceContext:maintenance});
   if(procedureRelation)result.counts.verifiedProcedureRelation++;
   if(result.rows.length>=2500){result.omittedRows++;continue;}
   const flagged=['definiteTextUntranslated','unboundIdenticalEnglish','partialEnglishLeft','noChineseBound','emptyBound','qualityFlag'].includes(category)||placement==='actualUnplacedReport';
   result.rows.push({kind,ordinal:i+1,sourceSha:sha(s),targetSha:sha(t),nativeWitness,visualWitness,category,literalReason:known,placement,procedureRelation,
    ...(flagged?{sourceSnippet:short(s),targetSnippet:short(t),sourceChars:[...s].length,targetChars:[...t].length,near:[pair.source[i-1],pair.source[i+1]].filter(x=>typeof x==='string').map(x=>short(x,80))}:{})});
  }
 }
 result.sourceNativeBoundItems=used.size;result.sourceNativeUnboundItems=native.length-used.size;
 return result;
}
