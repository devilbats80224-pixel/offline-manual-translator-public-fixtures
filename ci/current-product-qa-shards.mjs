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
