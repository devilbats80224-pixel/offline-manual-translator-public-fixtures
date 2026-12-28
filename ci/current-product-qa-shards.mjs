// One exact manifest, deterministic independent page-balanced groups.
export const SHARDS=12;
const hex=s=>typeof s==='string'&&/^[a-f0-9]{64}$/.test(s);
const need=(v,msg)=>{if(!v)throw Error(msg);};
export function fixedShards(manifest){
 need(manifest?.schema===1&&Array.isArray(manifest.rows)&&manifest.rows.length===51,'fixed source census');
 const groups=Array.from({length:SHARDS},()=>({rows:[],pages:0}));
 const ids=new Set();
 for(const r of manifest.rows){
  need(/^[a-z0-9-]+$/.test(r.id)&&!ids.has(r.id)&&hex(r.sha256)&&Number.isSafeInteger(r.pages)&&r.pages>0&&r.pages<=120&&Number.isSafeInteger(r.bytes)&&r.bytes>0&&r.bytes<=24*1024*1024,'invalid fixed edition');
  ids.add(r.id);
 }
 need(manifest.rows.reduce((n,r)=>n+r.pages,0)===384&&manifest.rows.reduce((n,r)=>n+r.bytes,0)===87013468,'fixed source totals');
 for(const r of [...manifest.rows].sort((a,b)=>b.pages-a.pages||a.id.localeCompare(b.id,'en'))){
  const index=groups.reduce((best,g,i)=>g.pages<groups[best].pages?i:best,0);
  groups[index].rows.push(r);groups[index].pages+=r.pages;
 }
 need(groups.every(g=>g.rows.length>0&&g.rows.length<=6&&g.pages<=35),'shard budget');
 return groups;
}

export const CORNELL_PREVIEW_TARGET='cornell-stepper-reviewed',CORNELL_TEL_PREVIEW_TARGET='cornell-tel-reviewed',TEL_PREVIEW_TARGET='tel-current-main-reviewed';
const exactPreviewTargets=Object.freeze({
 'fo11-complete-current':Object.freeze({id:'foamtec-11',sha256:'055856c92056b76851d49f2ca0d54e52104967bdfb3f41f4062098bb4cd91e39',shard:8,pages:1}),
 'foamtec-10-p5':Object.freeze({id:'foamtec-10',sha256:'e0d1ddd1ce70631d6b9eec37859238098472c962a8028444de849a10c5d07acf',shard:1}),
 [CORNELL_PREVIEW_TARGET]:Object.freeze({id:'asml-cornell-stepper-training',sha256:'00f31ba740ad48291f44630b04535e649f3be106ac801ed7151176736abeb042',shard:4,pages:14}),
 [TEL_PREVIEW_TARGET]:Object.freeze({id:'tel-oxs-appnote',sha256:'74e5101041acbe79c79ffbb571f20b04756fec4f42e5b6223520d47c49321e03',shard:5,pages:7})
});
export const MIT_DECODE_DIAGNOSTIC='mit-lam-page1-decode-diagnostic',FO15_DECODE_DIAGNOSTIC='foamtec-15-page1-decode-diagnostic',FIXED_MISSED_TARGET='fixed51-missed71',FIXED_REMAINING_TARGET='fixed51-remaining70',DECODE_HELD_TARGET='fixed51-decode-held17',READINESS_HELD_TARGET='fixed51-readiness-held25',CORNELL_HELD_FIVE_TARGET='cornell-readiness-held-five',CORNELL_CURRENT_P1_TARGET='cornell-current-page1-only';
export const DECODE_HELD_DOCS=Object.freeze(['yale-kla-p7','foamtec-06','foamtec-15']);
// Frozen all-page misses from actual run52182159816.
const fixedMissedRows=Object.freeze([{"id":"asml-cornell-stepper-training","sha256":"00f31ba740ad48291f44630b04535e649f3be106ac801ed7151176736abeb042","pages":14,"shard":4},{"id":"yale-kla-p7","sha256":"74d40a3588a7d5680a89357920155c187bb904dede174113593b8ba2abbe0a7c","pages":8,"shard":4},{"id":"foamtec-06","sha256":"40328dda117a2b4d8c16b962d95bfd19b81482e5a6d7b556da4692ab63972589","pages":6,"shard":4},{"id":"foamtec-15","sha256":"80a9dbd7c3b4c7e74c3508572c1fb9231078e355896fdf477b501792a64c307e","pages":4,"shard":4},{"id":"tel-oxs-appnote","sha256":"74e5101041acbe79c79ffbb571f20b04756fec4f42e5b6223520d47c49321e03","pages":7,"shard":5},{"id":"rit-asml","sha256":"311eb23235d25c57912cfc20ee2da7ae811d9ce074e8abdb2bb16e2fa25973d9","pages":11,"shard":7},{"id":"foamtec-25","sha256":"b77de5a6d48c50b209f2e2e325d121d181bf1f6c906e74eb5fbce2162891e7a3","pages":8,"shard":7},{"id":"kla-tencor-utah","sha256":"f534328bd2d1f3bbb1f85bcb0f025110e3f38e5dc238742ef100488ecfe1a793","pages":7,"shard":7},{"id":"foamtec-02","sha256":"0aa5585ccffa3e70552d4dbcc369b586236a35f64cf7c2db72a8575f43b1ff5a","pages":4,"shard":7},{"id":"mit-lam-rainbow","sha256":"27a4f231981ad978c7444bee3bb00f7639e58ea40c6e3ae715046323bec72b1b","pages":2,"shard":7}].map(Object.freeze));
export function fixedPreviewRows(manifest,shard,target='fixed51',decodeDoc){
 need(Number.isInteger(shard)&&shard>=0&&shard<SHARDS,'preview shard');
 const rows=fixedShards(manifest)[shard].rows;
 if(target==='fixed51')return rows;
 if(target===READINESS_HELD_TARGET||target===CORNELL_HELD_FIVE_TARGET||target===CORNELL_CURRENT_P1_TARGET){
  if(target===CORNELL_HELD_FIVE_TARGET||target===CORNELL_CURRENT_P1_TARGET)need(shard===4,'Cornell held five shard only');
  const id=shard===4?'asml-cornell-stepper-training':shard===7?'rit-asml':null,expected=fixedMissedRows.find(r=>r.shard===shard&&r.id===id);
  need(!!expected,'exact readiness-held shard');
  const chosen=rows.filter(r=>r.id===expected.id&&r.sha256===expected.sha256&&r.pages===expected.pages);
  need(chosen.length===1,'exact readiness-held edition');return chosen;
 }
 if(target===DECODE_HELD_TARGET){
  need(shard===4&&DECODE_HELD_DOCS.includes(decodeDoc),'exact decode-held worker');
  const expected=fixedMissedRows.filter(r=>r.shard===4&&r.id===decodeDoc),chosen=rows.filter(r=>expected.some(e=>e.id===r.id&&e.sha256===r.sha256&&e.pages===r.pages));
  need(expected.length===1&&chosen.length===1,'exact decode-held edition');return chosen;
 }
 if(target===MIT_DECODE_DIAGNOSTIC||target===FO15_DECODE_DIAGNOSTIC||target===FIXED_MISSED_TARGET||target===FIXED_REMAINING_TARGET){
  const expected=fixedMissedRows.filter(r=>r.shard===shard&&(target!==MIT_DECODE_DIAGNOSTIC||r.id==='mit-lam-rainbow')&&(target!==FO15_DECODE_DIAGNOSTIC||r.id==='foamtec-15'));
  need(expected.length>0,'exact missed observation partition');
  const chosen=rows.filter(r=>expected.some(e=>e.id===r.id&&e.sha256===r.sha256&&e.pages===r.pages));
  need(chosen.length===expected.length,'exact missed observation edition');return chosen;
 }
 const expected=target===CORNELL_TEL_PREVIEW_TARGET?(shard===4?exactPreviewTargets[CORNELL_PREVIEW_TARGET]:shard===5?exactPreviewTargets[TEL_PREVIEW_TARGET]:null):Object.hasOwn(exactPreviewTargets,target)?exactPreviewTargets[target]:null;
 need(!!expected&&expected.shard===shard,'preview target partition');
 const selected=rows.filter(r=>r.id===expected.id&&r.sha256===expected.sha256&&(expected.pages===undefined||r.pages===expected.pages));
 need(selected.length===1,'preview target exact edition');return selected;
}

// Prior MIT p1 already genuinely observed independently with the same package.
// This distinct replay admits only the remaining pages, never the old 313.
export function fixedRemainingPreviewPages(manifest,shard,row){
 const selected=fixedPreviewRows(manifest,shard,FIXED_REMAINING_TARGET);
 need(selected.some(r=>r===row),'exact selected remaining source');
 return Object.freeze(Array.from({length:row.pages},(_,i)=>i+1).filter(p=>row.id!=='mit-lam-rainbow'||p!==1));
}

export function fixedDecodeHeldPreviewPages(manifest,shard,row,decodeDoc){
 const selected=fixedPreviewRows(manifest,shard,DECODE_HELD_TARGET,decodeDoc);
 need(selected.length===1&&selected[0]===row,'exact decode-held remaining source');
 return Object.freeze(Array.from({length:row.pages},(_,i)=>i+1).filter(p=>row.id!=='foamtec-15'||p!==1));
}

export function fixedReadinessPreviewPages(manifest,shard,row,target){
 need(target===READINESS_HELD_TARGET||target===CORNELL_HELD_FIVE_TARGET||target===CORNELL_CURRENT_P1_TARGET,'exact readiness page target');
 need(fixedPreviewRows(manifest,shard,target).includes(row),'exact readiness source row');
 // First seek p13/14 never attempted, then p12 current read held, then
 // early p1/p2 now that their own figures have had time to complete.
 return Object.freeze(target===CORNELL_CURRENT_P1_TARGET?[1]:target===CORNELL_HELD_FIVE_TARGET?[13,14,12,1,2]:Array.from({length:row.pages},(_,i)=>i+1));
}
