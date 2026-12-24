// Exact owner-reviewed public-fixture context source applicability. No model,
// OCR, rendering, external publisher downloads, or private source in logs.
import {readFile,writeFile,mkdtemp,appendFile,stat} from 'node:fs/promises';
import {createHash} from 'node:crypto';import {join,resolve} from 'node:path';import {fileURLToPath} from 'node:url';
import {runtimeProofIdentity,findRuntimeProof} from './private-contextual-proof-identity.mjs';
import {getDocument,OPS} from 'pdfjs-dist/legacy/build/pdf.mjs';
import {extractNativePdfPageText} from '../src/native-page-text.mjs';
import {detectDocumentProfile} from '../src/document-profile.mjs';
import {defaultTerms} from '../src/glossary.mjs';import {parseGlossary,renderText} from '../src/core.mjs';
import {maintenanceContext} from '../src/translation-quality.mjs';
import {detectDocumentChamber} from '../src/chamber-context.mjs';
import {detectAutomaticMemoryScope} from '../src/automatic-translation-memory.mjs';
import {cassetteFeedProcedureContext} from '../src/procedure-zh.mjs';
import {createContextualReviewEntry,contextualPageDigest,contextualUnitNeighbors,contextualReviewPack,admitContextualReviewPack} from '../src/private-contextual-reviewed-batch.mjs';
import {resolveReviewedSourcePage} from '../src/private-reviewed-source-association.mjs';
import {fileCorrectionScope,serializeCorrections,readCorrections} from '../src/translation-memory.mjs';
import {approveSopContextualPack,scopeSopContextualPack,admitSopContextualSession,releaseSopContextualPack} from '../src/sop-contextual-session.mjs';
const sha=b=>createHash('sha256').update(b).digest('hex'),need=(v,s)=>{if(!v)throw Error(s);},hash=v=>typeof v==='string'&&/^[a-f0-9]{64}$/u.test(v),same=(a,b)=>JSON.stringify(a)===JSON.stringify(b),quant=b=>b.map(v=>Math.round(v*1000));
const root=resolve(process.env.PRIVATE_FIXTURE_ROOT??'');


const box=b=>Array.isArray(b)&&b.length===4&&b.every(Number.isFinite)&&b[2]>0&&b[3]>0;
const pageNo=r=>Number(r.uid.split(':')[0]);
const contextFor=(doc,index,profile)=>{const lines=doc.sections[index]?.units.map(u=>u.text)??[],first=doc.sections.slice(0,2).flatMap(s=>s.units.map(u=>u.text)),adjacent=o=>{const p=doc.sections[index+o];return p?{page:p.p,lines:p.units.map(u=>u.text)}:null;};return {nativeAdjacentPageLines:{prev:adjacent(-1),next:adjacent(1)},maintenanceContext:maintenanceContext(lines),documentMaintenanceContext:maintenanceContext(first),chamberScope:profile==='fab'?detectDocumentChamber(doc.sections,profile)?.scope??null:null,cassetteFeedContext:cassetteFeedProcedureContext(doc.sections,null),documentScope:detectAutomaticMemoryScope(doc.sections),documentDigest:doc.fileDigest,sourcePage:doc.sections[index]?.p,nativePageLines:lines,nativeDocumentLines:first};};
async function actualScope(doc,entries,profile){const terms=parseGlossary(defaultTerms(profile)),seen=new Map();for(const p of [...new Set(entries.map(e=>e.association.page))]){const s=doc.sections[p-1];const found=await resolveReviewedSourcePage({entries,doc,section:s,scope:fileCorrectionScope(profile,doc.fileDigest),terms,options:contextFor(doc,p-1,profile)});for(const [u,t] of found)seen.set(JSON.stringify([p,u.text,t]),true);}return seen;}
// Runtime path validation uses actual existing source resolver, storage reader,
// and authenticated SOP document session. Owner approval is pre-existing exact
// scope for this CI proof only; it does not write any real device memory.
async function verifyRoutes(doc,entries,profile){if(!entries.length)return {good:[],statuses:[]};const pack=await contextualReviewPack(entries);need(pack,'pack-construction');const raw=JSON.stringify(pack),approve=s=>s.batchSha===pack.batchSha&&s.count===entries.length&&s.documents===1;
 const accepted=await admitContextualReviewPack({raw,existing:[],confirm:approve});need(accepted?.length===entries.length,'owner-scope-import');const fresh=await actualScope(doc,accepted,profile),stored=readCorrections(serializeCorrections(accepted),{contextual:'trusted-local'}),saved=await actualScope(doc,stored,profile);const token=await approveSopContextualPack(raw,approve);need(token,'SOP-owner-scope');
 let sop;try{const request={edition:doc.fileDigest,nonce:'a'.repeat(32),id:'b'.repeat(32),mode:'full',page:1},scoped=await scopeSopContextualPack(token,request);need(scoped,'SOP-scope');const scopedEntries=await admitSopContextualSession({...scoped,request});need(scopedEntries?.length===entries.length,'SOP-session');sop=await actualScope(doc,scopedEntries,profile);}finally{releaseSopContextualPack(token);}
 const good=[],statuses=[];for(const e of entries){const k=JSON.stringify([e.association.page,e.source,e.translation]),s={identity:runtimeProofIdentity(e),page:e.association.page,sourceSHA:e.association.unitSha,targetSHA:e.association.targetSha,fresh:fresh.has(k),saved:saved.has(k),sop:sop.has(k)};statuses.push(s);if(s.fresh&&s.saved&&s.sop)good.push(e);}return {good,statuses};}

let stage='identity';try{
 need(process.env.GITHUB_REPOSITORY==='devilbats80224-pixel/offline-manual-translator-public-fixtures'&&process.env.PRIVATE_REPO==='true'&&process.env.PRIVATE_REPO_ID==='1509056338','owner-only-repo');
 const read=async(name,pin)=>{const raw=await readFile(join(root,'ci',name));need(sha(raw)===pin,'exact-source-proof');return JSON.parse(raw)};
 const proof=await read('historical-title2-current-source-proof.json','6dc7f689197646549cfb957c4a8b5eb9d656ab4d1af44fe71a00d9a528425f59'),prior=await read('historical-title2-prior-held-scope.json','58129709ef33e7031344286d326085d6ff0199cb34d9f3a9fc891a6de05a7dfc'),bank=await read('owner-reviewed-nonfoam398.json','4ecad1379c1a9c305b0d30c1ee554705b17c812bae228cd0ea726165074ca797'),anchor=await read('owner-reviewed-nonfoam398-anchor.json','fb6c8069979ac4f637f16ebacf2dfe40fc02ac5e7653c43bb7006edd441eefa3');
 need(proof.rows.length===2&&prior.rows.length===2&&prior.priorTransportEntries===270&&prior.newAuthority===false,'exact-prior-held2');
 const patch=await readFile(join(root,'ci','historical-title2-reviewed.patch'));need(sha(patch)==='05dedbdf95a16d8fc5f56bd06342767c621c5a0f3e4d0457eb9a19cfc73aa8bd','exact-patch');for(const [name,pin] of Object.entries({'core.mjs':'86b15d5d202e886fad631655ffacfa2af9d8ac954f6ca5ed9a2a9bb9a3beebda','exact-historical-title-roles.mjs':'7ad07b2782ac6834dfea2363b4883d04f5180b81de27a2562a9ea9f4639f62e2'}))need(sha(await readFile(new URL('../src/'+name,import.meta.url)))===pin,'exact-applied-code');
 const manifestBytes=await readFile(join(root,'manifest.json'));need(sha(manifestBytes)==='18712042fed9d8f5d6cf903f365b2892f6be934f14910747b55de0e0e0e498a5','fixed-manifest');const fixtures=new Map(JSON.parse(manifestBytes).rows.map(r=>[r.id,r]));need(fixtures.size===51,'fixed-fixtures');
 for(const key of ['fetch','XMLHttpRequest','WebSocket','EventSource','WebTransport','importScripts'])if(key in globalThis)Object.defineProperty(globalThis,key,{value:()=>{throw Error('network-disabled');},writable:false,configurable:false});
 const output=[],entries=[];let pagesRead=0;const sameRole=(a,b)=>a.document===b.document&&a.uid===b.uid;const {applyExactHistoricalTitleRoles:apply}=await import('../src/exact-historical-title-roles.mjs');
 for(const r of proof.rows){
  const p=prior.rows.find(x=>sameRole(r,x)),b=bank.rows.find(x=>sameRole(r,x)),a=anchor.rows.find(x=>sameRole(r,x)),historical=r.document==='tel-rie-pc'&&r.uid==='1:16',title=r.document==='tel-unity-drm'&&r.uid==='1:5';
  need((historical||title)&&p&&b&&a&&p.status==='current-exact-draft-quality-held'&&p.sourceSHA===b.sourceSHA&&p.draftSHA===b.draftSHA&&sha(r.source)===p.sourceSHA&&sha(r.proposedTarget)===r.proposedTargetSHA&&r.previousStatus===p.status&&r.actualPageSHA===p.pageSha&&r.sourceIndex===p.rowIndex&&same(r.actualBoxes,p.boxes)&&same(r.actualNeighborSHA,p.neighborSHA)&&same(a.neighborSHA,p.neighborSHA),'exact-prior-custody');
  stage='fixed-source';const f=fixtures.get(r.document),bytes=await readFile(join(root,'fixtures',r.document+'.pdf'));need(f&&bytes.length===f.bytes&&sha(bytes)===f.sha256&&b.edition===f.sha256,'edition');
  const task=getDocument({data:new Uint8Array(bytes),disableFontFace:true,isEvalSupported:false,useSystemFonts:false,useWorkerFetch:false,standardFontDataUrl:fileURLToPath(new URL('../node_modules/pdfjs-dist/standard_fonts/',import.meta.url)),wasmUrl:fileURLToPath(new URL('../node_modules/pdfjs-dist/wasm/',import.meta.url))});
  try{
   const pdf=await task.promise,sections=[];need(pdf.numPages===f.pages,'exact-pages');
   for(let n=1;n<=pdf.numPages;n++){const pg=await pdf.getPage(n);try{const raw=await pg.getTextContent();need(raw.items.length<=1500,'source-page-bound');const q=await extractNativePdfPageText({pg,raw,view:pg.getViewport({scale:1}),p:n,OPS});need(q?.section,'section');sections.push(q.section);pagesRead++;}finally{pg.cleanup()}}
   const doc={fileDigest:f.sha256,sections},profile=detectDocumentProfile(sections),scope=fileCorrectionScope(profile,doc.fileDigest),section=sections[r.page-1],u=section.units[r.sourceIndex],ctx=contextFor(doc,r.page-1,profile),boxes=u?.boxes.map(({x,y,w,h})=>[x,y,w,h]),pageSha=await contextualPageDigest(section,3),neighbors=await contextualUnitNeighbors(doc,section,r.sourceIndex);
   stage='exact-native-role';need(u?.text===r.source&&section.units.filter(x=>x.text===r.source).length===1&&same(boxes.map(quant),r.actualBoxes.map(quant))&&same(neighbors,r.actualNeighborSHA)&&pageSha===r.actualPageSHA,'exact-source-role');
   let calls=0;const result=await renderText(r.source,parseGlossary(defaultTerms(profile)),()=>{calls++;throw Error('model-disabled')},ctx);
   need(calls===0&&result.text===r.proposedTarget&&!result.review&&!result.untranslated&&(historical?result.verifiedProcedure===true:result.verifiedLiteral===true&&result.verifiedProcedure!==true),'exact-target-role');
   const old={text:r.currentTarget,verifiedProcedure:true},lines=ctx.nativePageLines,changed=[...lines];changed[r.sourceIndex-1]+=' X';
   const neg=[[r.source,old,{...ctx,documentDigest:'0'.repeat(64)}],[r.source,old,{...ctx,sourcePage:r.page+1}],[r.source,old,{...ctx,nativePageLines:changed}],[r.source,old,{...ctx,nativePageLines:['shifted',...lines]}],[r.source,old,{...ctx,nativePageLines:[...lines,r.source]}],[r.source+' X',old,ctx],[r.source,{...old,text:'other old'},ctx],[r.source,{...old,review:true},ctx]];need(apply(r.source,old,ctx).text===r.proposedTarget&&neg.every(([s,o,c])=>apply(s,o,c)===o),'exact-context-guards');
   const entry=await createContextualReviewEntry({scope,source:r.source,translation:r.proposedTarget,semanticOnly:true,association:{edition:f.sha256,page:r.page,rotation:section.view.rotation,pageSha,boxes,neighbors,sourceReviewSha:sha(JSON.stringify(['historical-title2-review-v1',r.sourceSHA,r.proposedTargetSHA,prior.priorActualEvidenceSHA])),group:null}});
   if(historical){need(entry,'historical-existing-quality');const routes=await verifyRoutes(doc,[entry],profile),status=findRuntimeProof(entry,routes.statuses);need(status?.fresh&&status?.saved&&status?.sop,'historical-three-existing-routes');entries.push(entry);output.push({document:r.document,uid:r.uid,sourceSHA:r.sourceSHA,targetSHA:r.proposedTargetSHA,role:'historical-source',pageSha,boxes,neighbors,sourceIndex:r.sourceIndex,negativeChecks:8,...status});}
   else{need(!entry,'literal-title-no-memory');output.push({document:r.document,uid:r.uid,sourceSHA:r.sourceSHA,targetSHA:r.proposedTargetSHA,role:'equipment-title-source-only',pageSha,boxes,neighbors,sourceIndex:r.sourceIndex,negativeChecks:8,verifiedLiteral:true,verifiedProcedure:false,transported:false});}
  }finally{await task.destroy()}
 }
 stage='receipt';need(output.length===2&&entries.length===1,'one historical authority and one source-only title');const pack=await contextualReviewPack(entries);need(pack&&pack.entries.length===1,'one-entry-pack');const dir=await mkdtemp(join(process.env.RUNNER_TEMP,'historical-title2-'));
 const receipt={schema:'owner-historical-title2-actual-proof-v1',sourceCommit:process.env.HARNESS_COMMIT,sourceTree:process.env.HARNESS_TREE,priorProofSHA:prior.priorActualEvidenceSHA,pagesRead,rows:output,transportEntries:1,sourceOnlyTitle:1,negativeChecks:16,providerCalls:0,visualAccepted:0,productionRuntime:false};
 for(const [name,value] of [['source-runtime-historical-title2-evidence.json',receipt],['owner-historical-one-semantic-review-pack.json',pack]]){const data=JSON.stringify(value)+'\n',file=join(dir,name);await writeFile(file,data,{flag:'wx',mode:0o600});need(sha(await readFile(file))===sha(data),'receipt-readback');}
 await appendFile(process.env.GITHUB_OUTPUT,'receipt_ready=true\nreceipt_path='+dir+'\n');console.log(JSON.stringify({stage:'summary',historicalV3:1,titleSourceOnly:1,negativeChecks:16,providerCalls:0,visualAccepted:0}));
}catch{console.error(JSON.stringify({stage,expected:'exact two original role source positions and one historical existing V3 route',actual:'stage-held'}));process.exitCode=1;}
