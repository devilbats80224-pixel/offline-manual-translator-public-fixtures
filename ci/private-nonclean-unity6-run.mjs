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
 const patch=await readFile(join(root,'ci','nonclean-unity6-reviewed.patch'));need(sha(patch)==='ea12a6ce545fcad8d00438fac71665e138e84b42687578049b830a0fb6e65661','exact-patch');
 const nonclean=await readFile(join(root,'ci','nonclean6-owner-source-proof.json')),unity=await readFile(join(root,'ci','unity7-current-native-source-proof.json'));need(sha(nonclean)==='2948a31ff9b34abb2fe71b1ea6e00ab08c6cfec5c2107cd0e11f0e3f6e6a3ed7'&&sha(unity)==='b4f91b3d139a0fa7efffca83f43459b7db5e1d2abf7ab9b1f006670cfba30091','exact-source-proofs');
 const unityProof=JSON.parse(unity),red=process.env.NONCLEAN_EXPECT_RED==='1';if(!red)need(sha(await readFile(new URL('../src/approved-domain-relations.mjs',import.meta.url)))==='2cdb2ff33859ac95b47bfb2f1a2853e4a73036d18cae4ee80002be961b38a4b6','exact-union');
 const bytes=await readFile(join(root,'ci','owner-reviewed-nonclean-unity5.json')),anchorBytes=await readFile(join(root,'ci','owner-reviewed-nonclean-unity5-anchor.json'));
 need(sha(bytes)==='067bd19d24bcf317ae715b5336ec95a0658515b020338da94cb1ce2ddaba87cc'&&sha(anchorBytes)==='cea4d9429643df0b21d701d9cf4cb41f399b5731c64417a6a4ab4a8ab48f7240','exact-bank-and-anchor');
 const bank=JSON.parse(bytes),anchor=JSON.parse(anchorBytes),k=r=>JSON.stringify([r.document,r.uid]),prior=new Set(),priorSources=new Set(),docs=new Map();
 need(Object.keys(bank.priorBankPins).length===20&&bank.newLocators===5&&bank.uniqueSourceTargetRelations===5&&bank.atomicGroups===0&&bank.rows.length===5&&new Set(bank.rows.map(r=>r.sourceSHA)).size===5&&anchor.rows.length===5&&bank.rows.filter(r=>typeof r.groupHoldReason==='string').length===0&&anchor.bankSHA===sha(bytes),'bank-census');
 for(const [name,pin] of Object.entries(bank.priorBankPins)){need((/^owner-reviewed-[a-z0-9-]+\.json$/u.test(name)||name==='owner-contextual-approval-import-390.json')&&hash(pin),'prior-bank-name');const b=await readFile(join(root,'ci',name));need(sha(b)===pin,'prior-bank-pin');const old=JSON.parse(b);for(const r of old.rows??old.entries){if(r.document&&r.uid)prior.add(k(r));need(typeof r.source==='string','prior-source');priorSources.add(sha(r.source));}}
 const plans=new Map(anchor.rows.map(r=>[k(r),r]));need(plans.size===5,'anchor-unique');
 for(const r of bank.rows){const a=plans.get(k(r));need(a&&!prior.has(k(r))&&!priorSources.has(r.sourceSHA)&&r.sourceSHA===a.sourceSHA&&r.draftSHA===a.draftSHA&&r.peerReviewedReceiptSHA===a.sourceReviewSHA&&same(r.group,a.group)&&[r.edition,r.archiveSHA,r.sourceSHA,r.draftSHA,r.peerReviewedReceiptSHA].every(hash)&&sha(r.source)===r.sourceSHA&&sha(r.draft)===r.draftSHA&&r.sourceBoxes.every(box)&&a.neighborSHA.length===2&&a.neighborSHA.every(v=>v===null||hash(v))&&r.paintBlocked===true&&r.runtimeAccepted===false,'row-original-custody');prior.add(k(r));const list=docs.get(r.document)??[];list.push({...r,neighborSHA:a.neighborSHA});docs.set(r.document,list);}
 const manifestBytes=await readFile(join(root,'manifest.json'));need(sha(manifestBytes)==='18712042fed9d8f5d6cf903f365b2892f6be934f14910747b55de0e0e0e498a5','fixed-manifest');const fixtures=new Map(JSON.parse(manifestBytes).rows.map(r=>[r.id,r]));need(fixtures.size===51,'fixed-fixtures');
 for(const key of ['fetch','XMLHttpRequest','WebSocket','EventSource','WebTransport','importScripts'])if(key in globalThis)Object.defineProperty(globalThis,key,{value:()=>{throw Error('network-disabled');},writable:false,configurable:false});
 const prior346=JSON.parse(await readFile(join(root,'ci','owner-reviewed-corpus-bank-346.json')));const priorAmended=(prior346.rows??prior346.entries).filter(r=>r.document==='tel-unity-drm'&&r.uid==='1:21'&&sha(r.source)===unityProof.priorAdjacentSourceSHA);
 need(priorAmended.length===1&&sha(priorAmended[0].draft??priorAmended[0].translation)==='651db7d6a0fbb0f9145879fc8a620a87ae896173fe01d440d39647b3d0abaa93','exact-prior-adjacent-unity'); 
 const output=[],verifiedEntries=[],unityReadOnly=[];let pagesRead=0;
 for(const [name,rows] of docs){let task;try{
  stage='fixed-source';const f=fixtures.get(name),b=await readFile(join(root,'fixtures',name+'.pdf'));need(f&&b.length===f.bytes&&sha(b)===f.sha256&&rows.every(r=>r.edition===f.sha256),'source-edition');
  stage='exact-native-source';task=getDocument({data:new Uint8Array(b),disableFontFace:true,isEvalSupported:false,useSystemFonts:false,useWorkerFetch:false,standardFontDataUrl:fileURLToPath(new URL('../node_modules/pdfjs-dist/standard_fonts/',import.meta.url)),wasmUrl:fileURLToPath(new URL('../node_modules/pdfjs-dist/wasm/',import.meta.url))});const pdf=await task.promise;need(pdf.numPages===f.pages,'page-count');const sections=[];
  for(let p=1;p<=pdf.numPages;p++){const pg=await pdf.getPage(p);try{const raw=await pg.getTextContent();need(raw.items.length<=1500,'source-page-bound');const n=await extractNativePdfPageText({pg,raw,view:pg.getViewport({scale:1}),p,OPS});need(n?.section,'source-section');sections.push(n.section);pagesRead++;}finally{pg.cleanup();}}
  const doc={fileDigest:f.sha256,sections},profile=detectDocumentProfile(sections),scope=fileCorrectionScope(profile,doc.fileDigest),local=new Map(),pageShas=new Map(),chosen=new Set();
  for(const r of rows){const p=pageNo(r),s=sections[p-1],report={document:name,uid:r.uid,sourceSHA:r.sourceSHA,draftSHA:r.draftSHA,status:'current-source-held',paintBlocked:true};local.set(r.uid,{r,report});if(!s)continue;const all=s.units.flatMap((u,i)=>u.text===r.source?[i]:[]),matched=[];
   for(const i of all){const u=s.units[i],b=u.boxes?.map(({x,y,w,h})=>[x,y,w,h]);if(b?.length&&b.every(box)&&same(b.map(quant),r.sourceBoxes.map(quant))&&same(await contextualUnitNeighbors(doc,s,i),r.neighborSHA))matched.push({i,b});}
   report.occurrenceCount=all.length;report.geometryNeighborMatches=matched.length;if(matched.length!==1)continue;const {i,b}=matched[0],id=JSON.stringify([p,i]);if(i!==r.expectedNativeIndex){report.status='source-row-index-held';continue;}if(chosen.has(id)){report.status='source-injective-held';continue;}chosen.add(id);if(!pageShas.has(p))pageShas.set(p,await contextualPageDigest(s,3));const pageSha=pageShas.get(p);if(!pageSha){report.status='page-digest-held';continue;}
   Object.assign(report,{status:all.length===1?'exact-current-source-bound':'exact-repeat-occurrence-source-bound-runtime-held',page:p,rowIndex:i,rotation:s.view.rotation,pageSha,boxes:b,neighborSHA:r.neighborSHA});
  }
  stage='exact-renderer-and-prior-amendment-read-only';
  const terms=parseGlossary(defaultTerms(profile));
  for(const {r,report} of local.values()){
   if(report.status!=='exact-current-source-bound')continue;
   let calls=0,res;const ctx=contextFor(doc,report.page-1,profile);try{res=await renderText(r.source,terms,()=>{calls++;throw Error('model-disabled')},ctx);}catch{}
   report.rendererCallbacks=calls;report.rendererExactTarget=res?.text===r.draft;
   if(red){report.status=calls===r.baselineCallbacks&&res?.text!==r.draft&&(!r.baselineTargetSHA||typeof res?.text==='string'&&sha(res.text)===r.baselineTargetSHA)?'baseline-red-confirmed':'baseline-unexpected-held';continue;}
   if(calls!==0||res?.text!==r.draft||res?.verifiedProcedure!==true||res?.review||res?.untranslated){report.status='renderer-quality-held';continue;}
   const read=name==='tel-unity-drm'?(await import('../src/verified-unity-current-bom-role.mjs')).readUnityCurrentBomRole:(await import('../src/verified-source-nonclean5-relations.mjs')).readVerifiedActualSourceNonclean;
   const lines=ctx.nativePageLines,i=report.rowIndex,other=[...lines];if(i>0)other[i-1]+=' X';else other[i+1]+=' X';
   const negatives=[read(r.source,lines,{...ctx,documentDigest:'0'.repeat(64)}),read(r.source,lines,{...ctx,sourcePage:report.page+1}),read(r.source,other,ctx),read(r.source+' X',lines,ctx),read(r.source,[...lines,r.source],ctx),read(r.source,['shifted',...lines],ctx),read('unrelated',lines,ctx)];
   if(read(r.source,lines,ctx)!==r.draft||!negatives.every(x=>x===null)){report.status='renderer-context-guard-held';continue;}report.sourceGuardNegativeChecks=negatives.length;
  }
  if(name==='tel-unity-drm'){
   const sec=doc.sections[0],ctx=contextFor(doc,0,profile);need(await contextualPageDigest(sec,3)===unityProof.actualPageSHA,'unity-current-page');
   for(const r of unityProof.rows){const actual=sec.units[r.index];need(actual?.text===r.source&&sha(actual.text)===r.sourceSHA&&same(actual.boxes.map(({x,y,w,h})=>quant([x,y,w,h])),r.sourceBoxes.map(quant))&&(ctx.nativePageLines[r.index-1]??null)===r.previous&&(ctx.nativePageLines[r.index+1]??null)===r.next,'unity-current-source');
    let calls=0,res;try{res=await renderText(r.source,terms,()=>{calls++;throw Error('model-disabled')},ctx);}catch{}
    if(red){need(calls===r.baselineModelCallbackAttempts&&(res?.text??null)===r.baselineTarget,'unity-baseline');continue;}
    need(calls===0&&res?.text===r.proposedTarget&&!res?.review&&!res?.untranslated&&sha(res.text)===r.proposedTargetSHA,'unity-current-target');
    if(r.index===25){need(res.verifiedProcedure===true,'unity-prior-amendment-renderer');const read=(await import('../src/verified-unity-current-bom-role.mjs')).readUnityCurrentBomRole,lines=ctx.nativePageLines,other=[...lines];other[r.index-1]+=' X';const negatives=[read(r.source,lines,{...ctx,documentDigest:'0'.repeat(64)}),read(r.source,lines,{...ctx,sourcePage:2}),read(r.source,other,ctx),read(r.source+' X',lines,ctx),read(r.source,[...lines,r.source],ctx),read(r.source,['shifted',...lines],ctx),read('unrelated',lines,ctx)];need(read(r.source,lines,ctx)===r.proposedTarget&&negatives.every(x=>x===null),'unity-prior-amendment-negative');unityReadOnly.push({index:r.index,sourceSHA:r.sourceSHA,targetSHA:r.proposedTargetSHA,priorTargetSHA:sha(priorAmended[0].draft??priorAmended[0].translation),priorAuthorityRetained:true,sourceOnly:true,providerCalls:0,negativeChecks:7,newRelation:false});}else unityReadOnly.push({index:r.index,sourceSHA:r.sourceSHA,canonicalUnchanged:r.index!==21,providerCalls:0});
   }
  }
  if(red){output.push(...[...local.values()].map(x=>x.report));continue;}
  stage='atomic-source-and-existing-importer';const candidates=[];
  for(const {r,report} of local.values()){if(r.groupHoldReason){report.groupHoldReason=r.groupHoldReason;report.sourceStatusBeforeGroupHold=report.status;report.status='unsupported-group-context-held';continue;}if(report.status!=='exact-current-source-bound')continue;let group=null;const members=r.group?r.group.map(u=>local.get(u)):null;if(members){if(members.some((x,j)=>x?.report.status!=='exact-current-source-bound'||x.report.page!==report.page||(j&&x.report.rowIndex!==members[j-1].report.rowIndex+1))){report.status='atomic-source-or-repeat-held';continue;}group=members.map(x=>[x.r.sourceSHA,x.r.draftSHA]);}
   const sourceReviewSha=members?sha(JSON.stringify(['source-review-group-v1',sha(bytes),sha(anchorBytes),...members.map(x=>[x.r.uid,x.r.peerReviewedReceiptSHA,x.r.sourceSHA,x.r.draftSHA,x.report.pageSha,x.report.boxes,x.report.neighborSHA])])):r.peerReviewedReceiptSHA;
   const e=await createContextualReviewEntry({scope,source:r.source,translation:r.draft,semanticOnly:true,association:{edition:f.sha256,page:report.page,rotation:report.rotation,pageSha:report.pageSha,boxes:report.boxes,neighbors:report.neighborSHA,sourceReviewSha,group}});
   if(!e){report.status='current-exact-draft-quality-held';continue;}candidates.push({r,report,e});
  }
  // A failed member blocks whole group. No singleton split or duplicate-source
  // pack workaround. Screenshot/arrow ownership is not admitted by this route.
  const ready=candidates.filter(x=>!x.r.group||x.r.group.every(uid=>candidates.some(y=>y.r.uid===uid)));for(const c of candidates)if(!ready.includes(c))c.report.status='atomic-importer-quality-held';
  stage='actual-existing-fresh-saved-SOP';const result=await verifyRoutes(doc,ready.map(x=>x.e),profile);
  for(const c of ready){const s=findRuntimeProof(c.e,result.statuses);need(s,'exact-runtime-status');Object.assign(c.report,s);c.report.status=s.fresh&&s.saved&&s.sop?'v3-semantic-three-path-verified':'v3-runtime-held';}
  const passed=ready.filter(x=>x.report.status==='v3-semantic-three-path-verified'&&(!x.r.group||x.r.group.every(uid=>ready.some(y=>y.r.uid===uid&&y.report.status==='v3-semantic-three-path-verified'))));
  for(const c of ready)if(c.report.status==='v3-semantic-three-path-verified'&&!passed.includes(c))c.report.status='atomic-runtime-held';
  verifiedEntries.push(...passed.map(x=>x.e));output.push(...[...local.values()].map(x=>x.report));
 }catch{output.push(...rows.map(r=>({document:name,uid:r.uid,sourceSHA:r.sourceSHA,draftSHA:r.draftSHA,status:'document-held-'+stage,groupHoldReason:r.groupHoldReason??null,paintBlocked:true})));}finally{await task?.destroy().catch(()=>{});}}
 stage='receipt';need(output.length===5&&new Set(output.map(k)).size===5,'complete-source-census');if(red){need(output.every(r=>r.status==='baseline-red-confirmed'),'exact five baseline mismatch');console.log(JSON.stringify({stage:'baseline-red-confirmed',rows:5,providerCalls:0}));process.exit(0);}need(unityReadOnly.length===7,'unity seven actual source rows');const counts=Object.fromEntries([...new Set(output.map(x=>x.status))].map(s=>[s,output.filter(x=>x.status===s).length]));const pack=verifiedEntries.length?await contextualReviewPack(verifiedEntries):null;need((!verifiedEntries.length||pack)&&verifiedEntries.length===(counts['v3-semantic-three-path-verified']??0),'exact-transport-census');
 const summary={schema:'owner-nonclean-unity5-source-runtime-proof-v1',bankSHA:sha(bytes),anchorSHA:sha(anchorBytes),sourceCommit:process.env.HARNESS_COMMIT,sourceTree:process.env.HARNESS_TREE,pagesRead,counts,unityReadOnly,priorAmendmentTransported:false,reviewedRows:5,uniqueSourceTargetRelations:5,predeclaredUnsupportedGroupRows:0,transportEntries:verifiedEntries.length,productionRuntime:false,ownerDeviceImported:false,visualAccepted:0,paintBlocked:true,rows:output};
 const out=await mkdtemp(join(process.env.RUNNER_TEMP,'reviewed-nonclean-unity5-'));for(const [name,value] of [['source-runtime-nonclean-unity5-evidence.json',summary],...(pack?[['owner-nonclean-unity5-semantic-review-pack.json',pack]]:[])]){const data=JSON.stringify(value)+'\n',file=join(out,name);await writeFile(file,data,{flag:'wx',mode:0o600});need(sha(await readFile(file))===sha(data),'receipt-readback');}
 await appendFile(process.env.GITHUB_OUTPUT,'receipt_ready=true\nreceipt_path='+out+'\n');console.log(JSON.stringify({stage:'summary',pagesRead,counts,transport:verifiedEntries.length,visualAccepted:0}));need(verifiedEntries.length===5,'all five novel routes');
}catch{console.error(JSON.stringify({stage,expected:'exact fixed owner-private reviewed nonclean-unity5 source and existing runtime route',actual:'stage-held'}));process.exitCode=1;}
