import {randomBytes} from 'node:crypto';
import {domWitness} from './current-product-qa-dom-witness.mjs';
// Observe the real user action; this helper never forces, retries, dispatches
// a synthetic click or extends the existing click/download deadlines.
const timeoutReasons=[
 ['not-visible',/element is not visible|element is hidden/giu],
 ['not-enabled',/element is not enabled|element is disabled/giu],
 ['not-stable',/element is not stable/giu],
 ['pointer-intercepted',/intercepts pointer events|intercepting pointer events/giu],
 ['detached',/element was detached|element is not attached/giu],
 ['outside-viewport',/element is outside of the viewport/giu]
];
function failureKind(error,phase){
 try{
 if(error?.name!=='TimeoutError')return 'action-refused';
 if(phase==='download-event')return 'download-event-timeout';
 // Never emit the error message: Playwright may include DOM/source text.
 // Only a closed diagnostic vocabulary can leave this function.
 const message=typeof error.message==='string'?error.message.slice(-16000):'';
 let reason='click-timeout-unclassified',offset=-1;
 for(const [kind,pattern] of timeoutReasons)for(const match of message.matchAll(pattern)){
  if(match.index>offset){offset=match.index;reason=kind;}
 }
 if(reason==='click-timeout-unclassified'){
  // These are the last observed Playwright call-log phases, not an asserted root cause.
  for(const [kind,pattern] of [['locator-wait-unclassified',/waiting for locator\(/giu],['actionability-wait-unclassified',/waiting for element to be visible, enabled and stable/giu],['scroll-into-view-wait',/scrolling into view/giu],['pointer-dispatch-wait',/performing click action/giu]])for(const match of message.matchAll(pattern))if(match.index>offset){offset=match.index;reason=kind;}
 }
 return reason;
 }catch{return 'action-refused';}
}
const scalarKeys=['count','connected','disabled','visible','viewport','pointer'];
function projectSaveWitness(value){
 try{
  if(!value||Object.getPrototypeOf(value)!==Object.prototype||Reflect.ownKeys(value).length!==scalarKeys.length||!scalarKeys.every(k=>Object.hasOwn(Object.getOwnPropertyDescriptor(value,k)??{},'value')))return null;
  const row=Object.fromEntries(scalarKeys.map(k=>[k,Object.getOwnPropertyDescriptor(value,k).value]));
  if(![0,1,2].includes(row.count)||!['connected','disabled','visible'].every(k=>[true,false,null].includes(row[k]))||
     !['unknown','zero','outside','partial','inside'].includes(row.viewport)||!['unknown','none','self-or-descendant','other'].includes(row.pointer))return null;
  if(row.count!==1&&(row.connected!==null||row.disabled!==null||row.visible!==null||row.viewport!=='unknown'||row.pointer!=='unknown'))return null;
  return row;
 }catch{return null;}
}
async function observeAfterFailure(page){
 if(typeof page?.evaluate!=='function')return {status:'unavailable',snapshot:null};
 let timer;
 try{
  const attempt=Promise.resolve().then(()=>page.evaluate(domWitness,'save-only')).then(value=>{const snapshot=projectSaveWitness(value);return {status:snapshot?'observed':'unavailable',snapshot};},()=>({status:'unavailable',snapshot:null}));
  const timeout=new Promise(resolve=>{timer=setTimeout(()=>resolve({status:'snapshot-timeout',snapshot:null}),1000);});
  return await Promise.race([attempt,timeout]);
 }catch{return {status:'unavailable',snapshot:null};}finally{clearTimeout(timer);}
}
// Browser-side passive one-use evidence. The fixture never dispatches a click.
// The existing product observation event refreshes its current job/edition
// terminal marker; a stale marker, changed element or document is refused.
export function armOrdinarySaveWitness({token,edition,terminalJSON}){
 try{
  const key='__fixtureOrdinarySaveWitnessV1',doc=document,controls=doc.querySelectorAll('#save'),progresses=doc.querySelectorAll('#progress');
  if(Object.hasOwn(globalThis,key)||controls.length!==1||progresses.length!==1)return false;
  const button=controls[0],progress=progresses[0];
  const current=()=>{if(document!==doc||!button.isConnected||!progress.isConnected||doc.querySelectorAll('#save').length!==1||doc.querySelector('#save')!==button||doc.querySelectorAll('#progress').length!==1||doc.querySelector('#progress')!==progress)return false;
   progress.dispatchEvent(new Event('paperflow-association-terminal-observe'));
   const terminal=JSON.parse(progress.dataset.associationBatchTerminal??'null');return terminal?.edition===edition&&JSON.stringify(terminal)===terminalJSON;};
  if(button.disabled!==false||!current())return false;
  const start=performance.now();let count=0,accepted=false,elapsedMs=null,invalid=null,consumed=false;
  const listener=e=>{try{
   // Count every observed click on the exact control, including synthetic or
   // duplicate events. Only one trusted primary pointer click can qualify.
   if(!(e.target===button||button.contains(e.target)))return;
   count++;const elapsed=performance.now()-start;
   invalid??=count!==1?'duplicate-click':e.isTrusted!==true?'event-untrusted':
    e.button!==0||e.detail!==1?'event-not-primary-single':!Number.isFinite(elapsed)||elapsed<0||elapsed>10000?'event-outside-deadline':
    button.disabled!==false?'control-disabled-at-click':!current()?'identity-before-handler-changed':null;
   if(invalid)return;
   accepted=true;elapsedMs=elapsed;
  }catch{invalid??='event-observer-error';}};
  doc.addEventListener('click',listener,true);
  const consume=(given,discard,requestedAt)=>{if(consumed||given!==token)return null;consumed=true;doc.removeEventListener('click',listener,true);delete globalThis[key];if(discard)return null;
   const observedAt=Date.now(),startProof=performance.now();
   const live=accepted&&!invalid&&count===1&&current();
   // This separate, one-use *diagnostic* never completes the receipt. The
   // exact success payload and its original deadline remain unchanged.
   if(Number.isSafeInteger(requestedAt)){
    const queue=observedAt-requestedAt,work=Math.ceil(performance.now()-startProof);
    if([queue,work].every(x=>Number.isSafeInteger(x)&&x>=0&&x<=60000))
     Object.defineProperty(globalThis,'__fixtureOrdinarySaveTimingV1',{value:Object.freeze({token,queueMs:queue,terminalCheckMs:work}),configurable:true});
   }
   return live?{count,accepted:true,elapsedMs}:{count,accepted:false,elapsedMs,
    hold:invalid??(count===0?'no-click-observed':'identity-after-download-changed')};};
  Object.defineProperty(globalThis,key,{value:Object.freeze({consume}),configurable:true});return true;
 }catch{return false;}
}
export function consumeOrdinarySaveWitness({token,discard=false,requestedAt}){
 try{
  const witness=Object.getOwnPropertyDescriptor(globalThis,'__fixtureOrdinarySaveWitnessV1')?.value;
  if(discard){
   witness?.consume(token,true);
   const timing=Object.getOwnPropertyDescriptor(globalThis,'__fixtureOrdinarySaveTimingV1')?.value;
   if(timing?.token!==token)return null;
   delete globalThis.__fixtureOrdinarySaveTimingV1;
   return {queueMs:timing.queueMs,terminalCheckMs:timing.terminalCheckMs};
  }
  return witness?.consume(token,false,requestedAt)??null;
 }catch{return null;}
}
const validTrustedReceipt=x=>{try{return x&&Object.getPrototypeOf(x)===Object.prototype&&Reflect.ownKeys(x).length===3&&['count','accepted','elapsedMs'].every(k=>Object.hasOwn(Object.getOwnPropertyDescriptor(x,k)??{},'value'))&&x.count===1&&x.accepted===true&&Number.isFinite(x.elapsedMs)&&x.elapsedMs>=0&&x.elapsedMs<=10000;}catch{return false;}};
const witnessHolds=new Set(['duplicate-click','event-untrusted','event-not-primary-single','event-outside-deadline',
 'control-disabled-at-click','identity-before-handler-changed','event-observer-error','no-click-observed','identity-after-download-changed']);
export function trustedReceiptDiagnostic(proof){
 try{
  if(proof===null)return 'receipt-unavailable';
  if(!proof||Object.getPrototypeOf(proof)!==Object.prototype)return 'receipt-malformed';
  const desc=Object.getOwnPropertyDescriptor(proof,'hold');
  return desc&&Object.hasOwn(desc,'value')&&witnessHolds.has(desc.value)?desc.value:'receipt-malformed';
 }catch{return 'receipt-malformed';}
}
export function projectWitnessTiming(value){
 try{
  const keys=['queueMs','terminalCheckMs'];
  if(!value||Object.getPrototypeOf(value)!==Object.prototype||Reflect.ownKeys(value).length!==keys.length||
    !keys.every(k=>{const d=Object.getOwnPropertyDescriptor(value,k);return d&&Object.hasOwn(d,'value')&&Number.isSafeInteger(d.value)&&d.value>=0&&d.value<=60000;}))return null;
  return Object.fromEntries(keys.map(k=>[k,Object.getOwnPropertyDescriptor(value,k).value]));
 }catch{return null;}
}
async function boundedWitness(page,token,ms,discard=false){
 let timer;try{
  if(ms<=0)return {proof:null,read:'receipt-outside-deadline'};
  const requestedAt=Date.now();
  return await Promise.race([
   Promise.resolve().then(()=>page.evaluate(consumeOrdinarySaveWitness,{token,discard,requestedAt}))
    .then(proof=>({proof,read:null}),()=>({proof:null,read:'receipt-observation-error'})),
   new Promise(resolve=>{timer=setTimeout(()=>resolve({proof:null,read:'receipt-observation-timeout'}),ms);})
  ]);
 }finally{clearTimeout(timer);}
}
export async function ordinarySaveDownload(page,observe=()=>{},before=null,identity=null){
 let clicked=false,downloadReceived=false,firstFailure=null;
 let token=null,deadline=null;
 const track=(phase,call,success)=>Promise.resolve().then(call).then(value=>{success();return value;},error=>{
  firstFailure??={phase,reason:failureKind(error,phase)};throw error;
 });
 try{
  if(identity!==null){
   firstFailure={phase:'witness-arm',reason:'arm-identity-refused'};
   if(typeof identity.edition!=='string'||!/^([0-9a-f]{64})$/u.test(identity.edition)||identity.terminal?.edition!==identity.edition||typeof page?.evaluate!=='function')throw Error('exact ordinary Save identity refused');
   token=randomBytes(16).toString('hex');
   const armToken=token,armInput={token:armToken,edition:identity.edition,terminalJSON:JSON.stringify(identity.terminal)};
   // Bound this passive pre-click observation by the existing 10s click
   // limit. No download listener or pointer starts until exact true.
   let timer,expired=false;
   const armed=Promise.resolve().then(()=>page.evaluate(armOrdinarySaveWitness,armInput)).then(value=>{
    if(expired&&value===true)void boundedWitness(page,armToken,1000,true);
    return {value,error:false};
   },error=>({value:false,error:true,timeout:error?.name==='TimeoutError'}));
   let outcome;
   try{outcome=await Promise.race([armed,new Promise(resolve=>{timer=setTimeout(()=>{expired=true;resolve({timeout:true});},10000);})]);}
   finally{clearTimeout(timer);}
   if(outcome.timeout){firstFailure={phase:'witness-arm',reason:'arm-observation-timeout'};const error=Error('ordinary Save witness arm timed out');error.name='TimeoutError';throw error;}
   if(outcome.error){firstFailure={phase:'witness-arm',reason:'arm-observation-error'};throw Error('exact ordinary Save witness observation failed');}
   if(outcome.value!==true){firstFailure={phase:'witness-arm',reason:'arm-witness-refused'};throw Error('exact ordinary Save witness refused');}
   firstFailure=null;
  }
  // Queue the actual event waiter before the real pointer action; both must
  // succeed. Preserve the original timeout on each branch.
  const download=track('download-event',()=>page.waitForEvent('download',{timeout:60000}),()=>{downloadReceived=true;});
  const click=track('button-click',()=>page.locator('#save').click({timeout:10000}),()=>{clicked=true;});
  if(token===null){const [result]=await Promise.all([download,click]);return result;}
  deadline=Date.now()+60000;
  // A click call can time out waiting for renderer/handler completion after
  // a genuine trusted event was delivered. Do not issue a second action.
  // The original download listener must still resolve inside its own bound.
  const outcome=p=>p.then(value=>({ok:true,value}),error=>({ok:false,error}));
  const d=outcome(download),c=await outcome(click);
  if(!c.ok&&c.error?.name!=='TimeoutError')throw c.error;
  const received=await d;
  if(!received.ok)throw received.error;
  const remaining=Math.min(1000,deadline-Date.now()),{proof,read}=await boundedWitness(page,token,remaining);
  if(!validTrustedReceipt(proof)){firstFailure??={phase:'trusted-click-proof',reason:'trusted-click-receipt-refused',witnessHold:read??trustedReceiptDiagnostic(proof)};throw c.ok?Error('ordinary Save trusted click receipt refused'):c.error;}
  token=null;
  if(!c.ok)try{observe({phase:'trusted-click-download-confirmed',reason:'pointer-completion-timeout',clicked:false,downloadReceived:true,trustedClickCount:1});}catch{}
  return received.value;
 }catch(error){
  // A failed actual action cannot be retried, replaced or extended beyond the
  // original deadlines; a blocked renderer is only evidence
  // that this follow-up observation was unavailable, not proof of its cause.
  const cleanup=token!==null?await boundedWitness(page,token,Math.min(1000,Math.max(0,(deadline??Date.now())-Date.now())),true):null;
  const timing=projectWitnessTiming(cleanup?.proof);
  try{const after=await observeAfterFailure(page);observe({...firstFailure,clicked,downloadReceived,before:projectSaveWitness(before),after,...(timing?{witnessTiming:timing}:{})});}catch{/* Passive diagnostics cannot mask the original failure. */}
  throw error;
 }
}
