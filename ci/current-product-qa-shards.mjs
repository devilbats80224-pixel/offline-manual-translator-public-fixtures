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

export const REVIEWED_NATIVE_TWO_PREVIEW_TARGET='reviewed-native-two-editions';
export const CORNELL_PREVIEW_TARGET='cornell-stepper-reviewed',CORNELL_TEL_PREVIEW_TARGET='cornell-tel-reviewed',TEL_PREVIEW_TARGET='tel-current-main-reviewed';
const exactPreviewTargets=Object.freeze({
 'reviewed-native-foamtec-04-rotation':Object.freeze({id:'foamtec-04',sha256:'d321224692b53902043c190366a761ac219177a4acf0c178db9c4462c36efc9c',shard:6,pages:11}),
 'foamtec-10-p5':Object.freeze({id:'foamtec-10',sha256:'e0d1ddd1ce70631d6b9eec37859238098472c962a8028444de849a10c5d07acf',shard:1}),
 [CORNELL_PREVIEW_TARGET]:Object.freeze({id:'asml-cornell-stepper-training',sha256:'00f31ba740ad48291f44630b04535e649f3be106ac801ed7151176736abeb042',shard:4,pages:14}),
 [TEL_PREVIEW_TARGET]:Object.freeze({id:'tel-oxs-appnote',sha256:'74e5101041acbe79c79ffbb571f20b04756fec4f42e5b6223520d47c49321e03',shard:5,pages:7})
});
export function fixedPreviewRows(manifest,shard,target='fixed51'){
 need(Number.isInteger(shard)&&shard>=0&&shard<SHARDS,'preview shard');
 const rows=fixedShards(manifest)[shard].rows;
 if(target==='fixed51')return rows;
 const expected=target==='reviewed-native-vector-two-editions'?(shard===6?exactPreviewTargets['reviewed-native-foamtec-04-rotation']:shard===5?{id:'kla-arizona-p15',sha256:'762f9b40602d95fa60be69bd7094c1480b1be0c69bebaa07485eb61db71a16d3',shard:5,pages:8}:null):(target===REVIEWED_NATIVE_TWO_PREVIEW_TARGET||target==='reviewed-native-lithius-only')?(shard===2?{id:'tel-lithius-pm',sha256:'1e08aa896827a0c5a06e2613b4bb6e219e44bd714dcf86987429a4cc84d64122',shard:2,pages:17}:target===REVIEWED_NATIVE_TWO_PREVIEW_TARGET&&shard===5?{id:'kla-arizona-p15',sha256:'762f9b40602d95fa60be69bd7094c1480b1be0c69bebaa07485eb61db71a16d3',shard:5,pages:8}:null):target===CORNELL_TEL_PREVIEW_TARGET?(shard===4?exactPreviewTargets[CORNELL_PREVIEW_TARGET]:shard===5?exactPreviewTargets[TEL_PREVIEW_TARGET]:null):Object.hasOwn(exactPreviewTargets,target)?exactPreviewTargets[target]:null;
 need(!!expected&&expected.shard===shard,'preview target partition');
 const selected=rows.filter(r=>r.id===expected.id&&r.sha256===expected.sha256&&(expected.pages===undefined||r.pages===expected.pages));
 need(selected.length===1,'preview target exact edition');return selected;
}
