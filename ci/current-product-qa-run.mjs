import {readFile,writeFile,mkdir,appendFile,lstat,realpath} from 'node:fs/promises';
import {spawnSync} from 'node:child_process';
import {createServer} from 'node:http';
import {once} from 'node:events';
import path from 'node:path';
import {chromium} from '@playwright/test';
import {getDocument,VerbosityLevel,OPS} from 'pdfjs-dist/legacy/build/pdf.mjs';
import {sha} from './private-fixture-output-observation.mjs';
import {fixedShards,SHARDS} from './current-product-qa-shards.mjs';
import {planSourceGraphics,observeGraphicRegions,observeGraphicGroupContextFields,observeGraphicRegionsWithContinuation,projectGraphicObservation} from './current-product-qa-graphics.mjs';
import {projectCurrentPageQA} from './current-product-qa-project.mjs';
import {observePrivatePage,parsePpm,ocrLines,visibleResiduals,viewportPixelBox,exactNativeSpan,literalReason} from './private-fixture-output-observation.mjs';
import {installPublisherInferenceWitness} from './publisher-inference-witness.mjs';
import {readAssociationStores,projectAssociation} from './current-product-qa-association.mjs';
import {bundledReviewedPairSourcePins} from '../src/reviewed-pair-bundled.mjs';
import {detectAutomaticMemoryScope,automaticReuseSourceEligible} from '../src/automatic-translation-memory.mjs';
import {verifyAutomaticRelation,verifySavedProcedure,renderText,parseGlossary} from '../src/core.mjs';
import {printedNumericInvariant} from '../src/printed-literal-policy.mjs';
import {admitsDomainSentence} from '../src/domain-candidate-admission.mjs';
import {reproveCompletionResiduals} from './current-product-qa-completion-reproof.mjs';
import {detectDocumentProfile} from '../src/document-profile.mjs';
import {defaultTerms} from '../src/glossary.mjs';
import {readAssociationTerms,independentAssociationReproof} from './current-product-qa-association-context.mjs';
import {projectNativeReadingOwnership} from './current-product-qa-native-reading-owner.mjs';
import {captureNativeReadingGroups} from './current-product-qa-native-reading-groups.mjs';
import {extractNativePdfPageText} from '../src/native-page-text.mjs';
import {bindNativeItemOwnershipDocument,nativeItemOwnershipForPage,nativeLineSourceProjection} from '../src/native-item-ownership.mjs';
import {deriveConsumableTerms} from '../src/document-consumables.mjs';
import {reviewedCorpusTerms} from '../src/verified-corpus-terms.mjs';
import {verifiedPublicSource} from '../src/verified-public-query.mjs';
import {resolveScopedLexicalTerms} from '../src/scoped-lexical-resolution.mjs';
import {applyCatalogFacts} from '../src/public-catalog.mjs';
import {applyCorroboratedPublicTerms} from '../src/public-excerpt-research.mjs';
import {maintenanceContext,translationIssues} from '../src/translation-quality.mjs';
import {detectDocumentChamber} from '../src/chamber-context.mjs';
import {cassetteFeedProcedureContext} from '../src/procedure-zh.mjs';
import {identifyReviewedPdf,normalizeSourcePage,canIdentifyReviewedPdf} from '../src/public-reviewed-identification.mjs';
import {publisherDomWitness} from './publisher-stage-witness.mjs';
import {ordinarySaveDownload} from './current-product-qa-save-action.mjs';
import {projectNativeParagraphs} from './current-product-qa-native-paragraph.mjs';
import {nativeSemanticGroupsForPage,screenNativeSemanticGroup} from '../src/source-semantic-group.mjs';
import {projectNativeLogical} from './current-product-qa-native-logical.mjs';
import {recoverNativeDamagedLigatureSource} from '../src/native-damaged-ligature-source.mjs';
import {splitClipNativeSource} from '../src/native-split-clip-source.mjs';
import {repeatedNativeGlyphLogicalSource} from '../src/native-repeated-glyph-logical-source.mjs';
import {screenClosedSourceOnlyDraft} from '../src/source-semantic-group.mjs';
import {domWitness,projectLocalBodyFailureRows,validateNativeBodyProjectionWitness,collectNativeCrossMainWitness,collectNativeSplitMainWitness} from './current-product-qa-dom-witness.mjs';
import {preparePublicReconstructedBodyReading,readPublicReconstructedBodyReading,prepareReviewedCrossPageSourcePage,readReviewedCrossPageSourceGroup,readReviewedCrossPageCurrent} from '../src/public-reconstructed-body-reading.mjs';
import {prepareReviewedCompleteNativeAssociations,reviewedNativeCompleteGroupsForPage,reviewedNativeCompleteGroupTarget,nativeSemanticGroupCurrent,compatibleReviewedParagraphTerms,reviewedNativeSingletonGroupsForPage,reviewedPinnedParagraphCandidatesForPage,translateNativeContinuedParagraph,commitContinuedParagraphReading,currentApprovedCommittedParagraphReading} from '../src/source-semantic-group.mjs';
import {detectAutomaticMemoryScopeForDocument,automaticRenderingScope} from '../src/automatic-translation-memory.mjs';
import {scopedLexicalConflict} from '../src/scoped-lexical-resolution.mjs';
import {catalogConflict} from '../src/document-consumables.mjs';
import {acceptsApprovedEtchText} from '../src/etch-equipment-terms.mjs';
import {acceptsApprovedBrandText} from '../src/approved-consumable-brands.mjs';
import {reproveReviewedMainMarker,reconstructedMainProofRequired} from './current-product-qa-main-reviewed-roles.mjs';
import {reproveSplitMainGroups} from './current-product-qa-split-main.mjs';
import {captureSplitClipNativePage,bindSplitClipNativePage,prepareSplitClipNativeInputs,readSplitClipNativeInput} from '../src/native-split-clip-runtime.mjs';
const need=x=>{if(!x)throw Error('served output guard');};
const hex=x=>/^[a-f0-9]{64}$/u.test(x??'');
const shard=Number(process.env.PUBLIC_BATCH_SHARD),run=process.env.GITHUB_RUN_ID,attempt=process.env.GITHUB_RUN_ATTEMPT;
const fixtureRoot=process.env.PRIVATE_FIXTURE_ROOT;need(path.isAbsolute(fixtureRoot??''));
const manifestBytes=await readFile(path.join(fixtureRoot,'manifest.json')),manifest=JSON.parse(manifestBytes);
need(sha(manifestBytes)==='18712042fed9d8f5d6cf903f365b2892f6be934f14910747b55de0e0e0e498a5'&&manifest.manifestSHA==='c541d06f9f639a0164397b11d2cb610c4b4939c925ad427cfaa6b44715c65168');
const groups=fixedShards(manifest),byId=new Map(manifest.rows.map(x=>[x.id,x]));need(Number.isInteger(shard)&&shard>=0&&shard<SHARDS);
const selected=groups[shard].rows;
const root=await realpath(path.join(fixtureRoot,'fixtures'));
async function readFixture(row){
 const expected=byId.get(row.id),p=path.join(root,row.id+'.pdf'),st=await lstat(p);
 need(st.isFile()&&!st.isSymbolicLink()&&st.size===expected.bytes&&await realpath(p)===p);
 const bytes=await readFile(p);need(bytes.length===expected.bytes&&sha(bytes)===row.sha256&&bytes.subarray(0,5).toString()==='%PDF-');return bytes;
}
function raster(bytes,page){
 const r=spawnSync('pdftoppm',['-f',String(page),'-l',String(page),'-r','144','-cropbox','-singlefile','-'],{input:bytes,maxBuffer:50*1024*1024,timeout:20000,windowsHide:true});
 need(r.status===0&&r.stdout?.length);return {frame:parsePpm(r.stdout),ppm:r.stdout};
}
function visualOcr(ppm,frame,timeout=25000){
 const r=spawnSync('tesseract',['stdin','stdout','-l','eng','--psm','11','tsv'],{input:ppm,maxBuffer:2*1024*1024,timeout,windowsHide:true});
 need(r.status===0&&r.stdout?.length);return ocrLines(r.stdout.toString('utf8'),frame);
}
const packageSha=process.env.PUBLIC_BATCH_PACKAGE_SHA;
need(hex(packageSha)&&Number.isInteger(shard)&&shard>=0&&shard<SHARDS&&/^\d+$/u.test(run??'')&&/^\d+$/u.test(attempt??'')&&path.isAbsolute(process.env.RUNNER_TEMP??'')&&path.isAbsolute(process.env.GITHUB_OUTPUT??''));
const directory=path.join(process.env.RUNNER_TEMP,`served-51-${run}-${attempt}-${shard}`);await mkdir(directory,{mode:0o700});
const html=await readFile('dist/維修手冊_離線翻譯.html');need(sha(html)===packageSha);
async function inspect(input,{sourceGraph=false,edition=null}={}){
 const task=getDocument({data:new Uint8Array(input),isEvalSupported:false,disableFontFace:true,useSystemFonts:false,verbosity:VerbosityLevel.ERRORS});
 try{
  const pdf=await task.promise,pages=[];
  need(pdf.numPages<=120);
  for(let p=1;p<=pdf.numPages;p++){
   const page=await pdf.getPage(p);
   try{
    const t=await page.getTextContent(),viewport=page.getViewport({scale:2});need(t.items.length<=20000);
    let graphicPlan=null,operatorList=null;
    if(sourceGraph)try{
     const list=await page.getOperatorList();operatorList=list;const annotations=await page.getAnnotations({intent:'display'});
     graphicPlan=planSourceGraphics(list,OPS,viewport,annotations.length);
    }catch{} // Explicit unknown source graphic inventory; no false exemption.
    const geometry=JSON.stringify([page.view,page.rotate]),items=t.items.filter(i=>typeof i.str==='string'&&i.str.trim()).map(i=>{const x=i.transform[4],y=i.transform[5],w=i.width,h=i.height,pixelBox=viewportPixelBox(viewport,x,y,w,h);return {text:i.str,x,y,w,h,pixelBox,upright:Math.abs(i.transform[1])<.02&&Math.abs(i.transform[2])<.02&&i.transform[0]>0&&i.transform[3]>0};});
    let readingGroups=null,sourceSection=null,logicalSourceProofs=null,logicalCandidateCount=null,splitCandidate=null;
    if(sourceGraph)try{const {section}=await extractNativePdfPageText({pg:page,raw:t,view:page.getViewport({scale:1}),p,OPS});sourceSection=section;readingGroups=captureNativeReadingGroups({raw:t,section,native:items,geometry,edition,page:p,ownershipForPage:nativeItemOwnershipForPage,lineProjection:nativeLineSourceProjection});
     // Same exact original source page/list, before cleanup. No second PDF
     // realm, raster, OCR, model, or unproved source text in receipt.
     const potential=section.units.map((unit,i)=>({unit,ordinal:i+1})).filter(({unit})=>typeof unit.orig==='string'&&unit.orig===unit.text&&(page.rotate===0&&unit.orig.includes('\ufffd')&&unit.orig.length<=4096||page.rotate===90&&unit.orig.length>2&&unit.orig.length<=240&&unit.orig.length%2===0&&unit.orig.slice(0,unit.orig.length/2)===unit.orig.slice(unit.orig.length/2)&&unit.boxes?.length===1));
     logicalCandidateCount=potential.length;logicalSourceProofs=[];
     if(operatorList&&potential.length<=32){
      const resolveFont=id=>page.commonObjs.get(id),resolvePath=(f,c)=>page.commonObjs.get(f.loadedName+'_path_'+c)?.path;
      const owners=nativeItemOwnershipForPage(section)?.rows;
      for(const {unit,ordinal} of potential)try{
       let proof;
       if(page.rotate===0){
        const q=recoverNativeDamagedLigatureSource({section,unit,raw:t,list:operatorList,OPS,resolveFont,resolvePath});
        if(q)proof={kind:'damaged-ligature',source:q.source,rawIndices:[...new Set(q.occurrences.map(x=>x.rawIndex))],operators:[...new Set(q.occurrences.map(x=>x.operator))]};
       }else{
        const input={unit,items:t.items,list:operatorList,OPS,rotation:page.rotate,resolveFont,resolvePath};
        const repeat=['overprint','multi-clip'].map(kind=>repeatedNativeGlyphLogicalSource({...input,kind})).filter(Boolean);
        if(repeat.length===1)proof=repeat[0];
        else if(!repeat.length){const q=splitClipNativeSource({...input,resolvePath:(f,c)=>Array.from(resolvePath(f,c)??[])});if(q)proof={...q,kind:'split-clip'};}
       }
       if(!proof||typeof proof.source!=='string'||proof.source===unit.orig||!proof.source.trim())continue;
       const manufacturerSource=proof.kind==='overprint'&&proof.source==='AMAT'&&unit.orig==='AMATAMAT'&&section.units.slice(Math.max(0,ordinal-3),ordinal-1).filter(u=>typeof u.orig==='string'&&u.orig===u.text&&/\bApplied\s+Materials\b/iu.test(u.orig)&&owners?.[section.units.indexOf(u)]?.role==='native-oriented-extraction-source-items-only'&&owners[section.units.indexOf(u)].sourceSHA===sha(u.orig)).length===1;
       logicalSourceProofs.push({ordinal,kind:proof.kind,source:proof.source,originalSource:unit.orig,rawIndices:proof.rawIndices,operators:proof.operators,manufacturerSource});
      }catch{} // missing source/font proof remains unproved, never absent.
     }
     // Capture only the original damaged source candidate when the direct
     // independent font read was incomplete. Do not retain a new PDF copy.
     if(operatorList&&potential.some(({ordinal,unit})=>unit.orig.includes('�')&&!logicalSourceProofs.some(q=>q.ordinal===ordinal)))splitCandidate=captureSplitClipNativePage({section,items:t.items,list:operatorList,OPS});
    }catch{}
    pages.push({graphicPlan,geometry,rasterSize:[viewport.width,viewport.height],items,readingGroups,sourceSection,logicalSourceProofs,logicalCandidateCount,...(sourceGraph?{sourceRaw:t,splitCandidate}:{})});
   }finally{page.cleanup();}
  }
  return pages;
 }finally{await task.destroy();}
}
function heldGraphic(plan){try{return plan===null?null:projectGraphicObservation({...plan,regions:observeGraphicRegions(plan,null,null,visualOcr,visibleResiduals),...observeGraphicGroupContextFields(plan,null)});}catch{return null;}}

const receipts=[];
const server=createServer((q,s)=>{if(q.method!=='GET'||q.url!=='/')return s.writeHead(404).end();s.writeHead(200,{'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-store'}).end(html);});
let browser;
try{
 server.listen(0,'127.0.0.1');await once(server,'listening');const url='http://127.0.0.1:'+server.address().port+'/';
 browser=await chromium.launch();
 for(const row of selected){
  let context,stage='exact-fixed-fixture',sourcePages=[],body={},ocr={},layout=[],outPages=[],outputSha=null,observation=null,outward=0,inputBytes=null,outputBytes=null,failureReason=null,progressSnapshots=[],associationBefore=null,associationAfter=null,associationTerminal=null,associationTerms=null,savedParagraphDom=null;
  try{
   const bytes=inputBytes=await readFixture(row);stage='independent-native-source';sourcePages=await inspect(bytes,{sourceGraph:true,edition:row.sha256});need(sourcePages.length===row.pages);
   stage='ordinary-package';context=await browser.newContext({acceptDownloads:true,serviceWorkers:'block',viewport:{width:1120,height:780}});
   await context.route(/^https?:/u,r=>{const req=r.request();return req.method()==='GET'&&req.url()===url&&req.isNavigationRequest()?r.continue():(outward++,r.abort());});
   await context.routeWebSocket('**/*',async socket=>{outward++;await socket.close();});
   await context.addInitScript(installPublisherInferenceWitness);
   const page=await context.newPage();const response=await page.goto(url,{waitUntil:'domcontentloaded',timeout:45000});need(response?.ok()&&page.url()===url);
   await page.locator('#public-auto').evaluate(e=>{e.checked=false;e.dispatchEvent(new Event('change'));});
   const readStoreSnapshot=async(edition,phase)=>{
    const {snapshot,metrics}=await page.evaluate(readAssociationStores,{edition,measure:true});
    console.log(JSON.stringify({id:row.id,stage:'association-storage-timing',phase,...metrics}));
    return snapshot;
   };
   associationBefore=await readStoreSnapshot(null,'before-upload');
   stage='ordinary-upload';await page.locator('#file').setInputFiles({name:'Public-publisher-fixture.pdf',mimeType:'application/pdf',buffer:bytes});
   stage='reading-ready';
   // One ordinary fresh installation per source. The shipped exact
   // reviewed corpus/partial result path remains active; no seed injection
   // or explicit repeated inference for accepted source rows.
   try{
    // External observation only: product worker/native Save/OCR timeouts
    // unchanged. Keep the single actual browser alive across snapshots.
    const began=Date.now(),deadline=began+300000;
    for(;;){
     const remaining=deadline-Date.now();
     if(remaining<=0){const e=new Error('bounded reading readiness');e.name='TimeoutError';throw e;}
     let ready=false;
     try{await page.waitForFunction(()=>document.getElementById('save')?.disabled===false,null,{timeout:Math.min(15000,remaining)});ready=true;}
     catch(e){if(e?.name!=='TimeoutError')throw e;}
     const shown=await page.evaluate(publisherDomWitness,{pageNumber:1,targets:[]});
     const inference=await page.evaluate(()=>globalThis.__publisherInferenceWitness?.()??[]);
     const sample={elapsedMs:Date.now()-began,textPages:shown.textPages,textEmitted:shown.textEmitted,imagePages:shown.imagePages,imageScanned:shown.imageScanned,imageTranslated:shown.imageTranslated,imageProducer:shown.imageProducer,inference,saveReady:ready,error:shown.error};
     progressSnapshots.push({elapsedMs:sample.elapsedMs,textPages:sample.textPages,textEmitted:sample.textEmitted,imagePages:sample.imagePages,imageScanned:sample.imageScanned,imageTranslated:sample.imageTranslated,saveReady:ready,error:shown.error===true});
     console.log(JSON.stringify({id:row.id,stage:'reading-progress',...progressSnapshots.at(-1)}));
     if(ready){
      // Save-ready precedes the ordinary job's final learning/history writes.
      // Wait for that exact edition's terminal event within the same deadline.
      await page.waitForFunction(edition=>{try{return (()=>{const e=document.getElementById('progress');if(e?.dataset.associationBatchTerminal)e.dispatchEvent(new Event('paperflow-association-terminal-observe'));return JSON.parse(e?.dataset.associationBatchTerminal??'null')?.edition===edition;})();}catch{return false;}},row.sha256,{timeout:Math.max(1,deadline-Date.now()),polling:250});
      associationTerminal=await page.locator('#progress').evaluate(e=>{e.dispatchEvent(new Event('paperflow-association-terminal-observe'));return JSON.parse(e.dataset.associationBatchTerminal??'null');});
      associationTerms=await page.evaluate(readAssociationTerms);
      associationAfter=await readStoreSnapshot(row.sha256,'fresh-terminal');
      break;
     }
     if(shown.error)throw Error('actual application reported error');
    }
   }finally{observation=await page.evaluate(domWitness);need(validateNativeBodyProjectionWitness(observation));({body,ocr}=observation);}
   stage='ordinary-save';const download=await ordinarySaveDownload(page,detail=>console.log(JSON.stringify({id:row.id,stage:'ordinary-save-diagnostic',...detail})),observation?.saveActionability,{edition:row.sha256,terminal:associationTerminal});
   let out;try{out=await readFile(await download.path());need(out.length>0&&out.length<=96*1024*1024);}finally{await download.delete();}
   // Recheck the same terminal and actual independent local durable readback
   // after the real Save; a superseded job/output does not count.
   const savedTerminal=await page.locator('#progress').evaluate(e=>{e.dispatchEvent(new Event('paperflow-association-terminal-observe'));return JSON.parse(e.dataset.associationBatchTerminal??'null');});
   const savedAssociation=await readStoreSnapshot(row.sha256,'after-save');
   const savedTerms=await page.evaluate(readAssociationTerms);need(JSON.stringify(savedTerms)===JSON.stringify(associationTerms));
   need(JSON.stringify(savedTerminal)===JSON.stringify(associationTerminal)&&JSON.stringify(savedAssociation)===JSON.stringify(associationAfter));
   const savedDom=await page.evaluate(domWitness);savedParagraphDom=savedDom;need(validateNativeBodyProjectionWitness(savedDom)&&JSON.stringify(savedDom.body)===JSON.stringify(body));
   stage='independent-reopen';outputBytes=out;outputSha=sha(out);outPages=await inspect(out);need(outPages.length===row.pages&&outward===0);
   stage='layout-report';const more=page.locator('#result-more'),feature=page.locator('#layout-download-option');
   try{
    if(await feature.getAttribute('hidden')===null){
     if(await more.getAttribute('open')===null)await more.locator('summary').click({timeout:4000});
     const [f]=await Promise.all([page.waitForEvent('download',{timeout:4000}),page.locator('#layout-report').click({timeout:4000})]);
     try{const raw=await readFile(await f.path());if(raw.length<=2*1024*1024){const report=JSON.parse(raw);layout=Array.isArray(report)?report:[];}}finally{await f.delete();}
    }
   }catch{} // Missing report remains unknown, never visual acceptance.
   stage='observed';
  }catch(error){failureReason=error?.name==='TimeoutError'?'bounded-stage-timeout':error instanceof TypeError?'stage-type-error':error instanceof RangeError?'stage-range-error':'stage-refused';}finally{await context?.close().catch(()=>{});}
  const pages=[],associationWitnesses=[];
  if(sourcePages.length===row.pages)for(let i=0;i<sourcePages.length;i++){
   const p=sourcePages[i],out=outPages[i];let visual={status:'not-observed',rows:[]},visualSourceLines=[];
   const inArgs={page:i+1,sourceSha:row.sha256,body:body[i+1],ocr:ocr[i+1],native:p.items,output:out?.items??null,layout,samePageGeometry:p.geometry===out?.geometry};
   try{
   const preliminary=await observePrivatePage(inArgs);
   // No blanket independent OCR retry. Only pages with an actual OCR source
   // lane, absent native text, definite residual or explicitly unplaced output.
   // All other independent visual coverage remains unknown.
   const c=preliminary.counts,needsVisual=p.graphicPlan===null||p.graphicPlan.needsGraphicScan||!!ocr[i+1]||p.items.length===0||c.definiteTextUntranslated>0||c.unboundIdenticalEnglish>0||c.actualUnplacedReport>0||c.originalNativeStillSearchable>0;
   let sourceFrame=null,targetFrame=null;
   if(inputBytes&&outputBytes&&needsVisual){
    try{
     const a=raster(inputBytes,i+1);need(Math.abs(a.frame.width-p.rasterSize[0])<=1&&Math.abs(a.frame.height-p.rasterSize[1])<=1);
     sourceFrame=a.frame;visualSourceLines=visualOcr(a.ppm,a.frame);
     const overlapping=q=>p.items.some(it=>{const b=it.pixelBox,l=Math.max(q.box[0],b[0]),t=Math.max(q.box[1],b[1]),r=Math.min(q.box[2],b[2]),bt=Math.min(q.box[3],b[3]);return r>l&&bt>t;});
     const nativeOverlapVisual=visualSourceLines.filter(overlapping).length;
     if(outputBytes&&outPages.length===row.pages&&p.geometry===outPages[i].geometry){
      const b=raster(outputBytes,i+1);targetFrame=b.frame;const targetLines=visualOcr(b.ppm,b.frame);
      visual={...visibleResiduals({sourceFrame:a.frame,targetFrame:b.frame,sourceLines:visualSourceLines,targetLines}),nativeOverlapVisual,visualOnlySourceCandidates:visualSourceLines.length-nativeOverlapVisual};
     }else visual={status:'output-geometry-or-output-unavailable',rows:[],sourceVisualLines:visualSourceLines.length,nativeOverlapVisual,visualOnlySourceCandidates:visualSourceLines.length-nativeOverlapVisual};
    }catch{visual={status:'independent-ocr-or-raster-held',rows:[]};}
   }
   const graphicObservation=p.graphicPlan===null?null:{...p.graphicPlan,...observeGraphicRegionsWithContinuation(p.graphicPlan,sourceFrame,targetFrame,visualOcr,visibleResiduals,{edition:row.sha256,page:i+1,sourceNativeSHA:sha(JSON.stringify(p.items)),sourceGeometrySHA:sha(p.geometry),outputSHA:outputSha})};
   const observer=needsVisual&&visual.status!=='not-observed'?await observePrivatePage({...inArgs,visualSourceLines,visible:visual}):preliminary;
   const nativeReadingOwnership=observer.bodyPaired&&observer.omittedRows===0?projectNativeReadingOwnership({edition:row.sha256,page:i+1,raw:p.sourceRaw,section:p.sourceSection,native:p.items,geometry:p.geometry,source:body[i+1].source,target:body[i+1].target,physicalRows:observer.rows,ownershipForPage:nativeItemOwnershipForPage,lineProjection:nativeLineSourceProjection,literalReason}):null;
   associationWitnesses[i]=observer.rows.filter(r=>r.kind==='body').map(r=>({ordinal:r.ordinal,nativeWitness:r.nativeWitness}));
   pages.push(projectCurrentPageQA({document:row.id,page:i+1,edition:row.sha256,packageSHA:packageSha,outputSHA:outputSha,sourceNative:p.items,outputNative:out?.items??null,sourceGeometry:p.geometry,sourceNativeSHA:sha(JSON.stringify(p.items)),sourceGeometrySHA:sha(p.geometry),outputNativeSHA:out?sha(JSON.stringify(out.items)):null,outputGeometrySHA:out?sha(out.geometry):null,graphicObservation,body:body[i+1],ocr:ocr[i+1],layout,observation:observer,nativeReadingOwnership}));
   }catch{associationWitnesses[i]=[];pages.push({schema:'actual-current-page-qa-held-v1',document:row.id,page:i+1,edition:row.sha256,packageSHA:packageSha,outputSHA:outputSha,sourceNativeSHA:sha(JSON.stringify(p.items)),sourceGeometrySHA:sha(p.geometry),stage:'independent-page-observation-refused',sourceGraphicObservation:heldGraphic(p.graphicPlan),sourceRegionAcceptance:'unknown',semanticAcceptance:'unknown',visualAcceptance:'unknown'});}

  }
  let successful=stage==='observed'&&outward===0&&pages.length===row.pages&&pages.every(p=>p.schema==='actual-current-page-qa-projection-v1'&&p.bodyPaired&&p.observedPairIdentityComplete&&p.outputGeometrySHA===p.sourceGeometrySHA);
  const modelRequests=observation?.inference?.reduce((n,r)=>n+(Number.isSafeInteger(r.requests)?r.requests:0),0)??null;
  let association=null,reusable=null;
  if(associationTerminal&&associationBefore&&associationAfter){
   try{
    const sections=Array.from({length:row.pages},(_,i)=>({units:(body[i+1]?.source??[]).map(text=>({text}))}));
    const scope=detectAutomaticMemoryScope(sections),profile=detectDocumentProfile(sections);
    reusable=await independentAssociationReproof({edition:row.sha256,pages,sourcePages,body,witnesses:associationWitnesses,snapshot:associationTerms,readers:{detectAutomaticMemoryScope,detectDocumentProfile,automaticReuseSourceEligible,verifyAutomaticRelation,verifySavedProcedure,renderText,translationIssues,printedNumericInvariant,admitsDomainSentence,parseGlossary,defaultTerms,deriveConsumableTerms,reviewedCorpusTerms,verifiedPublicSource,resolveScopedLexicalTerms,applyCatalogFacts,applyCorroboratedPublicTerms,maintenanceContext,detectDocumentChamber,cassetteFeedProcedureContext,identifyReviewedPdf,normalizeSourcePage,exactNativeSpan}});
    association=await projectAssociation({edition:row.sha256,terminal:associationTerminal,before:associationBefore,after:associationAfter,pages,body,pins:bundledReviewedPairSourcePins(),scope,profile,reusableScope:reusable.scope,verifyReusable:reusable.verifyReusable,readingGroups:reusable.readingGroups});
   }catch{failureReason='stage-refused';}
  }
  let nativeParagraphs=null;
  if(sourcePages.length===row.pages&&sourcePages.every(p=>p.sourceSection)){
   try{
    const doc={fileDigest:row.sha256,sections:sourcePages.map(p=>p.sourceSection),renderComparison(){throw Error('observer cannot paint');},scannedPages:[]};
    doc.nativeSourceItemAt=bindNativeItemOwnershipDocument(doc.sections,doc.fileDigest);
    const projectedPages=Object.keys(body).filter(p=>body[p].projection).map(Number),approved=new Map(),typedRoles=new WeakMap(),approvedProofs=[],tokens=new Map(),cross=collectNativeCrossMainWitness(observation),split=collectNativeSplitMainWitness(observation);
    need(cross!==null&&JSON.stringify(cross)===JSON.stringify(collectNativeCrossMainWitness(savedParagraphDom))&&split!==null&&JSON.stringify(split)===JSON.stringify(collectNativeSplitMainWitness(savedParagraphDom)));
    if(projectedPages.length){
     need(inputBytes&&sha(inputBytes)===row.sha256&&associationTerms?.preset==='auto'&&associationTerms.terms===defaultTerms('auto')&&associationTerms.publicAuto===false&&associationTerms.memoryEnabled===true&&doc.sections.every(s=>s.units.length));
     if(canIdentifyReviewedPdf(doc.sections.length))doc.publicManual=await identifyReviewedPdf(sourcePages.map(q=>{const [view,rotate]=JSON.parse(q.geometry);return normalizeSourcePage({view,rotate,items:q.sourceRaw.items});}));
     const profile=detectDocumentProfile(doc.sections),scope=detectAutomaticMemoryScopeForDocument(doc,profile),defaults=parseGlossary(defaultTerms(profile)),catalogue=applyCatalogFacts(deriveConsumableTerms(doc.sections),doc.sections,[]);
     for(const [k,v] of applyCorroboratedPublicTerms(row.sha256,doc.sections,[],[]))if(!catalogue.has(k)&&!catalogue.conflicts.has(k))catalogue.set(k,v);
     const resolved=resolveScopedLexicalTerms({defaults,current:defaults,catalogue,reviewed:reviewedCorpusTerms(doc.sections,row.sha256),reviewedAuthoritative:!!verifiedPublicSource(row.sha256)});
     const stamp=JSON.stringify([...resolved.terms]),current=()=>JSON.stringify([...resolved.terms])===stamp,blocked=source=>!!(catalogConflict(source,catalogue)??scopedLexicalConflict(source,resolved));
     doc.publicReconstructedBodyReadingAt=p=>readPublicReconstructedBodyReading(tokens.get(p));
     // A direct source font read can be incomplete (e.g. actual Fo14
     // constituent paths are asynchronous). One bounded original-only PDF
     // realm per affected page independently remints source, never renders
     // or asks a model. Keep this evidence separate from raw QA counts.
     const splitProofPages=sourcePages.map(s=>({...s,logicalSourceProofs:s.logicalSourceProofs?.slice()}));
     for(const page of [...new Set(split.flatMap(g=>g.members.map(m=>m.page)))]){
      const missing=split.flatMap(g=>g.members).filter(m=>m.page===page&&m.originalSourceSHA!==m.logicalSourceSHA&&!splitProofPages[page-1].logicalSourceProofs?.some(q=>q.ordinal===m.ordinal));
      if(!missing.length)continue;
      const section=doc.sections[page-1],candidate=sourcePages[page-1].splitCandidate;
      need(candidate&&bindSplitClipNativePage(candidate,doc,doc.fileDigest));
      const revision=['independent-split-main-source',row.sha256,page],tokens=await prepareSplitClipNativeInputs({candidate,doc,section,edition:doc.fileDigest,source:new Uint8Array(inputBytes),OPS,open:(data,extra)=>getDocument({...extra,data,verbosity:VerbosityLevel.ERRORS}),revision,readRevision:()=>revision,current});
      for(const marker of missing){
       const unit=section.units[marker.ordinal-1],matches=tokens.map(t=>readSplitClipNativeInput(t,doc,page,unit)).filter(Boolean);
       need(matches.length===1);const q=matches[0];
       need(q.kind==='damaged-ligature'&&q.originalSourceSHA===marker.originalSourceSHA&&q.sourceSHA===marker.logicalSourceSHA&&q.sourceOnly===true&&q.paintAuthority===false&&q.automaticStore===false);
       splitProofPages[page-1].logicalSourceProofs.push({ordinal:marker.ordinal,kind:q.kind,source:q.source,originalSource:unit.orig,rawIndices:q.rawIndices,operators:q.operators});
      }
     }
     need(reproveSplitMainGroups({markers:split,body,doc,sourcePages:splitProofPages,terms:resolved.terms,profile,current,blocked}));
     for(const p of projectedPages.filter(p=>body[p].projection.groups.length)){
      const registryRequired=reconstructedMainProofRequired(body[p].projection.groups,p);
      need(registryRequired!==null);let groups=[];
      if(registryRequired){
       const token=await preparePublicReconstructedBodyReading({source:new Uint8Array(inputBytes),edition:row.sha256,pageCount:doc.sections.length,raw:sourcePages[p-1].sourceRaw,section:doc.sections[p-1],sections:doc.sections});
       need(token);tokens.set(p,token);
       const assoc=prepareReviewedCompleteNativeAssociations(doc,p-1,{profile,scope,terms:resolved.terms,current,blocked});
       groups=reviewedNativeCompleteGroupsForPage(doc,p-1,assoc);
      }
      const selected=[],section=doc.sections[p-1],
       nativePageLines=section.units.map(u=>u.text),nativeDocumentLines=doc.sections.slice(0,2).flatMap(s=>s.units.map(u=>u.text)),adjacent=n=>doc.sections[p-1+n]?{page:p+n,lines:doc.sections[p-1+n].units.map(u=>u.text)}:null,
       context={documentScope:automaticRenderingScope(scope),automaticMemoryScope:scope,documentDigest:doc.fileDigest,sourcePage:p,nativePageLines,nativeDocumentLines,nativeAdjacentPageLines:{prev:adjacent(-1),next:adjacent(1)},nativeDocumentRef:doc,nativeSectionRef:section,nativePageUnits:section.units,nativePageRotation:section.view?.rotation,nativePageView:section.view,maintenanceContext:maintenanceContext(nativePageLines),documentMaintenanceContext:maintenanceContext(nativeDocumentLines),chamberScope:detectDocumentChamber(doc.sections,profile)?.scope??null,cassetteFeedContext:cassetteFeedProcedureContext(doc.sections,doc.publicManual)};
      const readers={reviewedNativeSingletonGroupsForPage,reviewedPinnedParagraphCandidatesForPage,reviewedNativeCompleteGroupTarget,nativeSemanticGroupCurrent,translateNativeContinuedParagraph,commitContinuedParagraphReading,currentApprovedCommittedParagraphReading,acceptsApprovedEtchText,acceptsApprovedBrandText};
      for(const marker of body[p].projection.groups){
       const exact=await reproveReviewedMainMarker({doc,page:p,marker,completeGroups:groups,profile,scope,terms:resolved.terms,current,blocked,context,readers});
       need(exact?.current());selected.push(exact.group);typedRoles.set(exact.group,exact.marker);approvedProofs.push(exact);
      }
      approved.set(p,selected);
     }
     for(const marker of cross){
      const sides=await Promise.all(marker.members.map(m=>prepareReviewedCrossPageSourcePage({source:new Uint8Array(inputBytes),edition:row.sha256,pageCount:doc.sections.length,raw:sourcePages[m.page-1].sourceRaw,section:doc.sections[m.page-1],sections:doc.sections})));
      need(sides.every(Boolean));const proof=readReviewedCrossPageSourceGroup(sides[0],sides[1],doc);
      need(proof&&readReviewedCrossPageCurrent(proof,doc)===proof&&proof.profile===profile&&proof.scope===scope&&compatibleReviewedParagraphTerms(resolved.terms,profile,proof.source)&&!blocked(proof.source)&&![...(resolved.terms.userKeys??[])].some(k=>typeof k!=='string'||!k.length||proof.source.toLowerCase().includes(k.toLowerCase()))&&proof.members.every(m=>!blocked(doc.sections[m.page-1].units[m.index].text))&&JSON.stringify(proof.members.map(m=>({page:m.page,ordinal:m.index+1})))===JSON.stringify(marker.members)&&sha(proof.source)===marker.sourceSHA&&sha(proof.target)===marker.targetSHA&&current());
     }
    }
    need(approvedProofs.every(p=>p.current()));
    nativeParagraphs=projectNativeParagraphs({edition:row.sha256,sourcePages,body,observed:observation?.nativeParagraphs,saved:savedParagraphDom?.nativeParagraphs,live:observation?.liveNativeParagraphs,savedLive:savedParagraphDom?.liveNativeParagraphs,doc,groupsForPage:nativeSemanticGroupsForPage,approvedGroupsForPage:(_doc,i)=>approved.get(i+1)??[],closedRoleForGroup:g=>typedRoles.get(g)?.closedFragmentRole??null,singleRoleForGroup:g=>typedRoles.get(g)?.singleMemberMainRole??null,priorRoleForGroup:g=>typedRoles.get(g)?.priorReviewedParagraphRole??null,screen:screenNativeSemanticGroup,maintenance:maintenanceContext(doc.sections.flatMap(s=>s.units.map(u=>u.text)))});
    if(projectedPages.length)need(projectedPages.every(p=>body[p].projection.groups.every(g=>nativeParagraphs.rows.some(r=>r.page===p&&r.sourceSHA===g.sourceSHA&&r.targetSHA===g.targetSHA&&r.status==='whole-reading-screened'&&(r.closedFragmentRole??null)===(g.closedFragmentRole??null)&&(r.singleMemberMainRole??null)===(g.singleMemberMainRole??null)&&(r.priorReviewedParagraphRole??null)===(g.priorReviewedParagraphRole??null)&&(r.physicalMemberState==='all-original'||g.closedFragmentRole==='raised-degree-procedure-v1'&&r.physicalMemberState==='not-all-original-or-unknown'&&g.members.every(m=>body[p].target[m.ordinal-1]===body[p].source[m.ordinal-1]))&&JSON.stringify(r.members.map(({page,ordinal})=>({page,ordinal})))===JSON.stringify(g.members)))));
   }catch{if(Object.values(body).some(p=>p?.projection)){successful=false;failureReason='stage-refused';}} // Unknown observation never changes physical or semantic acceptance.
  }
  let nativeLogical=null;
  if(sourcePages.length===row.pages&&sourcePages.every(p=>p.logicalCandidateCount!==null)){
   try{nativeLogical=projectNativeLogical({edition:row.sha256,sourcePages,body,observed:observation?.nativeLogical,saved:savedParagraphDom?.nativeLogical,screen:screenClosedSourceOnlyDraft,ownershipForPage:nativeItemOwnershipForPage,maintenance:maintenanceContext(sourcePages.flatMap(p=>p.sourceSection.units.map(u=>u.text)))});}catch{}
  }
  const completionRepair=await reproveCompletionResiduals({edition:row.sha256,pages,body,context:reusable,paragraphs:nativeParagraphs,logical:nativeLogical});
  const bodyFailureEvidence=projectLocalBodyFailureRows({edition:row.sha256,sourcePages,body,pages,observed:observation?.localBodyFailures,ownershipForPage:nativeItemOwnershipForPage});
  const receipt={id:row.id,sourceSha:row.sha256,packageSha,pages:row.pages,stage,failureReason,successful,outputSha,resultSha:outputSha&&pages.length?sha(JSON.stringify([row.sha256,packageSha,outputSha,pages])):null,
   memoryHits:observation?.memoryHits??null,procedureHits:observation?.procedureHits??null,reviewedPack:observation?.reviewedPack??'unknown',modelRequests,pagesObserved:pages,outward,progressSnapshots,association,nativeParagraphs,nativeLogical,completionRepair,bodyFailureEvidence};
  receipts.push(receipt);
  const summary={};for(const p of pages)for(const [k,v] of Object.entries(p.counts??{}))summary[k]=(summary[k]??0)+v;
  console.log(JSON.stringify({id:row.id,stage,failureReason,successful,pagesObserved:pages.length,expectedPages:row.pages,outward,memoryHits:receipt.memoryHits,procedureHits:receipt.procedureHits,modelRequests,visibleResiduals:pages.reduce((n,p)=>n+(p.visibleResiduals?.length??0),0),...summary}));

 }
}finally{await browser?.close();if(server.listening)await new Promise(r=>server.close(r));}
const content=JSON.stringify({schema:4,run,attempt,shard,packageSha,manifestSha:sha(manifestBytes),publicCommit:process.env.PUBLIC_COMMIT,fixtureCheckoutSHA:process.env.FIXTURE_CHECKOUT_SHA,prHeadSHA:process.env.PR_HEAD_SHA??'',prBaseSHA:process.env.PR_BASE_SHA??'',receipts}),output=path.join(directory,'receipt.json');
await writeFile(output,content,{flag:'wx',mode:0o600});const check=await readFile(output);need(sha(check)===sha(content));
await writeFile(path.join(directory,'receipt.sha256'),sha(check)+'\n',{flag:'wx',mode:0o600});
await appendFile(process.env.GITHUB_OUTPUT,`receipt_ready=true\nreceipt_path=${directory}\n`);
if(receipts.some(r=>!r.successful||r.association===null))process.exitCode=1;
