import {createHash} from 'node:crypto';
// Browser-side observation, serialized by Playwright without closure or raw DOM output.
export function domWitness(mode='reading'){
 const saveActionability=(()=>{
  try{
   const matches=document.querySelectorAll('#save'),count=Math.min(2,matches.length);
   if(count!==1)return {count,connected:null,disabled:null,visible:null,viewport:'unknown',pointer:'unknown'};
   const e=matches[0],rect=e.getBoundingClientRect(),style=getComputedStyle(e);
   const connected=e.isConnected===true,disabled=e.disabled===true||e.matches(':disabled')||e.getAttribute('aria-disabled')==='true';
   const finite=[rect.left,rect.top,rect.right,rect.bottom,rect.width,rect.height,innerWidth,innerHeight].every(Number.isFinite);
   if(!finite)return {count,connected,disabled,visible:null,viewport:'unknown',pointer:'unknown'};
   const visible=connected&&style.display!=='none'&&!['hidden','collapse'].includes(style.visibility)&&rect.width>0&&rect.height>0;
   const left=Math.max(0,rect.left),top=Math.max(0,rect.top),right=Math.min(innerWidth,rect.right),bottom=Math.min(innerHeight,rect.bottom);
   const inside=right>left&&bottom>top,viewport=rect.width<=0||rect.height<=0?'zero':!inside?'outside':left===rect.left&&top===rect.top&&right===rect.right&&bottom===rect.bottom?'inside':'partial';
   const hit=visible&&inside?document.elementFromPoint((left+right)/2,(top+bottom)/2):null;
   const pointer=!visible||!inside?'unknown':!hit?'none':e===hit||e.contains(hit)?'self-or-descendant':'other';
   return {count,connected,disabled,visible,viewport,pointer};
  }catch{return null;}
 })();
 if(mode==='save-only')return saveActionability;
 const result={body:{},ocr:{},nativeParagraphs:{},nativeLogical:{},saveActionability};
 for(const [id,key] of [['results','body'],['ocr-results','ocr']]){
  for(const card of document.querySelectorAll('#'+id+' > section')){
   const title=card.querySelector('h3')?.textContent??'',m=title.match(/^PDF 第 (\d+) 頁(?:$| · 圖片辨識)/u);
   if(!m)continue;
   const p=Number(m[1]);if(p<1||p>120||Object.hasOwn(result[key],p))throw Error('duplicate page card');
   const s=card.querySelector('[data-side="source"]')?.textContent,t=card.querySelector('[data-side="translation"]')?.textContent;
   if(typeof s==='string'&&typeof t==='string'&&s.length<=1_000_000&&t.length<=1_000_000)result[key][p]={source:s.split('\n'),target:t.split('\n')};
   if(key==='body'){
    const groups=[];
    for(const node of card.querySelectorAll(':scope > aside[data-native-paragraph-observation]')){
     try{
      groups.push({members:JSON.parse(node.dataset.members),status:node.dataset.nativeParagraphObservation,source:node.querySelector(':scope > pre[data-native-paragraph-source]')?.textContent??null,target:node.querySelector(':scope > pre[data-native-paragraph-target]')?.textContent??null,...(node.dataset.nativeParagraphFailure!==undefined?{failure:JSON.parse(node.dataset.nativeParagraphFailure)}:{})});
     }catch{groups.push(null);}
    }
    const logical=card.querySelectorAll(':scope > aside[data-native-split-clip-source-only]');
    result.nativeLogical[p]=logical.length===0?{state:'not-rendered'}:logical.length!==1?{state:'ambiguous'}:{
     state:'rendered',
     source:logical[0].querySelector(':scope > pre[data-native-logical-source]')?.textContent??null,
     target:logical[0].querySelector(':scope > pre[data-native-logical-translation]')?.textContent??null
    };
    const attempts=[];
    for(const node of card.querySelectorAll(':scope > aside[data-native-logical-attempt]')){
     if(attempts.length>=2000){attempts.push(null);break;}
     const d=node.dataset,ordinal=Number(d.ordinal),page=Number(d.page),hex=x=>typeof x==='string'&&/^[a-f0-9]{64}$/u.test(x);
     const state=['source-not-admissible','source-context-held','active-override-or-source-conflict-held','active-owner-known-held','owner-reviewed','bundled-role-reviewed','provider-not-asked','provider-attempt-failed','draft-attempted-qa-reject','draft-retry-budget-held','draft-attempt-error','screened','whole-group-screened','whole-group-held'].includes(d.nativeLogicalAttempt)?d.nativeLogicalAttempt:null;
     if(!state||!Number.isSafeInteger(ordinal)||ordinal<0||String(ordinal)!==d.ordinal||page!==p||String(page)!==d.page||![d.edition,d.ownerSha,d.originalSourceSha,d.logicalSourceSha].every(hex)){attempts.push(null);continue;}
     attempts.push({state,edition:d.edition,page,ordinal,ownerSHA:d.ownerSha,originalSourceSHA:d.originalSourceSha,logicalSourceSHA:d.logicalSourceSha});
    }
    result.nativeLogical[p].attempts=attempts;
    // A reconstructed whole reading is displayed once separately from its
    // original physical rows. Capture it independently; never infer a row
    // target from the group text or the per-member placeholder.
    result.nativeLogical[p].adjacent=Array.from(card.querySelectorAll(':scope > aside[data-native-adjacent-logical-reading]')).slice(0,33).map(node=>{
     const visible=e=>{
      if(e?.isConnected!==true||!Array.from(e.getClientRects()).some(r=>[r.left,r.top,r.width,r.height].every(Number.isFinite)&&r.width>0&&r.height>0))return false;
      for(let x=e;x;x=x.parentElement){const style=getComputedStyle(x),opacity=Number(style.opacity);if(x.hidden||style.display==='none'||['hidden','collapse'].includes(style.visibility)||style.contentVisibility==='hidden'||!Number.isFinite(opacity)||opacity<=0)return false;}
      return true;
     };
     const pre=node.querySelectorAll(':scope > pre');return pre.length===2&&visible(node)&&visible(pre[0])&&visible(pre[1])?{target:pre[0].textContent,source:pre[1].textContent}:null;
    });
    const asides=card.querySelectorAll(':scope > aside[data-native-continued-paragraph-reading]');
    result.nativeParagraphs[p]={groups,visible:asides.length===1?{source:asides[0].querySelector('[data-native-group-source]')?.textContent,target:asides[0].querySelector('[data-native-group-translation]')?.textContent}:null};
   }
  }
 }
 try{
  const e=document.getElementById('progress');e?.dispatchEvent(new Event('paperflow-native-paragraph-observe'));
  result.liveNativeParagraphs=JSON.parse(e?.dataset.nativeParagraphObservation??'null');
 }catch{result.liveNativeParagraphs=null;}
 const bounded=v=>Number.isSafeInteger(Number(v))&&Number(v)>=0&&Number(v)<=100000?Number(v):null;
 const progress=document.getElementById('progress'),queue=document.querySelector('#queue .doc-tab[aria-pressed=true]')?.dataset;
 result.memoryHits=bounded(progress?.dataset.memoryHits);result.procedureHits=bounded(progress?.dataset.procedureHits);
 result.reviewedPack=['text','partial','miss','atlas'].includes(queue?.reviewedPackCheck)?queue.reviewedPackCheck:'unknown';
 result.inference=globalThis.__publisherInferenceWitness?.()??[];
 // No new page/worker action; take this optional passive snapshot only
 // from the already-current reading DOM. Unrecognized data is discarded.
 result.localBodyFailures=null;
 try{
  const exact=(x,keys)=>x&&Object.getPrototypeOf(x)===Object.prototype&&Reflect.ownKeys(x).length===keys.length&&keys.every(k=>Object.hasOwn(Object.getOwnPropertyDescriptor(x,k)??{},'value'));
  const hex=x=>typeof x==='string'&&/^[a-f0-9]{64}$/u.test(x);
  const issues=['draft-empty','draft-source-echo','draft-no-target-script','protected-anchor-unmatched','english-clause-left','changed-trademark','printed-numeric-order-screen','number-mismatch','number-unit-binding','printed-measurement-changed','missing-condition','missing-prohibition','printed-model-prose-echo','data-intent-unverified','whole-source-instruction-unverified','whole-source-group-unproved','marian-input-token-limit','marian-output-token-limit','source-context-conflict','inconsistent-procedure-source','natural-reading-screen-rejected','native-continued-paragraph-reading-only','other'];
  const stages=['natural-primary','primary','protected-primary','anchor-retry','compact-retry'];
  const details=['firstModelRoute','firstModelSubtype','terminalSubtype'],routes=['direct','rule-lead','figure-follow','caption-body','sentence-retry','instruction-retry'];
  const subtypes=['marker-missing','marker-duplicate','marker-foreign','marker-malformed','marker-restore-refused','marker-no-target-script','unexpected-marker','repeated-output','natural-align-unmatched'];
  const subtype=(issue,value)=>value===null||issue==='protected-anchor-unmatched'&&subtypes.includes(value);
  const validDetails=r=>r.firstModelStage===null?r.firstModelRoute===null&&r.firstModelSubtype===null&&subtype(r.terminalIssue,r.terminalSubtype):routes.includes(r.firstModelRoute)&&subtype(r.firstModelIssue,r.firstModelSubtype)&&subtype(r.terminalIssue,r.terminalSubtype);
  const read=Object.getOwnPropertyDescriptor(globalThis,'__readLocalBodyFailureRows')?.value;
  const v=typeof read==='function'?read():null,keys=['page','ordinal','sourceSHA','targetSHA','geometrySHA','firstModelStage','firstModelIssue','terminalIssue'];
  if(exact(v,['schema','edition','rows'])&&v.schema==='local-native-body-failure-v1'&&hex(v.edition)&&Array.isArray(v.rows)&&v.rows.length<=4096&&Reflect.ownKeys(v.rows).length===v.rows.length+1){
   const rows=[];let valid=true;const seen=new Set();
   for(let i=0;i<v.rows.length;i++){
    const d=Object.getOwnPropertyDescriptor(v.rows,String(i)),r=d?.value;
    const detailed=!!r&&details.some(k=>Object.hasOwn(r,k)),rowKeys=detailed?[...keys,...details]:keys;
    if(!exact(r,rowKeys)||(detailed&&!validDetails(r))||!Number.isSafeInteger(r.page)||r.page<1||r.page>120||!Number.isSafeInteger(r.ordinal)||r.ordinal<1||r.ordinal>4096||![r.sourceSHA,r.targetSHA,r.geometrySHA].every(hex)||!issues.includes(r.terminalIssue)||
      !(r.firstModelStage===null&&r.firstModelIssue===null||stages.includes(r.firstModelStage)&&issues.includes(r.firstModelIssue))||seen.has(r.page+':'+r.ordinal)){valid=false;break;}
    seen.add(r.page+':'+r.ordinal);rows.push(Object.fromEntries(rowKeys.map(k=>[k,r[k]])));
   }
   if(valid)result.localBodyFailures={schema:v.schema,edition:v.edition,rows};
  }
 }catch{}
 return result;
}

// Node-side independent source reproof. Browser observation is never a
// source anchor by itself; only exact body and native occurrence identities
// are admitted, with no semantic/paint/learning authority.
const localIssues=new Set(['draft-empty','draft-source-echo','draft-no-target-script','protected-anchor-unmatched','english-clause-left','changed-trademark','printed-numeric-order-screen','number-mismatch','number-unit-binding','printed-measurement-changed','missing-condition','missing-prohibition','printed-model-prose-echo','data-intent-unverified','whole-source-instruction-unverified','whole-source-group-unproved','marian-input-token-limit','marian-output-token-limit','source-context-conflict','inconsistent-procedure-source','natural-reading-screen-rejected','native-continued-paragraph-reading-only','other']);
const localStages=new Set(['natural-primary','primary','protected-primary','anchor-retry','compact-retry']);
const localKeys=['page','ordinal','sourceSHA','targetSHA','geometrySHA','firstModelStage','firstModelIssue','terminalIssue'];
const localDetailKeys=['firstModelRoute','firstModelSubtype','terminalSubtype'];
const localRoutes=new Set(['direct','rule-lead','figure-follow','caption-body','sentence-retry','instruction-retry']);
const localSubtypes=new Set(['marker-missing','marker-duplicate','marker-foreign','marker-malformed','marker-restore-refused','marker-no-target-script','unexpected-marker','repeated-output','natural-align-unmatched']);
const localSubtype=(issue,subtype)=>subtype===null||issue==='protected-anchor-unmatched'&&localSubtypes.has(subtype);
const localDetails=r=>r.firstModelStage===null?r.firstModelRoute===null&&r.firstModelSubtype===null&&localSubtype(r.terminalIssue,r.terminalSubtype):localRoutes.has(r.firstModelRoute)&&localSubtype(r.firstModelIssue,r.firstModelSubtype)&&localSubtype(r.terminalIssue,r.terminalSubtype);
const exactLocal=(v,keys)=>v&&Object.getPrototypeOf(v)===Object.prototype&&Reflect.ownKeys(v).length===keys.length&&keys.every(k=>Object.hasOwn(Object.getOwnPropertyDescriptor(v,k)??{},'value'));
const localHex=x=>typeof x==='string'&&/^[a-f0-9]{64}$/u.test(x);
const localDense=x=>Array.isArray(x)&&x.length<=4096&&Reflect.ownKeys(x).length===x.length+1&&Array.from({length:x.length},(_,i)=>Object.hasOwn(Object.getOwnPropertyDescriptor(x,String(i))??{},'value')).every(Boolean);
const localRow=(r,extra=[])=>{const detailed=!!r&&localDetailKeys.some(k=>Object.hasOwn(r,k));return exactLocal(r,[...localKeys,...extra,...(detailed?localDetailKeys:[])])&&(!detailed||localDetails(r))&&Number.isSafeInteger(r.page)&&r.page>=1&&r.page<=120&&Number.isSafeInteger(r.ordinal)&&r.ordinal>=1&&r.ordinal<=4096&&[r.sourceSHA,r.targetSHA,r.geometrySHA].every(localHex)&&localIssues.has(r.terminalIssue)&&(r.firstModelStage===null&&r.firstModelIssue===null||localStages.has(r.firstModelStage)&&localIssues.has(r.firstModelIssue));};
const localSHA=s=>typeof s==='string'&&s.length<=65536?createHash('sha256').update(s).digest('hex'):null;
const localRole=r=>['native-extraction-source-items-only','native-oriented-extraction-source-items-only'].includes(r);
function boundBodyFailureRow(r,pages,edition){
 const p=pages[r.page-1];if(p?.page!==r.page||p.edition!==edition||!localHex(p.sourceNativeSHA)||!localHex(p.sourceGeometrySHA)||!Array.isArray(p.rows))return null;
 const matches=p.rows.filter(x=>x.kind==='body'&&x.ordinal===r.ordinal);if(matches.length!==1||matches[0].sourceSHA!==r.sourceSHA||matches[0].targetSHA!==r.targetSHA)return null;
 return p;
}
export function projectLocalBodyFailureRows({edition,sourcePages,body,pages,ownershipForPage,observed}={}){
 try{
  if(!localHex(edition)||!exactLocal(observed,['schema','edition','rows'])||observed.schema!=='local-native-body-failure-v1'||observed.edition!==edition||!localDense(observed.rows)||typeof ownershipForPage!=='function')return null;
  const seen=new Set(),owners=new Map(),rows=[];
  for(const r of observed.rows){
   if(!localRow(r)||seen.has(r.page+':'+r.ordinal))return null;seen.add(r.page+':'+r.ordinal);
   const p=boundBodyFailureRow(r,pages,edition),section=sourcePages[r.page-1]?.sourceSection,b=body[r.page],u=section?.units?.[r.ordinal-1];
   if(!p||section?.p!==r.page||b?.source?.[r.ordinal-1]!==u?.orig||u?.orig!==u?.text||localSHA(u?.orig)!==r.sourceSHA||localSHA(b?.target?.[r.ordinal-1])!==r.targetSHA)return null;
   if(!owners.has(r.page))owners.set(r.page,ownershipForPage(section));
   const g=owners.get(r.page)?.rows?.[r.ordinal-1];
   if(!g||g.ordinal!==r.ordinal-1||!localRole(g.role)||g.sourceSHA!==r.sourceSHA||g.geometrySHA!==r.geometrySHA)return null;
   rows.push({...r,sourceNativeSHA:p.sourceNativeSHA,sourceGeometrySHA:p.sourceGeometrySHA,ownerKind:g.role});
  }
  return {schema:'source-bound-local-body-failure-v1',edition,rows,sourceOnly:true,semanticAcceptance:'unknown',paintAuthority:false,automaticPromotion:false};
 }catch{return null;}
}
export function validateLocalBodyFailureRows(e,d){
 try{
  if(!exactLocal(e,['schema','edition','rows','sourceOnly','semanticAcceptance','paintAuthority','automaticPromotion'])||e.schema!=='source-bound-local-body-failure-v1'||e.edition!==d.sourceSha||!localHex(e.edition)||!localDense(e.rows)||e.sourceOnly!==true||e.semanticAcceptance!=='unknown'||e.paintAuthority!==false||e.automaticPromotion!==false)return false;
  const seen=new Set();
  return e.rows.every(r=>{if(!localRow(r,['sourceNativeSHA','sourceGeometrySHA','ownerKind'])||seen.has(r.page+':'+r.ordinal)||!localRole(r.ownerKind))return false;seen.add(r.page+':'+r.ordinal);const p=boundBodyFailureRow(r,d.pagesObserved,e.edition);return !!p&&p.sourceNativeSHA===r.sourceNativeSHA&&p.sourceGeometrySHA===r.sourceGeometrySHA;});
 }catch{return false;}
}
