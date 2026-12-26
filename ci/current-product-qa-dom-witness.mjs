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
      groups.push({members:JSON.parse(node.dataset.members),status:node.dataset.nativeParagraphObservation,source:node.querySelector(':scope > pre[data-native-paragraph-source]')?.textContent??null,target:node.querySelector(':scope > pre[data-native-paragraph-target]')?.textContent??null});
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
 return result;
}
