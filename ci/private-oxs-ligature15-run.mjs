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
 const patch=await readFile(join(root,'ci','oxs-native-ligature15-reviewed.patch'));need(sha(patch)==='452eed2538fb9874f209fb245cc4fec8b65559a2fb0cc816998136d65c18c00a','exact source patch');if(process.env.OXS_EXPECT_RED!=='1'){need(sha(await readFile(new URL('../src/publisher-oxs-source-ligature-relations.mjs',import.meta.url)))==='8ad5fe5ef527e8216c211b2c93eb42657312554596ca6a0d655dea5d0cbec76f','exact applied source module');need(sha(await readFile(new URL('../src/approved-domain-relations.mjs',import.meta.url)))==='6f921218f197bf428d40a3d82f965a3a5ea8bdfcfec8ae803f93047a652c7866','exact applied source adapter');}
 const bytes=await readFile(join(root,'ci','owner-reviewed-oxs-ligature15.json')),anchorBytes=await readFile(join(root,'ci','owner-reviewed-oxs-ligature15-anchor.json'));
 need(sha(bytes)==='ef96190a03a06c3d7a3a41be51c730bc55dd7f560c1209d2d9222e9f3e1f8ccd'&&sha(anchorBytes)==='369ee907f7aacc5fc422b5d006323b1bdd45173692d36a7f30cacacdaf2eff7d','exact-bank-and-anchor');
 const bank=JSON.parse(bytes),anchor=JSON.parse(anchorBytes),k=r=>JSON.stringify([r.document,r.uid]),prior=new Set(),priorSources=new Set(),docs=new Map();
 need(Object.keys(bank.priorBankPins).length===16&&bank.newLocators===15&&bank.uniqueSourceTargetRelations===15&&bank.atomicGroups===0&&bank.rows.length===15&&new Set(bank.rows.map(r=>r.sourceSHA)).size===15&&anchor.rows.length===15&&bank.rows.every(r=>r.document==='tel-oxs-appnote'&&r.source.includes('�')&&sha(r.normalizedExact)===r.normalizedExactSHA&&Number.isInteger(r.expectedNativeIndex))&&anchor.bankSHA===sha(bytes),'bank-census');
 for(const [name,pin] of Object.entries(bank.priorBankPins)){need((/^owner-reviewed-[a-z0-9-]+\.json$/u.test(name)||name==='owner-contextual-approval-import-390.json')&&hash(pin),'prior-bank-name');const b=await readFile(join(root,'ci',name));need(sha(b)===pin,'prior-bank-pin');const old=JSON.parse(b);for(const r of old.rows??old.entries){if(r.document&&r.uid)prior.add(k(r));need(typeof r.source==='string','prior-source');priorSources.add(sha(r.source));}}
 const plans=new Map(anchor.rows.map(r=>[k(r),r]));need(plans.size===15,'anchor-unique');
 for(const r of bank.rows){const a=plans.get(k(r));need(a&&!prior.has(k(r))&&!priorSources.has(r.sourceSHA)&&r.sourceSHA===a.sourceSHA&&r.draftSHA===a.draftSHA&&r.peerReviewedReceiptSHA===a.sourceReviewSHA&&same(r.group,a.group)&&[r.edition,r.archiveSHA,r.sourceSHA,r.draftSHA,r.peerReviewedReceiptSHA].every(hash)&&sha(r.source)===r.sourceSHA&&sha(r.draft)===r.draftSHA&&r.sourceBoxes.every(box)&&a.neighborSHA.length===2&&a.neighborSHA.every(v=>v===null||hash(v))&&r.paintBlocked===true&&r.runtimeAccepted===false,'row-original-custody');prior.add(k(r));const list=docs.get(r.document)??[];list.push({...r,neighborSHA:a.neighborSHA});docs.set(r.document,list);}
 const manifestBytes=await readFile(join(root,'manifest.json'));need(sha(manifestBytes)==='18712042fed9d8f5d6cf903f365b2892f6be934f14910747b55de0e0e0e498a5','fixed-manifest');const fixtures=new Map(JSON.parse(manifestBytes).rows.map(r=>[r.id,r]));need(fixtures.size===51,'fixed-fixtures');
 for(const key of ['fetch','XMLHttpRequest','WebSocket','EventSource','WebTransport','importScripts'])if(key in globalThis)Object.defineProperty(globalThis,key,{value:()=>{throw Error('network-disabled');},writable:false,configurable:false});
 const output=[],verifiedEntries=[];let pagesRead=0;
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
  stage='actual-exact-renderer-red-green';const red=process.env.OXS_EXPECT_RED==='1',terms=parseGlossary(defaultTerms(profile));
  for(const {r,report} of local.values()){
    if(report.status!=='exact-current-source-bound')continue;
    let calls=0,res;try{res=await renderText(r.source,terms,()=>{calls++;throw Error('model-disabled')},contextFor(doc,report.page-1,profile));}catch{}
    report.rendererCallbacks=calls;report.rendererExactTarget=res?.text===r.draft;report.rendererVerified=res?.verifiedProcedure===true;
    if(red){report.status=calls===1&&res?.text!==r.draft?'baseline-red-confirmed':'baseline-unexpected-held';continue;}
    if(calls!==0||res?.text!==r.draft||res?.verifiedProcedure!==true||res?.review||res?.untranslated)report.status='renderer-quality-held';
    if(report.status!=='exact-current-source-bound')continue;
    const {resolveOxsNativeLigature}=await import('../src/publisher-oxs-source-ligature-relations.mjs');const ctx=contextFor(doc,report.page-1,profile),lines=ctx.nativePageLines,i=report.rowIndex,other=[...lines];if(i>0)other[i-1]+=' X';else other[i+1]+=' X';
    const positive=resolveOxsNativeLigature(r.source,lines,ctx);
    const negative=[resolveOxsNativeLigature(r.source,lines,{...ctx,documentDigest:'0'.repeat(64)}),resolveOxsNativeLigature(r.source,lines,{...ctx,sourcePage:report.page+1}),resolveOxsNativeLigature(r.source,other,ctx),resolveOxsNativeLigature(r.source.replace('�','x'),lines,ctx),resolveOxsNativeLigature(r.source,[...lines,r.source],ctx),resolveOxsNativeLigature(r.normalizedExact,lines,ctx),resolveOxsNativeLigature('unrelated �',lines,ctx),resolveOxsNativeLigature(r.source,['shifted unrelated row',...lines],ctx)];
    if(positive?.normalized!==r.normalizedExact||positive?.translation!==r.draft||!negative.every(x=>x===null)){report.status='renderer-context-guard-held';continue;}report.sourceGuardNegativeChecks=negative.length;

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
 stage='receipt';need(output.length===15&&new Set(output.map(k)).size===15,'complete-source-census');if(process.env.OXS_EXPECT_RED==='1'){need(output.every(r=>r.status==='baseline-red-confirmed'),'baseline must reproduce all 15 model callbacks without provider');console.log(JSON.stringify({stage:'baseline-red',sourceRows:15,modelCallbackStubs:15,providerCalls:0}));process.exit(0);}const counts=Object.fromEntries([...new Set(output.map(x=>x.status))].map(s=>[s,output.filter(x=>x.status===s).length]));const pack=verifiedEntries.length?await contextualReviewPack(verifiedEntries):null;need((!verifiedEntries.length||pack)&&verifiedEntries.length===(counts['v3-semantic-three-path-verified']??0),'exact-transport-census');
 const summary={schema:'owner-oxs-ligature15-source-runtime-proof-v1',bankSHA:sha(bytes),anchorSHA:sha(anchorBytes),sourceCommit:process.env.HARNESS_COMMIT,sourceTree:process.env.HARNESS_TREE,pagesRead,counts,reviewedRows:15,uniqueSourceTargetRelations:15,predeclaredUnsupportedGroupRows:0,sourceGlyphProofSHA:bank.sourceGlyphProofSHA,sourceOwnerReceiptSHA:bank.sourceOwnerReceiptSHA,sourcePatchSHA:sha(await readFile(join(root,'ci','oxs-native-ligature15-reviewed.patch'))),transportEntries:verifiedEntries.length,productionRuntime:false,ownerDeviceImported:false,visualAccepted:0,paintBlocked:true,rows:output};
 const out=await mkdtemp(join(process.env.RUNNER_TEMP,'reviewed-oxs-ligature15-'));for(const [name,value] of [['source-runtime-oxs-ligature15-evidence.json',summary],...(pack?[['owner-oxs-ligature15-semantic-review-pack.json',pack]]:[])]){const data=JSON.stringify(value)+'\n',file=join(out,name);await writeFile(file,data,{flag:'wx',mode:0o600});need(sha(await readFile(file))===sha(data),'receipt-readback');}
 await appendFile(process.env.GITHUB_OUTPUT,'receipt_ready=true\nreceipt_path='+out+'\n');console.log(JSON.stringify({stage:'summary',pagesRead,counts,transport:verifiedEntries.length,visualAccepted:0}));need(verifiedEntries.length===15,'all 15 exact current source and three runtime paths must pass');
}catch{console.error(JSON.stringify({stage,expected:'exact fixed owner-private reviewed oxs-ligature15 source and existing runtime route',actual:'stage-held'}));process.exitCode=1;}
