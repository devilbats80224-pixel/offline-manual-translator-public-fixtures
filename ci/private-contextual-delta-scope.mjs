import {createHash} from 'node:crypto';
const sha=b=>createHash('sha256').update(b).digest('hex');
const need=(v,s)=>{if(!v)throw Error(s);};
const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
export const pins=Object.freeze({
 delta:'96d3d89253e7ec7f38db8273664a780da5a500221ec49e893a57a8913694fefe',
 bank:'3f8f40f9fe189f36db129968ce8ec92f27577e6bebeab8b30091a3992bc693cf',
 prior:'d9e5da9a53fcf52638dda106748c9d51e1dcee26adb6a72737eb80013a09f3fe',
 priorPack:'efe82daf1ee404732c75866d342d86b34e47215ac05b5fb903b532cab85c08e7',
 sourceCommit:'5621f750203df21189115b9640481a06962d1673',
 sourceTree:'87f19733b040280594ebbc5fea4cca4307f8edc0'});
export const approvedReviewPins=new Set(['110c1bd91dfeab051d63d48811fb572dacb43be735667b92980d70d01200dcc6','3e6d8ae8e9ac31ccac6d78b7855cb1c6c01c7dda2647e2bf1fc2831112c0bd31','a202d9af22ea1628e275de7ab99958d60b8ddc7816d816adc424c0873f5e6b02','fe1ff916ffd811f1826d41bb13a51c88503ed07f2307421869dc8ad07ee6d68d','5ad2643417c0b01bf333be02be9495468bc2cd2743b2b43ebb304c4d0fae0a72']);
export function selectDelta(bank,delta,prior){
 need(bank.schema==='owner-reviewed-corpus-bank-v1'&&delta.schema==='owner-reviewed-corpus-correction-delta-v1'&&delta.baseBankSHA===pins.bank&&delta.sourceManifestSHA===bank.sourceManifestSHA,'delta-bank-binding');
 need(prior.schema==='owner-private-v2-applicability-runtime-proof-v1'&&prior.sourceBankSHA===pins.bank&&prior.sourceCommit===pins.sourceCommit&&prior.sourceTree===pins.sourceTree&&prior.reviewedRows===346&&prior.v2TransportEntries===218&&prior.ownerDeviceImported===false&&prior.productionRuntime===false&&prior.visualAccepted===0,'prior-source-proof');
 const base=new Map(bank.rows.map(r=>[r.index,r])),proof=new Map(prior.rows.map(r=>[r.index,r]));
 need(base.size===346&&bank.rows.length===346&&proof.size===346&&prior.rows.length===346,'prior-exact-census');
 for(const [i,r] of base){const p=proof.get(i);need(p?.document===r.document&&p.uid===r.uid&&p.sourceSHA===r.sourceSHA&&p.draftSHA===r.draftSHA,'prior-row-identity');}
 need(prior.rows.filter(r=>r.status==='v2-runtime-three-path-verified'&&r.fresh===true&&r.saved===true&&r.sop===true).length===218&&prior.rows.filter(r=>r.status==='exact-source-v3-required'&&r.v3Binding).length===95,'prior-confirmed-counts');
 need(delta.rows.length===43&&delta.releaseExisting.length===6&&delta.companionChecks.length===3,'delta-partition');
 const changed=new Map();for(const r of delta.rows){
   need(!base.has(r.index)&&!changed.has(r.index)&&sha(r.source)===r.sourceSHA&&sha(r.draft)===r.draftSHA&&sha(JSON.stringify(r.sourceBoxes))===r.sourceBoxesSHA&&(r.originalDraftSHA!==r.draftSHA||[271,292].includes(r.index)&&r.mode==='atomic')&&/^[a-f0-9]{64}$/u.test(r.correctionOwnerReceiptSHA)&&/^[a-f0-9]{64}$/u.test(r.correctionPeerReceiptSHA),'new-reviewed-correction');
   const {originalDraftSHA,correctionOwnerReceiptSHA,correctionPeerReceiptSHA,...row}=r;changed.set(r.index,row);
 }
 for(const r of delta.releaseExisting){const old=base.get(r.index),p=proof.get(r.index);need(old?.mode==='incomplete-reviewed-group-hold'&&p?.status==='incomplete-reviewed-group-hold'&&!changed.has(r.index)&&old.sourceSHA===r.sourceSHA&&old.draftSHA===r.draftSHA&&same(old.group,r.group),'release-only-held-partner');changed.set(r.index,{...old,mode:'atomic',group:r.group});}
 for(const r of delta.companionChecks){const old=base.get(r.index);need(old&&changed.has(r.index)&&r.oldDraftSHA===old.draftSHA&&same(r.group,old.group)&&/^[a-f0-9]{64}$/u.test(r.correctionPeerReceiptSHA),'companion-exact-re-review');}
 const rows=[...changed.values()].sort((a,b)=>a.index-b.index);
 need(rows.every(r=>approvedReviewPins.has(r.sourceReviewSHA)),'exact-review-authority');
 need(rows.length===49&&rows.filter(r=>r.mode==='single').length===28&&rows.filter(r=>r.mode==='atomic').length===20&&rows.filter(r=>r.mode==='incomplete-reviewed-group-hold').length===1,'delta-exact-modes');
 for(const r of rows.filter(r=>r.mode==='atomic')){const g=r.group;need(Array.isArray(g)&&g.length>=2&&new Set(g).size===g.length&&g.includes(r.index)&&g.every(i=>{const v=changed.get(i);return v?.mode==='atomic'&&same(v.group,g)&&v.document===r.document&&v.uid.split(':')[0]===r.uid.split(':')[0];}),'atomic-complete-delta');}
 const held=rows.find(r=>r.mode.includes('hold'));need(held.index===20&&same(held.group,[20,21])&&!changed.has(21)&&base.get(21)?.mode==='incomplete-reviewed-group-hold','held-pair-no-release');
 return rows;
}
export function readDeltaScope(bankBytes,deltaBytes,priorBytes){
 need(sha(bankBytes)===pins.bank&&sha(deltaBytes)===pins.delta&&sha(priorBytes)===pins.prior,'immutable-delta-files');
 return selectDelta(JSON.parse(bankBytes),JSON.parse(deltaBytes),JSON.parse(priorBytes));
}
