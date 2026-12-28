// Read only actual terminal contextual CAS counters + independent durable
// key/target hash snapshot and exact current body target join. Never infer
// independent contextual meaning from a count or a target hash alone.
const nat=n=>Number.isSafeInteger(n)&&n>=0&&n<=5000,hex=x=>typeof x==='string'&&/^[a-f0-9]{64}$/u.test(x);
const keys=['input','eligible','alreadyBound','duplicateOrHeld','reproofRejected','capacityHeld','newPairs','conflictBlocked','durableReadback','changed'];
const rows=q=>Array.isArray(q)&&q.length<=5000&&q.every(r=>r&&hex(r.key)&&(r.targetSHA===null||hex(r.targetSHA)))&&new Set(q.map(r=>r.key)).size===q.length?new Map(q.map(r=>[r.key,r.targetSHA])):null;
export function projectNovelContextualEvidence({terminal,current,before,after,pages}={}){
 try{
  if(!terminal||terminal.schema!=='contextual-memory-observation-v1'||JSON.stringify(terminal)!==JSON.stringify(current))return null;
  const a=rows(before?.memoryRows),b=rows(after?.memoryRows);if(!a||!b||!nat(before.revision)||!nat(after.revision)||after.revision<before.revision||!Array.isArray(pages))return null;
  const incremental=terminal.incremental;
  if(incremental!==null&&(!incremental||Object.keys(incremental).sort().join('|')!==keys.slice().sort().join('|')||!keys.slice(0,-2).every(k=>nat(incremental[k]))||incremental.durableReadback!==true||incremental.changed!==true))return null;
  const added=[...b].filter(([key,target])=>!a.has(key)&&hex(target));
  const currentBody=pages.filter(p=>p.bodyPaired&&p.observedPairIdentityComplete).flatMap(p=>p.rows.filter(r=>r.kind==='body'&&hex(r.sourceSHA)&&hex(r.targetSHA)&&hex(r.sourceAnchorSHA)&&r.sourceSHA!==r.targetSHA));
  const uniqueTargetJoins=added.filter(([,target])=>currentBody.filter(r=>r.targetSHA===target).length===1).length;
  return {schema:'novel-contextual-durable-observation-v1',incremental:incremental===null?null:Object.fromEntries(keys.map(k=>[k,incremental[k]])),actualNewKeys:added.length,currentUniqueTargetJoins:uniqueTargetJoins,exactCountAgreement:incremental!==null&&incremental.newPairs===added.length&&after.revision>before.revision,independentContextApproval:false,saveVerified:false};
 }catch{return null;}
}
