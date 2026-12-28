// Separate, bounded diagnostic contract. This can never be a schema4 shard or
// a complete 51/384 aggregate, even if the selected document passes.
import {createHash} from 'node:crypto';
import {fixedShards,SHARDS} from './current-product-qa-shards.mjs';
const H=x=>createHash('sha256').update(x).digest('hex'),hex=x=>typeof x==='string'&&/^[a-f0-9]{64}$/u.test(x);
export const fixedManifestSHA='18712042fed9d8f5d6cf903f365b2892f6be934f14910747b55de0e0e0e498a5';
const need=(v,s)=>{if(!v)throw Error(s);},tokens=new WeakMap();
const docProjection=r=>Object.freeze({id:r.id,sourceSHA:r.sha256,pages:r.pages});
export function selectFocusedQA(manifestBytes,selector){
 need((Buffer.isBuffer(manifestBytes)||manifestBytes instanceof Uint8Array)&&manifestBytes.byteLength<=1_000_000&&H(manifestBytes)===fixedManifestSHA,'exact fixed manifest required');
 need(typeof selector==='string'&&selector.length<=100,'bounded selector required');
 const manifest=JSON.parse(Buffer.from(manifestBytes).toString('utf8')),groups=fixedShards(manifest);let shard,ids;
 const fixture=selector.match(/^fixture:([a-z0-9-]{1,80})$/u),group=selector.match(/^shard:([0-9]|1[01])$/u);
 if(fixture){shard=groups.findIndex(g=>g.rows.some(r=>r.id===fixture[1]));need(shard>=0,'unknown fixture selector');ids=new Set([fixture[1]]);}
 else if(group){shard=Number(group[1]);ids=new Set(groups[shard].rows.map(r=>r.id));}
 else throw Error('invalid focused selector');
 const executed=Object.freeze(groups[shard].rows.map(docProjection)),requested=Object.freeze(executed.filter(r=>ids.has(r.id)));
 need(requested.length>0&&executed.length>0&&executed.length<51&&requested.length<=executed.length,'bounded shard scope');
 const token=Object.freeze({selector,shard,requested,executed,wholeCorpusAcceptance:false});tokens.set(token,{manifest,shard,requested,executed});return token;
}
const actionReasons=new Set(['not-visible','not-enabled','not-stable','pointer-intercepted','detached','outside-viewport','click-timeout-unclassified','action-refused','download-event-timeout','locator-wait-unclassified','actionability-wait-unclassified','scroll-into-view-wait','pointer-dispatch-wait']);
const snapshotKeys=['count','connected','disabled','visible','viewport','pointer'];
const closed=(x,keys)=>x&&Object.getPrototypeOf(x)===Object.prototype&&Reflect.ownKeys(x).length===keys.length&&keys.every(k=>Object.hasOwn(Object.getOwnPropertyDescriptor(x,k)??{},'value'));
function snapshot(x){
 if(x===null||x===undefined)return null;
 need(closed(x,snapshotKeys),'focused snapshot shape');
 need([0,1,2].includes(x.count)&&['connected','disabled','visible'].every(k=>[null,true,false].includes(x[k]))&&['unknown','zero','outside','partial','inside'].includes(x.viewport)&&['unknown','none','self-or-descendant','other'].includes(x.pointer),'focused snapshot value');
 need(x.count===1||x.connected===null&&x.disabled===null&&x.visible===null&&x.viewport==='unknown'&&x.pointer==='unknown','non-unique Save snapshot must remain unknown');
 return Object.freeze(Object.fromEntries(snapshotKeys.map(k=>[k,x[k]])));
}
// Read only the closed diagnostic line emitted by the existing actual runner.
export function projectFocusedSaveDiagnostic(line,selection){
 try{
  const t=tokens.get(selection);if(!t||typeof line!=='string'||line.length>4096)return null;
  const x=JSON.parse(line),base=['id','stage','phase','reason','clicked','downloadReceived'];
  if(!closed(x,base)&&!closed(x,[...base,'before','after']))return null;
  if(!t.requested.some(r=>r.id===x.id)||x.stage!=='ordinary-save-diagnostic'||!['button-click','download-event'].includes(x.phase)||!actionReasons.has(x.reason)||typeof x.clicked!=='boolean'||typeof x.downloadReceived!=='boolean')return null;
  let after=null;if(x.after!==undefined&&x.after!==null){need(closed(x.after,['status','snapshot'])&&['observed','unavailable','snapshot-timeout'].includes(x.after.status),'focused after shape');const value=snapshot(x.after.snapshot);need((x.after.status==='observed')===Boolean(value),'focused after value');after={status:x.after.status,snapshot:value};}
  return Object.freeze({id:x.id,stage:x.stage,phase:x.phase,reason:x.reason,clicked:x.clicked,downloadReceived:x.downloadReceived,before:snapshot(x.before),after});
 }catch{return null;}
}
// aggregate must be the existing strict aggregateCurrentQA loaded from the
// independently pinned harness, not a caller-provided semantic oracle.
export function projectFocusedQA(selection,aggregate,receipt,expected,{runnerExit,sourceReceiptSHA,diagnostics=[]}={}){
 const t=tokens.get(selection);need(t&&typeof aggregate==='function'&&hex(sourceReceiptSHA),'focused input custody');
 need(receipt?.schema===4&&receipt.shard===t.shard&&Array.isArray(receipt.receipts)&&receipt.receipts.length===t.executed.length,'exact one existing shard receipt');
 const strict=aggregate(t.manifest,[receipt],expected);
 need(strict?.schema==='actual-current-product-qa-aggregate-v1'&&strict.completeActualPairedOutput===false&&strict.missingShards===SHARDS-1&&strict.observedDocuments===t.executed.length,'focused validation cannot be whole aggregate');
 const executed=t.executed.map(r=>{const d=strict.documents.find(x=>x.id===r.id);need(d&&d.sourceSHA===r.sourceSHA&&d.expectedPages===r.pages,'focused actual document identity');
  return {id:r.id,sourceSHA:r.sourceSHA,expectedPages:r.pages,observedPages:d.observedPages,completePairedPages:d.completePairedPages,independentVisualObservedPages:d.independentVisualObservedPages,heldPages:d.heldPages,stage:d.stage,failureReason:d.failureReason,successful:d.successful};});
 const allExecutedPassed=executed.every(d=>d.successful);need(runnerExit===(allExecutedPassed?0:1),'actual runner exit does not match strict shard observation');
 const requested=executed.filter(d=>t.requested.some(r=>r.id===d.id));need(requested.length===t.requested.length,'focused requested membership');
 return Object.freeze({schema:'focused-current-product-qa-v1',selector:selection.selector,executionMode:'existing-shard',shard:t.shard,sourceReceiptSHA,packageSHA:expected.packageSha,publicCommit:expected.publicCommit,observerRun:expected.run,observerAttempt:expected.attempt,requestedDocuments:requested,executedDocumentCount:executed.length,allExecutedPassed,focusedSuccessful:requested.every(d=>d.successful),missingShards:SHARDS-1,wholeCorpusAcceptance:false,semanticAcceptance:'unknown',visualAcceptance:'unknown',automaticPromotion:false,diagnostics:Object.freeze(diagnostics.map(x=>projectFocusedSaveDiagnostic(JSON.stringify(x),selection)).filter(Boolean))});
}
