import {readFile,writeFile,mkdtemp,appendFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';import {join,resolve} from 'node:path';import {fileURLToPath}from'node:url';
import {getDocument,OPS,VerbosityLevel}from'pdfjs-dist/legacy/build/pdf.mjs';
import {extractNativePdfPageText}from'../src/native-page-text.mjs';
import {contextualUnitNeighbors}from'../src/private-contextual-reviewed-batch.mjs';
const sha=b=>createHash('sha256').update(b).digest('hex'),need=(x,s)=>{if(!x)throw Error(s);},same=(a,b)=>JSON.stringify(a)===JSON.stringify(b),quant=a=>a.map(x=>Math.round(x*1000)),box=b=>Array.isArray(b)&&b.length===4&&b.every(Number.isFinite)&&b[2]>0&&b[3]>0;
const root=resolve(process.env.PRIVATE_FIXTURE_ROOT??'');const pin='f34276ab2d99f8da2fe3f873a1b21174aa997490e15d7553c07d43b3c5f0d115';
const sourcePins={
 'owner-reviewed-corpus-bank-346.json':'3f8f40f9fe189f36db129968ce8ec92f27577e6bebeab8b30091a3992bc693cf',
 'owner-reviewed-corpus-correction-delta-43.json':'96d3d89253e7ec7f38db8273664a780da5a500221ec49e893a57a8913694fefe',
 'owner-reviewed-operational-delta-11.json':'af0d5e68b9082a8a4185b1e4aa51768eb4617cb48d4f21d1a7e82c8f61f7c51c',
 'owner-reviewed-partial-context-delta-18.json':'3a51bbed8bb4ad9eadc0aea7f5ec117f3936e3fe5c0dd561082866785c4e1d43'};
let stage='owner-private-source';try{
 need(process.env.GITHUB_REPOSITORY==='devilbats80224-pixel/offline-manual-translator-public-fixtures'&&process.env.PRIVATE_REPO==='true','private-scope');
 const payloadRaw=await readFile(join(root,'ci','owner-reviewed-visible-callouts-39.json'));need(sha(payloadRaw)===pin,'fixed-bank');const payload=JSON.parse(payloadRaw),seen=new Set(),by=new Map(),docs=new Map();
 need(payload.schema==='owner-reviewed-visible-callouts-source-only-v1'&&payload.draftSHA==='cf79e1bc15c36ddf06f7df8d619e6273ab9d5ab109b16851d94763cd002c8974'&&payload.amendmentSHA==='6b76c9847925b2fbe83a03f7e5bfe0f961181e7cc1fedad97531bb3bef15911f'&&payload.rows.length===39&&payload.runtimeAdmitted===0&&payload.visualAccepted===0,'source-only-schema');
 for(const [file,hash]of Object.entries(sourcePins)){const b=await readFile(join(root,'ci',file));need(sha(b)===hash,'prior-bank-pin');for(const r of JSON.parse(b).rows)seen.add(JSON.stringify([r.document,r.uid]));}
 const manifestBytes=await readFile(join(root,'manifest.json'));need(sha(manifestBytes)==='18712042fed9d8f5d6cf903f365b2892f6be934f14910747b55de0e0e0e498a5','fixed-manifest');const manifest=JSON.parse(manifestBytes),fixtures=new Map(manifest.rows.map(x=>[x.id,x]));
 for(const r of payload.rows){
  const id=JSON.stringify([r.document,r.uid]);need(!seen.has(id)&&!by.has(r.index)&&/^[a-z0-9-]+$/u.test(r.document)&&/^\d+:\d+$/u.test(r.uid)&&r.paintBlocked===true&&r.sourceReviewSHA===payload.amendmentSHA&&r.sourceReceiptSHA===payload.draftSHA&&sha(r.source)===r.sourceSHA&&sha(r.draft)===r.draftSHA&&r.sourceBoxes.length>0&&r.sourceBoxes.every(box)&&sha(JSON.stringify(r.sourceBoxes))===r.sourceBoxesSHA&&r.neighborSHA.length===2&&fixtures.get(r.document)?.sha256===r.edition,'exact-novel-row');
  seen.add(id);by.set(r.index,r);const list=docs.get(r.document)??[];list.push(r);docs.set(r.document,list);
 }
 need(docs.size===7&&payload.rows.filter(r=>r.actualVisible===true).length===34&&payload.rows.filter(r=>r.mode==='atomic').length===23,'exact-scope-census');
 for(const r of payload.rows)if(r.mode==='atomic'){need(Array.isArray(r.group)&&r.group.includes(r.index)&&new Set(r.group).size===r.group.length&&r.group.every(i=>{const v=by.get(i);return v&&v.document===r.document&&v.mode==='atomic'&&v.uid.split(':')[0]===r.uid.split(':')[0]&&same(v.group,r.group);}), 'complete-reviewed-group');}
 for(const k of ['fetch','XMLHttpRequest','WebSocket','EventSource','WebTransport','importScripts'])if(k in globalThis)Object.defineProperty(globalThis,k,{value:()=>{throw Error('network-disabled');},writable:false,configurable:false});
 const output=[];let pagesRead=0,adjacentPagesRead=0;
 for(const [name,rows]of docs){let task;const fixture=fixtures.get(name),result=[];try{
  stage='exact-fixture';const bytes=await readFile(join(root,'fixtures',name+'.pdf'));need(sha(bytes)===fixture.sha256&&bytes.length===fixture.bytes,'source-bytes');
  task=getDocument({data:new Uint8Array(bytes),disableFontFace:true,isEvalSupported:false,useSystemFonts:false,useWorkerFetch:false,verbosity:VerbosityLevel.ERRORS,standardFontDataUrl:fileURLToPath(new URL('../node_modules/pdfjs-dist/standard_fonts/',import.meta.url)),wasmUrl:fileURLToPath(new URL('../node_modules/pdfjs-dist/wasm/',import.meta.url))});const pdf=await task.promise;need(pdf.numPages===fixture.pages,'pages');
  const sections=Array(pdf.numPages),targetPages=new Set(rows.map(r=>Number(r.uid.split(':')[0])));
  async function getPage(p){
   if(p<1||p>pdf.numPages)return null;if(sections[p-1])return sections[p-1];
   const pg=await pdf.getPage(p);try{const raw=await pg.getTextContent();need(raw.items.length<=1500,'page-bound');const native=await extractNativePdfPageText({pg,raw,view:pg.getViewport({scale:1}),p,OPS});need(native?.section,'native-source');sections[p-1]=native.section;pagesRead++;if(!targetPages.has(p))adjacentPagesRead++;return native.section;}finally{pg.cleanup();}
  }
  for(const p of targetPages)await getPage(p);
  const doc={fileDigest:fixture.sha256,sections};
  stage='source-row-and-geometry';
  for(const r of rows){const report={index:r.index,document:name,uid:r.uid,sourceSHA:r.sourceSHA,draftSHA:r.draftSHA,status:'pending',role:r.role,paintBlocked:true,runtimeAdmitted:false,visualAccepted:false};result.push(report);
   const p=Number(r.uid.split(':')[0]),s=sections[p-1],q=s.units.flatMap((u,i)=>u.text===r.source?[i]:[]);if(q.length!==1){report.status=q.length?'source-duplicate-held':'source-text-changed-held';continue;}
   const i=q[0],u=s.units[i],boxes=u.boxes?.map(({x,y,w,h})=>[x,y,w,h]);if(!boxes?.length||!boxes.every(box)||!same(boxes.map(quant),r.sourceBoxes.map(quant))){report.status='source-geometry-held';continue;}
   if(i===0)await getPage(p-1);if(i===s.units.length-1)await getPage(p+1);
   const neighbors=await contextualUnitNeighbors(doc,s,i);if(!same(neighbors,r.neighborSHA)){report.status='source-neighbors-held';continue;}
   report.page=p;report.rowIndex=i;report.rotation=s.view.rotation;report.boxes=boxes;report.neighborSHA=neighbors;
   // Source identity is not authority for replacing underlying screenshot or link.
   // No pack, renderer, model, image, annotation mutation or claimed runtime.
   report.status='exact-source-bound-anchor-paint-held';
  }
  for(const r of rows.filter(x=>x.mode==='atomic')){const report=result.find(x=>x.index===r.index);if(report.status!=='exact-source-bound-anchor-paint-held')continue;const members=r.group.map(i=>result.find(x=>x.index===i));if(members.some((q,j)=>q?.status!=='exact-source-bound-anchor-paint-held'||q.page!==report.page||(j>0&&q.rowIndex!==members[j-1]?.rowIndex+1)))report.status='atomic-current-source-held';}
  output.push(...result);console.log(JSON.stringify({document:name,rows:rows.length,counts:Object.fromEntries([...new Set(result.map(r=>r.status))].map(k=>[k,result.filter(x=>x.status===k).length]))}));
 }catch{output.push(...rows.map(r=>({index:r.index,document:name,uid:r.uid,sourceSHA:r.sourceSHA,draftSHA:r.draftSHA,role:r.role,status:'document-held-'+stage,paintBlocked:true,runtimeAdmitted:false,visualAccepted:false})));console.log(JSON.stringify({document:name,stage,status:'document-held'}));}finally{await task?.destroy().catch(()=>{});}}
 stage='receipt-only';need(output.length===39&&new Set(output.map(r=>r.index)).size===39&&pagesRead<=27&&output.every(r=>r.paintBlocked&&!r.runtimeAdmitted&&!r.visualAccepted),'bounded-source-proof');
 const counts=Object.fromEntries([...new Set(output.map(r=>r.status))].map(k=>[k,output.filter(r=>r.status===k).length]));const summary={schema:'owner-visible-callout-source-binding-proof-v1',bankSHA:pin,sourceCommit:process.env.HARNESS_COMMIT,sourceTree:process.env.HARNESS_TREE,pagesRead,adjacentPagesRead,counts,reviewedRows:39,transportEntries:0,paintBlocked:39,runtimeAdmitted:0,visualAccepted:0,rows:output};
 const dir=await mkdtemp(join(process.env.RUNNER_TEMP,'visible-callout-source-')),file=join(dir,'visible-callout-source-receipt.json'),data=JSON.stringify(summary)+'\n';await writeFile(file,data,{flag:'wx',mode:0o600});need(sha(await readFile(file))===sha(data),'receipt');await appendFile(process.env.GITHUB_OUTPUT,'receipt_ready=true\nreceipt_path='+dir+'\n');console.log(JSON.stringify({stage:'source-only',pagesRead,adjacentPagesRead,counts,paintBlocked:39,transportEntries:0}));
}catch{console.error(JSON.stringify({stage,expected:'exact fixed source scope and anchor-held receipt only',actual:'stage-held'}));process.exitCode=1;}
