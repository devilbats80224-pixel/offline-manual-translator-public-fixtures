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
export async function ordinarySaveDownload(page,observe=()=>{},before=null){
 let clicked=false,downloadReceived=false,firstFailure=null;
 const track=(phase,call,success)=>Promise.resolve().then(call).then(value=>{success();return value;},error=>{
  firstFailure??={phase,reason:failureKind(error,phase)};throw error;
 });
 try{
  // Queue the actual event waiter before the real pointer action; both must
  // succeed. Preserve the original timeout on each branch.
  const download=track('download-event',()=>page.waitForEvent('download',{timeout:60000}),()=>{downloadReceived=true;});
  const click=track('button-click',()=>page.locator('#save').click({timeout:10000}),()=>{clicked=true;});
  const [result]=await Promise.all([download,click]);
  return result;
 }catch(error){
  // The user action has already failed. Observation cannot retry, replace or
  // extend either original deadline, and a blocked renderer is only evidence
  // that this follow-up observation was unavailable, not proof of its cause.
  try{const after=await observeAfterFailure(page);observe({...firstFailure,clicked,downloadReceived,before:projectSaveWitness(before),after});}catch{/* Passive diagnostics cannot mask the original failure. */}
  throw error;
 }
}
