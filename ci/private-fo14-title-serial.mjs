// In-process direct execution of the exact Worker-internal ordered session.
// No browser/ordinary Save/low-core admission or partial output claim.
import {readFile} from 'node:fs/promises';import {createHash,randomBytes} from 'node:crypto';import {fileURLToPath} from 'node:url';
import {getDocument,OPS} from 'pdfjs-dist/legacy/build/pdf.mjs';import {createCanvas as canvas} from '@napi-rs/canvas';
import {admitContextualReviewPack} from '../src/private-contextual-reviewed-batch.mjs';
import {createFo14TitleNativeSession} from '../src/native-fo14-title-serial-session.mjs';
const sha=b=>createHash('sha256').update(b).digest('hex'),need=(v,s)=>{if(!v)throw Error(s);};
const open=data=>getDocument({data,disableFontFace:true,isEvalSupported:false,useSystemFonts:false,useWorkerFetch:false,standardFontDataUrl:fileURLToPath(new URL('../node_modules/pdfjs-dist/standard_fonts/',import.meta.url)),wasmUrl:fileURLToPath(new URL('../node_modules/pdfjs-dist/wasm/',import.meta.url))});
function createCanvas(w,h){const c=canvas(w,h);c.toBlob=f=>void c.encode('png').then(b=>f(new Blob([b],{type:'image/png'})));return c;}
let stage='exact-private-identity',page=0;
try{
 need(process.env.GITHUB_REPOSITORY==='devilbats80224-pixel/offline-manual-translator-public-fixtures'&&process.env.PRIVATE_REPO==='true'&&process.env.PRIVATE_REPO_ID==='1509056338','private-owner');
 const source=new Uint8Array(await readFile('../fixtures/foamtec-14.pdf')),pack=await readFile('../ci/owner-reviewed-fo14-title-pack-8.json');
 const sourceSha='6b257c08507a149d252142216543f372a3c835b7af2f9fb9fba6625834a596e7';
 need(source.length===14780934&&sha(source)===sourceSha&&sha(pack)==='54629a27166564ddcd0ccb137017c08a54d4ff40354db5f981632adf3c3b9bf2','exact source and eight transports');
 const approved=await admitContextualReviewPack({raw:pack.toString('utf8'),existing:[],confirm:v=>v.count===8&&v.newCount===8});need(approved?.length===8,'exact approved eight');
 const started=performance.now(),nonce=randomBytes(16).toString('hex'),version='d284a33b7b0a47280902d6871b81500d2f9414a1af01a506341997eb0bac0b86';
 stage='original session seal';
 const session=await createFo14TitleNativeSession({source,entries:approved,open,OPS,createCanvas,operationNonce:nonce,version,onStage:(s,p)=>{stage=s;page=p??0;}});
 const sealMs=Math.round(performance.now()-started);need(session&&sealMs<=9000,'exact bounded original/session seal');
 let prior=sourceSha,final=null;const receipts=[];
 for(let i=1;i<=8;i++){
  page=i;stage='ordered title page';const at=performance.now(),r=await session.advance({nonce,version,page:i,priorSha:prior}),ms=Math.round(performance.now()-at);
  need(r&&r.page===i&&r.nonce===nonce&&r.version===version&&ms<=9000,'actual bounded page proof');
  if(i<8){need(r.kind==='fo14-title-page-proved'&&r.priorSha===prior&&!Object.hasOwn(r,'bytes')&&r.finalSha!==prior,'no partial output');receipts.push({page:i,priorSha:prior,finalSha:r.finalSha,proofSha:r.proofSha,elapsedMs:ms,partialBytesExposed:false});}
  else{need(r.kind==='fo14-title-complete'&&r.receipts.length===8&&r.proofs.length===8&&r.finalSha===sha(r.bytes)&&r.finalSha!==prior,'exact complete bytes and final digest');receipts.push({page:i,priorSha:prior,finalSha:r.finalSha,proofSha:r.receipts[7].proofSha,elapsedMs:ms,partialBytesExposed:false});final=r;}
  prior=r.finalSha;
  console.log(JSON.stringify({stage:'actual ordered Fo14 page proof',page:i,priorSha:receipts.at(-1).priorSha,finalSha:prior,proofSha:receipts.at(-1).proofSha,elapsedMs:ms,maxRSSKiB:process.resourceUsage().maxRSS,partialBytesExposed:false}));
 }
 const elapsedMs=Math.round(performance.now()-started);need(final&&elapsedMs<=81000,'complete bounded ordered proof');
 for(const [i,p] of final.proofs.entries()){
  need(p.page===i+1&&p.sourceSha===receipts[i].priorSha&&p.finalSha===receipts[i].finalSha&&p.scopes.length===2&&p.changes.length===2&&p.changes.every((r,j)=>r.scale===[1,1.5][j]&&r.carrierDelta===0&&[r.removed,r.written,r.finalDelta].every(d=>d.exterior===0&&d.overlap===0&&d.foreignInk===0&&d.counts.length===2&&d.counts.every(n=>Number.isSafeInteger(n)&&n>=20))),'exact page proof counts');
  need(sha(JSON.stringify(p))===receipts[i].proofSha,'exact page proof digest');
 }
 console.log(JSON.stringify({stage:'actual exact Fo14 ordered session final proof',sourceSha,finalSha:final.finalSha,closureSha:final.closureSha,sealMs,elapsedMs,maxRSSKiB:process.resourceUsage().maxRSS,pages:8,nativeScopes:16,receipts,proofs:final.proofs,ordinarySaveVerified:false,workerVerified:false,lowCoreAdmitted:false,ownerDeviceImported:false,modelCalls:0}));
}catch(e){console.error(JSON.stringify({stage,page,expected:'exact bounded ordered page proof, final whole-document closure and no partial output',actual:'held',reason:e?.message?.match(/^[a-zA-Z0-9 /_-]{1,100}$/u)?.[0]??'typed-stage-held'}));process.exitCode=1;}
