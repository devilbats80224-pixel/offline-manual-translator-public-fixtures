// Historical source-crop evidence, never a current OCR or visual acceptance.
// The caller must pin the full plan bytes and re-extract actual original PDF
// bytes/native geometry/operator census for every selected page.
import {createHash} from 'node:crypto';
const H=x=>createHash('sha256').update(x).digest('hex'),J=x=>H(JSON.stringify(x));
const need=(x,s)=>{if(!x)throw Error(s);},hex=x=>typeof x==='string'&&/^[a-f0-9]{64}$/u.test(x),nat=x=>Number.isSafeInteger(x)&&x>=0;
const box=x=>Array.isArray(x)&&x.length===4&&x.every(nat)&&x[2]>x[0]&&x[3]>x[1];
const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const runs=new Map([['51520311114',[0,1,2,3,5]],['51523701843',[1,4,5,6,7,8,9,10,11]]]);
const memberKey=m=>m[0]+':'+m[1];
export function sourceGraphicCensusSHA(g){
 need(g&&hex(g.operatorSequenceSHA)&&[g.operatorCount,g.rasterOperatorCount,g.rasterRegionCount,g.annotationCount].every(nat)&&Array.isArray(g.operatorReceipts)&&Array.isArray(g.regions)&&g.regions.length===g.rasterRegionCount,'source graphic census');
 return J([g.operatorSequenceSHA,g.operatorCount,g.rasterOperatorCount,g.rasterRegionCount,g.annotationCount,g.vectorPaint,g.unboundRaster,g.needsGraphicScan,g.noGraphicPaintObserved,g.operatorReceipts,g.regions.map(r=>[r.operatorIndex,r.boundOrdinal,r.pixelBox,r.withinPage])]);
}
export function readDurableGraphicPlan(bytes,pin){
 need(Buffer.isBuffer(bytes)&&bytes.length<=2_000_000&&hex(pin)&&H(bytes)===pin,'durable graphic plan digest');
 const p=JSON.parse(bytes);
 need(p.schema==='durable-historical-graphic-source-custody-v1'&&p.sourceOnly===true&&p.acceptance===false&&p.sourceCoverageAcceptance==='unknown'&&p.semanticAcceptance==='unknown'&&p.visualAcceptance==='unknown'&&hex(p.manifestSHA)&&hex(p.historicalIndexSHA)&&hex(p.currentTypedIndexSHA)&&/^\d+$/u.test(p.currentTypedRun),'historical scope');
 need(Array.isArray(p.historicalArtifacts)&&p.historicalArtifacts.length===14&&Array.isArray(p.currentTypedReceipts)&&p.currentTypedReceipts.length===12,'historical receipt custody');
 const prior=new Set(),current=new Set();
 for(const r of p.historicalArtifacts){const k=r.run+':'+r.shard;need(runs.get(r.run)?.includes(r.shard)&&!prior.has(k)&&nat(r.artifactID)&&r.artifactID>0&&hex(r.zipSHA)&&hex(r.receiptSHA),'historic artifact pin');prior.add(k);}
 for(const r of p.currentTypedReceipts){need(nat(r.shard)&&r.shard<12&&!current.has(r.shard)&&nat(r.artifactID)&&r.artifactID>0&&hex(r.archiveSHA)&&hex(r.receiptSHA),'current typed receipt pin');current.add(r.shard);}
 need(Array.isArray(p.pages)&&p.pages.length<=384,'historic page inventory');
 const pages=new Set(),totals=new Map();let members=0,contexts=0;
 for(const q of p.pages){
  const pageKey=q.document+':'+q.page;need(typeof q.document==='string'&&/^[a-z0-9-]{1,100}$/u.test(q.document)&&nat(q.page)&&q.page>0&&q.page<=120&&[q.edition,q.sourceNativeSHA,q.sourceGeometrySHA,q.sourceCensusSHA,q.operatorSequenceSHA].every(hex)&&!pages.has(pageKey)&&Array.isArray(q.contexts)&&q.contexts.length>0,'historic page identity');pages.add(pageKey);
  const seen=new Set();
  for(const c of q.contexts){const key=c.run+':'+c.shard;need(prior.has(key)&&hex(c.cropSHA)&&box(c.box)&&Array.isArray(c.members)&&c.members.length>0&&c.members.length<=3000,'historic crop context');
   const bounds=[Infinity,Infinity,-Infinity,-Infinity];contexts++;
   for(const m of c.members){need(Array.isArray(m)&&m.length===4&&nat(m[0])&&nat(m[1])&&box(m[2])&&hex(m[3])&&!seen.has(memberKey(m)),'historic crop member');seen.add(memberKey(m));members++;const b=m[2];bounds[0]=Math.min(bounds[0],b[0]);bounds[1]=Math.min(bounds[1],b[1]);bounds[2]=Math.max(bounds[2],b[2]);bounds[3]=Math.max(bounds[3],b[3]);}
   need(same(bounds,c.box),'historical crop extent');
   const r=totals.get(c.run)??{members:0,contexts:0};r.members+=c.members.length;r.contexts++;totals.set(c.run,r);
  }
 }
 need(members===p.historicalMembers&&contexts===p.historicalCropContexts&&members===3861&&contexts===1193&&p.firstPassPositiveOutsideHistory===152&&totals.get('51520311114')?.members===467&&totals.get('51520311114')?.contexts===467&&totals.get('51523701843')?.members===3394&&totals.get('51523701843')?.contexts===726,'historic whole scope census');
 return p;
}
export function durableGraphicScope(p,run,shard){
 need(runs.get(run)?.includes(shard),'historical shard scope');
 const pages=p.pages.map(q=>({...q,contexts:q.contexts.filter(c=>c.run===run&&c.shard===shard)})).filter(q=>q.contexts.length);
 const members=pages.reduce((n,q)=>n+q.contexts.reduce((v,c)=>v+c.members.length,0),0),contexts=pages.reduce((n,q)=>n+q.contexts.length,0);
 need(members>0&&contexts>0,'historical shard empty');
 return {run,shard,pages,members,contexts};
}
export function rebindDurableGraphicPage(prior,current){
 need(prior.document===current.document&&prior.edition===current.edition&&prior.page===current.page&&prior.sourceNativeSHA===current.sourceNativeSHA&&prior.sourceGeometrySHA===current.sourceGeometrySHA&&prior.operatorSequenceSHA===current.graphicPlan?.operatorSequenceSHA&&prior.sourceCensusSHA===sourceGraphicCensusSHA(current.graphicPlan),'current original graphic identity drift; obtain exact current typed receipt');
 const actual=new Map();for(const r of current.graphicPlan.regions){const k=r.operatorIndex+':'+r.boundOrdinal;need(!actual.has(k),'duplicate current physical member');actual.set(k,r);}
 const seen=new Set();let members=0;
 for(const c of prior.contexts)for(const m of c.members){const k=memberKey(m),r=actual.get(k);need(r&&r.withinPage===true&&same(r.pixelBox,m[2])&&!seen.has(k),'current original ROI drift; obtain exact current typed receipt');seen.add(k);members++;}
 return {document:prior.document,page:prior.page,edition:prior.edition,sourceNativeSHA:prior.sourceNativeSHA,sourceGeometrySHA:prior.sourceGeometrySHA,operatorSequenceSHA:prior.operatorSequenceSHA,sourceCensusSHA:prior.sourceCensusSHA,historicalContexts:prior.contexts.length,historicalMembers:members,historicalContextSHA:J(prior.contexts),sourceOnly:true,currentOCR:false,acceptance:false,sourceCoverageAcceptance:'unknown',semanticAcceptance:'unknown',visualAcceptance:'unknown'};
}
