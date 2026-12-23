import {createHash} from 'node:crypto';
const sha=b=>createHash('sha256').update(b).digest('hex'),need=x=>{if(!x)throw Error('private fixture selected scope guard');};
export function validateHeldSelection(registry,selection,prior,packageSha){
 need(prior.schema===1&&selection.schema===1&&prior.packageSha===packageSha&&selection.packageSha===packageSha&&prior.run===selection.priorRun&&prior.head===selection.priorHead&&Array.isArray(prior.receipts)&&prior.receipts.length===8);
 const receipts=[],shards=new Set();
 for(const p of prior.receipts){
  need(Number.isInteger(p.shard)&&p.shard>=0&&p.shard<8&&!shards.has(p.shard)&&typeof p.rawReceipt==='string'&&sha(p.rawReceipt)===p.rawReceiptSha&&/^[a-f0-9]{64}$/u.test(p.archiveSha));shards.add(p.shard);
  const d=JSON.parse(p.rawReceipt),expected=registry.filter((_,i)=>i%8===p.shard);
  need(d.schema===1&&d.run===prior.run&&d.attempt==='1'&&d.packageSha===packageSha&&d.shard===p.shard&&Array.isArray(d.receipts)&&d.receipts.length===expected.length);
  for(const [i,r] of d.receipts.entries()){
   const source=expected[i];need(r.id===source.id&&r.sourceSha===source.sha256&&r.pages===source.pages&&r.packageSha===packageSha&&typeof r.successful==='boolean');
   if(r.successful){need(r.stage==='observed'&&r.outward===0&&r.pagesObserved.length===source.pages&&/^[a-f0-9]{64}$/u.test(r.outputSha)&&r.resultSha===sha(JSON.stringify([r.sourceSha,packageSha,r.outputSha,r.pagesObserved])));}
   else need(r.stage==='exact-public-source'&&r.pagesObserved.length===0&&r.outputSha===null&&r.modelRequests===null);
   receipts.push(r);
  }
 }
 need(receipts.length===registry.length&&new Set(receipts.map(x=>x.id)).size===registry.length);
 const failed=receipts.filter(x=>!x.successful).map(x=>x.id).sort(),accepted=receipts.filter(x=>x.successful);
 need(Array.isArray(selection.ids)&&selection.ids.length===failed.length&&new Set(selection.ids).size===failed.length&&[...selection.ids].sort().every((x,i)=>x===failed[i]));
 return {selected:registry.filter(x=>failed.includes(x.id)),previousObserved:accepted.length,previousObservedPages:accepted.reduce((n,x)=>n+x.pages,0),untouched:accepted.map(x=>x.id)};
}
