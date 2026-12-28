// Independently join actual saved history evidence to the current displayed
// body identities. Closed states only; no approval, promotion or Save grant.
const hex=x=>typeof x==='string'&&/^[a-f0-9]{64}$/u.test(x);
const states=new Set(['verified-current-relation','existing-reviewed-context','target-reproof-held','review-required','source-only','untranslated','not-verified']);
const exact=(v,keys)=>v&&typeof v==='object'&&Object.keys(v).sort().join('|')===keys.slice().sort().join('|');
export function projectCurrentPreviewHistoryAssociation({edition,terminal,after,pages}={}){
 const counts={};let joinedRows=0,joinedPages=0;
 const result=(status,firstRefusal=null)=>({schema:'actual-preview-history-association-v1',status,firstRefusal,joinedPages,joinedRows,stateCounts:{...counts},independentContextApproval:false,automaticPromotion:false,saveVerified:false});
 try{
  if(!hex(edition)||terminal?.edition!==edition||typeof terminal.historySaved!=='boolean'||!Array.isArray(pages))return result('held','terminal-current');
  if(!terminal.historySaved)return after?.records===0?result('no-history'):result('held','history-record-unexpected');
  if(after?.records!==1||!Array.isArray(after.pages)||after.pages.length>pages.length)return result('held','history-record-shape');
  const seen=new Set();
  for(const stored of after.pages){
   const page=pages.find(p=>p.page===stored?.page&&p.edition===edition);
   if(!stored||stored.edition!==edition||!Number.isSafeInteger(stored.page)||stored.page<1||seen.has(stored.page)||!hex(stored.pageSHA)||stored.automaticStore!==false||stored.paintAuthority!==false||!Array.isArray(stored.rows)||!page?.bodyPaired||!page.observedPairIdentityComplete)return result('held','history-page-current');
   const body=page.rows.filter(r=>r.kind==='body');if(stored.rows.length!==body.length)return result('held','history-row-count');
   const verified=[];
   for(const row of body){const e=stored.rows[row.ordinal-1];if(!Number.isSafeInteger(row.ordinal)||row.ordinal<1||!exact(e,['ordinal','sourceSHA','targetSHA','state','storedTargetSHA'])||e.ordinal!==row.ordinal-1||!states.has(e.state)||!hex(row.sourceSHA)||!hex(row.targetSHA)||e.sourceSHA!==row.sourceSHA||e.targetSHA!==row.targetSHA||e.storedTargetSHA!==row.targetSHA)return result('held','history-row-current');verified.push(e.state);}
   seen.add(stored.page);joinedPages++;joinedRows+=verified.length;for(const v of verified)counts[v]=(counts[v]??0)+1;
  }
  const expected=pages.filter(p=>p.bodyPaired&&p.observedPairIdentityComplete&&p.rows.some(r=>r.kind==='body'));
  if(expected.length===0)return result('no-current-body');
  return expected.every(p=>seen.has(p.page))?result('current-history-readback'):result('partial','history-page-missing');
 }catch{return result('held','history-readback-exception');}
}
