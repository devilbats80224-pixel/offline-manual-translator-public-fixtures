// One exact existing original, genuine private source context, no target paint.
// All source text, geometry and pixels stay within the isolated browser.
import {readFile,writeFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {createServer} from 'node:http';
import {Script} from 'node:vm';
import {build} from 'esbuild';
import {chromium} from '@playwright/test';
const bootOnly=process.env.KLA_OPTICAL_BOOT==='1',source=bootOnly?null:await readFile('../fixtures/kla-arizona-p15.pdf');
const H=b=>createHash('sha256').update(b).digest('hex');
if(!bootOnly&&(source.length!==689892||H(source)!=='762f9b40602d95fa60be69bd7094c1480b1be0c69bebaa07485eb61db71a16d3'))throw Error('exact selected original held');
const entry=String.raw`
import {WorkerMessageHandler} from 'pdfjs-dist/legacy/build/pdf.worker.mjs';
import {openLayout,pipePDF} from './src/layout.mjs';
import {pdfjs} from './src/read.mjs';
import {detectDocumentProfile} from './src/document-profile.mjs';
import {detectAutomaticMemoryScopeForDocument,automaticRenderingScope} from './src/automatic-translation-memory.mjs';
import {detectDocumentChamber} from './src/chamber-context.mjs';
import {cassetteFeedProcedureContext} from './src/procedure-zh.mjs';
import {maintenanceContext} from './src/translation-quality.mjs';
import {parseGlossary} from './src/core.mjs';
import {defaultTerms} from './src/glossary.mjs';
import {deriveConsumableTerms} from './src/document-consumables.mjs';
import {applyCatalogFacts} from './src/public-catalog.mjs';
import {reviewedCorpusTerms} from './src/verified-corpus-terms.mjs';
import {verifiedPublicSource} from './src/verified-public-query.mjs';
import {resolveScopedLexicalTerms} from './src/scoped-lexical-resolution.mjs';
import {bundledReviewedPairIndex} from './src/reviewed-pair-bundled.mjs';
import {prepareContextBatchPage} from './src/reviewed-pair-app-bridge.mjs';
import {prepareBundledNativeRasterLabelSource,readBundledNativeRasterLabelSource} from './src/native-reviewed-raster-label-source.mjs';
import {prepareNativeRasterLabelOmission,readNativeRasterLabelAdaptiveSource,nativeRasterLabelOmissionCurrent} from './src/native-reviewed-raster-label-omission.mjs';
import {readRetainedAdaptiveAuthoredSourcePageAtScale,readReviewedVisiblePreviewPageAtScale,prepareAdaptiveAuthoredSourceFilterSession,releaseRetainedAdaptiveAuthoredReadback} from './src/pdf-native-display-replacement.mjs';
import {deriveAdaptiveRecordedSourceScopes,deriveAdaptiveMeasuredSourceScopes} from './src/pdf-paragraph-reflow.mjs';
import {bindAdaptiveCarrierSourceCurrent,resolveAdaptivePreviewSourceSupport} from './src/pdf-adaptive-paragraph-carrier.mjs';
import {captureOrdinaryAdaptiveSourceBytes} from './src/native-ordinary-primary-adaptive-source.mjs';
import {boundedSourceSHA256 as sha} from './src/bounded-source-sha.mjs';
import {equalReviewedFixedBytes,copyReviewedFixedBytes} from './src/native-reviewed-fixed-bytes.mjs';
globalThis.pdfjsWorker={WorkerMessageHandler};
const pageNumber=6,ordinal=4,edition='762f9b40602d95fa60be69bd7094c1480b1be0c69bebaa07485eb61db71a16d3',sourceSHA='d2a6f40d71362d37e2a5e24ca9eaa374bebcb546f554f6e1bb355afd32e10992',targetSHA='f379c00cd7443a2e33b950b167d480a837a5ed9bd4d89aab30cfdea4be212cb3';
const phases=['original-identity-held','render-fence-held','native-context-held','reviewed-target-held','typed-source-held','numeric-resource-held','original-readback-held','clean-readback-held','vector-proof-held','source-support-current','runtime-current-held','runtime-support-current','source-support-entry-current-held','source-support-measured-null-held','source-support-measured-current-held','source-support-measured-stage-held','source-support-measured-protected-delta-held','source-support-measured-ambiguous-delta-held','source-support-measured-empty-delta-held','source-support-measured-protected-geometry-held','source-support-measured-geometry-held','source-support-measured-refused-held','source-support-terminal-held','source-support-exception-held','measured-null','protected-delta-held','ambiguous-delta-held','empty-delta-held','protected-geometry-held','geometry-held','current'];
const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b),inside=(q,p)=>q[0]>=p[0]&&q[1]>=p[1]&&q[2]<=p[2]&&q[3]<=p[3],overlap=(a,b)=>Math.min(a[2],b[2])>Math.max(a[0],b[0])&&Math.min(a[3],b[3])>Math.max(a[1],b[1]),valid=q=>Array.isArray(q)&&q.length===4&&q.every(Number.isFinite)&&q[0]<q[2]&&q[1]<q[3];
const open=(data,extra={})=>pdfjs.getDocument({...pipePDF(),...extra,data}),canvas=(w,h)=>Object.assign(document.createElement('canvas'),{width:w,height:h});
globalThis.runKlaSourceOpticalAssay=async()=>{
 let bootstrap,original,session,proto,renderDescriptor,renderCalls=0,foreignRender=false,live=true,terminal=()=>false,runtimeGuard=null,phase='original-identity-held';
 const result={schema:'selected-native-source-optical-reason-v1',reason:phase,sourceCurrent:false,numericCurrent:false,vectorCurrent:false,recordedCurrent:false,measuredCurrent:false,runtimeCurrent:false,runtimeSupportCurrent:false,runtimeScaleFormulaMatch:false,nativeProtectedDelta:false,vectorProtectedDelta:false,exteriorDelta:false,nonOpaqueDelta:false,recordedOutsidePage:false,recordedSourceOverlap:false,recordedProtectedOverlap:false,sourceProposalInsidePage:false,selectedAlphaCurrent:false,selectedAlphaEqualsNumeric:false,foreignRender:false,sourceOnly:true,paintAuthority:false};
 const closed=()=>{result.reason=phases.includes(phase)?phase:'measured-null';result.foreignRender=foreignRender;result.runtimeCurrent=runtimeGuard?.()===true;if(!result.runtimeCurrent)result.runtimeSupportCurrent=false;if(result.sourceCurrent&&!terminal()){for(const k of ['sourceCurrent','numericCurrent','vectorCurrent','recordedCurrent','measuredCurrent','selectedAlphaCurrent','selectedAlphaEqualsNumeric'])result[k]=false;}return result;};
 try{
  const bytes=new Uint8Array(await (await fetch('/source')).arrayBuffer());
  const digest=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes)),v=>v.toString(16).padStart(2,'0')).join('');
  if(bytes.length!==689892||digest!==edition||pdfjs.version!=='6.5.438')return closed();
  phase='render-fence-held';bootstrap=open(bytes.slice());const bdoc=await bootstrap.promise;if(bdoc.numPages!==8)return closed();const bp=await bdoc.getPage(pageNumber);proto=Object.getPrototypeOf(bp);renderDescriptor=Object.getOwnPropertyDescriptor(proto,'render');if(typeof renderDescriptor?.value!=='function')return closed();
  Object.defineProperty(proto,'render',{...renderDescriptor,value:function(params){if(this.pageNumber!==pageNumber||++renderCalls>8){foreignRender=true;throw Error('selected optical scope refused');}return renderDescriptor.value.call(this,params);}});
  bp.cleanup();await bootstrap.destroy();bootstrap=null;
  phase='native-context-held';
  const doc=await openLayout(new File([bytes],'selected-original.pdf',{type:'application/pdf'}),undefined,{allowOcr:false,identify:true});
  if(doc.fileDigest!==edition||doc.sections.length!==8||renderCalls!==0)return closed();
  const section=doc.sections[pageNumber-1],unit=section?.units?.[ordinal];if(section?.p!==pageNumber||sha(unit?.orig)!==sourceSHA||unit.text!==unit.orig||unit.boxes?.length!==1||unit.tr!==null)return closed();
  const profile=detectDocumentProfile(doc.sections),scope=detectAutomaticMemoryScopeForDocument(doc,profile),chamber=detectDocumentChamber(doc.sections,profile),lines=section.units.map(u=>u.text),documentLines=doc.sections.slice(0,2).flatMap(s=>s.units.map(u=>u.text)),adjacent=offset=>{const s=doc.sections[pageNumber-1+offset];return s?{page:s.p,lines:s.units.map(u=>u.text)}:null;};
  const context={nativeAdjacentPageLines:{prev:adjacent(-1),next:adjacent(1)},maintenanceContext:maintenanceContext(lines),documentMaintenanceContext:maintenanceContext(documentLines),chamberScope:profile==='fab'?chamber?.scope??null:null,cassetteFeedContext:cassetteFeedProcedureContext(doc.sections,doc.publicManual),documentScope:automaticRenderingScope(scope),automaticMemoryScope:scope,documentDigest:edition,sourcePage:pageNumber,sourceOrdinal:ordinal,nativePageLines:lines,nativeDocumentRef:doc,nativeSectionRef:section,nativePageUnits:section.units,nativePageRotation:section.view.rotation,nativePageView:section.view,nativeDocumentLines:documentLines};
  const terms=resolveScopedLexicalTerms({defaults:parseGlossary(defaultTerms(profile)),current:parseGlossary(defaultTerms(profile)),catalogue:applyCatalogFacts(deriveConsumableTerms(doc.sections),doc.sections,[]),reviewed:reviewedCorpusTerms(doc.sections,edition),reviewedAuthoritative:!!verifiedPublicSource(edition)}).terms;
  const current=()=>live&&!foreignRender&&doc.fileDigest===edition&&doc.sections[pageNumber-1]===section&&section.units[ordinal]===unit&&sha(unit.orig)===sourceSHA;
  phase='reviewed-target-held';const index=await bundledReviewedPairIndex(),hits=await prepareContextBatchPage(index,{doc,units:section.units,current,terms,context,overridden:u=>u!==unit}),hit=hits.get(unit);
  if(!hit?.current()||hit.state!=='typed-role-verified'||hit.sourceSHA!==sourceSHA||hit.targetSHA!==targetSHA||sha(hit.text)!==targetSHA||hit.paintAuthority!==false||hit.automaticStore!==false)return closed();
  unit.put(hit.text);if(sha(unit.tr)!==targetSHA||!current())return closed();
  phase='typed-source-held';const token=await prepareBundledNativeRasterLabelSource({doc,section,ordinal,terms,context,current,blocked:()=>false});if(!token||!current())return closed();terminal=()=>!!readBundledNativeRasterLabelSource(token,{doc,unit})&&current();result.sourceCurrent=true;
  phase='numeric-resource-held';const input=await prepareNativeRasterLabelOmission({token,doc,unit,source:bytes,open,OPS:pdfjs.OPS,current});
  const sourceLease=captureOrdinaryAdaptiveSourceBytes(bytes),originalBytes=sourceLease?.read();if(!originalBytes||!sourceLease.current())return closed();
  const proof=readNativeRasterLabelAdaptiveSource(input,{doc,unit});const active=()=>current()&&nativeRasterLabelOmissionCurrent(input,{doc,unit})&&proof?.current()===true&&current();
  if(!proof||proof.sourceOnly!==true||proof.paintAuthority!==false||proof.sourceSha!==edition||proof.sourceRowSha!==sourceSHA||proof.canonicalTargetSha!==targetSHA||!active())return closed();terminal=active;result.numericCurrent=true;
  phase='runtime-current-held';const cleanBytes=copyReviewedFixedBytes(proof.cleanPdf);runtimeGuard=bindAdaptiveCarrierSourceCurrent({source:bytes,sourceLease,sourceProof:proof,originalBytes,cleanBytes});if(runtimeGuard?.()!==true)return closed();result.runtimeCurrent=true;
  const scale=Math.min(1.8,1200/Math.max(section.view.width,section.view.height)),readOpen=b=>open(b,{disableFontFace:false,fontExtraProperties:true});
  phase='original-readback-held';original=await readRetainedAdaptiveAuthoredSourcePageAtScale(readOpen,originalBytes,pageNumber,canvas,undefined,scale,proof,runtimeGuard);if(!original||!runtimeGuard())return closed();
  phase='clean-readback-held';const clean=await readReviewedVisiblePreviewPageAtScale(readOpen,cleanBytes,pageNumber,canvas,undefined,scale);
  if(!clean||original.rotation!==0||!same(original.view,clean.view)||original.pages!==clean.pages||!active())return closed();
  const remove=new Set(proof.selectedItems.map(r=>r.index));if(proof.selectedItems.some(r=>!same(original.items[r.index],r.item))||!same(original.items.filter((_,i)=>!remove.has(i)),clean.items))return closed();
  phase='vector-proof-held';const vector=proof.vectorCount?await proof.readVectorSupport({expectedOriginal:original,expectedClean:clean,open:readOpen,createCanvas:canvas,scale,current:runtimeGuard}):null;if(proof.vectorCount&&!vector||!runtimeGuard())return closed();result.vectorCurrent=true;
  const a=original.renders[0],b=clean.renders[0],sourceScopes=proof.sourceScopes,sourcePaintSupport=a.sourcePaintSupport,protectedScopes=proof.protectedScopes,view=original.view,args={sourceScopes,sourcePaintSupport,protectedScopes,page:view};
  const recorded=deriveAdaptiveRecordedSourceScopes(args),measured=recorded?null:deriveAdaptiveMeasuredSourceScopes({...args,original:a,clean:b,current:active});
  result.recordedCurrent=!!recorded;result.measuredCurrent=!!measured?.scopes&&measured.current()===true;
  phase=recorded?'source-support-current':measured?.current()?measured.reason:'measured-null';
  // Compare the actual source-only viewport with the existing runtime preview-limit formula. No mounted frame dimensions exported.
  result.runtimeScaleFormulaMatch=a.w===Math.ceil(section.view.width*scale)&&a.h===Math.ceil(section.view.height*scale);
  const runtimeSupport=resolveAdaptivePreviewSourceSupport({sourceProof:proof,original,clean,current:runtimeGuard,stage:()=>runtimeGuard()&&runtimeGuard(),label:true,onRefusal:r=>{if(phases.includes(r))phase=r;}});
  result.runtimeSupportCurrent=!!runtimeSupport&&runtimeGuard();if(result.runtimeSupportCurrent)phase='runtime-support-current';
  if(!active()||!Array.isArray(sourcePaintSupport)||sourcePaintSupport.length!==1||sourceScopes.length!==1||!sourcePaintSupport[0].every(valid)||!sourceScopes.every(valid)||a.w!==b.w||a.h!==b.h||!same(a.viewportTransform,b.viewportTransform))return closed();
  const q=sourceScopes[0],records=sourcePaintSupport[0],all=[q,...records];result.recordedOutsidePage=records.some(r=>!inside(r,view));result.recordedSourceOverlap=records.every(r=>overlap(r,q));
  const proposal=[Math.min(...all.map(r=>r[0])),Math.min(...all.map(r=>r[1])),Math.max(...all.map(r=>r[2])),Math.max(...all.map(r=>r[3]))];result.sourceProposalInsidePage=inside(proposal,view);result.recordedProtectedOverlap=protectedScopes.some(r=>overlap(r,proposal));
  const project=r=>{const pts=[[r[0],r[1]],[r[0],r[3]],[r[2],r[1]],[r[2],r[3]]].map(x=>a.point(...x));return [Math.floor(Math.min(...pts.map(x=>x[0]))),Math.floor(Math.min(...pts.map(x=>x[1]))),Math.ceil(Math.max(...pts.map(x=>x[0]))),Math.ceil(Math.max(...pts.map(x=>x[1])))];},own=all.map(project),blocked=protectedScopes.map(r=>({box:project(r),vector:proof.allVectorScopes.some(v=>same(v,r))})),has=(r,x,y)=>x>=r[0]&&x<r[2]&&y>=r[1]&&y<r[3];
  for(let k=0;k<a.pixels.length;k+=4){if(a.pixels[k]===b.pixels[k]&&a.pixels[k+1]===b.pixels[k+1]&&a.pixels[k+2]===b.pixels[k+2]&&a.pixels[k+3]===b.pixels[k+3])continue;const x=k/4%a.w,y=Math.floor(k/4/a.w);result.exteriorDelta||=!own.some(r=>has(r,x,y));result.nonOpaqueDelta||=a.pixels[k+3]!==255||b.pixels[k+3]!==255;for(const r of blocked)if(has(r.box,x,y)){if(r.vector)result.vectorProtectedDelta=true;else result.nativeProtectedDelta=true;}}
  if(result.sourceProposalInsidePage&&result.runtimeSupportCurrent&&runtimeGuard()){session=await prepareAdaptiveAuthoredSourceFilterSession({open:readOpen,source:originalBytes,pageNumber,createCanvas:canvas,scale,proof,expected:original,sourceScopes:runtimeSupport.scopes,current:runtimeGuard});if(session){const isolated=await session.read(0);result.selectedAlphaCurrent=!!isolated&&runtimeGuard();result.selectedAlphaEqualsNumeric=result.selectedAlphaCurrent&&equalReviewedFixedBytes(copyReviewedFixedBytes(isolated.pixels,true),copyReviewedFixedBytes(b.pixels,true));}}
  return closed();
 }catch{return closed();}finally{live=false;await session?.close().catch(()=>{});await releaseRetainedAdaptiveAuthoredReadback(original).catch(()=>{});await bootstrap?.destroy().catch(()=>{});if(proto&&renderDescriptor)Object.defineProperty(proto,'render',renderDescriptor);}
};
`;
const built=await build({stdin:{contents:entry,resolveDir:process.cwd(),sourcefile:'selected-source-optical.mjs'},bundle:true,write:false,format:'iife',platform:'browser',loader:{'.wasm':'binary'},define:{__LITE__:'false','import.meta.url':'location.href',__ANCHOR_ENGINE__:JSON.stringify(''),__NATIVE_PDF_WORKER_VERSION__:JSON.stringify(''),__NATIVE_PDF_OPAQUE_REVIEW__:'false'},target:'chrome138',logLevel:'silent'});
if(built.outputFiles.length!==1)throw Error('source-only bundle held');
function sourceOpticalRequestKind(raw,origin){try{const u=new URL(raw);if(u.origin!==origin)return 'outside';return ['/','/assay.js','/source','/favicon.ico'].includes(u.pathname)?'allowed':'local-unexpected';}catch{return 'outside';}}
function sourceOpticalAdmission({receipt,sourceReads,outward,localUnexpected}={}){if(outward!==0)return 'external-request-blocked';if(localUnexpected!==0)return 'unexpected-local-request-blocked';if(sourceReads!==1)return 'source-read-count-held';if(!receipt||receipt.schema!=='selected-native-source-optical-reason-v1')return 'receipt-schema-held';if(receipt.foreignRender!==false)return 'foreign-render-held';if(Object.values(receipt).some(v=>typeof v!=='boolean'&&typeof v!=='string'))return 'receipt-value-held';return null;}
let sourceReads=0,outward=0,localUnexpected=0;let utf8Mode=!bootOnly;
const server=createServer((req,res)=>{if(req.method!=='GET'){res.writeHead(405).end();return;}if(req.url==='/'){res.setHeader('Content-Security-Policy',"default-src 'none'; script-src 'self' 'wasm-unsafe-eval'; connect-src 'self'; font-src data: blob:; img-src data: blob:; worker-src blob:");res.setHeader('Content-Type',utf8Mode?'text/html; charset=utf-8':'text/html');res.end('<!doctype html>'+(utf8Mode?'<meta charset="utf-8">':'')+'<link rel="icon" href="/favicon.ico"><script src="/assay.js"></script>');}else if(req.url==='/favicon.ico'){res.writeHead(204).end();}else if(req.url==='/assay.js'){res.setHeader('Content-Type',utf8Mode?'text/javascript; charset=utf-8':'text/javascript');res.end(built.outputFiles[0].contents);}else if(req.url==='/source'&&!bootOnly&&sourceReads++===0){res.setHeader('Content-Type','application/pdf');res.end(source);}else res.writeHead(404).end();});
function bootErrorClass(e){const name=e?.name,message=typeof e?.message==='string'?e.message:'';if(/Invalid or unexpected token/u.test(message))return 'invalid-token';if(/Unexpected token/u.test(message))return 'unexpected-token';if(/Invalid regular expression/u.test(message))return 'invalid-regexp';if(/already been declared/u.test(message))return 'duplicate-binding';if(/Unexpected end of input/u.test(message))return 'unexpected-end';if(/before initialization/u.test(message))return 'early-binding';if(/is not defined/u.test(message))return 'missing-binding';if(/Dynamic require/u.test(message))return 'dynamic-require';if(/Cannot read (?:properties|property) of null/u.test(message))return 'null-property';if(/Cannot read (?:properties|property) of undefined/u.test(message))return 'undefined-property';if(/WebAssembly/u.test(message)&&/CSP|unsafe-eval|policy/u.test(message))return 'wasm-policy';return ['ReferenceError','TypeError','SyntaxError','EvalError','RangeError','SecurityError','Error'].includes(name)?name:'other';}
let browser,receipt,runnerPhase='browser-launch-held',bootError=null,scriptStatusOk=false;
let nodeSyntaxCurrent=false,nodeSyntaxError=null;try{new Script(built.outputFiles[0].text);nodeSyntaxCurrent=true;}catch(e){nodeSyntaxError=bootErrorClass(e);}
try{
 await new Promise((r,j)=>{server.once('error',j);server.listen(0,'127.0.0.1',r);});
 const origin='http://127.0.0.1:'+server.address().port;browser=await chromium.launch({headless:true});
 const openPage=async()=>{const context=await browser.newContext({serviceWorkers:'block'}),page=await context.newPage();let error=null,status=false;
  page.on('pageerror',e=>{error??=bootErrorClass(e);});page.on('response',r=>{if(r.url()===origin+'/assay.js')status=r.ok();});
  await page.addInitScript(()=>{globalThis.__sourceBootPolicy=null;document.addEventListener('securitypolicyviolation',e=>{const d=e.effectiveDirective;globalThis.__sourceBootPolicy??=['script-src','script-src-elem','connect-src','worker-src','font-src','img-src','default-src'].includes(d)?d:'other';});});
  await page.route('**/*',r=>{const kind=sourceOpticalRequestKind(r.request().url(),origin);if(kind==='allowed'&&!(bootOnly&&new URL(r.request().url()).pathname==='/source'))return r.continue();if(kind==='outside')outward++;else localUnexpected++;return r.abort();});
  await page.goto(origin);const obs=await page.evaluate(()=>({ready:typeof globalThis.runKlaSourceOpticalAssay==='function',charset:document.characterSet==='UTF-8'?'UTF-8':document.characterSet==='windows-1252'?'windows-1252':'other',policy:globalThis.__sourceBootPolicy}));
  const policy=['script-src','script-src-elem','connect-src','worker-src','font-src','img-src','default-src','other'].includes(obs.policy)?obs.policy:null;
  return {context,page,obs:{bootReady:obs.ready,charset:obs.charset,scriptStatusOk:status,errorClass:error,policy}};
 };
 runnerPhase='script-load-held';
 if(bootOnly){utf8Mode=false;const old=await openPage();await old.context.close();utf8Mode=true;const next=await openPage();await next.context.close();
  const boot={schema:'selected-source-module-boot-encoding-v1',nodeSyntaxCurrent,nodeSyntaxError,old:old.obs,new:next.obs,sourceRead:sourceReads!==0,externalRequestBlocked:outward!==0,unexpectedLocalBlocked:localUnexpected!==0,sourceOnly:true,paintAuthority:false};
  await writeFile('kla-source-optical-reason.json',JSON.stringify(boot));console.log(JSON.stringify(boot));
  process.exitCode=nodeSyntaxCurrent&&!old.obs.bootReady&&old.obs.scriptStatusOk&&next.obs.bootReady&&next.obs.scriptStatusOk&&next.obs.charset==='UTF-8'&&!next.obs.errorClass&&sourceReads===0&&!outward&&!localUnexpected?0:1;
 }else{
 utf8Mode=true;const {page,obs}=await openPage();bootError=obs.errorClass;scriptStatusOk=obs.scriptStatusOk;
 if(!nodeSyntaxCurrent||!obs.bootReady||obs.charset!=='UTF-8')throw Error('closed script admission');
 runnerPhase='source-evaluation-held';receipt=await page.evaluate(()=>globalThis.runKlaSourceOpticalAssay());
 runnerPhase=sourceOpticalAdmission({receipt,sourceReads,outward,localUnexpected})??'receipt-closed-shape-held';if(runnerPhase!=='receipt-closed-shape-held')throw Error('closed source admission');
 const keys=['schema','reason','sourceCurrent','numericCurrent','vectorCurrent','recordedCurrent','measuredCurrent','runtimeCurrent','runtimeSupportCurrent','runtimeScaleFormulaMatch','nativeProtectedDelta','vectorProtectedDelta','exteriorDelta','nonOpaqueDelta','recordedOutsidePage','recordedSourceOverlap','recordedProtectedOverlap','sourceProposalInsidePage','selectedAlphaCurrent','selectedAlphaEqualsNumeric','foreignRender','sourceOnly','paintAuthority'];
 const reasons=['original-identity-held','render-fence-held','native-context-held','reviewed-target-held','typed-source-held','numeric-resource-held','original-readback-held','clean-readback-held','vector-proof-held','source-support-current','runtime-current-held','runtime-support-current','source-support-entry-current-held','source-support-measured-null-held','source-support-measured-current-held','source-support-measured-stage-held','source-support-measured-protected-delta-held','source-support-measured-ambiguous-delta-held','source-support-measured-empty-delta-held','source-support-measured-protected-geometry-held','source-support-measured-geometry-held','source-support-measured-refused-held','source-support-terminal-held','source-support-exception-held','measured-null','protected-delta-held','ambiguous-delta-held','empty-delta-held','protected-geometry-held','geometry-held','current'];
 if(Object.keys(receipt).length!==keys.length||keys.some(k=>!Object.hasOwn(receipt,k))||!reasons.includes(receipt.reason)||keys.slice(2).some(k=>typeof receipt[k]!=='boolean')||receipt.sourceOnly!==true||receipt.paintAuthority!==false||receipt.foreignRender!==false)throw Error('closed source optical scope held');
 runnerPhase='receipt-delivery-held';await writeFile('kla-source-optical-reason.json',JSON.stringify(receipt));console.log(JSON.stringify(receipt));
 if(!receipt.sourceCurrent||!receipt.numericCurrent||!receipt.vectorCurrent)process.exitCode=1;
 }
}catch{const admission={schema:'selected-native-source-optical-admission-v1',reason:sourceOpticalAdmission({receipt,sourceReads,outward,localUnexpected})??runnerPhase,sourceReadExactlyOnce:sourceReads===1,externalRequestBlocked:outward!==0,unexpectedLocalBlocked:localUnexpected!==0,foreignRender:receipt?.foreignRender===true,closedReceiptPresent:receipt?.schema==='selected-native-source-optical-reason-v1',bootErrorClass:bootError,scriptStatusOk,sourceOnly:true,paintAuthority:false};if(!receipt)admission.reason=outward||localUnexpected?admission.reason:runnerPhase;try{await writeFile('kla-source-optical-reason.json',JSON.stringify(admission));}catch{}console.error(JSON.stringify(admission));process.exitCode=1;}finally{await browser?.close().catch(()=>{});await new Promise(r=>server.close(r));}
