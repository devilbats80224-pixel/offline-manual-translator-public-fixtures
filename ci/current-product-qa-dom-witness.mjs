import {createHash} from 'node:crypto';
// Browser-side observation, serialized by Playwright without closure or raw DOM output.
export function domWitness(mode='reading'){
 const scoped=mode&&typeof mode==='object'&&Object.keys(mode).sort().join('|')==='edition|page'&&typeof mode.edition==='string'&&/^[a-f0-9]{64}$/u.test(mode.edition)&&Number.isSafeInteger(mode.page)&&mode.page>=1&&mode.page<=120?mode:null;
 if(typeof mode==='object'&&!scoped)throw Error('selected-native-main-scope');
 const saveActionability=scoped?null:(()=>{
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
   const p=Number(m[1]);if(scoped&&p!==scoped.page)continue;if(p<1||p>120||Object.hasOwn(result[key],p))throw Error('duplicate page card');
   const s=card.querySelector('[data-side="source"]')?.textContent,translation=card.querySelector('[data-side="translation"]'),t=translation?.textContent;
   let projection=null;
   const names=['nativeBodyResults','nativeBodyProjectedResults','nativeBodyGroups'],wire=names.map(k=>translation?.dataset?.[k]);
   const crossWire=translation?.dataset?.nativeCrossPageGroups,splitWire=translation?.dataset?.nativeBodySplitGroups;
   if(wire.some(v=>v!==undefined)||crossWire!==undefined||splitWire!==undefined){
    // The projected text is the visible main reading, not per-owner output.
    // Preserve the original raw target array and validate every display slot.
    if(key!=='body'||wire.some(v=>typeof v!=='string'||v.length>1_000_000)||typeof s!=='string'||s.length>1_000_000||typeof t!=='string'||t.length>1_000_000)throw Error('invalid native body projection');
    const [raw,projected,groups]=wire.map(JSON.parse),source=s.split('\n');
    const cross=crossWire===undefined?[]:typeof crossWire==='string'&&crossWire.length<=10000?JSON.parse(crossWire):null;
    if(!Array.isArray(cross)||cross.length>1||crossWire!==undefined&&cross.length!==1)throw Error('invalid cross-page projection');
    const split=splitWire===undefined?[]:typeof splitWire==='string'&&splitWire.length<=1_000_000?JSON.parse(splitWire):null;
    if(!Array.isArray(split)||split.length>1500||splitWire!==undefined&&!split.length)throw Error('invalid damaged logical projection');
    const denseStrings=v=>Array.isArray(v)&&v.length===source.length&&v.length<=20000&&v.every(x=>typeof x==='string'&&x.length<=20000);
    if(!denseStrings(raw)||!denseStrings(projected)||!Array.isArray(groups)||!groups.length&&!cross.length&&!split.length||groups.length>2000||projected.join('\n')!==t)throw Error('invalid native body projection');
    const seen=new Set(),hex=x=>typeof x==='string'&&/^[a-f0-9]{64}$/u.test(x);
    let last=0;
    for(const g of groups){
     const typed=['closedFragmentRole','singleMemberMainRole','priorReviewedParagraphRole'].filter(k=>g&&Object.hasOwn(g,k));
     if(!g||typed.length>1||Object.keys(g).length!==3+typed.length||!hex(g.sourceSHA)||!hex(g.targetSHA)||!Array.isArray(g.members)||
        (typed[0]==='singleMemberMainRole'?!(g.members.length===1&&['closed-paragraph-v1','closed-standalone-v1','numbered-complete-v1','numbered-colon-v1','numbered-batch-field-v1','reviewed-native-singleton-v1','reviewed-typed-label-v1'].includes(g.singleMemberMainRole)):
         typed[0]==='priorReviewedParagraphRole'?!(g.priorReviewedParagraphRole==='reviewed-native-paragraph-v1'&&g.members.length>=2&&g.members.length<=4):
         typed[0]==='closedFragmentRole'?!(g.closedFragmentRole==='duration-label-v1'&&g.members.length===3&&g.sourceSHA==='db98199da8c2c3117e3ae156af27980001427025a3bfc19294775dede7a03ce6'&&g.targetSHA==='f98107532e7d1d6465d3537cf1b918e2d2f8ae8968637bd760af178b55549cd9'&&p===1&&g.members[0]?.ordinal===18||g.closedFragmentRole==='raised-degree-procedure-v1'&&g.members.length===5&&g.sourceSHA==='22623f38ad925d8f019cd76221c054e1f577ed335683721c3be3b1c3bb5a814b'&&g.targetSHA==='8cfb5ce7b339e04d83531b854769a2551215631c45c28cc13b23a489c079f592'&&p===1&&g.members[0]?.ordinal===10||g.closedFragmentRole==='raised-celsius-native-v1'&&(p===2&&g.members.length===3&&g.members[0]?.ordinal===8&&g.sourceSHA==='e80cb169631ad815f19898bce54dcee39c46a4dd334ef503032b63597e96cbc9'&&g.targetSHA==='548d4f60647554dc09930e92d96dd4c8bf7e15c3d1194d3841fa40ecbd7c70c1'||p===5&&g.members.length===4&&g.members[0]?.ordinal===15&&g.sourceSHA==='af515f0b4db8d1e906a13cdb1ab895135f4cccf42c2433d1f061c4cec3b24e8d'&&g.targetSHA==='6e3dded45458c89b5f4275d810931547ff2c5424600ed25ef7cd6a2121cda547')):g.members.length<2||g.members.length>4))throw Error('invalid projected group');
     for(const [i,m] of g.members.entries()){
      if(!m||Object.keys(m).length!==2||m.page!==p||!Number.isSafeInteger(m.ordinal)||m.ordinal<1||m.ordinal>source.length||seen.has(m.ordinal)||m.ordinal<=last||i&&m.ordinal!==g.members[i-1].ordinal+1)throw Error('invalid projected owner');
      const n=m.ordinal-1;
      if(!source[n].trim()||raw[n]!==source[n]||(!i?(!projected[n].trim()||!/\p{Script=Han}/u.test(projected[n])||projected[n]===raw[n]):projected[n]!==''))throw Error('invalid projected owner reading');
      seen.add(m.ordinal);last=m.ordinal;
     }
    }
    for(const g of cross){
     if(!g||Object.keys(g).length!==4||!hex(g.sourceSHA)||!hex(g.targetSHA)||!['first','continuation'].includes(g.side)||!Array.isArray(g.members)||g.members.length!==2||g.members.some(m=>!m||Object.keys(m).length!==2||!Number.isSafeInteger(m.page)||m.page<1||m.page>120||!Number.isSafeInteger(m.ordinal)||m.ordinal<1)||g.members[1].page!==g.members[0].page+1||g.members[1].ordinal!==1)throw Error('invalid cross-page marker');
     const first=g.side==='first',m=g.members[first?0:1],n=m.ordinal-1;
     if(m.page!==p||first&&m.ordinal!==source.length||seen.has(m.ordinal)||!source[n]?.trim()||raw[n]!==source[n]||(first?(!projected[n]?.trim()||!/\p{Script=Han}/u.test(projected[n])||projected[n]===raw[n]):projected[n]!==''))throw Error('invalid cross-page owner');
     if(card.querySelectorAll(':scope > aside[data-reviewed-cross-page-reading]').length)throw Error('duplicate cross-page reading');
     seen.add(m.ordinal);
    }
    for(const g of split){
     if(!g||Object.keys(g).length!==4||g.kind!=='reviewed-damaged-logical-reading'||!hex(g.sourceSHA)||!hex(g.targetSHA)||!Array.isArray(g.members)||g.members.length<1||g.members.length>3||!g.members.some(m=>m?.originalSourceSHA!==m?.logicalSourceSHA))throw Error('invalid damaged group');
     for(const [i,m] of g.members.entries()){
      if(!m||Object.keys(m).length!==4||m.page!==p||!hex(m.originalSourceSHA)||!hex(m.logicalSourceSHA)||!Number.isSafeInteger(m.ordinal)||m.ordinal<1||m.ordinal>source.length||seen.has(m.ordinal)||i&&m.ordinal!==g.members[i-1].ordinal+1)throw Error('invalid damaged owner');
      const n=m.ordinal-1;if(!source[n].trim()||raw[n]!==source[n]||(!i?(!projected[n].trim()||!/\p{Script=Han}/u.test(projected[n])||projected[n]===raw[n]):projected[n]!==''))throw Error('invalid damaged owner reading');
      seen.add(m.ordinal);
     }
    }
    if(raw.some((v,i)=>!seen.has(i+1)&&projected[i]!==v))throw Error('foreign projected row');
    projection={results:projected,groups,...(cross.length?{cross}:{}),...(split.length?{split}:{})};
    result.body[p]={source,target:raw,projection};
   }else if(typeof s==='string'&&typeof t==='string'&&s.length<=1_000_000&&t.length<=1_000_000)result[key][p]={source:s.split('\n'),target:t.split('\n')};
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
    const asideVisible=asides.length===1?{source:asides[0].querySelector('[data-native-group-source]')?.textContent,target:asides[0].querySelector('[data-native-group-translation]')?.textContent}:null;
    let visible=asideVisible;
    const singletonAsides=card.querySelectorAll(':scope > aside[data-reviewed-native-singleton-reading]');
    const singletonVisible=singletonAsides.length===1?{source:singletonAsides[0].querySelector('[data-native-group-source]')?.textContent,target:singletonAsides[0].querySelector('[data-native-group-translation]')?.textContent}:null;
    if(projection||singletonAsides.length){
     const eq=(a,b)=>JSON.stringify(a)===JSON.stringify(b),screened=groups.filter(g=>g?.status==='whole-reading-screened');
     for(const g of projection?.groups??[]){
      const match=screened.filter(x=>eq(x.members,g.members));
      if(match.length!==1||match[0].source!==g.members.map(m=>result.body[p].source[m.ordinal-1]).join(' ')||match[0].target!==projection.results[g.members[0].ordinal-1])throw Error('unbound projected group');
     }
     const remainder=screened.filter(x=>!(projection?.groups??[]).some(g=>eq(g.members,x.members)));
     if(singletonAsides.length>1)throw Error('ambiguous singleton side reading');
     let singleSide=[];
     if(singletonVisible){
      const candidates=remainder.filter(x=>x.members.length===1),matches=[];
      // The side view is exact ordered source/target, never a projected copy.
      // Match a unique contiguous run of the surviving singleton observations.
      if(candidates.length>2000)throw Error('too many singleton side candidates');
      if(typeof singletonVisible.source!=='string'||typeof singletonVisible.target!=='string'||singletonVisible.source.length>1_000_000||singletonVisible.target.length>1_000_000)throw Error('invalid singleton side reading');
      for(let first=0;first<candidates.length;first++){
       let so=0,to=0;
       for(let j=first;j<candidates.length;j++){
        if(j>first&&(singletonVisible.source[so++]!=='\n'||singletonVisible.target[to++]!=='\n'))break;
        const x=candidates[j];if(typeof x.source!=='string'||typeof x.target!=='string'||!x.source||!x.target||!singletonVisible.source.startsWith(x.source,so)||!singletonVisible.target.startsWith(x.target,to))break;
        so+=x.source.length;to+=x.target.length;
        if(so===singletonVisible.source.length&&to===singletonVisible.target.length){matches.push(candidates.slice(first,j+1));break;}
       }
       if(matches.length>1)throw Error('ambiguous singleton side reading');
      }
      if(matches.length!==1)throw Error('duplicate or unbound singleton side reading');singleSide=matches[0];
     }
     const continuedRemainder=remainder.filter(x=>!singleSide.includes(x));
     if(continuedRemainder.length?(asides.length!==1||asideVisible.source!==continuedRemainder.map(x=>x.source).join('\n')||asideVisible.target!==continuedRemainder.map(x=>x.target).join('\n')):asides.length!==0)throw Error('ambiguous supplemental group');
     // Compose the same visible group observation without duplicating target
     // text in the UI. The raw target array stays unchanged for placement.
     visible=screened.length?{source:screened.map(x=>x.source).join('\n'),target:screened.map(x=>x.target).join('\n')}:null;
    }
    result.nativeParagraphs[p]={groups,visible};
   }
  }
 }
 if(scoped){
  // Same selected DOM and independent live group proof, without scanning
  // unrelated emitted page graphs in the interactive selected-frame task.
  // Cross-page main projections require both paired page cards; hold them
  // here, rather than silently treating half a cross-page reading as whole.
  const e=document.getElementById('progress');if(e)delete e.dataset.nativeSelectedMainObservation;e?.dispatchEvent(new CustomEvent('paperflow-native-selected-main-observe',{detail:{edition:scoped.edition,page:scoped.page}}));
  const r=JSON.parse(e?.dataset.nativeSelectedMainObservation??'null');
  if(!result.body[scoped.page]||!r||Object.keys(r).sort().join('|')!=='cross|edition|page|paragraphs|schema|split'||r.schema!=='current-selected-native-main-observation-v1'||r.edition!==scoped.edition||r.page!==scoped.page||!Array.isArray(r.paragraphs)||!Array.isArray(r.cross)||r.cross.length||result.body[scoped.page].projection?.cross?.length||!Array.isArray(r.split))throw Error('selected-native-main-held');
  result.liveNativeParagraphs=r.paragraphs;result.liveNativeCrossMain=r.cross;result.liveNativeSplitMain=r.split;
  return result;
 }
 try{
  const e=document.getElementById('progress');e?.dispatchEvent(new Event('paperflow-native-paragraph-observe'));
  result.liveNativeParagraphs=JSON.parse(e?.dataset.nativeParagraphObservation??'null');
 }catch{result.liveNativeParagraphs=null;}
 try{
  const e=document.getElementById('progress');e?.dispatchEvent(new Event('paperflow-native-cross-main-observe'));
  result.liveNativeCrossMain=JSON.parse(e?.dataset.nativeCrossMainObservation??'null');
 }catch{result.liveNativeCrossMain=null;}
 try{
  const e=document.getElementById('progress');e?.dispatchEvent(new Event('paperflow-native-split-main-observe'));
  result.liveNativeSplitMain=JSON.parse(e?.dataset.nativeSplitMainObservation??'null');
 }catch{result.liveNativeSplitMain=null;}
 const bounded=v=>Number.isSafeInteger(Number(v))&&Number(v)>=0&&Number(v)<=100000?Number(v):null;
 const progress=document.getElementById('progress'),queue=document.querySelector('#queue .doc-tab[aria-pressed=true]')?.dataset;
 result.memoryHits=bounded(progress?.dataset.memoryHits);result.procedureHits=bounded(progress?.dataset.procedureHits);
 result.reviewedPack=['text','partial','miss','atlas'].includes(queue?.reviewedPackCheck)?queue.reviewedPackCheck:'unknown';
 result.inference=globalThis.__publisherInferenceWitness?.()??[];
 // The opt-in selected-material run reads this existing in-memory counter
 // at the already-required terminal DOM snapshot, not another task/poll.
 if(globalThis.__observeLocalModelRequests===true){
  result.localModelRequests=null;
  try{
   const read=Object.getOwnPropertyDescriptor(globalThis,'__readLocalModelRequests')?.value,v=typeof read==='function'?read():null;
   const own=(x,k)=>Object.getOwnPropertyDescriptor(x??{},k)?.value;
   const fields=['workerRequests','nativeAlternateRequests','localFallbackRequests','unknownProvenance','unboundSourceRequests','untrackedRequests','duplicateInputRequests','sameCapturedContextDuplicates','sameSourceContextDuplicates','sameReasonSourceContextDuplicates','differentCapturedContextOnly','sourceGroups','rawFigureMemoHits','rawFigureMemoStores'];
   const areas=['body','body-conflict','figure','figure-uncertain','figure-conflict','region','restore','late-retry','health','other'],reasons=['primary','compact-retry','case-retry','anchor-retry','sentence-retry','instruction-retry','native-alternate','health','other'];
   const numeric=n=>Number.isSafeInteger(n)&&n>=0,counts={};
   for(const k of fields){const n=own(v,k);if(!numeric(n))throw Error('counter-held');counts[k]=n;}
   for(const [k,allowed] of [['areas',areas],['reasons',reasons],['nativeAreas',areas],['localFallbackAreas',areas]]){
    const x=own(v,k);if(!x||Object.getPrototypeOf(x)!==Object.prototype||Reflect.ownKeys(x).some(a=>!allowed.includes(a)||!numeric(own(x,a))))throw Error('counter-held');
    counts[k]=Object.fromEntries(Object.keys(x).map(a=>[a,own(x,a)]));
   }
   result.localModelRequests=counts;
  }catch{}
 }
 // No new page/worker action; take this optional passive snapshot only
 // from the already-current reading DOM. Unrecognized data is discarded.
 result.localBodyFailures=null;
 try{
  const exact=(x,keys)=>x&&Object.getPrototypeOf(x)===Object.prototype&&Reflect.ownKeys(x).length===keys.length&&keys.every(k=>Object.hasOwn(Object.getOwnPropertyDescriptor(x,k)??{},'value'));
  const hex=x=>typeof x==='string'&&/^[a-f0-9]{64}$/u.test(x);
  const issues=['draft-empty','draft-source-echo','draft-no-target-script','protected-anchor-unmatched','english-clause-left','changed-trademark','printed-numeric-order-screen','number-mismatch','number-unit-binding','printed-measurement-changed','missing-condition','missing-prohibition','printed-model-prose-echo','data-intent-unverified','whole-source-instruction-unverified','whole-source-group-unproved','marian-input-token-limit','marian-output-token-limit','mozilla-empty-target','source-context-conflict','inconsistent-procedure-source','natural-reading-screen-rejected','native-continued-paragraph-reading-only','other'];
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

// The browser observation is data, not authority; recheck exact hashes and
// contemporaneous observation before accepting the raw body pair at all.
export function validateNativeBodyProjectionWitness(witness){
 try{
  const sha=x=>createHash('sha256').update(x).digest('hex'),eq=(a,b)=>JSON.stringify(a)===JSON.stringify(b),hex=x=>typeof x==='string'&&/^[a-f0-9]{64}$/u.test(x);
  for(const [key,pair] of Object.entries(witness?.body??{})){
   if(!Object.hasOwn(pair,'projection'))continue;
   const page=Number(key),{source,target,projection}=pair,groups=projection?.groups,rows=projection?.results,local=witness.nativeParagraphs?.[page]?.groups,live=witness.liveNativeParagraphs;
   if(!Number.isSafeInteger(page)||page<1||page>120||!Array.isArray(source)||!Array.isArray(target)||!Array.isArray(rows)||source.length!==target.length||source.length!==rows.length||[...source,...target,...rows].some(x=>typeof x!=='string')||!Array.isArray(groups)||!groups.length&&!projection.cross?.length&&!projection.split?.length||!Array.isArray(local)||!Array.isArray(live))return false;
   const seen=new Set();let last=0;
   for(const g of groups){
    const typed=['closedFragmentRole','singleMemberMainRole','priorReviewedParagraphRole'].filter(k=>g&&Object.hasOwn(g,k));
     if(!g||typed.length>1||Object.keys(g).length!==3+typed.length||!hex(g.sourceSHA)||!hex(g.targetSHA)||!Array.isArray(g.members)||
        (typed[0]==='singleMemberMainRole'?!(g.members.length===1&&['closed-paragraph-v1','closed-standalone-v1','numbered-complete-v1','numbered-colon-v1','numbered-batch-field-v1','reviewed-native-singleton-v1','reviewed-typed-label-v1'].includes(g.singleMemberMainRole)):
         typed[0]==='priorReviewedParagraphRole'?!(g.priorReviewedParagraphRole==='reviewed-native-paragraph-v1'&&g.members.length>=2&&g.members.length<=4):
         typed[0]==='closedFragmentRole'?!(g.closedFragmentRole==='duration-label-v1'&&g.members.length===3&&g.sourceSHA==='db98199da8c2c3117e3ae156af27980001427025a3bfc19294775dede7a03ce6'&&g.targetSHA==='f98107532e7d1d6465d3537cf1b918e2d2f8ae8968637bd760af178b55549cd9'&&page===1&&g.members[0]?.ordinal===18||g.closedFragmentRole==='raised-degree-procedure-v1'&&g.members.length===5&&g.sourceSHA==='22623f38ad925d8f019cd76221c054e1f577ed335683721c3be3b1c3bb5a814b'&&g.targetSHA==='8cfb5ce7b339e04d83531b854769a2551215631c45c28cc13b23a489c079f592'&&page===1&&g.members[0]?.ordinal===10||g.closedFragmentRole==='raised-celsius-native-v1'&&(page===2&&g.members.length===3&&g.members[0]?.ordinal===8&&g.sourceSHA==='e80cb169631ad815f19898bce54dcee39c46a4dd334ef503032b63597e96cbc9'&&g.targetSHA==='548d4f60647554dc09930e92d96dd4c8bf7e15c3d1194d3841fa40ecbd7c70c1'||page===5&&g.members.length===4&&g.members[0]?.ordinal===15&&g.sourceSHA==='af515f0b4db8d1e906a13cdb1ab895135f4cccf42c2433d1f061c4cec3b24e8d'&&g.targetSHA==='6e3dded45458c89b5f4275d810931547ff2c5424600ed25ef7cd6a2121cda547')):g.members.length<2||g.members.length>4))return false;
    for(const [i,m] of g.members.entries()){
     if(!m||Object.keys(m).length!==2||m.page!==page||!Number.isSafeInteger(m.ordinal)||m.ordinal<=last||m.ordinal>source.length||seen.has(m.ordinal)||i&&m.ordinal!==g.members[i-1].ordinal+1)return false;
     const n=m.ordinal-1;if(!source[n].trim()||target[n]!==source[n]||(!i?(!rows[n].trim()||!/\p{Script=Han}/u.test(rows[n])||rows[n]===target[n]):rows[n]!==''))return false;
     seen.add(m.ordinal);last=m.ordinal;
    }
    const sourceText=g.members.map(m=>source[m.ordinal-1]).join(' '),targetText=rows[g.members[0].ordinal-1],matches=local.filter(x=>eq(x?.members,g.members)),now=live.filter(x=>eq(x?.members,g.members));
    if(sha(sourceText)!==g.sourceSHA||sha(targetText)!==g.targetSHA||matches.length!==1||now.length!==1||!eq(matches[0],now[0])||matches[0].status!=='whole-reading-screened'||matches[0].source!==sourceText||matches[0].target!==targetText||Object.hasOwn(matches[0],'failure'))return false;
   }
   if(Object.hasOwn(projection,'cross')){
    if(!Array.isArray(projection.cross)||projection.cross.length!==1)return false;
    const g=projection.cross[0];if(!g||Object.keys(g).length!==4||!hex(g.sourceSHA)||!hex(g.targetSHA)||!['first','continuation'].includes(g.side)||!Array.isArray(g.members)||g.members.length!==2||g.members.some(m=>!m||Object.keys(m).length!==2||!Number.isSafeInteger(m.page)||m.page<1||m.page>120||!Number.isSafeInteger(m.ordinal)||m.ordinal<1)||g.members[1].page!==g.members[0].page+1||g.members[1].ordinal!==1)return false;
    const first=g.side==='first',m=g.members[first?0:1],n=m.ordinal-1;
    if(m.page!==page||first&&m.ordinal!==source.length||seen.has(m.ordinal)||!source[n]?.trim()||target[n]!==source[n]||(first?(!rows[n]?.trim()||!/\p{Script=Han}/u.test(rows[n])||rows[n]===target[n]):rows[n]!==''))return false;
    seen.add(m.ordinal);
   }
   if(Object.hasOwn(projection,'split')){
    if(!Array.isArray(projection.split)||!projection.split.length||projection.split.length>1500)return false;
    for(const g of projection.split){
     if(!g||Object.keys(g).length!==4||g.kind!=='reviewed-damaged-logical-reading'||!hex(g.sourceSHA)||!hex(g.targetSHA)||!Array.isArray(g.members)||g.members.length<1||g.members.length>3||!g.members.some(m=>m?.originalSourceSHA!==m?.logicalSourceSHA))return false;
     for(const [i,m] of g.members.entries()){
      if(!m||Object.keys(m).length!==4||m.page!==page||!hex(m.originalSourceSHA)||!hex(m.logicalSourceSHA)||!Number.isSafeInteger(m.ordinal)||m.ordinal<1||m.ordinal>source.length||seen.has(m.ordinal)||i&&m.ordinal!==g.members[i-1].ordinal+1)return false;
      const n=m.ordinal-1;if(!source[n].trim()||sha(source[n])!==m.originalSourceSHA||target[n]!==source[n]||(!i?(!rows[n].trim()||!/\p{Script=Han}/u.test(rows[n])||rows[n]===target[n]):rows[n]!==''))return false;
      seen.add(m.ordinal);
     }
     if(sha(rows[g.members[0].ordinal-1])!==g.targetSHA||g.members.length===1&&g.members[0].logicalSourceSHA!==g.sourceSHA)return false;
    }
   }
   if(target.some((v,i)=>!seen.has(i+1)&&rows[i]!==v))return false;
  }
  return collectNativeCrossMainWitness(witness)!==null&&collectNativeSplitMainWitness(witness)!==null;
 }catch{return false;}
}

// Both page markers and a live private source projection observation must
// agree. This is display evidence only; raw native target rows are untouched.
export function collectNativeCrossMainWitness(witness){
 try{
  const eq=(a,b)=>JSON.stringify(a)===JSON.stringify(b),sha=x=>createHash('sha256').update(x).digest('hex'),pairs=[],all=[];
  for(const [page,pair] of Object.entries(witness?.body??{}))for(const g of pair.projection?.cross??[]){
   if(!g||Object.keys(g).length!==4||!['first','continuation'].includes(g.side)||g.members?.length!==2)return null;
   all.push({page:Number(page),marker:g});
   if(g.side!=='first')continue;
   const [l,r]=g.members,left=witness.body[l.page],right=witness.body[r.page];
   const mate=right?.projection?.cross?.[0],canonical={members:g.members,sourceSHA:g.sourceSHA,targetSHA:g.targetSHA};
   if(Number(page)!==l.page||r.page!==l.page+1||l.ordinal!==left?.source?.length||r.ordinal!==1||!mate||!eq(mate,{...canonical,side:'continuation'})||left.target[l.ordinal-1]!==left.source[l.ordinal-1]||right.target[0]!==right.source[0]||right.projection.results[0]!=='')return null;
   const source=left.source[l.ordinal-1]+' '+right.source[0],target=left.projection.results[l.ordinal-1];
   if(sha(source)!==g.sourceSHA||sha(target)!==g.targetSHA||pairs.some(x=>eq(x.members,g.members)))return null;
   pairs.push(canonical);
  }
  const live=witness.liveNativeCrossMain;
  if(!pairs.length)return all.length||Array.isArray(live)&&live.length?null:[];
  if(all.length!==pairs.length*2||!Array.isArray(live)||live.length!==pairs.length||pairs.some(p=>live.filter(q=>eq(q,p)).length!==1))return null;
  return pairs;
 }catch{return null;}
}

// The passive branded live source/target marker must accompany each actual
// visible split group. Original and corrected SHAs are not interchangeable.
export function collectNativeSplitMainWitness(witness){
 try{
  const groups=Object.values(witness?.body??{}).flatMap(p=>p.projection?.split??[]),live=witness.liveNativeSplitMain,eq=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
  if(!groups.length)return live==null||Array.isArray(live)&&!live.length?[]:null;
  if(!Array.isArray(live)||live.length!==groups.length||groups.some(g=>live.filter(x=>eq(x,g)).length!==1)||live.some(g=>groups.filter(x=>eq(x,g)).length!==1))return null;
  return groups;
 }catch{return null;}
}

// Node-side independent source reproof. Browser observation is never a
// source anchor by itself; only exact body and native occurrence identities
// are admitted, with no semantic/paint/learning authority.
const localIssues=new Set(['draft-empty','draft-source-echo','draft-no-target-script','protected-anchor-unmatched','english-clause-left','changed-trademark','printed-numeric-order-screen','number-mismatch','number-unit-binding','printed-measurement-changed','missing-condition','missing-prohibition','printed-model-prose-echo','data-intent-unverified','whole-source-instruction-unverified','whole-source-group-unproved','marian-input-token-limit','marian-output-token-limit','mozilla-empty-target','source-context-conflict','inconsistent-procedure-source','natural-reading-screen-rejected','native-continued-paragraph-reading-only','other']);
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
