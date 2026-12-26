// Diagnostic-only classification from a unique exact existing layout row.
// Never serialize layout reason strings, text, raw geometry or source/target bytes.
import {createHash} from 'node:crypto';
const hash=x=>createHash('sha256').update(x).digest('hex');
const norm=x=>x.normalize('NFC').replace(/\s+/gu,' ').trim();
const bad=new Set(['overflow','image-overlap','style-unresolved','unsupported-layout','native-paper-safety-unplaced','image-caption-unplaced','manual-image-caption-unplaced']);
const reasons=new Map([
 ['未能安全分開料號與品名；保留料號原位，中文見閱讀版。','style-legacy-sku-source-unconfirmed'],
 ['無法分辨控制標籤原色與敘述文字，保留原行供校對','style-control-ink-unconfirmed'],
 ['無法確認原有底線標示的料號，保留原行供核對','style-sku-underline-unconfirmed'],
 ['無法安全移動料號底線或原連結範圍；保留原行供核對','style-sku-link-move-unconfirmed'],
 ['無法確認原行的字色或字型變化，保留原樣並列出譯文','style-ink-or-font-unconfirmed'],
 ['無法逐一驗證料號的底線及無連結背景，保留原行供核對','style-sku-repeat-unconfirmed'],
]);
const unsupported=new Map([
 ['原始文字重疊，已按字形重建譯文；原位覆蓋仍待驗證','reconstructed-native-placement-held'],
 ['旋轉頁或非水平文字','rotated-or-nonhorizontal-held'],
]);
const protectedKinds=new Set(['tel-composite-adjacent-source-protected','fo17-compact-adjacent-source-protected']);
const captionBlockers=new Map([
 ['reviewed-control-no-safe-fit','image-control-fit-held'],
 ['reviewed-control-preserve-original','image-control-preserve-original'],
 ['budget-deferred','image-placement-budget-deferred'],
]);
export const placementFailureKinds=Object.freeze(['unknown','fit-overflow','raster-overlap','native-paper-safety-held','primary-reading-only','protected-adjacent-native-source','image-caption-held','manual-image-caption-held',...reasons.values(),...unsupported.values(),...captionBlockers.values()]);
const own=(o,k)=>{const d=o&&Object.getOwnPropertyDescriptor(o,k);return d&&Object.hasOwn(d,'value')?d.value:undefined;};
export const styleAtFailureKinds=Object.freeze(['proof-unavailable','ink-unconfirmed','font-traits-unconfirmed','multiple-refusals','fit-after-color-plan','unknown']);
export const styleColorPlanKinds=Object.freeze(['not-evaluated','proof-unavailable','source-run-unbound','caption-colors-unconfirmed','sku-ink-split-unconfirmed','paired-label-unbound','paired-ink-unconfirmed','emphasis-plan-unconfirmed','available','unknown']);
const yaleProbeRows=new Map([
 ['3:30',['017adcb58439cd600c0feefa22d331b0ddaab24b25d2f2c38dd7453349e9acd4','e0fd5e3d33b0766dc5a3249613fc8f4c3e9ae5f79c3a8e78c3e175b3992d064f','b5b4606de95432a8e2b2ff572ebb14f0a856c3fa8ccfcc9ff08f0330b4dfc857','4ff70fa8d54eb37590309653a0b858dabba5659764430ea3698a7f910141099a']],
 ['4:21',['5ef2df64d54f2e9e464061cb82ae3e7b1d82df713c0eeac5bdc82e310361a8c9','1ba84a3ffdf7e7bd6f8a53e184d81c2917cb9560bf1631d20b870ec7eda0ba1e','70a614a04eb9d5321e6de53f2caad5ee1050b5d63f1d2de49d18e5710a841281','ac48dd1ecab39afbb912fd9c60403a0384113c7e778b4763196b7b4929e93495']],
 ['7:25',['05dbebd874df092d6bca462943641c94d14ebfaf8d5effb1502a3ae1f788a3cc','de3729de43508e0a8ff207b670ce565b1944aa9dd973462d1eb5c19c993fc076','7dd420fde71994ff4db2a4ea78cc0eabd490aa8421845048c53f6ddf47abda1f','286bcc4debabf68e8c0e6a3fcdfaac2a86f19221feeff8e3a2ecc681074fd7cf']],
]);
const plain=(o,keys)=>!!o&&typeof o==='object'&&Object.getPrototypeOf(o)===Object.prototype&&Reflect.ownKeys(o).length===keys.length&&keys.every(k=>own(o,k)!==undefined);
const dense=(a,max)=>Array.isArray(a)&&Object.getPrototypeOf(a)===Array.prototype&&a.length<=max&&Reflect.ownKeys(a).length===a.length+1&&Array.from({length:a.length},(_,i)=>own(a,String(i))).every(x=>x!==undefined);
const nat=(n,max)=>Number.isSafeInteger(n)&&n>=0&&n<=max;
const probeScope=i=>{
 if(!i||typeof i!=='object')return false;
 const [edition,page,kind,ordinal,sourceSHA,targetSHA,sourceAnchorSHA,visualAnchorSHA]=
  ['edition','page','kind','ordinal','sourceSHA','targetSHA','sourceAnchorSHA','visualAnchorSHA'].map(k=>own(i,k));
 if(edition!=='74d40a3588a7d5680a89357920155c187bb904dede174113593b8ba2abbe0a7c'||kind!=='body'||!Number.isSafeInteger(page)||!Number.isSafeInteger(ordinal))return false;
 const row=yaleProbeRows.get(page+':'+ordinal);
 return !!row&&[sourceSHA,targetSHA,sourceAnchorSHA,visualAnchorSHA].every((v,n)=>v===row[n]);
};
function projectProbe(a){
 if(!dense(a,16))return null;
 const out=[];
 for(const q of a){
  if(!plain(q,['stage','reason','changed','leaders','crop']))return null;
  const stage=own(q,'stage'),reason=own(q,'reason'),changed=own(q,'changed'),leaders=own(q,'leaders'),crop=own(q,'crop');
  if(!['style','color'].includes(stage)||!['crop-outside','length-mismatch','insufficient-ink','mixed-hue','confirmed'].includes(reason)||
     !dense(crop,4)||crop.length!==4||!crop.every(x=>Number.isSafeInteger(x)&&Math.abs(x)<=12000000)||
     !nat(changed,12000000)||!dense(leaders,2))return null;
  const [x,y,w,h]=crop;
  if(reason!=='crop-outside'&&(x<0||y<0||w<=0||h<=0||w*h>12000000||changed>w*h))return null;
  if(['crop-outside','length-mismatch'].includes(reason)&&(changed!==0||leaders.length!==0))return null;
  const clean=[];
  for(const v of leaders){
   if(!plain(v,['hue','count','energy'])||!['neutral','red','blue','green'].includes(own(v,'hue'))||
      !nat(own(v,'count'),changed)||own(v,'count')===0||!nat(own(v,'energy'),255)||own(v,'energy')<44)return null;
   clean.push({hue:own(v,'hue'),count:own(v,'count'),energy:own(v,'energy')});
  }
  if(clean.reduce((sum,v)=>sum+v.count,0)>changed||reason==='mixed-hue'&&(clean.length!==2||clean[0].hue===clean[1].hue||clean[1].count<Math.max(2,clean[0].count*.44)||clean[1].energy<clean[0].energy*.65)||
     reason==='confirmed'&&(!clean.length||clean[0].count<2)||reason==='insufficient-ink'&&clean[0]?.count>=2)return null;
  out.push({stage,reason,changed,leaders:clean,crop:[x,y,w,h]});
 }
 return out;
}
export function validPlacementStyleDiagnostic(value,identity){
 const legacy=plain(value,['styleAt','colorPlan']),probe=plain(value,['styleAt','colorPlan','inkProbe']);
 return (legacy||probe&&probeScope(identity)&&projectProbe(own(value,'inkProbe'))!==null)&&styleAtFailureKinds.includes(own(value,'styleAt'))&&styleColorPlanKinds.includes(own(value,'colorPlan'));
}
function projectStyleDiagnostic(row,kind,identity){
 if(kind!=='style-ink-or-font-unconfirmed')return null;
 const x=own(row,'styleDiagnostic');
 return validPlacementStyleDiagnostic(x,identity)?{styleAt:own(x,'styleAt'),colorPlan:own(x,'colorPlan'),...(Object.hasOwn(x,'inkProbe')?{inkProbe:projectProbe(own(x,'inkProbe'))}:{})}:{styleAt:'unknown',colorPlan:'unknown'};
}

function kindFor(row,state){
 if(state==='overflow')return 'fit-overflow';
 if(state==='image-overlap')return 'raster-overlap';
 if(state==='native-paper-safety-unplaced')return 'native-paper-safety-held';
 if(state==='manual-image-caption-unplaced')return 'manual-image-caption-held';
 if(state==='style-unresolved'){
  const reason=own(row,'reason');
  // Contextual per-run ink was held; the broad family is known, but no
  // particular unavailable crop, role mismatch, or pixel cause is inferred.
  if(reason==='原文強調字色尚未逐一確認，保留原行供校對')return 'style-ink-or-font-unconfirmed';
  return reasons.get(reason)??'unknown';
 }
 if(state==='unsupported-layout'){
  const k=own(row,'kind');
  if(k==='public-primary-body-reading-only')return 'primary-reading-only';
  if(protectedKinds.has(k))return 'protected-adjacent-native-source';
  return unsupported.get(own(row,'reason'))??'unknown';
 }
 if(state==='image-caption-unplaced')return captionBlockers.get(own(row,'blocker'))??'image-caption-held';
 return 'unknown';
}
export function placementFailureAnchorSHA({edition,page,kind,ordinal,sourceSHA,targetSHA,placementFailureKind,placementStyleDiagnostic=null}){
 const identity=['actual-layout-unplaced-row-v1',edition,page,kind,ordinal,sourceSHA,targetSHA,placementFailureKind];
 if(placementStyleDiagnostic!==null)identity.push(placementStyleDiagnostic);
 return hash(JSON.stringify(identity));
}
// Diagnostic-only rotated attempt stages, matching the product's closed enum.
export const rotatedPlacementStages=Object.freeze(['source-precondition','source-current','source-render','source-frame','normalized-space-ink-held','protected-region','predecessor-omission','selected-omission','source-pixels','target-geometry','target-fit','target-stamp']);
const rotatedReasons=new Set(['旋轉頁或非水平文字','相鄰獨立字形與目標或原有保護邊緣相交；保留原圖。','相鄰獨立字形的原圖像素證明未完成；保留原圖。','相鄰字形已分離，選定文字原位安全覆蓋仍未證實；保留原圖。']);
const digestHex=x=>typeof x==='string'&&/^[a-f0-9]{64}$/u.test(x);
export function sourceRotationProof(geometry,sourceGeometrySHA){
 try{if(typeof geometry!=='string'||hash(geometry)!==sourceGeometrySHA)return null;
  const v=JSON.parse(geometry);if(!Array.isArray(v)||v.length!==2||!Array.isArray(v[0])||v[0].length!==4||!v[0].every(Number.isFinite)||v[0][2]<=v[0][0]||v[0][3]<=v[0][1]||![90,180,270].includes(v[1]))return null;
  return v[1];
 }catch{return null;}
}
const rotatedStageSHA=(i,stage,rotation)=>hash(JSON.stringify(['actual-rotated-layout-stage-v1',i.edition,i.page,i.kind,i.ordinal,i.sourceSHA,i.targetSHA,i.sourceAnchorSHA,i.visualAnchorSHA,i.sourceGeometrySHA,i.placementFailureKind,i.placementFailureAnchorSHA,stage,rotation]));
export function validPlacementRotatedDiagnostic(value,i){
 if(!plain(value,['stage','rotation','stageSHA'])||i?.placement!=='actualUnplacedReport'||i.kind!=='body'||!['rotated-or-nonhorizontal-held','unknown'].includes(i.placementFailureKind)||!digestHex(i.edition)||!nat(i.page,120)||i.page<1||!nat(i.ordinal,2500)||i.ordinal<1||![i.sourceSHA,i.targetSHA,i.sourceGeometrySHA,i.placementFailureAnchorSHA].every(digestHex)||![i.sourceAnchorSHA,i.visualAnchorSHA].every(x=>x===null||digestHex(x)))return false;
 const stage=own(value,'stage'),rotation=own(value,'rotation');return rotatedPlacementStages.includes(stage)&&[90,180,270].includes(rotation)&&own(value,'stageSHA')===rotatedStageSHA(i,stage,rotation);
}
function projectRotatedDiagnostic(row,i,rotation){
 const x=own(row,'rotatedDiagnostic');if(own(row,'state')!=='unsupported-layout'||!rotatedReasons.has(own(row,'reason'))||!plain(x,['stage'])||!rotatedPlacementStages.includes(own(x,'stage'))||![90,180,270].includes(rotation))return null;
 const stage=own(x,'stage'),d={stage,rotation,stageSHA:rotatedStageSHA(i,stage,rotation)};return validPlacementRotatedDiagnostic(d,i)?d:null;
}
function key(s,t){return JSON.stringify([norm(s),norm(t)]);}
export function placementFailureReader({layout,page,edition,body,ocr,omittedRows,sourceGeometrySHA=null,sourceRotation=null}){
 const matches=new Map(),occurs=new Map();let valid=Array.isArray(layout)&&layout.length<=20000&&omittedRows===0;
 if(valid)for(const pair of [body,ocr]){
  if(!pair)continue;
  if(!Array.isArray(pair.source)||!Array.isArray(pair.target)||pair.source.length!==pair.target.length){valid=false;break;}
  for(let i=0;i<pair.source.length;i++){
   const s=own(pair.source,String(i)),t=own(pair.target,String(i));
   if(typeof s!=='string'||typeof t!=='string'){valid=false;break;}
   const k=norm(s);occurs.set(k,(occurs.get(k)??0)+1);
  }
 }
 if(valid)for(let i=0;i<layout.length;i++){
  const row=own(layout,String(i));if(!row||typeof row!=='object'||Array.isArray(row)){valid=false;break;}
  if(own(row,'page')!==page)continue;
  const s=own(row,'source'),t=own(row,'translation');
  if(typeof s!=='string'||typeof t!=='string')continue;
  const k=key(s,t),a=matches.get(k)??[];a.push(row);matches.set(k,a);
 }
 return ({placement,kind,ordinal,sourceSHA,targetSHA,source,target,sourceAnchorSHA,visualAnchorSHA})=>{
  if(placement!=='actualUnplacedReport')return {placementFailureKind:null,placementFailureAnchorSHA:null,placementStyleDiagnostic:null};
  const unknown={placementFailureKind:'unknown',placementFailureAnchorSHA:null,placementStyleDiagnostic:null};
  if(!valid||typeof source!=='string'||typeof target!=='string'||hash(source)!==sourceSHA||hash(target)!==targetSHA)return unknown;
  const k=key(source,target),rows=matches.get(k);
  if(occurs.get(norm(source))!==1||rows?.length!==1)return unknown;
  const row=rows[0],state=own(row,'state');
  if(!bad.has(state)||own(row,'source')!==source||own(row,'translation')!==target)return unknown;
  const placementFailureKind=kindFor(row,state),placementStyleDiagnostic=projectStyleDiagnostic(row,placementFailureKind,{edition,page,kind,ordinal,sourceSHA,targetSHA,sourceAnchorSHA,visualAnchorSHA});
  const placementFailureAnchor=placementFailureAnchorSHA({edition,page,kind,ordinal,sourceSHA,targetSHA,placementFailureKind,placementStyleDiagnostic});
  const rotated=projectRotatedDiagnostic(row,{edition,page,kind,ordinal,sourceSHA,targetSHA,sourceAnchorSHA,visualAnchorSHA,sourceGeometrySHA,placement,placementFailureKind,placementFailureAnchorSHA:placementFailureAnchor},sourceRotation);
  return {placementFailureKind,placementStyleDiagnostic,placementFailureAnchorSHA:placementFailureAnchor,...(rotated?{placementRotatedDiagnostic:rotated}:{})};
 };
}
