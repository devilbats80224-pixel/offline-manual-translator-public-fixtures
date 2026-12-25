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
function kindFor(row,state){
 if(state==='overflow')return 'fit-overflow';
 if(state==='image-overlap')return 'raster-overlap';
 if(state==='native-paper-safety-unplaced')return 'native-paper-safety-held';
 if(state==='manual-image-caption-unplaced')return 'manual-image-caption-held';
 if(state==='style-unresolved')return reasons.get(own(row,'reason'))??'unknown';
 if(state==='unsupported-layout'){
  const k=own(row,'kind');
  if(k==='public-primary-body-reading-only')return 'primary-reading-only';
  if(protectedKinds.has(k))return 'protected-adjacent-native-source';
  return unsupported.get(own(row,'reason'))??'unknown';
 }
 if(state==='image-caption-unplaced')return captionBlockers.get(own(row,'blocker'))??'image-caption-held';
 return 'unknown';
}
export function placementFailureAnchorSHA({edition,page,kind,ordinal,sourceSHA,targetSHA,placementFailureKind}){
 return hash(JSON.stringify(['actual-layout-unplaced-row-v1',edition,page,kind,ordinal,sourceSHA,targetSHA,placementFailureKind]));
}
function key(s,t){return JSON.stringify([norm(s),norm(t)]);}
export function placementFailureReader({layout,page,edition,body,ocr,omittedRows}){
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
 return ({placement,kind,ordinal,sourceSHA,targetSHA,source,target})=>{
  if(placement!=='actualUnplacedReport')return {placementFailureKind:null,placementFailureAnchorSHA:null};
  const unknown={placementFailureKind:'unknown',placementFailureAnchorSHA:null};
  if(!valid||typeof source!=='string'||typeof target!=='string'||hash(source)!==sourceSHA||hash(target)!==targetSHA)return unknown;
  const k=key(source,target),rows=matches.get(k);
  if(occurs.get(norm(source))!==1||rows?.length!==1)return unknown;
  const row=rows[0],state=own(row,'state');
  if(!bad.has(state)||own(row,'source')!==source||own(row,'translation')!==target)return unknown;
  const placementFailureKind=kindFor(row,state);
  return {placementFailureKind,placementFailureAnchorSHA:placementFailureAnchorSHA({edition,page,kind,ordinal,sourceSHA,targetSHA,placementFailureKind})};
 };
}
