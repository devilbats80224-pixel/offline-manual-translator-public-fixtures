// Fresh ordinary-install, read-only browser storage observations. No app flag
// can authorize a pair; the caller must independently bind actual native
// source and current displayed target and run the existing local verifier.
import {createHash} from 'node:crypto';
import {validNativeReadingGroup} from './current-product-qa-native-reading-groups.mjs';
const sha=x=>createHash('sha256').update(x).digest('hex');
const hex=x=>typeof x==='string'&&/^[a-f0-9]{64}$/u.test(x);
const nat=x=>Number.isSafeInteger(x)&&x>=0;
const exact=(x,k)=>x&&typeof x==='object'&&Object.keys(x).sort().join('|')===k.slice().sort().join('|');
const terminalStates=['not-eligible','no-current-proposals','held','unchanged','readback-confirmed','reused-no-fresh-translation'];
const receiptStates=['verified-current-relation','existing-reviewed-context','target-reproof-held','review-required','source-only','untranslated','not-verified'];
const states=['already-pinned','new-context-review-input','held'];
const memoryStates=['not-applicable','not-independently-reproved','not-found','already-bound','stored-source-or-quality-held','stored-context-held','new-durable-readback'];
// The only named scope vocabulary comes from the current product's exact
// namedCorrectionHeading and detectAutomaticMemoryScope readers. Artifacts
// carry its SHA only; the independent aggregate recomputes the context.
const scopes=[null,'fab:amat-endura-degas','fab:amat-endura-preclean','fab:amat-endura-transfer','fab:amat-endura-buffer','fab:amat-p5000-pecvd','fab:amat-p5000-chamber-a-teos','fab:lam-2300-exelan-flex-hotplate-oxide','fab:tel-g5-rie-pc','litho:kla-tencor-p15','fab:amat-wxz-wxp','litho:asml-pas5500-300-stepper'];
const scopeForSHA=new Map(scopes.map(s=>[sha(JSON.stringify(s)),s]));
const reusableFields=['termsSHA','nativePageLinesSHA','adjacentPageLinesSHA','documentLinesSHA','profile','contextSHA'];
const reusableProof=(proof,{edition,page,ordinal,anchor,nativeSHA,geometrySHA,scope})=>exact(proof,reusableFields)&&['fab','litho'].includes(proof.profile)&&reusableFields.filter(k=>k!=='profile').every(k=>hex(proof[k]))&&proof.contextSHA===sha(JSON.stringify(['independent-native-reusable-context-v1',edition,page,ordinal,anchor,nativeSHA,geometrySHA,proof.nativePageLinesSHA,proof.adjacentPageLinesSHA,proof.documentLinesSHA,proof.termsSHA,scope,proof.profile]));
const reportKeys=['input','eligible','alreadyBound','duplicateOrHeld','reproofRejected','capacityHeld','newPairs','conflictBlocked','durableReadback','changed'];
const validBatch=b=>b===null||exact(b,reportKeys)&&reportKeys.slice(0,-2).every(k=>nat(b[k]))&&typeof b.changed==='boolean'&&typeof b.durableReadback==='boolean'&&b.changed===b.durableReadback;
export async function readAssociationStores(input){
 // Exact fresh CI browser only. Separate databases require two readonly
 // transactions; start them concurrently. History uses a bounded key query
 // and one exact get in the same transaction, never unbounded getAll.
 const edition=typeof input==='object'&&input!==null?input.edition:input,measure=typeof input==='object'&&input?.measure===true;
 const began=performance.now(),metrics={},tick=(k,t)=>{metrics[k]=Math.round(performance.now()-t);};
 const digests=new Map();
 const hash=s=>{if(typeof s!=='string')throw Error('stored target shape');if(!digests.has(s))digests.set(s,crypto.subtle.digest('SHA-256',new TextEncoder().encode(s)).then(b=>Array.from(new Uint8Array(b),v=>v.toString(16).padStart(2,'0')).join('')));return digests.get(s);};
 const started=performance.now(),existing=await indexedDB.databases();tick('catalogMs',started);
 const read=async(name,store,key,label)=>{
  if(!existing.some(x=>x.name===name)){metrics[label+'OpenMs']=0;metrics[label+'ReadMs']=0;return null;}
  const openStart=performance.now();
  const db=await new Promise((resolve,reject)=>{const q=indexedDB.open(name);q.onupgradeneeded=()=>{q.transaction.abort();reject(Error('unexpected database creation'));};q.onerror=()=>reject(Error('database read held'));q.onsuccess=()=>resolve(q.result);});tick(label+'OpenMs',openStart);
  const readStart=performance.now();
  try{return await new Promise((resolve,reject)=>{
   const tx=db.transaction(store,'readonly'),os=tx.objectStore(store);let value,held=false;
   tx.oncomplete=()=>held?reject(Error('fresh history identity held')):resolve(value);
   tx.onabort=tx.onerror=()=>reject(Error('database read held'));
   if(key!==undefined){const q=os.get(key);q.onsuccess=()=>{value=q.result;};return;}
   const keys=os.getAllKeys(undefined,2);keys.onsuccess=()=>{
    const found=keys.result;if(found.length>1||edition===null&&found.length!==0){held=true;return;}
    if(found.length===0){value=[];return;}
    if(typeof found[0]!=='string'||!/[0-9a-f]{64}/u.test(found[0])||found[0].length!==64){held=true;return;}
    const q=os.get(found[0]);q.onsuccess=()=>{if(q.result?.key!==found[0]){held=true;return;}value=[q.result];};
   };
  });}finally{db.close();tick(label+'ReadMs',readStart);}
 };
 const [history,memory]=await Promise.all([read('paperflow-document-history-v1','docs',undefined,'history'),read('paperflow-vetted-memory-v1','memory','vetted','memory')]);
 const records=(history??[]).filter(r=>r.state==='saved'&&r.fileDigest===edition);
 const hashStart=performance.now();let memoryRows=[],revision=null;
 if(memory){
  if(memory.version!==1||!Number.isSafeInteger(memory.revision)||memory.revision<1||typeof memory.cleared!=='boolean')throw Error('invalid durable identity');
  revision=memory.revision;
  const parsed=JSON.parse(memory.data.automatic||'{"version":1,"rows":[]}');
  if(parsed.version!==1||!Array.isArray(parsed.rows)||parsed.rows.length>(input?.previewOnly===true?5000:240))throw Error('invalid durable memory');
  memoryRows=await Promise.all(parsed.rows.map(async r=>({key:r.key,targetSHA:r.blocked===true?null:await hash(r.translation)})));
 }
 let pages=records.length===1?[]:null;
 if(records.length===1&&Array.isArray(records[0].associationEvidence)){
  const record=records[0];
  pages=await Promise.all(record.associationEvidence.map(async p=>({edition:p.edition,page:p.page,pageSHA:p.pageSHA,automaticStore:p.automaticStore,paintAuthority:p.paintAuthority,rows:await Promise.all(p.rows.map(async r=>({ordinal:r.ordinal,sourceSHA:r.sourceSHA,targetSHA:r.targetSHA,state:r.state,storedTargetSHA:await hash(record.body[p.page-1].result[r.ordinal])})))})));
 }
 tick('hashMs',hashStart);tick('totalMs',began);
 const snapshot={records:records.length,pages,revision,memoryRows};
 return measure?{snapshot,metrics}:snapshot;
}
const memoryMap=rows=>{
 if(!Array.isArray(rows)||rows.length>240||rows.some(r=>!exact(r,['key','targetSHA'])||!hex(r.key)||r.targetSHA!==null&&!hex(r.targetSHA))||new Set(rows.map(r=>r.key)).size!==rows.length)throw Error('memory receipt shape');
 return new Map(rows.map(r=>[r.key,r.targetSHA]));
};
const pinKey=(p,r)=>JSON.stringify([p.edition,p.page,r.ordinal,r.sourceSHA,r.targetSHA,p.sourceNativeSHA,p.sourceGeometrySHA,r.sourceAnchorSHA]);
export async function projectAssociation({edition,terminal,before,after,pages,body,pins,verifyReusable,scope,profile,reusableScope=scope,readingGroups=new Map()}){
 if(!hex(edition)||!exact(terminal,['edition','historySaved','state','batch'])||terminal.edition!==edition||typeof terminal.historySaved!=='boolean'||!terminalStates.includes(terminal.state)||!validBatch(terminal.batch))throw Error('association terminal identity');
 const prior=memoryMap(before.memoryRows),next=memoryMap(after.memoryRows);
 const revisions=[before.revision,after.revision];
 if(revisions.some(x=>x!==null&&(!nat(x)||x<1))||prior.size!==0||before.records!==0)throw Error('not fresh association witness');
 const stored=after.pages,seen=new Set(),rows=[];
 if(!terminal.historySaved&&after.records>0&&terminal.state!=='reused-no-fresh-translation')throw Error('unconfirmed history commit');
 if(terminal.historySaved&&(after.records!==1||!Array.isArray(stored)||stored.length>pages.length))throw Error('missing durable history readback');
 if(terminal.state==='readback-confirmed'&&(!terminal.batch?.durableReadback||next.size===0||terminal.batch.newPairs!==[...next.values()].filter(x=>x!==null).length||!nat(after.revision)||after.revision<2||before.revision!==null&&after.revision<=before.revision))throw Error('missing durable memory readback');
 const pinsByKey=new Map(),pinsByContext=new Map();
 for(const pin of pins){const k=pinKey(pin,{...pin,sourceAnchorSHA:pin.nativeAnchorSHA});pinsByKey.set(k,[...(pinsByKey.get(k)??[]),pin]);if(hex(pin.contextSHA))pinsByContext.set(pin.contextSHA,[...(pinsByContext.get(pin.contextSHA)??[]),pin]);}
 const flat=pages.flatMap(p=>(p.rows??[]).filter(r=>r.kind==='body').map(r=>({p,r}))),positions=new Map(flat.map((v,i)=>[v.r,i]));
 const bound=v=>v&&v.p.bodyPaired&&v.p.omittedRows===0&&v.p.observedPairIdentityComplete&&hex(v.r.sourceAnchorSHA)&&v.p.rows.filter(q=>q.kind==='body'&&q.sourceAnchorSHA===v.r.sourceAnchorSHA).length===1;
 const context=(p,r)=>{
  const i=positions.get(r),previous=flat[i-1],next=flat[i+1];
  if(!['fab','litho'].includes(profile)||!scopes.includes(scope)||!bound(flat[i])||
     (previous?!bound(previous)||previous.p.page<p.page-1:p.page!==1)||(next?!bound(next)||next.p.page>p.page+1:p.page!==pages.length))return null;
  const previousSHA=previous?.r.sourceSHA??'document-start',nextSHA=next?.r.sourceSHA??'document-end';
  return {profile,scopeSHA:sha(JSON.stringify(scope)),previousSHA,nextSHA,contextSHA:sha(JSON.stringify(['reviewed-native-context-v1',profile,scope,'complete-native-prose',previousSHA,r.sourceSHA,nextSHA]))};
 };
 for(const p of pages){
  if(p.schema!=='actual-current-page-qa-projection-v1')continue;
  const found=terminal.historySaved?stored.filter(x=>x.page===p.page):[];
  const live=found.length===1?found[0]:null;
  const bodyRows=p.rows.filter(x=>x.kind==='body'),pair=body[p.page];
  if(live){
   if(live.edition!==edition||!hex(live.pageSHA)||live.automaticStore!==false||live.paintAuthority!==false||seen.has(live.page)||!Array.isArray(live.rows)||live.rows.length!==bodyRows.length||!pair||pair.source.length!==bodyRows.length||pair.target.length!==bodyRows.length)throw Error('association page readback mismatch');
   seen.add(live.page);
  }
  for(const r of bodyRows){
   const evidence=live?.rows[r.ordinal-1],s=pair?.source[r.ordinal-1],t=pair?.target[r.ordinal-1];
   if(evidence&&(!exact(evidence,['ordinal','sourceSHA','targetSHA','state','storedTargetSHA'])||evidence.ordinal!==r.ordinal-1||!receiptStates.includes(evidence.state)||evidence.sourceSHA!==r.sourceSHA||evidence.targetSHA!==r.targetSHA||evidence.storedTargetSHA!==r.targetSHA||sha(s)!==r.sourceSHA||sha(t)!==r.targetSHA))throw Error('current association pair mismatch');
   const candidates=pinsByKey.get(pinKey(p,r))??[],active=candidates.filter(x=>['approved-complete','verified-relation','context-verified-relation','page-local-context-verified','typed-role-verified','typed-label-verified','named-header-verified','structural-role-verified'].includes(x.state)&&hex(x.contextSHA)&&hex(x.reviewEvidenceSHA));
   const native=p.bodyPaired&&p.omittedRows===0&&p.observedPairIdentityComplete&&hex(r.sourceAnchorSHA)&&bodyRows.filter(q=>q.sourceAnchorSHA===r.sourceAnchorSHA).length===1;
   const clean=native&&r.sourceSHA!==r.targetSHA&&r.category==='chineseScreenClear'&&r.qaFlags.length===0;
   const independentlyReproved=clean&&r.procedureRelation===true;
   const candidateGroup=readingGroups.get(p.page+':'+r.ordinal),group=(!native&&r.sourceAnchorSHA===null&&p.bodyPaired&&p.omittedRows===0&&p.observedPairIdentityComplete&&validNativeReadingGroup(candidateGroup,p,r))?candidateGroup:null;
   const memoryClean=clean||!!group&&r.sourceSHA!==r.targetSHA&&['unboundSource','chineseScreenClear'].includes(r.category)&&r.qaFlags.length===0&&/[\p{Script=Han}]/u.test(t);
   const ctx=independentlyReproved?context(p,r):null;
   const state=clean&&active.length===1&&(evidence?.state==='existing-reviewed-context'||independentlyReproved&&evidence?.state==='verified-current-relation')?'already-pinned':
    independentlyReproved&&ctx&&evidence?.state==='verified-current-relation'&&candidates.length===0&&!(pinsByContext.get(ctx.contextSHA)??[]).some(x=>x.targetSHA!==r.targetSHA)?'new-context-review-input':'held';
   let memoryState='not-applicable',memoryReproof=null,memoryPairSHA=null;
   // Match the actual independent memory key/target first, even when the
   // older page-level procedure diagnostic did not verify the pair. That
   // observation alone never authorizes reuse or a context-free relation.
   if(evidence?.state==='verified-current-relation'&&scope&&scopes.includes(scope)){
    const key=sha(JSON.stringify(['verified-automatic-phrase-v1',scope,s.trim().replace(/\s+/gu,' ')]));
    if(next.get(key)===r.targetSHA&&terminal.state==='readback-confirmed'){
     memoryPairSHA=sha(JSON.stringify(['memory-pair-observation-v1',key,r.targetSHA]));
     memoryState=memoryClean?'stored-context-held':'stored-source-or-quality-held';
     if(memoryClean&&reusableScope===scope){
      const proof=await verifyReusable(s,t,scope,p.page,r.ordinal);
      if(reusableProof(proof,{edition,page:p.page,ordinal:r.ordinal,anchor:group?.groupSHA??r.sourceAnchorSHA,nativeSHA:p.sourceNativeSHA,geometrySHA:p.sourceGeometrySHA,scope})){
       memoryReproof=proof;memoryState=prior.get(key)===r.targetSHA?'already-bound':'new-durable-readback';
      }
     }
    }else if(independentlyReproved)memoryState='not-found';
   }
   const memoryScopeSHA=['new-durable-readback','already-bound','stored-source-or-quality-held','stored-context-held'].includes(memoryState)?sha(JSON.stringify(scope)):null;
   const proofGroup=group&&memoryPairSHA?group:null;
   const memoryProofSHA=memoryScopeSHA===null?null:sha(JSON.stringify([proofGroup?'actual-local-memory-readback-v3-group':'actual-local-memory-readback-v2',edition,p.page,r.ordinal,r.sourceSHA,r.targetSHA,memoryScopeSHA,before.revision,after.revision,memoryState,memoryPairSHA,memoryReproof,...(proofGroup?[proofGroup.groupSHA]:[])]));
   rows.push({page:p.page,ordinal:r.ordinal,sourceSHA:r.sourceSHA,targetSHA:r.targetSHA,nativeAnchorSHA:r.sourceAnchorSHA,...(proofGroup?{nativeReadingGroup:proofGroup}:{}),sourceNativeSHA:p.sourceNativeSHA,sourceGeometrySHA:p.sourceGeometrySHA,pageReceiptSHA:live?.pageSHA??null,liveState:evidence?.state??null,context:state==='new-context-review-input'?ctx:null,state,memoryState,memoryScopeSHA,memoryProofSHA,memoryPairSHA,memoryReproof});
  }
 }
 if(terminal.historySaved&&seen.size!==stored.length)throw Error('unbound history page');
 return {schema:rows.some(r=>r.nativeReadingGroup)?'fresh-association-observer-v3-group':'fresh-association-observer-v2',edition,terminalState:terminal.state,historyReadback:terminal.historySaved,batch:terminal.batch,baselineMemoryCount:prior.size,finalMemoryCount:next.size,beforeRevision:before.revision,afterRevision:after.revision,rows,automaticPromotion:false};
}
export function validateAssociationProjection(a,d){
 if(!exact(a,['schema','edition','terminalState','historyReadback','batch','baselineMemoryCount','finalMemoryCount','beforeRevision','afterRevision','rows','automaticPromotion'])||!['fresh-association-observer-v2','fresh-association-observer-v3-group'].includes(a.schema)||a.edition!==d.sourceSha||!terminalStates.includes(a.terminalState)||typeof a.historyReadback!=='boolean'||!validBatch(a.batch)||a.baselineMemoryCount!==0||!nat(a.finalMemoryCount)||a.finalMemoryCount>240||a.automaticPromotion!==false||![a.beforeRevision,a.afterRevision].every(x=>x===null||nat(x)&&x>0)||!Array.isArray(a.rows))return false;
 if(a.terminalState==='readback-confirmed'&&(!a.batch?.durableReadback||a.finalMemoryCount===0||!nat(a.afterRevision)||a.afterRevision<2||a.beforeRevision!==null&&a.afterRevision<=a.beforeRevision||a.batch.newPairs>a.finalMemoryCount))return false;
 const expected=d.pagesObserved.flatMap(p=>(p.rows??[]).filter(r=>r.kind==='body').map(r=>({p,r})));
 if(a.rows.length!==expected.length||(a.schema==='fresh-association-observer-v3-group')!==a.rows.some(r=>!!r?.nativeReadingGroup))return false;
 const groupClaims=new Map();for(const q of a.rows)if(q?.nativeReadingGroup){const g=q.nativeReadingGroup;if(!Array.isArray(g.memberIndices)||g.memberIndices.length>256)return false;for(const n of g.memberIndices){const k=q.page+':'+n;if(groupClaims.has(k))return false;groupClaims.set(k,true);}};
 const bound=v=>v&&v.p.bodyPaired&&v.p.omittedRows===0&&v.p.observedPairIdentityComplete&&hex(v.r.sourceAnchorSHA)&&v.p.rows.filter(q=>q.kind==='body'&&q.sourceAnchorSHA===v.r.sourceAnchorSHA).length===1;
 return expected.every(({p,r},i)=>{const q=a.rows[i];const g=q?.nativeReadingGroup,groupBound=!!g&&r.sourceAnchorSHA===null&&p.bodyPaired&&p.omittedRows===0&&p.observedPairIdentityComplete&&validNativeReadingGroup(g,p,r)&&hex(q.memoryPairSHA)&&['new-durable-readback','stored-context-held','stored-source-or-quality-held'].includes(q.memoryState);return exact(q,['page','ordinal','sourceSHA','targetSHA','nativeAnchorSHA','sourceNativeSHA','sourceGeometrySHA','pageReceiptSHA','liveState','context','state','memoryState','memoryScopeSHA','memoryProofSHA','memoryPairSHA','memoryReproof',...(g?['nativeReadingGroup']:[])])&&(!g||groupBound)&&q.page===p.page&&q.ordinal===r.ordinal&&q.sourceSHA===r.sourceSHA&&q.targetSHA===r.targetSHA&&q.nativeAnchorSHA===r.sourceAnchorSHA&&q.sourceNativeSHA===p.sourceNativeSHA&&q.sourceGeometrySHA===p.sourceGeometrySHA&&(q.pageReceiptSHA===null||hex(q.pageReceiptSHA))&&(q.liveState===null||receiptStates.includes(q.liveState))&&states.includes(q.state)&&memoryStates.includes(q.memoryState)&&
  (q.state!=='new-context-review-input'?q.context===null:exact(q.context,['profile','scopeSHA','previousSHA','nextSHA','contextSHA'])&&['fab','litho'].includes(q.context.profile)&&scopeForSHA.has(q.context.scopeSHA)&&q.context.contextSHA===sha(JSON.stringify(['reviewed-native-context-v1',q.context.profile,scopeForSHA.get(q.context.scopeSHA),'complete-native-prose',q.context.previousSHA,q.sourceSHA,q.context.nextSHA]))&&bound(expected[i])&&(expected[i-1]?bound(expected[i-1])&&expected[i-1].p.page>=p.page-1&&q.context.previousSHA===expected[i-1].r.sourceSHA:p.page===1&&q.context.previousSHA==='document-start')&&(expected[i+1]?bound(expected[i+1])&&expected[i+1].p.page<=p.page+1&&q.context.nextSHA===expected[i+1].r.sourceSHA:p.page===d.pagesObserved.length&&q.context.nextSHA==='document-end'))&&
  (q.state==='held'||bound(expected[i])&&a.historyReadback&&hex(q.pageReceiptSHA)&&hex(q.nativeAnchorSHA)&&r.category==='chineseScreenClear'&&r.qaFlags.length===0&&r.sourceSHA!==r.targetSHA&&(q.state==='already-pinned'?(q.liveState==='existing-reviewed-context'||q.liveState==='verified-current-relation'&&r.procedureRelation===true):q.liveState==='verified-current-relation'&&r.procedureRelation===true))&&
  (['new-durable-readback','already-bound','stored-source-or-quality-held','stored-context-held'].includes(q.memoryState)?scopeForSHA.has(q.memoryScopeSHA)&&scopeForSHA.get(q.memoryScopeSHA)!==null&&hex(q.memoryPairSHA)&&q.memoryProofSHA===sha(JSON.stringify([g?'actual-local-memory-readback-v3-group':'actual-local-memory-readback-v2',a.edition,q.page,q.ordinal,q.sourceSHA,q.targetSHA,q.memoryScopeSHA,a.beforeRevision,a.afterRevision,q.memoryState,q.memoryPairSHA,q.memoryReproof,...(g?[g.groupSHA]:[])])):q.memoryScopeSHA===null&&q.memoryProofSHA===null&&q.memoryPairSHA===null)&&
  (q.memoryState!=='already-bound')&&
  (q.memoryState==='new-durable-readback'?reusableProof(q.memoryReproof,{edition:a.edition,page:q.page,ordinal:q.ordinal,anchor:g?.groupSHA??q.nativeAnchorSHA,nativeSHA:q.sourceNativeSHA,geometrySHA:q.sourceGeometrySHA,scope:scopeForSHA.get(q.memoryScopeSHA)}):q.memoryReproof===null)&&
  (!['stored-source-or-quality-held','stored-context-held'].includes(q.memoryState)||a.historyReadback&&hex(q.pageReceiptSHA)&&q.liveState==='verified-current-relation'&&a.terminalState==='readback-confirmed'&&a.batch?.durableReadback)&&
  (q.memoryState!=='new-durable-readback'||(bound(expected[i])&&r.category==='chineseScreenClear'||groupBound&&['unboundSource','chineseScreenClear'].includes(r.category))&&r.qaFlags.length===0&&r.sourceSHA!==r.targetSHA&&a.terminalState==='readback-confirmed'&&a.batch?.durableReadback&&q.liveState==='verified-current-relation'&&a.historyReadback&&hex(q.pageReceiptSHA)&&(hex(q.nativeAnchorSHA)||groupBound));});
}
