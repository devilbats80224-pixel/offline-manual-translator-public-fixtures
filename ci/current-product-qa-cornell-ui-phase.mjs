import {projectSelectedFigureTiming} from './current-product-qa-preview.mjs';
// Existing actual Body normal UI finite phase telemetry, scoped to Cornell
// selected page1 only. No raw source, pixels, region or frame fingerprints.
export const NATIVE_UI_PREVIEW_PHASES=Object.freeze(['ui-selected','ui-figure-start','ui-figure-end','ui-generation-start','ui-generation-end','ui-adaptive-cover-start','ui-adaptive-cover-end','ui-damaged-cover-start','ui-damaged-cover-end','ui-direct-request','ui-direct-queued','ui-direct-enter','ui-prior-retired','ui-background-drain-start','ui-background-drain-end','ui-active-drain-start','ui-active-drain-end','ui-direct-export-start','ui-direct-export-end','ui-layout-enter','ui-layout-host-admitted','ui-layout-legacy-start','ui-layout-legacy-end','ui-layout-admission-end','ui-layout-compose-start','ui-layout-original-ready','ui-layout-ordinary-start','ui-layout-ordinary-end','ui-layout-damaged-prepare-start','ui-layout-damaged-prepare-end','ui-layout-damaged-merge-start','ui-layout-damaged-merge-end','ui-layout-compose-end','ui-layout-damage-intent-start','ui-layout-damage-intent-end','ui-layout-damage-source-start','ui-layout-damage-source-end','ui-layout-damage-omission-start','ui-layout-damage-omission-end','ui-layout-damage-omission-input-current','ui-layout-damage-omission-content-ready','ui-layout-damage-omission-original-reused','ui-layout-damage-omission-original-reopened','ui-layout-damage-omission-selection-ready','ui-layout-damage-omission-graph-session-ready','ui-layout-damage-omission-graph-session-fallback','ui-layout-damage-omission-hidden-writer-reused','ui-layout-damage-omission-hidden-writer-reopened','ui-layout-damage-omission-hidden-written','ui-layout-damage-omission-hidden-candidate-ready','ui-layout-damage-omission-hidden-native-ready','ui-layout-damage-omission-clean-candidate-ready','ui-layout-damage-omission-clean-native-ready','ui-layout-damage-omission-final-seal-ready','ui-layout-damage-carrier-start','ui-layout-damage-carrier-end','ui-layout-damage-style','ui-layout-damage-style-original-reused','ui-layout-damage-style-original-reopened','ui-ocr-background-deferred','ui-body-inference-deferred','ui-layout-damage-fit','ui-layout-damage-flow-original','ui-layout-damage-flow-clean','ui-layout-damage-flow-plan','ui-layout-damage-flow-current','ui-layout-damage-visible','ui-layout-damage-layer','ui-layout-damage-layer-current','ui-direct-return','ui-fallback-queued','ui-fallback-export-start','ui-fallback-export-end','ui-frame-mount-start','ui-frame-mounted','ui-first-paint','ui-completion-audit-start','ui-completion-audit-end','ui-stale','ui-error','ui-finished','ui-layout-adaptive-owner-loop-enter','ui-layout-adaptive-source-readback','ui-layout-adaptive-read-original','ui-layout-adaptive-read-clean','ui-layout-adaptive-preview-source-clip-current','ui-layout-adaptive-target-fit','ui-layout-adaptive-target-fit-current','ui-layout-adaptive-target-visible','ui-layout-adaptive-preview-optical-graph','ui-layout-adaptive-preview-direct-glyph-rows','ui-layout-adaptive-preview-direct-glyph-layer','ui-layout-adaptive-preview-direct-glyph-layer-current','ui-layout-adaptive-preview-direct-physical','ui-layout-adaptive-preview-direct-current','ui-layout-adaptive-preview-direct-source-claimed-held','ui-layout-adaptive-preview-optical-graph-current','ui-layout-adaptive-preview-optical-image-copy-current','ui-layout-adaptive-preview-reopen','ui-layout-adaptive-preview-physical','ui-layout-adaptive-filtered-source-cohort-render','ui-layout-adaptive-filtered-source-cohort-current','ui-layout-adaptive-filtered-source-cohort-held','ui-layout-adaptive-filtered-source-cohort-decoration-held','ui-layout-adaptive-filtered-source-cohort-geometry-held','ui-layout-adaptive-filtered-source-whole-owner-decoration-held','ui-layout-adaptive-filtered-source-whole-owner-geometry-held','ui-layout-adaptive-filtered-source-whole-owner-page-held','ui-layout-adaptive-filtered-source-whole-owner-opacity-held','ui-layout-adaptive-filtered-source-whole-owner-protected-held','ui-layout-adaptive-filtered-source-whole-owner-unowned-held','ui-layout-adaptive-filtered-source-whole-owner-ambiguous-held','ui-layout-adaptive-filtered-source-whole-owner-outside-own-held','ui-layout-adaptive-filtered-source-whole-owner-blank-held','ui-layout-adaptive-filtered-source-partial-owner-render','ui-layout-adaptive-filtered-source-partial-owner-current','ui-layout-adaptive-filtered-source-partial-owner-row-current','ui-layout-adaptive-filtered-source-whole-owner-render','ui-layout-adaptive-filtered-source-whole-owner-render-held','ui-layout-adaptive-filtered-source-whole-owner-current','ui-layout-adaptive-filtered-source-whole-owner-row-current','ui-layout-adaptive-preview-isolated-source','ui-layout-adaptive-preview-isolated-target','ui-layout-adaptive-target-image-operator-current','ui-layout-adaptive-target-image-render','ui-layout-adaptive-target-image-current','ui-layout-adaptive-preview-resource-current','ui-layout-adaptive-owner-prepare-current','ui-layout-adaptive-owner-prepare-held','ui-layout-adaptive-owner-compose-current','ui-layout-adaptive-owner-compose-held','ui-layout-adaptive-owner-accepted','ui-layout-adaptive-owner-body-carry-current','ui-layout-adaptive-owner-body-carry-prior-frame-held','ui-layout-adaptive-owner-body-carry-owner-held','ui-layout-adaptive-owner-body-carry-artifact-held','ui-layout-adaptive-owner-body-carry-source-current-held','ui-layout-adaptive-owner-body-carry-protected-delta-held','ui-layout-adaptive-owner-body-carry-region-held','ui-layout-adaptive-owner-body-carry-prior-token-held','ui-body-figure-no-paint-current','ui-body-figure-source-held','ui-layout-ordinary-begin-context-held','ui-layout-ordinary-begin-frame-held','ui-layout-ordinary-begin-current','ui-layout-ordinary-begin-exception-held','ui-layout-ordinary-seal-context-held','ui-layout-ordinary-seal-prefix-held','ui-layout-ordinary-seal-source-pixels-held','ui-layout-ordinary-seal-deferred-held','ui-layout-ordinary-seal-guard-held','ui-layout-ordinary-seal-footprint-held','ui-layout-ordinary-seal-exterior-held','ui-layout-ordinary-seal-empty-current-held','ui-layout-ordinary-seal-current','ui-layout-ordinary-seal-exception-held','ui-layout-ordinary-bind-current-held','ui-layout-ordinary-bind-final-frame-held','ui-layout-ordinary-bind-current','ui-layout-ordinary-bind-exception-held','ui-layout-ordinary-carry-base-unbound','ui-layout-ordinary-carry-context-held','ui-layout-ordinary-carry-pre-ledger-held','ui-layout-ordinary-carry-source-pixels-held','ui-layout-ordinary-carry-pre-pixels-held','ui-layout-ordinary-carry-prior-pixels-held','ui-layout-ordinary-carry-guard-held','ui-layout-ordinary-carry-commit-held','ui-layout-ordinary-carry-current','ui-layout-ordinary-carry-exception-held','ui-layout-ordinary-base-context-held','ui-layout-ordinary-carry-route-held','ui-ordinary-prior-current','ui-ordinary-prior-mount-held','ui-ordinary-prior-input-held','ui-layout-source-plane-cache-current','ui-layout-graphic-owner-reused','ui-layout-source-plane-cache-held','ui-layout-source-plane-white-current','ui-layout-source-plane-clean-current','ui-layout-source-plane-embedded-current','ui-layout-source-plane-retained','ui-layout-source-plane-direct-held','ui-layout-source-plane-page-held','ui-layout-source-plane-save-held','ui-layout-source-plane-generic-held','ui-layout-source-plane-lease-held','ui-layout-source-plane-viewport-held','ui-layout-source-plane-source-held','ui-layout-source-plane-route-current','ui-layout-source-plane-retain-held','ui-layout-source-plane-no-planes']);
export function projectNativeUiPreviewPhase(value,pages){
 if(!value||Object.getPrototypeOf(value)!==Object.prototype||Object.keys(value).sort().join('|')!=='at|page|phase|ticket'||!Number.isSafeInteger(pages)||pages<1||pages>384||!Number.isSafeInteger(value.page)||value.page<1||value.page>pages||!Number.isSafeInteger(value.ticket)||value.ticket<1||value.ticket>1000000||!NATIVE_UI_PREVIEW_PHASES.includes(value.phase)||!Number.isSafeInteger(value.at)||value.at<0||value.at>3600000)return null;
 return {page:value.page,ticket:value.ticket,phase:value.phase,at:value.at};
}
export function projectNativeUiOmissionPhaseBatch(value,pages){
 try{
  if(!value||Object.getPrototypeOf(value)!==Object.prototype||Object.keys(value).sort().join('|')!=='page|phases|ticket'||!Array.isArray(value.phases)||value.phases.length<1||value.phases.length>12)return null;
  const seen=new Set(),out=[];let last=-1;
  const allowed=new Set(['input-current','content-ready','original-reused','original-reopened','selection-ready','graph-session-ready','graph-session-fallback','hidden-writer-reused','hidden-writer-reopened','hidden-written','hidden-candidate-ready','hidden-native-ready','clean-candidate-ready','clean-native-ready','final-seal-ready'].map(n=>'ui-layout-damage-omission-'+n));
  for(const row of value.phases){if(!row||Object.getPrototypeOf(row)!==Object.prototype||Object.keys(row).sort().join('|')!=='at|phase'||!allowed.has(row.phase)||seen.has(row.phase)||row.at<last)return null;
   const q=projectNativeUiPreviewPhase({page:value.page,ticket:value.ticket,phase:row.phase,at:row.at},pages);if(!q)return null;seen.add(q.phase);last=q.at;out.push(q);
  }
  return out;
 }catch{return null;}
}

// Keep first and latest selected page ticket separately, since the actual
// app may automatically upgrade BODY-only to full. A middle ticket or late
// event cannot hide the latest first refused stage; each ticket is bounded.
export function createCornellUiPhaseReceipt(){
 const byTicket=new Map();let first=null,latest=null,firstMount=null,firstActualPaint=null;
 return Object.freeze({
  push(value,receivedMs){const event=projectNativeUiPreviewPhase(value,14);if(!event||event.page!==1||!Number.isSafeInteger(receivedMs)||receivedMs<0||receivedMs>3600000)return;
   if(!firstActualPaint&&(latest===null||event.ticket>=latest)&&event.phase==='ui-frame-mounted'&&(!firstMount||event.ticket>=firstMount.ticket))firstMount={...event,receivedMs};
   if(!firstActualPaint&&(latest===null||event.ticket>=latest)&&event.phase==='ui-first-paint'&&firstMount?.ticket===event.ticket&&event.at>=firstMount.at)firstActualPaint={mount:{...firstMount},paint:{...event,receivedMs}};
   if(first===null)first=event.ticket;
   if(latest===null||event.ticket>latest){if(latest!==null&&latest!==first)byTicket.delete(latest);latest=event.ticket;}
   if(event.ticket!==first&&event.ticket!==latest)return;
   const rows=byTicket.get(event.ticket)??new Map();if(rows.has(event.phase)||rows.size>=NATIVE_UI_PREVIEW_PHASES.length)return;
   rows.set(event.phase,{...event,receivedMs});byTicket.set(event.ticket,rows);
  },
  read(){return [...byTicket.entries()].sort((a,b)=>a[0]-b[0]).flatMap(([,rows])=>[...rows.values()].map(r=>({...r})));},firstPaint(){return firstActualPaint?{mount:{...firstActualPaint.mount},paint:{...firstActualPaint.paint}}:null;}});
}
// A first-paint notification schedules observation only; exact current
// frame/body/visual proof must still independently pass afterwards.
export function createCornellPaintWaiter(receipt){
 const pending=new Set();
 const candidate=after=>{const rows=receipt.read();const newest=Math.max(0,...rows.map(r=>r.ticket)),paint=rows.find(r=>r.ticket===newest&&r.phase==='ui-first-paint');return paint&&newest>after&&rows.some(r=>r.ticket===newest&&r.phase==='ui-frame-mounted'&&r.at<=paint.at)?paint:null;};
 const notify=()=>{for(const w of pending){const p=candidate(w.after);if(p){pending.delete(w);clearTimeout(w.timer);w.resolve(p);}}};
 const wait=(ms,after=0)=>{if(!Number.isSafeInteger(ms)||ms<1||ms>120000||!Number.isSafeInteger(after)||after<0)return Promise.resolve(null);const p=candidate(after);if(p)return Promise.resolve(p);return new Promise(resolve=>{const w={after,resolve,timer:null};w.timer=setTimeout(()=>{pending.delete(w);resolve(null);},ms);pending.add(w);notify();});};
 return Object.freeze({notify,wait});
}
export function projectCornellFigureTimingEvent(value){
 if(value?.schema!=='ocr-pipeline-timing-v2'||!Array.isArray(value.rows)||value.rows.length!==1||value.rows[0]?.page!==1)return null;
 return projectSelectedFigureTiming({raw:{timing:value,lanes:null,work:null,phases:[null,null]},pages:14,page:1});
}
// Same existing selected-page timing event; commitAt denotes the completed
// ordered append. One bounded passive subscriber, no browser polling.
export function createCornellFigureCommitWaiter(){
 let committed=null;const pending=new Set();
 return Object.freeze({push(q){if(q?.page!==1||!Number.isSafeInteger(q.commitAt)||q.commitAt<0)return;committed=q;for(const w of pending){pending.delete(w);clearTimeout(w.timer);w.resolve(committed);}},
 wait(ms){if(!Number.isSafeInteger(ms)||ms<1||ms>600000)return Promise.resolve(null);if(committed)return Promise.resolve(committed);return new Promise(resolve=>{const w={resolve,timer:null};w.timer=setTimeout(()=>{pending.delete(w);resolve(null);},ms);pending.add(w);});}});
}
const MODEL_PHASES=Object.freeze(['ui-selected','ui-direct-enter','ui-first-paint','ui-completion-audit-start']);
export function projectCornellModelPhase(value){
 const fields=['page','ticket','phase','at','workerRequests','bodyRequests','figureRequests','otherRequests','primaryRequests','anchorRetries','compactRetries','otherReasonRequests'];
 if(!value||Object.getPrototypeOf(value)!==Object.prototype||Reflect.ownKeys(value).length!==fields.length||fields.some(k=>!Object.hasOwn(Object.getOwnPropertyDescriptor(value,k)??{},'value'))||!MODEL_PHASES.includes(value.phase)||value.page!==1||!projectNativeUiPreviewPhase({page:value.page,ticket:value.ticket,phase:value.phase,at:value.at},14))return null;
 const counts=fields.slice(4);if(counts.some(k=>!Number.isSafeInteger(value[k])||value[k]<0||value[k]>100000)||value.bodyRequests+value.figureRequests+value.otherRequests!==value.workerRequests||value.primaryRequests+value.anchorRetries+value.compactRetries+value.otherReasonRequests!==value.workerRequests)return null;
 return Object.fromEntries(fields.map(k=>[k,value[k]]));
}
export function createCornellModelPhaseReceipt(receipt){
 const rows=new Map();return Object.freeze({
  push(value){const q=projectCornellModelPhase(value);if(!q)return;const events=receipt.read(),tickets=[...new Set(events.map(r=>r.ticket))];for(const [k,v] of rows)if(!tickets.includes(v.ticket))rows.delete(k);const match=events.some(r=>r.page===q.page&&r.ticket===q.ticket&&r.phase===q.phase&&r.at===q.at),key=q.ticket+':'+q.phase;if(match&&!rows.has(key)&&rows.size<8)rows.set(key,q);},
  read(){const events=receipt.read();return [...rows.values()].filter(q=>events.some(r=>r.page===q.page&&r.ticket===q.ticket&&r.phase===q.phase&&r.at===q.at)).map(q=>({...q}));}
 });
}
export async function installCornellUiPhaseObserver(page,edition){
 const receipt=createCornellUiPhaseReceipt(),paint=createCornellPaintWaiter(receipt),model=createCornellModelPhaseReceipt(receipt),figureCommit=createCornellFigureCommitWaiter(),start=Date.now();let figureTiming=null;
  page.on('console',message=>{try{
   const prefix='PAPERFLOW_NATIVE_UI_PHASE:',batchPrefix='PAPERFLOW_NATIVE_UI_OMISSION_PHASES:',text=message.text();if(message.type()!=='debug')return;
   if(text.startsWith('PAPERFLOW_NATIVE_MODEL_PHASE:')&&text.length<=512){model.push(JSON.parse(text.slice('PAPERFLOW_NATIVE_MODEL_PHASE:'.length)));return;}
   if(text.startsWith('PAPERFLOW_NATIVE_FIGURE_TIMING:')&&text.length<=3500){const q=projectCornellFigureTimingEvent(JSON.parse(text.slice('PAPERFLOW_NATIVE_FIGURE_TIMING:'.length)));if(q){figureTiming=q;figureCommit.push(q);}return;}
   const events=text.startsWith(batchPrefix)&&text.length<=2048?projectNativeUiOmissionPhaseBatch(JSON.parse(text.slice(batchPrefix.length)),14):text.startsWith(prefix)&&text.length<=256?[projectNativeUiPreviewPhase(JSON.parse(text.slice(prefix.length)),14)]:null;
   if(!events)return;for(const event of events)if(event)receipt.push(event,Date.now()-start);paint.notify();
  }catch{/* no unrelated console payload */}});
  await page.addInitScript(({phases,edition,modelPhases})=>{document.addEventListener('paperflow-preview-ui-phase',e=>{try{
   const d=e.detail,s=document.getElementById('pdf-compare-stage');
   if(e.target!==s||!d||Object.keys(d).sort().join('|')!=='at|page|phase|ticket'||!phases.includes(d.phase)||![d.page,d.ticket,d.at].every(Number.isSafeInteger)||d.page!==1||d.ticket<1||d.at<0)return;
   console.debug('PAPERFLOW_NATIVE_UI_PHASE:'+JSON.stringify({page:d.page,ticket:d.ticket,phase:d.phase,at:d.at}));
   if(modelPhases.includes(d.phase)&&globalThis.__observeLocalModelRequests===true){
    const read=Object.getOwnPropertyDescriptor(globalThis,'__readLocalModelRequests')?.value,v=typeof read==='function'?read():null;
    const own=(x,k)=>Object.getOwnPropertyDescriptor(x??{},k)?.value,numeric=n=>Number.isSafeInteger(n)&&n>=0&&n<=100000;
    const area=own(v,'areas'),reason=own(v,'reasons'),count=(x,k)=>{const n=own(x,k);if(n===undefined)return 0;if(!numeric(n))throw Error('counter-held');return n;};
    const workerRequests=own(v,'workerRequests');if(!numeric(workerRequests)||!area||!reason)return;
    const bodyRequests=count(area,'body')+count(area,'body-conflict'),figureRequests=count(area,'figure')+count(area,'figure-uncertain')+count(area,'figure-conflict'),primaryRequests=count(reason,'primary'),anchorRetries=count(reason,'anchor-retry'),compactRetries=count(reason,'compact-retry');
    const otherRequests=workerRequests-bodyRequests-figureRequests,otherReasonRequests=workerRequests-primaryRequests-anchorRetries-compactRetries;
    if(![bodyRequests,figureRequests,otherRequests,primaryRequests,anchorRetries,compactRetries,otherReasonRequests].every(numeric))return;
    console.debug('PAPERFLOW_NATIVE_MODEL_PHASE:'+JSON.stringify({page:d.page,ticket:d.ticket,phase:d.phase,at:d.at,workerRequests,bodyRequests,figureRequests,otherRequests,primaryRequests,anchorRetries,compactRetries,otherReasonRequests}));
   }
  }catch{}},true);document.addEventListener('paperflow-preview-ui-omission-phases',e=>{try{
   const d=e.detail,s=document.getElementById('pdf-compare-stage');if(e.target!==s||!d||Object.keys(d).sort().join('|')!=='page|phases|ticket'||!Number.isSafeInteger(d.page)||!Number.isSafeInteger(d.ticket)||d.page!==1||d.ticket<1||!Array.isArray(d.phases)||!d.phases.length||d.phases.length>12||d.phases.some(r=>!r||Object.keys(r).sort().join('|')!=='at|phase'||!phases.includes(r.phase)||!r.phase.startsWith('ui-layout-damage-omission-')||!Number.isSafeInteger(r.at)||r.at<0))return;
   console.debug('PAPERFLOW_NATIVE_UI_OMISSION_PHASES:'+JSON.stringify({page:d.page,ticket:d.ticket,phases:d.phases.map(r=>({phase:r.phase,at:r.at}))}));
  }catch{}},true);document.addEventListener('paperflow-figure-pipeline-observation',e=>{try{
   const d=e.detail,p=document.getElementById('progress');
   if(e.target!==p||!d||Object.keys(d).sort().join('|')!=='edition|timing'||d.edition!==edition||d.timing?.schema!=='ocr-pipeline-timing-v2'||!Array.isArray(d.timing.rows))return;
   const rows=d.timing.rows.filter(r=>r?.page===1);if(rows.length!==1)return;
   const r=rows[0],keys=['page', 'sourceOpenAt', 'pageOpenMs', 'workerBootAt', 'workerBootDoneAt', 'workerBootCalls', 'workerBootCompleted', 'workerBootMs', 'dedupedLabelCount', 'dedupedWordCount', 'dedupedCharacterCount', 'scanPasses', 'scanAt', 'scanLastAt', 'sourceReadyAt', 'sourceReadyLastAt', 'renderMs', 'cropRenderMs', 'recognizeCalls', 'recognizeCompleted', 'recognizeAt', 'recognizeLastAt', 'recognizeDoneAt', 'recognizeMs', 'ownerCheckMs', 'consumeAt', 'consumeLastAt', 'consumeDoneAt', 'consumeMs', 'readingMs', 'commitAt', 'commitMs', 'previewAttempts', 'previewAt', 'previewLastAt', 'previewDoneAt', 'previewMs'];
   if(Object.keys(r).length!==keys.length||!keys.every(k=>Object.hasOwn(r,k)&&(r[k]===null||Number.isSafeInteger(r[k])&&r[k]>=0&&r[k]<=86400000)))return;
   // Only selected page closed numeric DTO leaves this callback.
   console.debug('PAPERFLOW_NATIVE_FIGURE_TIMING:'+JSON.stringify({schema:d.timing.schema,rows:[Object.fromEntries(keys.map(k=>[k,r[k]]))]}));
  }catch{}},true);},{phases:NATIVE_UI_PREVIEW_PHASES,edition,modelPhases:MODEL_PHASES});
 const read=()=>receipt.read();read.firstPaint=()=>receipt.firstPaint();read.waitForFirstPaint=paint.wait;read.figureTiming=()=>figureTiming;read.modelPhases=()=>model.read();read.waitForFigureCommit=figureCommit.wait;return read;
}

// Independent passive all-page mount/paint observation for four exact
// material diagnostics. First and latest actual pairs only; no pixel grant.
export function createKnownPagePaintReceipt(pages){
 if(!Number.isSafeInteger(pages)||pages<1||pages>384)return null;
 let newest=0;const records=new Map();
 return Object.freeze({push(raw,receivedMs){
  const e=projectNativeUiPreviewPhase(raw,pages);
  if(!e||!['ui-selected','ui-frame-mounted','ui-first-paint'].includes(e.phase)||!Number.isSafeInteger(receivedMs)||receivedMs<0||receivedMs>3600000||e.ticket<newest)return;
  if(e.phase==='ui-selected'){newest=e.ticket;const old=records.get(e.page);if(old?.live?.selected.ticket===e.ticket)return;records.set(e.page,{first:old?.first??null,latest:old?.latest??null,live:{selected:{...e,receivedMs},mount:null}});return;}
  const r=records.get(e.page);if(e.ticket!==newest||!r||r.live?.selected.ticket!==e.ticket||e.at<r.live.selected.at)return;
  if(e.phase==='ui-frame-mounted'){if(!r.live.mount)r.live.mount={...e,receivedMs};return;}
  if(!r.live.mount||e.at<r.live.mount.at||r.latest?.paint.ticket===e.ticket)return;
  const pair={selected:{...r.live.selected},mount:{...r.live.mount},paint:{...e,receivedMs}};if(!r.first)r.first=pair;r.latest=pair;
 },read(){return [...records].sort(([a],[b])=>a-b).map(([page,r])=>({page,first:r.first?structuredClone(r.first):null,latest:r.latest?structuredClone(r.latest):null}));}});
}
export async function installKnownPagePaintObservation(page,pages){
 const receipt=createKnownPagePaintReceipt(pages);if(!receipt)return null;const start=Date.now(),prefix='PAPERFLOW_CURRENT_PAGE_PAINT:';
 page.on('console',m=>{try{const s=m.text();if(m.type()==='debug'&&s.startsWith(prefix)&&s.length<=256)receipt.push(JSON.parse(s.slice(prefix.length)),Date.now()-start);}catch{}});
 await page.addInitScript(({pages,prefix})=>document.addEventListener('paperflow-preview-ui-phase',e=>{try{
 const d=e.detail,s=document.getElementById('pdf-compare-stage');if(e.target!==s||!d||Object.keys(d).sort().join('|')!=='at|page|phase|ticket'||!['ui-selected','ui-frame-mounted','ui-first-paint'].includes(d.phase)||![d.page,d.ticket,d.at].every(Number.isSafeInteger)||d.page<1||d.page>pages||d.ticket<1||d.at<0)return;
 console.debug(prefix+JSON.stringify({page:d.page,ticket:d.ticket,phase:d.phase,at:d.at}));}catch{}},true),{pages,prefix});
 return ()=>receipt.read();
}
