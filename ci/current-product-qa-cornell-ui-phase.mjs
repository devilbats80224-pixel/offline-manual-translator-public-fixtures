import {randomUUID} from 'node:crypto';
import {captureCurrentPreviewFrame,PREVIEW_ADAPTIVE_TRACE_VOCABULARY} from './current-product-qa-preview.mjs';
import {domWitness} from './current-product-qa-dom-witness.mjs';
// Existing actual Body normal UI finite phase telemetry, scoped to Cornell
// selected page1 only. No raw source, pixels, region or frame fingerprints.
export const NATIVE_UI_PREVIEW_PHASES=Object.freeze(['ui-selected','ui-figure-start','ui-figure-end','ui-generation-start','ui-generation-end','ui-adaptive-cover-start','ui-adaptive-cover-end','ui-damaged-cover-start','ui-damaged-cover-end','ui-direct-request','ui-direct-queued','ui-direct-enter','ui-prior-retired','ui-background-drain-start','ui-background-drain-end','ui-active-drain-start','ui-active-drain-end','ui-direct-export-start','ui-direct-export-end','ui-layout-enter','ui-layout-host-admitted','ui-layout-legacy-start','ui-layout-legacy-end','ui-layout-admission-end','ui-layout-compose-start','ui-layout-original-ready','ui-layout-ordinary-start','ui-layout-ordinary-end','ui-layout-damaged-prepare-start','ui-layout-damaged-prepare-end','ui-layout-damaged-merge-start','ui-layout-damaged-merge-end','ui-layout-compose-end','ui-layout-damage-intent-start','ui-layout-damage-intent-end','ui-layout-damage-source-start','ui-layout-damage-source-end','ui-layout-damage-omission-start','ui-layout-damage-omission-end','ui-layout-damage-omission-input-current','ui-layout-damage-omission-content-ready','ui-layout-damage-omission-original-reused','ui-layout-damage-omission-original-reopened','ui-layout-damage-omission-selection-ready','ui-layout-damage-omission-graph-session-ready','ui-layout-damage-omission-graph-session-fallback','ui-layout-damage-omission-hidden-writer-reused','ui-layout-damage-omission-hidden-writer-reopened','ui-layout-damage-omission-hidden-written','ui-layout-damage-omission-hidden-candidate-ready','ui-layout-damage-omission-hidden-native-ready','ui-layout-damage-omission-clean-candidate-ready','ui-layout-damage-omission-clean-native-ready','ui-layout-damage-omission-final-seal-ready','ui-layout-damage-carrier-start','ui-layout-damage-carrier-end','ui-layout-damage-style','ui-layout-damage-style-original-reused','ui-layout-damage-style-original-reopened','ui-ocr-background-deferred','ui-layout-damage-fit','ui-layout-damage-flow-original','ui-layout-damage-flow-clean','ui-layout-damage-flow-plan','ui-layout-damage-flow-current','ui-layout-damage-visible','ui-layout-damage-layer','ui-layout-damage-layer-current','ui-direct-return','ui-fallback-queued','ui-fallback-export-start','ui-fallback-export-end','ui-frame-mount-start','ui-frame-mounted','ui-first-paint','ui-completion-audit-start','ui-completion-audit-end','ui-stale','ui-error','ui-finished']);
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
 const byTicket=new Map();let first=null,latest=null;
 return Object.freeze({
  push(value,receivedMs){const event=projectNativeUiPreviewPhase(value,14);if(!event||event.page!==1||!Number.isSafeInteger(receivedMs)||receivedMs<0||receivedMs>3600000)return;
   if(first===null)first=event.ticket;
   if(latest===null||event.ticket>latest){if(latest!==null&&latest!==first)byTicket.delete(latest);latest=event.ticket;}
   if(event.ticket!==first&&event.ticket!==latest)return;
   const rows=byTicket.get(event.ticket)??new Map();if(rows.has(event.phase)||rows.size>=NATIVE_UI_PREVIEW_PHASES.length)return;
   rows.set(event.phase,{...event,receivedMs});byTicket.set(event.ticket,rows);
  },
  read(){return [...byTicket.entries()].sort((a,b)=>a[0]-b[0]).flatMap(([,rows])=>[...rows.values()].map(r=>({...r})));}});
}
export async function installCornellUiPhaseObserver(page){
 const receipt=createCornellUiPhaseReceipt(),start=Date.now();
  page.on('console',message=>{try{
   const prefix='PAPERFLOW_NATIVE_UI_PHASE:',batchPrefix='PAPERFLOW_NATIVE_UI_OMISSION_PHASES:',text=message.text();if(message.type()!=='debug')return;
   const events=text.startsWith(batchPrefix)&&text.length<=2048?projectNativeUiOmissionPhaseBatch(JSON.parse(text.slice(batchPrefix.length)),14):text.startsWith(prefix)&&text.length<=256?[projectNativeUiPreviewPhase(JSON.parse(text.slice(prefix.length)),14)]:null;
   if(!events)return;for(const event of events)if(event)receipt.push(event,Date.now()-start);
  }catch{/* no unrelated console payload */}});
  await page.addInitScript(phases=>{document.addEventListener('paperflow-preview-ui-phase',e=>{try{
   const d=e.detail,s=document.getElementById('pdf-compare-stage');
   if(e.target!==s||!d||Object.keys(d).sort().join('|')!=='at|page|phase|ticket'||!phases.includes(d.phase)||![d.page,d.ticket,d.at].every(Number.isSafeInteger)||d.page!==1||d.ticket<1||d.at<0)return;
   console.debug('PAPERFLOW_NATIVE_UI_PHASE:'+JSON.stringify({page:d.page,ticket:d.ticket,phase:d.phase,at:d.at}));
  }catch{}},true);document.addEventListener('paperflow-preview-ui-omission-phases',e=>{try{
   const d=e.detail,s=document.getElementById('pdf-compare-stage');if(e.target!==s||!d||Object.keys(d).sort().join('|')!=='page|phases|ticket'||!Number.isSafeInteger(d.page)||!Number.isSafeInteger(d.ticket)||d.page!==1||d.ticket<1||!Array.isArray(d.phases)||!d.phases.length||d.phases.length>12||d.phases.some(r=>!r||Object.keys(r).sort().join('|')!=='at|phase'||!phases.includes(r.phase)||!r.phase.startsWith('ui-layout-damage-omission-')||!Number.isSafeInteger(r.at)||r.at<0))return;
   console.debug('PAPERFLOW_NATIVE_UI_OMISSION_PHASES:'+JSON.stringify({page:d.page,ticket:d.ticket,phases:d.phases.map(r=>({phase:r.phase,at:r.at}))}));
  }catch{}},true);},NATIVE_UI_PREVIEW_PHASES);
 return ()=>receipt.read();
}

// Local-only mailbox: independent current proof is captured at the genuine
// mounted event, and may be consumed only after the same ticket's verified
// first-paint event. No phase, event or stored copy grants physical credit.
export function createCornellMountedFrameMailbox(){
 const frames=new Map(),painted=new Set(),waiters=new Set(),seen=new Set();let closed=false;
 const signal=()=>{for(const f of waiters)f();};
 const key=(ticket,kind)=>ticket+':'+kind;
 return Object.freeze({
  submit(value){
   if(closed||value?.page!==1||!Number.isSafeInteger(value.ticket)||value.ticket<1||value.ticket>1000000)return false;
   if(value.type==='paint'){if(painted.size>=8&&!painted.has(value.ticket))return false;painted.add(value.ticket);signal();return true;}
   if(value.type!=='frame'||!['body','full'].includes(value.kind)||seen.has(value.kind)||!Object.hasOwn(value,'capture')||!Object.hasOwn(value,'before')||!Object.hasOwn(value,'after'))return false;
   seen.add(value.kind);frames.set(key(value.ticket,value.kind),value);signal();return true;
  },
  async take(kind,timeout){
   if(closed||!['first','full'].includes(kind)||!Number.isFinite(timeout)||timeout<=0)return null;
   const deadline=Date.now()+timeout;
   for(;;){
    for(const [k,v] of frames)if(painted.has(v.ticket)&&(kind==='first'||v.kind==='full')){frames.delete(k);return v;}
    if(closed||Date.now()>=deadline)return null;
    let timer,wake;try{await new Promise(resolve=>{wake=resolve;waiters.add(wake);timer=setTimeout(resolve,Math.max(1,deadline-Date.now()));});}finally{clearTimeout(timer);waiters.delete(wake);}
   }
  },
  close(){closed=true;frames.clear();painted.clear();signal();}
 });
}
export async function installCornellMountedFrameCapture(page,{edition}={}){
 if(typeof edition!=='string'||!/^[a-f0-9]{64}$/u.test(edition))throw Error('exact edition');
 const mailbox=createCornellMountedFrameMailbox(),binding='__paperflowCornellP1MountedFrame',nonce=randomUUID();
 await page.exposeBinding(binding,({page:actual,frame},value)=>{if(actual!==page||frame!==page.mainFrame()||value?.nonce!==nonce)return false;const {nonce:_private,...payload}=value;return mailbox.submit(payload);});
 // Actual existing capture and DOM witness are directly serialized into
 // the pre-navigation listener, not reconstructed or substituted. The
 // raw frame stays in the same hosted browser/Node process only.
 const script=`(()=>{
  const capture=${captureCurrentPreviewFrame.toString()},readBody=${domWitness.toString()},edition=${JSON.stringify(edition)},vocabulary=${JSON.stringify(PREVIEW_ADAPTIVE_TRACE_VOCABULARY)},send=value=>globalThis[${JSON.stringify(binding)}]({...value,nonce:${JSON.stringify(nonce)}}),started=new Set();
  document.addEventListener('paperflow-preview-ui-phase',event=>{try{
   const d=event.detail,stage=document.getElementById('pdf-compare-stage');
   if(event.target!==stage||!d||Object.keys(d).sort().join('|')!=='at|page|phase|ticket'||d.page!==1||!Number.isSafeInteger(d.ticket)||d.ticket<1||d.ticket>1000000||!Number.isSafeInteger(d.at)||d.at<0)return;
   if(d.phase==='ui-first-paint'){void send({type:'paint',page:1,ticket:d.ticket});return;}
   if(d.phase!=='ui-frame-mounted'||stage.dataset.page!=='1'||stage.dataset.ready!=='true'||document.getElementById('pdf-compare-page')?.value!=='1')return;
   const bodyOnly=stage.dataset.nativeBodyOnly==='true'&&stage.dataset.imagesReady==='false',full=stage.dataset.nativeBodyOnly!=='true'&&stage.dataset.imagesReady==='true'&&stage.dataset.updating!=='true';
   if(!bodyOnly&&!full)return;const kind=bodyOnly?'body':'full',ticket=d.ticket;if(started.has(kind))return;started.add(kind);
   // Start after the mounted event's current JS task, before its scheduled
   // passive audit. Existing capture itself independently rechecks actual
   // current generation before and after real raw frame digest/readback.
   void Promise.resolve().then(async()=>{
    let before=null,after=null,result=null;try{before=readBody();result=await capture({edition,page:1,bodyOnly,diagnostic:true,traceVocabulary:vocabulary});after=readBody();}catch{}
    await send({type:'frame',page:1,ticket,kind,capture:result,before,after});
   }).catch(()=>{});
  }catch{}},true);
 })();`;
 await page.addInitScript({content:script});return mailbox;
}
