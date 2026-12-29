import {contextualPageDigest,verifyReviewedContextualSeedPageBindings} from '../src/private-contextual-reviewed-batch.mjs';
import {projectNovelContextualEvidence} from './current-product-qa-novel-contextual.mjs';
import {observeNovelOrdinaryControls} from './current-product-qa-novel-controls.mjs';
import {installIndependentColdSelectionClock,decideIndependentDynamicPage,projectIndependentDynamicStatus} from './current-product-qa-cold-known-acceptance.mjs';
import {readFile,writeFile,mkdir,appendFile,lstat,realpath} from 'node:fs/promises';
import {spawnSync} from 'node:child_process';
import {createServer} from 'node:http';
import {once} from 'node:events';
import path from 'node:path';
import {chromium} from '@playwright/test';
import {getDocument,VerbosityLevel,OPS} from 'pdfjs-dist/legacy/build/pdf.mjs';
import {sha} from './private-fixture-output-observation.mjs';
import {fixedShards,fixedPreviewRows,CORNELL_PREVIEW_TARGET,CORNELL_TEL_PREVIEW_TARGET,TEL_PREVIEW_TARGET,MIT_DECODE_DIAGNOSTIC,FO15_DECODE_DIAGNOSTIC,FIXED_REMAINING_TARGET,fixedRemainingPreviewPages,DECODE_HELD_TARGET,fixedDecodeHeldPreviewPages,READINESS_HELD_TARGET,CORNELL_HELD_FIVE_TARGET,CORNELL_CURRENT_P1_TARGET,fixedReadinessPreviewPages,SHARDS} from './current-product-qa-shards.mjs';
import {installCornellUiPhaseObserver,installKnownPagePaintObservation} from './current-product-qa-cornell-ui-phase.mjs';
import {observeCurrentPreviewSettlement} from './current-product-qa-frame-settlement.mjs';
import {projectCurrentPreviewHistoryAssociation} from './current-product-qa-history-association.mjs';
import {sourceGraphicInventory,isNativeDecorationOnlyInventory} from '../src/source-graphic-inventory.mjs';
import {captureNativeOnlyVisualSource,observeNativeOnlyVisualSource} from './current-product-qa-native-only-visual.mjs';
import {sameReadinessBody,sameReadinessPage,readinessPageSnapshot,readinessPassPages,projectReadinessPage,readinessPageDrift,observedNoRasterLedgerOnly,exactSameCurrentPreviewPixels,reobserveBeforeReadinessDeadline,retireReadinessFrame} from './current-product-qa-readiness-pages.mjs';
import {planSourceGraphics,selectPreviewGraphicSourcePlan,observeGraphicRegions,observeGraphicGroupContextFields,observeGraphicRegionsWithContinuation,projectGraphicObservation} from './current-product-qa-graphics.mjs';
import {projectCurrentPageQA} from './current-product-qa-project.mjs';
import {observePrivatePage,parsePpm,ocrLines,visibleResiduals,viewportPixelBox,exactNativeSpan,literalReason} from './private-fixture-output-observation.mjs';
import {installPublisherInferenceWitness} from './publisher-inference-witness.mjs';
import {typedModelRequestObservation} from '../src/local-model-request-observation.mjs';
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
import {bindNativeRaisedDegreeDocument} from '../src/native-raised-degree-groups.mjs';
import {prepareReviewedClosedFragmentGroup} from '../src/native-closed-caption-group.mjs';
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
import {captureCurrentPreviewFrame,captureCurrentBaseFrame,decodeCurrentBasePreviewPair,decodePreviewPair,previewFrameRefusal,projectBodyOnlyPreview,observeBodyOnlyPreviewBestEffort,previewIndependentVisualObserved,projectCornellReviewedTarget,projectTelReviewedTarget,projectPreviewMainRelations,PREVIEW_ADAPTIVE_TRACE_VOCABULARY,previewPpm,projectPreviewAssociation,paragraphObserverMemoryPolicy,projectPreviewNativeSourceEvidence,readProgressivePreviewStage,projectProgressivePreviewStage,projectSelectedPreviewAttempt,captureCurrentProvisionalPreview,projectProvisionalPreview,readOcrPipelineObservation,projectSelectedFigureTiming,waitNaturalAssociationTerminal,validateAdaptivePreviewPlacement} from './current-product-qa-preview.mjs';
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
const previewTarget=process.env.PUBLIC_BATCH_PREVIEW_TARGET??'fixed51';
const fo11Complete=previewTarget==='fo11-complete-current',novelWsu=previewTarget==='novel-wsu-cee200-current',novelCurrent=previewTarget==='novel-three-roll-current'||novelWsu;
const novelWsuOnline=novelWsu&&process.env.NOVEL_WSU_ONLINE==='1';
const knownOnline=fo11Complete&&process.env.KNOWN_FO11_PUBLIC_ONLINE==='1';
const currentReadyDiagnostic=previewTarget==='known-readiness-ocr-current',readyId=process.env.KNOWN_READY_OCR_ID;
// P0 diagnostic: inspect physically affected pages only, not an unobserved
// complete-document acceptance. Whole ordinary source/association stays live.
const currentP0Diagnostic=currentReadyDiagnostic&&process.env.KNOWN_P0_MATERIAL_OBSERVE==='1';
const p0AffectedPages=Object.freeze({'foamtec-01':Object.freeze([1]),'foamtec-21':Object.freeze([1,5,8]),'amat-p5000-rit-teos':Object.freeze([1,2,3,4,5,6,7,8])});
const p0Requested=currentP0Diagnostic&&Object.hasOwn(p0AffectedPages,readyId)?p0AffectedPages[readyId]:null;
if(currentP0Diagnostic)need(!!p0Requested);
const currentP1Diagnostic=currentReadyDiagnostic&&process.env.KNOWN_P1_MATERIAL_OBSERVE==='1';
const p1AffectedPages=Object.freeze({'amat-p5000-rit-teos':Object.freeze([1,3,7]),'foamtec-22':Object.freeze([1]),'foamtec-17':Object.freeze([1]),'foamtec-33':Object.freeze([1,8]),'foamtec-14':Object.freeze([2,8]),'foamtec-16':Object.freeze([1,2])});
const p1Requested=currentP1Diagnostic&&Object.hasOwn(p1AffectedPages,readyId)?p1AffectedPages[readyId]:null;
if(currentP1Diagnostic)need(!!p1Requested&&!currentP0Diagnostic);
const currentAffectedDiagnostic=currentP0Diagnostic||currentP1Diagnostic,materialRequested=p1Requested??p0Requested;
// Exact current reviewed source shape and target-only group pins; these
// are only expected observational joins, never source or paint authority.
const p1GroupPins=Object.freeze([{"edition":"5b3e3c74885d505247a36a98916158e555458e61ebc71aae0d40313e8023fbe7","page":1,"rawSHA":"fc075b0d5bf2c98fbef5088f9ea5af911ec38086919eb863543725cd079c6d88","nativeSHA":"9307f4de6b6e4083e90bc7039c4ac01abc6114df9b01336f8b513a4065177176","fontPartitionSHA":"46ea80d509cf1983b0f47f681071d8d5c7f4f1e8b7f2df61b0d8f1fe85e345fb","groups":[{"sourceSHA":"f06d66540c98750e012717e4a39e4695071d8f10164d0c531f03f5314f451274","targetSHA":"79ce51ad78e10a1768de438adadf11d5d8ba5cf2311bda0a99d5ae0256fab9a3"}]},{"edition":"5b3e3c74885d505247a36a98916158e555458e61ebc71aae0d40313e8023fbe7","page":3,"rawSHA":"663bcc83e6d7de568548511cd458d45c1289a7c5bb75fd077ead2394f1ff1ae9","nativeSHA":"9ff05871cc1d0d4ea6d44ad29398661a50192cd32a6d3d2a4d25819b8814bf0f","fontPartitionSHA":"18252a8846bebfa8539f9aabaea822289370958217086530ab012014d9a2568b","groups":[{"sourceSHA":"43797cf2b317100a4d133e720dd89fa261d4e2b4cd9b5a6c1324f94ffc815938","targetSHA":"58cffd89b8605546b3f63f7c16f0539774d003cc2af6e5531c7f7fbc23220be9"}]},{"edition":"5b3e3c74885d505247a36a98916158e555458e61ebc71aae0d40313e8023fbe7","page":7,"rawSHA":"4c09edd446e0290f79b35b9e3b0e3c259a05baca73121bff3fec947581d778c6","nativeSHA":"de013970291c1f4c26670915fcb9262df2fbf78958ddf7997cda39687dc1f74e","fontPartitionSHA":"3b468f1b45148568bcf8725c54406deb571606aff399f0d771c8b6bfcb15809b","groups":[{"sourceSHA":"8514124c9a8bfc5773b678539279cdf09a2de8fcc81defa9243d9a6e6746e181","targetSHA":"6aa41945a7e23959912c12926ab1bdd2fdd36d99c60abd15556390c5a465abc9"}]},{"edition":"da6e0490784f56777ec6ae6275dee72acaa074d0554eeaffaf82fa67a25bb680","page":1,"rawSHA":"8e14a07a5c4ab1647cdfa106ec32d29c0ed6d717328d6b4f8c1d12e0f950911f","nativeSHA":"7a3998c9c793c4db79642844985229adda5f8184dfd9a286b65f1e88a5f4cb62","fontPartitionSHA":"9ad983e41ff41b18e6c2e044ab1324b9475dcb9be649346b0c9ace14af630c93","groups":[{"sourceSHA":"d3e9e98865011ab3229c970ad45cd1846795c649124ff593eaa3e713755a2722","targetSHA":"10cb08afd756d7bf91ab8b6d21e04f4a4ca535073d754fa70d9e24993af5bd75"}]}]);
if(currentP1Diagnostic){
 const pack=JSON.parse(await readFile(new URL('../src/reviewed-complete-native-source-groups.json',import.meta.url),'utf8'));
 for(const pin of p1GroupPins.filter(r=>r.edition===byId.get(readyId)?.sha256)){
  const match=pack.pages.filter(r=>r.edition===pin.edition&&r.page===pin.page&&r.rawSHA===pin.rawSHA&&r.nativeSHA===pin.nativeSHA&&r.fontPartitionSHA===pin.fontPartitionSHA);
  need(match.length===1&&pin.groups.every(g=>match[0].groups.filter(r=>r.sourceSHA===g.sourceSHA&&r.targetSHA===g.targetSHA).length===1));
 }
}
const readyIdentity=Object.freeze({'amat-p5000-rit-teos':Object.freeze({shard:11,pages:8,sha:'5b3e3c74885d505247a36a98916158e555458e61ebc71aae0d40313e8023fbe7'}),'foamtec-22':Object.freeze({shard:9,pages:7,sha:'f0d40bf22a3232151c25116b5c7320b775e0e84d4df0f60b9272a90547036c04'}),'foamtec-17':Object.freeze({shard:5,pages:4,sha:'da6e0490784f56777ec6ae6275dee72acaa074d0554eeaffaf82fa67a25bb680'}),'foamtec-33':Object.freeze({shard:5,pages:13,sha:'59d42b5af1b75860e635233d988bef6182cba92b07302a07b9a68f3d7009244a'}),'foamtec-14':Object.freeze({shard:9,pages:8,sha:'6b257c08507a149d252142216543f372a3c835b7af2f9fb9fba6625834a596e7'}),'foamtec-16':Object.freeze({shard:11,pages:7,sha:'9cc7212b1dedfa326e8af25b61a2944b3e675587e27ac4bf5da8cdf9694a41ac'})});
const readyRow=currentReadyDiagnostic&&Object.hasOwn(readyIdentity,readyId)?byId.get(readyId):null;
if(currentReadyDiagnostic&&['amat-p5000-rit-teos','foamtec-22','foamtec-17','foamtec-33','foamtec-14','foamtec-16'].includes(readyId))need(currentP1Diagnostic);
if(currentReadyDiagnostic){const pin=readyRow&&readyIdentity[readyId];need(!!pin&&pin.shard===shard&&pin.pages===readyRow.pages&&pin.sha===readyRow.sha256&&process.env.KNOWN_READY_OCR_OBSERVE==='1'&&groups[shard].rows.some(r=>r===readyRow||r.id===readyId&&r.sha256===pin.sha)&&!process.env.KNOWN_FO11_PUBLIC_ONLINE);}
const knownMaterial=fo11Complete&&process.env.KNOWN_FO11_MATERIAL_OBSERVE==='1'||currentReadyDiagnostic;
need(!(knownOnline||knownMaterial)||!novelCurrent&&process.env.PUBLIC_BATCH_PREVIEW_ONLY==='1'&&process.env.PUBLIC_BATCH_PREVIEW_MODE==='ordinary');
const novelRow=Object.freeze(novelWsu?{id:'novel-wsu-cee200',sha256:process.env.NOVEL_WSU_SOURCE_SHA,bytes:Number(process.env.NOVEL_WSU_SOURCE_BYTES),pages:2}:{id:'novel-three-roll',sha256:'1fa2461475b7ccfb717927efbf18e569fd69b7421f57b7339f24a192d568775b',bytes:205640,pages:4});
if(novelCurrent){need(shard===8&&(novelWsu?process.env.NOVEL_WSU_CURRENT==='1'&&!process.env.NOVEL_THREE_ROLL_CURRENT&&hex(novelRow.sha256)&&Number.isSafeInteger(novelRow.bytes)&&novelRow.bytes>0&&novelRow.bytes<=8*1024*1024:process.env.NOVEL_THREE_ROLL_CURRENT==='1'&&!process.env.NOVEL_WSU_CURRENT)&&!manifest.rows.some(x=>x.sha256===novelRow.sha256||x.id===novelRow.id));byId.set(novelRow.id,novelRow);}
const targetedPair=previewTarget===CORNELL_TEL_PREVIEW_TARGET,targetedCornell=previewTarget===CORNELL_PREVIEW_TARGET||targetedPair&&shard===4,targetedTel=(targetedPair||previewTarget===TEL_PREVIEW_TARGET)&&shard===5,targeted=targetedCornell||targetedTel;
const decodeDiagnostic=previewTarget===MIT_DECODE_DIAGNOSTIC||previewTarget===FO15_DECODE_DIAGNOSTIC,remainingRetry=previewTarget===FIXED_REMAINING_TARGET,decodeHeldRetry=previewTarget===DECODE_HELD_TARGET,decodeDoc=process.env.PUBLIC_BATCH_DECODE_DOC,readinessFive=previewTarget===CORNELL_HELD_FIVE_TARGET,readinessP1=previewTarget===CORNELL_CURRENT_P1_TARGET,readinessRetry=previewTarget===READINESS_HELD_TARGET||readinessFive||readinessP1;
need(!(targeted||fo11Complete||novelCurrent||decodeDiagnostic||remainingRetry||decodeHeldRetry||readinessRetry)||process.env.PUBLIC_BATCH_PREVIEW_ONLY==='1'&&process.env.PUBLIC_BATCH_PREVIEW_MODE==='ordinary');
need(previewTarget==='fixed51'||targeted||fo11Complete||novelCurrent||decodeDiagnostic||remainingRetry||decodeHeldRetry||readinessRetry||currentReadyDiagnostic);
const selected=currentReadyDiagnostic?[readyRow]:novelCurrent?[novelRow]:(targeted||fo11Complete||decodeDiagnostic||remainingRetry||decodeHeldRetry||readinessRetry)?fixedPreviewRows(manifest,shard,previewTarget,decodeDoc):groups[shard].rows;
if(fo11Complete)need(shard===8&&selected.length===1&&selected[0].id==='foamtec-11'&&selected[0].pages===1&&selected[0].sha256==='055856c92056b76851d49f2ca0d54e52104967bdfb3f41f4062098bb4cd91e39');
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
need(process.env.PUBLIC_BATCH_PREVIEW_ONLY!=='1'||['ordinary','sop'].includes(process.env.PUBLIC_BATCH_PREVIEW_MODE??'ordinary'));
const directory=path.join(process.env.RUNNER_TEMP,`${process.env.PUBLIC_BATCH_PREVIEW_ONLY==='1'?'preview-'+(process.env.PUBLIC_BATCH_PREVIEW_MODE??'ordinary'):'served'}-51-${run}-${attempt}-${shard}`);await mkdir(directory,{mode:0o700});
const html=await readFile('dist/維修手冊_離線翻譯.html');need(sha(html)===packageSha);
async function inspect(input,{sourceGraph=false,edition=null,onlyPages=null}={}){
 const task=getDocument({data:new Uint8Array(input),isEvalSupported:false,disableFontFace:true,useSystemFonts:false,verbosity:VerbosityLevel.ERRORS});
 try{
  const pdf=await task.promise,pages=[];
  need(pdf.numPages<=120);
  for(let p=1;p<=pdf.numPages;p++){
   if(onlyPages&&!onlyPages.includes(p)){pages.push(null);continue;}
   const page=await pdf.getPage(p);
   try{
    const t=await page.getTextContent(),viewport=page.getViewport({scale:2});need(t.items.length<=20000);
    let graphicPlan=null,fo11GraphicPlan=null,fo11GraphicSize=null,operatorList=null,nativeOnlyVisualSource=null;
    if(sourceGraph)try{
     const list=await page.getOperatorList();operatorList=list;const annotations=await page.getAnnotations({intent:'display'});
     graphicPlan=planSourceGraphics(list,OPS,viewport,annotations.length);
     if(process.env.PUBLIC_BATCH_PREVIEW_ONLY==='1'){const base=page.getViewport({scale:1}),actual=page.getViewport({scale:Math.min(1.8,1200/Math.max(base.width,base.height))});fo11GraphicPlan=planSourceGraphics(list,OPS,actual,annotations.length);fo11GraphicSize=[actual.width,actual.height];}
     // Exact selected original only, independently parsed native Unicode
     // and decoration classifier. Other originals retain source OCR.
     if(readinessP1&&p===1&&edition==='00f31ba740ad48291f44630b04535e649f3be106ac801ed7151176736abeb042'){
      const inv=sourceGraphicInventory(list,OPS,[],[],annotations.length,{items:t.items,viewBox:page.view,rotation:page.rotate}),base=page.getViewport({scale:1}),pv=page.getViewport({scale:Math.min(1.8,1200/Math.max(base.width,base.height))});
      nativeOnlyVisualSource=captureNativeOnlyVisualSource({items:t.items,viewport:pv,inventory:inv,isDecorationOnly:isNativeDecorationOnlyInventory,expected:{items:34,chars:2348,decorations:8}});
     }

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
    pages.push({graphicPlan,fo11GraphicPlan,fo11GraphicSize,nativeOnlyVisualSource,geometry,rasterSize:[viewport.width,viewport.height],items,readingGroups,sourceSection,logicalSourceProofs,logicalCandidateCount,...(sourceGraph?{sourceRaw:t,splitCandidate}:{})});
   }finally{page.cleanup();}
  }
  return pages;
 }finally{await task.destroy();}
}
function heldGraphic(plan){try{return plan===null?null:projectGraphicObservation({...plan,regions:observeGraphicRegions(plan,null,null,visualOcr,visibleResiduals),...observeGraphicGroupContextFields(plan,null)});}catch{return null;}}

const receipts=[],previewOnly=process.env.PUBLIC_BATCH_PREVIEW_ONLY==='1',previewMode=previewOnly?(process.env.PUBLIC_BATCH_PREVIEW_MODE??'ordinary'):'ordinary';
need(['ordinary','sop'].includes(previewMode));
const seedRows=previewOnly&&previewMode==='ordinary'?(await import('../src/verified-contextual-backfill.json',{with:{type:'json'}})).default.rows:[];
const parentPath=previewMode==='sop'?'/sop-browser/':'/',bridgePath='/offline-manual-translator/sop-full.html';
const bridgeHTML=previewMode==='sop'?Buffer.from((await import('../scripts/stage-pages.mjs')).localFullSopBundle(html.toString('utf8'),{verifiedHostPreview:true})):null;
const parentHTML=previewMode==='sop'?Buffer.from('<!doctype html><meta charset="utf-8"><script>window.ready=false;addEventListener("message",e=>{const f=document.querySelector("iframe");if(e.origin===location.origin&&e.source===f?.contentWindow&&e.data?.type==="sop:full-ready:v1"&&/^[0-9a-f]{32}$/.test(e.data.nonce)){window.ready=true;window.readyNonce=e.data.nonce;}});</script><iframe src="'+bridgePath+'"></iframe>'):html;

const server=createServer((q,s)=>{const b=q.method!=='GET'?null:q.url===parentPath?parentHTML:q.url===bridgePath?bridgeHTML:null;if(!b)return s.writeHead(404).end();s.writeHead(200,{'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-store'}).end(b);});
let browser;
try{
 server.listen(0,'127.0.0.1');await once(server,'listening');const baseUrl='http://127.0.0.1:'+server.address().port,url=baseUrl+parentPath;
 browser=await chromium.launch();
 for(const row of selected){
  let fo11Clock=null,fo11ClockReceipt=null,fo11ActualFrame=null,novelContextTerminal=null,novelContextAfter=null,novelControls=null,novelStarted=null,novelModelPhases=[],novelPublicLookups={term:0,shortSentence:0,publicOwnerCharacters:0,publicOwnerUTF8Bytes:0,blockedAuxiliary:0,providerRejected:0,providerElapsedMs:0,providerMaxMs:0},firstAppError=null,localModelBatchObservation=null,knownPreviewUiState=null,knownSettlement=null,knownSettlements=[],knownPagePaints=null,knownBaseFrames=[],knownFo33Profile=null;
  const readinessPages=readinessRetry?fixedReadinessPreviewPages(manifest,shard,row,previewTarget):null;
  let context,stage='exact-fixed-fixture',sourcePages=[],body={},ocr={},layout=[],outPages=[],outputSha=null,observation=null,outward=0,inputBytes=null,outputBytes=null,failureReason=null,progressSnapshots=[],associationBefore=null,associationAfter=null,associationTerminal=null,associationTerms=null,savedParagraphDom=null,previewFrames=new Map(),progressivePreview=null,progressiveAttempted=false,bodyOnlyPreview=null,bodyOnlyAttempted=false,provisionalPreview=null,provisionalAttempted=false,ocrPipelineTiming=null,previewPageAttempts=[],readinessEarly=new Set(),readinessAttempts=new Map(),readinessWitnesses=new Map(),readinessTerminalBody=false,readinessReadUiPhases=null,readinessLastStage=null,readinessFigureTiming=null,readinessErrors=0;
  try{
   const bytes=inputBytes=await readFixture(row);stage='independent-native-source';sourcePages=await inspect(bytes,{sourceGraph:true,edition:row.sha256,onlyPages:(readinessFive||readinessP1)?readinessPages:null});need(sourcePages.length===row.pages);
   stage='ordinary-package';context=await browser.newContext({acceptDownloads:true,serviceWorkers:'block',viewport:{width:1120,height:780}});
   const approvedQueries=new Set();
   const continueApprovedPublic=async(r,q)=>{
    if(!knownOnline)return r.continue();
    const started=Date.now();try{const h=await r.request().allHeaders();if(h.authorization||h.cookie||h['proxy-authorization']||h.referer){novelPublicLookups.providerRejected++;return r.abort();}const response=await r.fetch({maxRedirects:0,timeout:5000});if(response.url()!==q.href||response.status()<200||response.status()>=300||response.headers()['location']){novelPublicLookups.providerRejected++;return r.abort();}return await r.fulfill({response});}
    catch{novelPublicLookups.providerRejected++;return r.abort();}finally{const elapsed=Math.max(0,Math.min(60000,Date.now()-started));novelPublicLookups.providerElapsedMs+=elapsed;novelPublicLookups.providerMaxMs=Math.max(novelPublicLookups.providerMaxMs,elapsed);}
   };
   await context.route(/^https?:/u,r=>{const req=r.request();
    if(req.method()==='GET'&&(req.url()===url||previewMode==='sop'&&req.url()===baseUrl+bridgePath)&&req.isNavigationRequest())return r.continue();
    if((novelWsuOnline&&row.sha256==='33394eb525789f904f3a31a84da64577f03bd0775cf01f4b080026a3ca3efe0a'&&row.bytes===214944||knownOnline&&row.id==='foamtec-11'&&row.sha256==='055856c92056b76851d49f2ca0d54e52104967bdfb3f41f4062098bb4cd91e39'&&row.bytes===260725&&row.pages===1)&&req.method()==='GET'&&!req.isNavigationRequest()){
     const q=new URL(req.url());
     if(q.origin==='https://en.wikipedia.org'&&q.pathname==='/w/api.php'&&q.searchParams.get('action')==='query'&&q.searchParams.get('origin')==='*'&&/^[a-z]+(?:[ -][a-z]+){0,4}$/u.test(q.searchParams.get('titles')??'')){
      const title=q.searchParams.get('titles'),key='term:'+title,expected={action:'query',titles:title,prop:'langlinks|description|extracts',lllang:'zh',exintro:'1',explaintext:'1',exchars:'1200',format:'json',formatversion:'2',origin:'*'};
      const actual=sourcePages.some(p=>p.sourceSection?.units.some(u=>u.orig===u.text&&typeof u.text==='string'&&u.text.trim().replace(/ +/gu,' ').toLowerCase()===title));
      if(Object.keys(expected).length===[...q.searchParams.keys()].length&&Object.entries(expected).every(([k,v])=>q.searchParams.getAll(k).length===1&&q.searchParams.get(k)===v)&&(!knownOnline||actual)&&!approvedQueries.has(key)){approvedQueries.add(key);novelPublicLookups.term++;return continueApprovedPublic(r,q);}
     }
     if(q.origin==='https://api.mymemory.translated.net'&&q.pathname==='/get'&&q.searchParams.get('langpair')==='en|zh-TW'){
      const text=q.searchParams.get('q'),size=typeof text==='string'?new TextEncoder().encode(text).byteLength:0,chars=typeof text==='string'?[...text].length:0;
      const exact=typeof text==='string'&&text===text.trim()&&size>0&&size<=500&&/[A-Za-z]/u.test(text)&&
       !/[\x00-\x1f\x7f-\x9f\u202a-\u202e\u2066-\u2069]|https?:|www\.|[\w.+-]+@[\w.-]+/iu.test(text)&&
       !/\b(?:password|passcode|credential|access token|private key)\s*[:=]/iu.test(text)&&
       [...q.searchParams.keys()].sort().join(',')==='langpair,q'&&sourcePages.some(p=>p.sourceSection?.units.some(u=>u.orig===text&&u.text===text));
      const key='sentence:'+text;if(exact&&!approvedQueries.has(key)&&novelPublicLookups.publicOwnerCharacters+chars<=5000){approvedQueries.add(key);novelPublicLookups.shortSentence++;novelPublicLookups.publicOwnerCharacters+=chars;novelPublicLookups.publicOwnerUTF8Bytes+=size;return continueApprovedPublic(r,q);}
     }
      if(knownOnline){
       const keys=[...q.searchParams.keys()].sort().join(',');
       const aux=(q.origin==='https://www.foamtecintlwcc.com'&&((q.pathname==='/wp-json/wp/v2/search'&&keys==='_fields,per_page,search'&&q.searchParams.get('per_page')==='30'&&q.searchParams.get('_fields')==='id,title,url,subtype')||(q.pathname==='/wp-json/wp/v2/media'&&keys==='_fields,per_page,search'&&q.searchParams.get('per_page')==='20'&&q.searchParams.get('_fields')==='slug,source_url,mime_type')||(/^\/wp-json\/wp\/v2\/product\/[0-9]+$/u.test(q.pathname)&&keys==='_fields'&&q.searchParams.get('_fields')==='id,link,title,content'))) || (q.origin==='https://pubchem.ncbi.nlm.nih.gov'&&/^\/rest\/pug\/compound\/name\/[0-9]{2,7}-[0-9]{2}-[0-9]\/property\/Title,MolecularFormula\/JSON$/u.test(q.pathname)&&!q.search) || (q.origin==='https://api.crossref.org'&&q.pathname==='/works'&&keys==='query.bibliographic,rows,select'&&q.searchParams.get('rows')==='6'&&q.searchParams.get('select')==='DOI,title');
       if(aux){novelPublicLookups.blockedAuxiliary++;return r.abort();}
      }
    }
    outward++;return r.abort();});
   await context.routeWebSocket('**/*',async socket=>{outward++;await socket.close();});
   await context.addInitScript(installPublisherInferenceWitness);
   if(readinessP1||novelWsu||knownOnline||knownMaterial)await context.addInitScript(()=>{Object.defineProperty(globalThis,"__observeLocalModelRequests",{value:true,configurable:false});});
   const parentPage=await context.newPage();if(readinessP1||knownOnline||knownMaterial){parentPage.on('pageerror',()=>readinessErrors++);readinessReadUiPhases=await installCornellUiPhaseObserver(parentPage,row.sha256);if(knownMaterial)knownPagePaints=await installKnownPagePaintObservation(parentPage,row.pages);}if(fo11Complete)fo11Clock=await installIndependentColdSelectionClock(parentPage,{edition:row.sha256,bytes:row.bytes,pageNumber:1});const response=await parentPage.goto(url,{waitUntil:'domcontentloaded',timeout:45000});need(response?.ok()&&parentPage.url()===url);let page=parentPage;
   if(previewMode==='sop'){await parentPage.waitForFunction(()=>window.ready===true,null,{timeout:120000});page=parentPage.frames().find(f=>f.url()===baseUrl+bridgePath);need(page);}
   await page.locator('#public-auto').evaluate((e,on)=>{e.checked=on;e.dispatchEvent(new Event('change'));},novelWsuOnline||knownOnline);
   if(novelWsuOnline||knownOnline)await page.locator('#public-sentence-enable').evaluate(e=>{e.checked=true;e.dispatchEvent(new Event('change'));});
   if(currentP1Diagnostic&&['foamtec-33','foamtec-14','foamtec-16'].includes(readyId))await page.locator('#public-sentence-enable').evaluate(e=>{e.checked=false;e.dispatchEvent(new Event('change'));});
   // Passive closed counters at existing user-visible milestones only; no
   // source text, request strings, model re-inference, or extra rendering.
   const noteNovelModel=async(phase,pageNumber=null)=>{
    if(!novelWsu)return;
    try{const raw=await page.evaluate(()=>{const read=Object.getOwnPropertyDescriptor(globalThis,'__readLocalModelRequests')?.value;return typeof read==='function'?read():null;});
     const counts=typedModelRequestObservation(raw);if(counts)novelModelPhases.push({phase,page:pageNumber,elapsedMs:novelStarted===null?null:Date.now()-novelStarted,counts});
    }catch{}
   };

   const readStoreSnapshot=async(edition,phase)=>{
    const {snapshot,metrics}=await page.evaluate(readAssociationStores,{edition,measure:true,...(previewOnly?{previewOnly:true}:{})});
    console.log(JSON.stringify({id:row.id,stage:'association-storage-timing',phase,...metrics}));
    return snapshot;
   };
   if(previewOnly&&previewMode==='ordinary'&&!fo11Complete&&!novelCurrent)await page.waitForFunction(n=>{try{const d=JSON.parse(document.getElementById('progress')?.dataset.contextualMemory??'null');return d?.base?.eligible===n&&d.base.durableReadback===true;}catch{return false;}},seedRows.length,{timeout:45000});
   associationBefore=await readStoreSnapshot(null,'before-upload');
   stage='ordinary-upload';
   if(previewMode==='sop'){
    stage='sop-bridge-upload';await parentPage.evaluate(encoded=>{const f=document.querySelector('iframe'),c=new MessageChannel(),id='0123456789abcdef0123456789abcdef';window.qaTerminal=null;window.qaPort=c.port1;c.port1.onmessage=({data})=>{if(data?.id===id&&['sop:full-accepted:v1','sop:full-error:v1'].includes(data.type))window.qaTerminal=data.type;};c.port1.start();f.contentWindow.postMessage({type:'sop:full-open:v1',id,nonce:window.readyNonce,page:1,file:new File([Uint8Array.from(atob(encoded),c=>c.charCodeAt(0))],'Public-publisher-fixture.pdf',{type:'application/pdf'})},location.origin,[c.port2]);},bytes.toString('base64'));
    await parentPage.waitForFunction(()=>window.qaTerminal!==null,null,{timeout:120000});need(await parentPage.evaluate(()=>window.qaTerminal)==='sop:full-accepted:v1');
    for(const id of ['#public-auto','#public-sentence-enable','#page-step'])await page.locator(id).evaluate(e=>{e.checked=false;e.dispatchEvent(new Event('change'));});
    await page.locator('#go').click({timeout:15000});
   }else {if(fo11Complete)fo11Clock.begin();if(novelCurrent)novelStarted=Date.now();await page.locator('#file').setInputFiles({name:'Public-publisher-fixture.pdf',mimeType:'application/pdf',buffer:bytes});}
   if(readinessRetry){
    // Same product/one actual document, independent page-first observation.
    // Existing workflow timeout unchanged; reserve terminal receipt/cleanup.
    const began=Date.now(),deadline=began+600000,attempted=new Set(),completed=new Set(),remaining=()=>Math.max(1,deadline-Date.now());
    const bounded=async(read,ms,terminal=false)=>{let timer;try{return await Promise.race([Promise.resolve().then(read).catch(()=>null),new Promise(resolve=>timer=setTimeout(()=>resolve(null),Math.max(1,terminal?ms:Math.min(ms,remaining()))))]);}finally{clearTimeout(timer);}};
    const boundedFrame=async(read,ms)=>{let timer;try{return await Promise.race([Promise.resolve().then(read).then(value=>({value,refusal:null}),()=>({value:null,refusal:'frame-observer-rejected'})),new Promise(resolve=>timer=setTimeout(()=>resolve({value:null,refusal:'frame-observer-timeout'}),Math.max(1,Math.min(ms,remaining()))))]);}finally{clearTimeout(timer);}};
    const witness=async(terminal=false,strict=false)=>{const v=await bounded(()=>strict&&Date.now()>=deadline?null:readinessP1&&!terminal?page.evaluate(domWitness,{edition:row.sha256,page:1}):page.evaluate(domWitness),15000,terminal);return v&&validateNativeBodyProjectionWitness(v)?v:null;};
    const terminalReady=()=>page.evaluate(edition=>{try{return JSON.parse(document.getElementById('progress')?.dataset.associationBatchTerminal??'null')?.edition===edition;}catch{return false;}},row.sha256);
    const visuals=(p,pair)=>{
     let visual={status:'independent-ocr-or-raster-held',rows:[]},visualSourceLines=[],graphicObservation=null,independentVisualRefusal='source-ocr-held';
     try{
      const nativeOnly=readinessP1&&p===1?observeNativeOnlyVisualSource(sourcePages[p-1]?.nativeOnlyVisualSource,pair.source):null;
      if(!nativeOnly)visualSourceLines=visualOcr(previewPpm(pair.source),pair.source);
      independentVisualRefusal='target-ocr-held';const targetLines=visualOcr(previewPpm(pair.target),pair.target);
      independentVisualRefusal='raster-comparison-held';
      visual=visibleResiduals({sourceFrame:pair.source,targetFrame:pair.target,sourceLines:nativeOnly?.lines??visualSourceLines,targetLines});
      if(nativeOnly)visual={...visual,status:'independent-native-source-and-ocr-target-raster-observed',nativeOnlySourceProof:nativeOnly.proof};
      // Use the already independently computed source plan at the exact actual Preview viewport.
      // Never rescale a differently sized source plan into mounted frame geometry.
      independentVisualRefusal='graphic-observation-held';const q=sourcePages[p-1],graphicSource=selectPreviewGraphicSourcePlan(q,pair.source);if(graphicSource)
       graphicObservation={...graphicSource.plan,regions:observeGraphicRegions(graphicSource.plan,pair.source,pair.target,visualOcr,visibleResiduals)};
     independentVisualRefusal=null;
     }catch{/* retain first closed stage only, never raw exception */}
     return {receipt:pair.receipt,visual,visualSourceLines,graphicObservation,independentVisualRefusal};

    };
    const attemptPage=async(p,pass)=>{
     const old=readinessAttempts.get(p),entry={stage:'page-selection-held',count:(old?.count??0)+1,elapsedMs:Date.now()-began,firstRefusal:old?.firstRefusal??null};readinessAttempts.set(p,entry);attempted.add(p);
     const setStage=s=>{entry.stage=s;entry.elapsedMs=Date.now()-began;};const refusal=s=>{if(!entry.firstRefusal&&typeof s==='string')entry.firstRefusal=s;};
     try{
      if(Date.now()>=deadline){setStage('observation-budget-held');return;}
      // Actual page selector is enabled immediately for emitted body.
      await page.waitForFunction(n=>[...document.querySelectorAll('#results > section')].some(c=>c.querySelector('h3')?.textContent==='PDF 第 '+n+' 頁'),p,{timeout:Math.min(120000,remaining())});
      if(!await page.locator('#pdf-compare').isVisible())await page.locator('#pdf-compare-open').click({timeout:Math.min(15000,remaining())});
      const select=page.locator('#pdf-compare-page');
      await page.waitForFunction(n=>{const e=document.getElementById('pdf-compare-page'),o=[...(e?.options??[])].find(x=>x.value===String(n));return !!o&&!o.disabled&&!e.disabled&&!e.closest('#pdf-compare')?.hidden;},p,{timeout:Math.min(15000,remaining())});
      const before=await witness();if(!before?.body?.[p]){if(readinessP1)refusal('page-selected-live-body-held');setStage('body-current-held');return;}
      // Never revisit a fully observed prior generation; only previously
      // unobserved final image frame, same original+body source identity.
      const previous=readinessWitnesses.get(p);
      if(pass===2&&previous&&JSON.stringify(previous.body[p])!==JSON.stringify(before.body[p])){setStage('body-projection-changed');return;}
      if(!previous)readinessWitnesses.set(p,readinessPageSnapshot(before,p));
      if(await select.inputValue()!==String(p))await select.selectOption(String(p),{timeout:Math.min(15000,remaining())});
      setStage('page-first-useful-held');
      let painted=null;
      if(readinessP1){
       // User-visible actual first paint is emitted by the private current
       // mounted generation. Await that event in Node, not RAF polling
       // through the same browser main-thread native proof. No new paint.
       painted=await readinessReadUiPhases?.waitForFirstPaint(Math.min(120000,remaining()));
       if(!painted){refusal('page-first-paint-event-timeout');setStage('page-first-useful-held');return;}
      }else{
       const hasCurrent=await page.waitForFunction(n=>{const d=document.getElementById('pdf-compare-stage')?.dataset;return d?.page===String(n)&&d.ready==='true'&&(d.nativeBodyOnly==='true'&&d.imagesReady==='false'||d.imagesReady==='true'&&d.updating!=='true'&&d.nativeBodyOnly!=='true');},p,{timeout:Math.min(120000,remaining())});await hasCurrent.dispose();
      }
      const stageState=await bounded(()=>readinessP1?page.locator('#pdf-compare-stage').evaluate((e,n)=>{const d=e.dataset,current=d.ready==='true'&&d.page===String(n)&&document.getElementById('pdf-compare-page')?.value===String(n);return {bodyOnly:current&&d.nativeBodyOnly==='true'&&d.imagesReady==='false',full:current&&d.imagesReady==='true'&&d.updating!=='true'&&d.nativeBodyOnly!=='true'&&d.nativeProofDeferred!=='true'};},p):page.locator('#pdf-compare-stage').evaluate(e=>({bodyOnly:e.dataset.nativeBodyOnly==='true'&&e.dataset.imagesReady==='false',full:e.dataset.imagesReady==='true'&&e.dataset.updating!=='true'&&e.dataset.nativeBodyOnly!=='true'})),15000);
      if(readinessP1&&!stageState?.bodyOnly&&!stageState?.full){refusal('page-painted-current-stage-held');setStage('page-first-useful-held');return;}
      if(stageState?.bodyOnly){
       if(!readinessEarly.has(p)){
        const currentBefore=await witness();const capture=await bounded(()=>page.evaluate(captureCurrentPreviewFrame,{edition:row.sha256,page:p,bodyOnly:true,diagnostic:true,traceVocabulary:PREVIEW_ADAPTIVE_TRACE_VOCABULARY}),30000);
        const frame=projectBodyOnlyPreview({capture,edition:row.sha256,page:p,pages:row.pages,elapsedMs:Date.now()-began}),after=await witness();
        if(frame?.frame?.schema==='actual-current-body-preview-canvas-v1'&&(readinessP1?sameReadinessBody(currentBefore,after,p):sameReadinessPage(currentBefore,after,p))){readinessEarly.add(p);readinessWitnesses.set(p,readinessPageSnapshot(after,p));setStage('body-only-current');}else refusal(frame?.frame?.stage);
       }
       // Let the already selected page naturally upgrade; never trigger
       // another render while its own image work is still in flight.
       setStage(readinessEarly.has(p)?'body-only-current':'page-full-upgrade-held');
       try{if(readinessP1){const next=await readinessReadUiPhases?.waitForFirstPaint(Math.min(120000,remaining()),painted.ticket);if(!next){refusal('page-first-paint-event-timeout');return;}const full=await bounded(()=>page.evaluate(n=>{const d=document.getElementById('pdf-compare-stage')?.dataset;return d?.page===String(n)&&d.ready==='true'&&d.imagesReady==='true'&&d.updating!=='true'&&d.nativeBodyOnly!=='true'&&d.nativeProofDeferred!=='true';},p),15000);if(full!==true){refusal('page-painted-current-stage-held');return;}}else{const h=await page.waitForFunction(n=>{const d=document.getElementById('pdf-compare-stage')?.dataset;return d?.page===String(n)&&d.ready==='true'&&d.imagesReady==='true'&&d.updating!=='true'&&d.nativeBodyOnly!=='true';},p,{timeout:Math.min(pass===1?15000:120000,remaining())});await h.dispose();}}catch{return;}
      }else if(!stageState?.full)return;
      setStage('full-frame-held');const currentBefore=await witness();if(!currentBefore?.body?.[p]){if(readinessP1)refusal('page-selected-live-body-held');return;}
      let decodeReason;const sampled=await boundedFrame(()=>page.evaluate(captureCurrentPreviewFrame,{edition:row.sha256,page:p,diagnostic:true,traceVocabulary:PREVIEW_ADAPTIVE_TRACE_VOCABULARY}),readinessFive||readinessP1?120000:30000),capture=sampled.value,pair=decodePreviewPair(capture,r=>decodeReason=r),after=await witness();
      if(!pair){refusal(sampled.refusal??previewFrameRefusal(capture,decodeReason));return;}if(pair.receipt.schema!=='actual-current-preview-canvas-v1'||!sameReadinessPage(currentBefore,after,p)){if(readinessP1){refusal('page-selected-body-drift-held');setStage('full-frame-held');}return;}
      // Same exact independent visual OCR/raster criteria as old full route.
      const frame=visuals(p,pair);previewFrames.set(p,frame);readinessWitnesses.set(p,readinessPageSnapshot(after,p));completed.add(p);
      if(frame.independentVisualRefusal)refusal(frame.independentVisualRefusal);setStage(frame.independentVisualRefusal===null?'full-current':'independent-visual-held');
     }catch{if(readinessP1){refusal('page-selected-observer-rejected');setStage(entry.stage);}/* closed last stage retained; other pages continue */}
    };
    // First passage: each emitted page once, without global association
    // terminal. Second passage only pages which did not yield full frame.
    for(const p of readinessPassPages(readinessPages,completed,attempted,1)){if(Date.now()>=deadline)break;await attemptPage(p,1);}
    // The same source remains registered; pending pages are revisited once.
    if(!readinessP1)for(const p of readinessPassPages(readinessPages,completed,attempted,2)){if(Date.now()>=deadline)break;await attemptPage(p,2);}
    // Final whole-document DOM may still be held; each captured full page
    // already had its own exact current before/after native projection.
    // Do not discard that observation merely because an unrelated later
    // page has not finished. Observed drift is still sticky and withheld.
    if(readinessP1){
     const state=projectProgressivePreviewStage(await bounded(()=>page.evaluate(readProgressivePreviewStage),1500,true),row.pages);
     if(state?.page===1)readinessLastStage={page:1,selectedCurrent:state.committedPage===1&&state.ready===true,ready:state.ready,imagesReady:state.imagesReady,updating:state.updating,nativeBodyOnly:state.nativeBodyOnly===true,nativeProofDeferred:state.nativeProofDeferred===true};
     // Reuse existing bounded numeric pipeline timing, project only the
     // requested page and never any graphic text, region or whole source.
     readinessFigureTiming=readinessReadUiPhases?.figureTiming?.()??readinessFigureTiming;
    }
    // The exact first full frame is already visible and independently read.
    // A genuine no-raster ledger's actual ordered commit event is earlier
    // than the later document audit. Reprove that unchanged current frame
    // once at the commit boundary, without another selection/render.
    if(readinessP1&&process.env.PUBLIC_BATCH_CORNELL_WAIT_NATURAL_TERMINAL==='1'&&completed.has(1)&&Date.now()<deadline){
     const p=1,oldFrame=previewFrames.get(p),w=readinessWitnesses.get(p),entry=readinessAttempts.get(p);
     if(oldFrame?.independentVisualRefusal===null&&w?.body?.[p]&&w.ocr?.[p]==null){
      const timing=await readinessReadUiPhases?.waitForFigureCommit(remaining());
      if(timing&&Date.now()<deadline){
       let reason='no-raster-ledger-identity-held';
       let observedBefore=null;
       const retire=drift=>retireReadinessFrame(previewFrames,p,entry,drift);
       const recheck=await reobserveBeforeReadinessDeadline({deadline,readBefore:async()=>{const before=await witness(false,true);if(!observedNoRasterLedgerOnly(w,before,p,timing)){if(before){const drift=readinessPageDrift(w,before,p);if(drift){if(drift==='body-projection-changed')reason='no-raster-body-drift-held';retire(drift);}}return null;}reason='no-raster-frame-current-held';observedBefore=before;return before;},
        readFrame:async()=>{const sampled=await boundedFrame(()=>Date.now()<deadline?page.evaluate(captureCurrentPreviewFrame,{edition:row.sha256,page:p,diagnostic:true,traceVocabulary:PREVIEW_ADAPTIVE_TRACE_VOCABULARY}):null,30000);const pair=decodePreviewPair(sampled.value);if(!pair){if(sampled.value&&typeof sampled.value.held==='string')retire('same-paint-reobserve-held');return null;}reason='no-raster-frame-pixels-held';if(!exactSameCurrentPreviewPixels(oldFrame.receipt,pair.receipt)){retire('same-paint-reobserve-held');return null;}return pair;},
        readAfter:async()=>{reason='no-raster-body-drift-held';const after=await witness(false,true);if(after&&observedBefore){const drift=readinessPageDrift(observedBefore,after,p);if(drift)retire(drift);}return after;}});
       if(recheck&&previewFrames.has(p)&&Date.now()<deadline&&sameReadinessPage(recheck.before,recheck.after,p)&&Date.now()<deadline){entry.sameFrameReobserved=true;entry.terminalSameFrameStage='same-current-frame-reobserved';readinessWitnesses.set(p,readinessPageSnapshot(recheck.after,p));}
       else entry.terminalSameFrameStage=reason;
      }else entry.terminalSameFrameStage='no-raster-commit-event-held';
     }
    }
    // The newly material selected-page run may finish the already running
    // body ledger after its independent selected frame. Never request another
    // page or redraw. The existing absolute readiness budget is unchanged.
    if(readinessP1&&process.env.PUBLIC_BATCH_CORNELL_WAIT_NATURAL_TERMINAL==='1'&&completed.has(1)&&!previewFrames.get(1)?.independentVisualRefusal&&Date.now()<deadline){
     const ms=remaining();await bounded(()=>page.evaluate(waitNaturalAssociationTerminal,{edition:row.sha256,ms}),ms);
    }
    observation=await witness(true);readinessTerminalBody=!!observation;
    if(observation){({body,ocr}=observation);savedParagraphDom=observation;}
    for(const [p,w] of readinessWitnesses)if(previewFrames.has(p)||readinessP1){
     if(observation&&!(readinessP1&&!previewFrames.has(p)?sameReadinessBody(w,observation,p):sameReadinessPage(w,observation,p))){previewFrames.delete(p);readinessAttempts.get(p).stage=readinessPageDrift(w,observation,p)??'body-projection-changed';}
     else if(!observation){body[p]=w.body[p];if(w.ocr?.[p])ocr[p]=w.ocr[p];}
    }
    // Terminal association is a separate authority, never a precondition
    // for the independently verified current page observation.
    if(await bounded(terminalReady,1500,true)===true){
     const readTerminal=()=>page.locator('#progress').evaluate(e=>{e.dispatchEvent(new Event('paperflow-association-terminal-observe'));return JSON.parse(e.dataset.associationBatchTerminal??'null');});
     const a=await bounded(readTerminal,1500,true),terms=await bounded(()=>page.evaluate(readAssociationTerms),1500,true),stores=await bounded(()=>readStoreSnapshot(row.sha256,'fresh-terminal'),15000,true),b=await bounded(readTerminal,1500,true);
     if(a?.edition===row.sha256&&JSON.stringify(a)===JSON.stringify(b)&&terms&&stores){associationTerminal=a;associationTerms=terms;associationAfter=stores;}
    }
    stage='preview-observed';
   }else{
   stage='reading-ready';
   // One ordinary fresh installation per source. The shipped exact
   // reviewed corpus/partial result path remains active; no seed injection
   // or explicit repeated inference for accepted source rows.
   let readingFailure=null;
   try{
    // External observation only: product worker/native Save/OCR timeouts
    // unchanged. Keep the single actual browser alive across snapshots.
    const began=Date.now(),deadline=began+300000;
    for(;;){
     const remaining=deadline-Date.now();
     if(remaining<=0){const e=new Error('bounded reading readiness');e.name='TimeoutError';throw e;}
     let ready=false;
     try{
      if(previewOnly)await page.waitForFunction(({pages,edition})=>{try{const e=document.getElementById('progress');return document.querySelectorAll('#results > section').length===pages&&JSON.parse(e?.dataset.associationBatchTerminal??'null')?.edition===edition;}catch{return false;}},{pages:row.pages,edition:row.sha256},{timeout:Math.min(15000,remaining)});
      else await page.waitForFunction(()=>document.getElementById('save')?.disabled===false,null,{timeout:Math.min(15000,remaining)});
      ready=true;}

     catch(e){if(e?.name!=='TimeoutError')throw e;}
     const shown=await page.evaluate(publisherDomWitness,{pageNumber:1,targets:[]});
     const inference=await page.evaluate(()=>globalThis.__publisherInferenceWitness?.()??[]);
     const sample={elapsedMs:Date.now()-began,textPages:shown.textPages,textEmitted:shown.textEmitted,imagePages:shown.imagePages,imageScanned:shown.imageScanned,imageTranslated:shown.imageTranslated,imageProducer:shown.imageProducer,inference,saveReady:previewOnly?false:ready,previewReadingReady:previewOnly?ready:undefined,error:shown.error};
     const progressiveStage=previewOnly?projectProgressivePreviewStage(await page.evaluate(readProgressivePreviewStage),row.pages):null;
     const passiveRequested=decodeDiagnostic?progressiveStage?.page===1:decodeHeldRetry?fixedDecodeHeldPreviewPages(manifest,shard,row,decodeDoc).includes(progressiveStage?.page):!remainingRetry||fixedRemainingPreviewPages(manifest,shard,row).includes(progressiveStage?.page);
     const ocrObservation=readOcrPipelineObservation({pages:row.pages,raw:await page.evaluate(readOcrPipelineObservation,{pages:row.pages})});
     if(ocrObservation?.timing)ocrPipelineTiming=ocrObservation.timing;
     // Independently record one current provisional frame by hashes only.
     if(passiveRequested&&!ready&&progressiveStage?.provisionalEligible&&!provisionalAttempted){
      provisionalAttempted=true;const frame=projectProvisionalPreview(await page.evaluate(captureCurrentProvisionalPreview,{edition:row.sha256,page:progressiveStage.page}),{edition:row.sha256,page:progressiveStage.page});
      if(frame)provisionalPreview={elapsedMs:Date.now()-began,page:progressiveStage.page,frame,semanticAcceptance:'unknown',saveVerified:false,wholeDocumentSemanticAcceptance:false};
     }
     // Independent already-mounted body-only observation, including while
     // a different figure generation is updating. No render/selection.
     if(passiveRequested&&progressiveStage?.bodyOnlyEligible&&!bodyOnlyAttempted){
      bodyOnlyAttempted=true;const p=progressiveStage.page;
      bodyOnlyPreview=await observeBodyOnlyPreviewBestEffort({deadline,observe:async()=>{
       const capture=await page.evaluate(captureCurrentPreviewFrame,{edition:row.sha256,page:p,bodyOnly:true,diagnostic:true,traceVocabulary:PREVIEW_ADAPTIVE_TRACE_VOCABULARY});
       return projectBodyOnlyPreview({capture,edition:row.sha256,page:p,pages:row.pages,elapsedMs:Date.now()-began});
      }});
     }
     // One already-mounted, exact page-complete frame may be witnessed before
     // the unrelated image/memory terminal. Never select a page or cause a render.
     // Keep the observed frame separate from final whole-document acceptance.
     if(passiveRequested&&!ready&&progressiveStage?.eligible&&!progressiveAttempted){
      progressiveAttempted=true;
      let decodeReason;const captured=await page.evaluate(captureCurrentPreviewFrame,{edition:row.sha256,page:progressiveStage.page,diagnostic:true,traceVocabulary:PREVIEW_ADAPTIVE_TRACE_VOCABULARY}),pair=decodePreviewPair(captured,r=>decodeReason=r);
      if(pair)progressivePreview={elapsedMs:Date.now()-began,page:progressiveStage.page,frame:pair.receipt,semanticAcceptance:'unknown',saveVerified:false,wholeDocumentSemanticAcceptance:false};
      else progressivePreview={elapsedMs:Date.now()-began,page:progressiveStage.page,frame:{schema:'actual-current-preview-held-v1',stage:previewFrameRefusal(captured,decodeReason),saveVerified:false},semanticAcceptance:'unknown',saveVerified:false,wholeDocumentSemanticAcceptance:false};
     }
     progressSnapshots.push({elapsedMs:sample.elapsedMs,textPages:sample.textPages,textEmitted:sample.textEmitted,imagePages:sample.imagePages,imageScanned:sample.imageScanned,imageTranslated:sample.imageTranslated,saveReady:previewOnly?false:ready,previewReadingReady:previewOnly?ready:undefined,error:shown.error===true,...(progressiveStage?{progressiveStage}:{}),...(ocrObservation?{ocrObservation:{lanes:ocrObservation.lanes,work:ocrObservation.work,phases:ocrObservation.phases,cropReuseHits:ocrObservation.cropReuseHits}}:{})});
     console.log(JSON.stringify({id:row.id,stage:'reading-progress',...progressSnapshots.at(-1)}));
     if(ready){
      // Save-ready precedes the ordinary job's final learning/history writes.
      // Wait for that exact edition's terminal event within the same deadline.
      await page.waitForFunction(edition=>{try{return (()=>{const e=document.getElementById('progress');if(e?.dataset.associationBatchTerminal)e.dispatchEvent(new Event('paperflow-association-terminal-observe'));return JSON.parse(e?.dataset.associationBatchTerminal??'null')?.edition===edition;})();}catch{return false;}},row.sha256,{timeout:Math.max(1,deadline-Date.now()),polling:250});
      associationTerminal=await page.locator('#progress').evaluate(e=>{e.dispatchEvent(new Event('paperflow-association-terminal-observe'));return JSON.parse(e.dataset.associationBatchTerminal??'null');});
      associationTerms=await page.evaluate(readAssociationTerms);
      associationAfter=await readStoreSnapshot(row.sha256,'fresh-terminal');
      if(previewOnly&&previewMode==='ordinary')novelContextTerminal=await page.locator('#progress').evaluate(e=>{try{return JSON.parse(e.dataset.contextualMemory??'null');}catch{return null;}});
      break;
     }
     if(novelWsu)await noteNovelModel(ready?'body-image-terminal-observed':'reading-progress',progressiveStage?.page??null);
     if(shown.error){
      if(novelWsu||knownOnline||knownMaterial)firstAppError=await page.evaluate(async()=>{const raw=document.getElementById('status')?.textContent??'',rules=[['Mozilla candidate returned no target','mozilla-empty-target-fatal'],['原始段落來源或用語已變更','authored-owner-current'],['備援譯文來源或詞庫已變動','fallback-current'],['譯文關聯來源或詞庫已變動','association-current'],['完整段落成員已變更','complete-owner-member-current'],['圖片辨識未完成','image-stage'],['本機翻譯無法啟用','engine-init'],['memory access out of bounds','engine-memory'],['unreachable','engine-unreachable'],['not defined','reference-error'],['Cannot read properties','type-error']];const reason=rules.find(([x])=>raw.includes(x))?.[1]??'unknown-error',statusSHA=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(raw))),b=>b.toString(16).padStart(2,'0')).join('');return {reason,statusSHA};});
      throw Error('actual application reported error');
     }
    }
   }catch(error){readingFailure=error;throw error;}finally{try{observation=await page.evaluate(domWitness);need(validateNativeBodyProjectionWitness(observation));({body,ocr}=observation);}catch(error){if(!readingFailure)throw error;}}
   if(previewOnly){
    await noteNovelModel('body-image-terminal');
    stage='preview-open';if(!(knownOnline||knownMaterial)||await page.locator('#pdf-compare').getAttribute('hidden')!==null)await page.locator('#pdf-compare-open').click({timeout:15000});
    for(const p of decodeHeldRetry?fixedDecodeHeldPreviewPages(manifest,shard,row,decodeDoc):remainingRetry?fixedRemainingPreviewPages(manifest,shard,row):currentAffectedDiagnostic?materialRequested:Array.from({length:decodeDiagnostic?1:row.pages},(_,i)=>i+1)){
     const selectedAt=Date.now(),selectedDeadline=selectedAt+120000;let selectedReady=false;
     const select=page.locator('#pdf-compare-page');
     try{
      stage='preview-page-current';if(await select.inputValue()!==String(p))await select.selectOption(String(p),{timeout:15000});
      await page.waitForFunction(n=>{const s=document.getElementById('pdf-compare-stage')?.dataset;return s?.page===String(n)&&s.ready==='true'&&s.imagesReady==='true'&&s.updating!=='true';},p,{timeout:120000});
      if(knownMaterial){
       // Independently record a visible base, never pass it to the complete frame decoder.
       const base=decodeCurrentBasePreviewPair(await page.evaluate(captureCurrentBaseFrame,{edition:row.sha256,page:p}),{edition:row.sha256,page:p});
       if(base)knownBaseFrames.push({page:p,receipt:base,observedElapsedMs:Date.now()-selectedAt});
       const remaining=Math.floor(selectedDeadline-Date.now());
       if(remaining>0)await page.waitForFunction(n=>{const s=document.getElementById('pdf-compare-stage')?.dataset;return s?.page===String(n)&&s.ready==='true'&&s.imagesReady==='true'&&s.nativeProofDeferred!=='true'&&s.nativeBodyOnly!=='true'&&s.updating!=='true';},p,{timeout:remaining});
       selectedReady=remaining>0;
      }else selectedReady=true;
     }catch(error){if(!knownMaterial)throw error;}finally{
      // A blocked browser may not return a snapshot. Keep its original
      // failure and deadline; this passive best-effort trace is not a retry.
      const elapsedMs=Date.now()-selectedAt;let timer;
      const value=await Promise.race([page.evaluate(readProgressivePreviewStage).catch(()=>null),new Promise(resolve=>timer=setTimeout(()=>resolve(null),1000))]).finally(()=>clearTimeout(timer));
      const attempt=projectSelectedPreviewAttempt({page:p,pages:row.pages,elapsedMs,completed:selectedReady,value});if(attempt)previewPageAttempts.push(attempt);
     }
     if(knownMaterial&&!selectedReady){previewFrames.set(p,{receipt:{schema:'actual-current-preview-held-v1',stage:'frame-generation-held',saveVerified:false}});knownSettlements.push({page:p,initialRefusal:'frame-generation-held',reobserved:false,readElapsedMs:Date.now()-selectedAt,fullReadyBeforeDeadline:false});continue;}
     const capture=async()=>{let decodeReason;const captured=await page.evaluate(captureCurrentPreviewFrame,{edition:row.sha256,page:p,diagnostic:true,graphicCoverage:fo11Complete||novelCurrent||currentReadyDiagnostic,traceVocabulary:PREVIEW_ADAPTIVE_TRACE_VOCABULARY}),pair=decodePreviewPair(captured,r=>decodeReason=r,{allowGraphicCoverage:fo11Complete||novelCurrent||currentReadyDiagnostic});return {captured,pair,refusal:pair?null:previewFrameRefusal(captured,decodeReason)};};
     const settled=knownMaterial?await observeCurrentPreviewSettlement({capture,deadline:selectedDeadline,waitCurrent:async timeout=>{try{await page.waitForFunction(n=>{const s=document.getElementById('pdf-compare-stage')?.dataset;return s?.page===String(n)&&s.ready==='true'&&s.imagesReady==='true'&&s.nativeProofDeferred!=='true'&&s.nativeBodyOnly!=='true'&&s.updating!=='true';},p,{timeout});return true;}catch{return false;}}}):null;
     if(knownMaterial&&settled){knownSettlement={initialRefusal:settled.initialRefusal,reobserved:settled.reobserved,readElapsedMs:settled.readElapsedMs,fullReadyBeforeDeadline:Date.now()<=selectedDeadline};knownSettlements.push({page:p,...knownSettlement});}
     const result=settled?.result??await capture(),pair=result.pair;
     if(!pair){previewFrames.set(p,{receipt:{schema:'actual-current-preview-held-v1',stage:result.refusal,saveVerified:false}});continue;}
     await noteNovelModel('preview-page-current',p);
     if(novelCurrent&&!novelControls&&pair.receipt.changedPixels>0){await noteNovelModel('controls-before',p);const started=Date.now();novelControls=await observeNovelOrdinaryControls({page,p,pair,read:async()=>decodePreviewPair(await page.evaluate(captureCurrentPreviewFrame,{edition:row.sha256,page:p,diagnostic:true,traceVocabulary:PREVIEW_ADAPTIVE_TRACE_VOCABULARY}))});novelControls={...novelControls,page:p,firstFullCanvasMs:started-novelStarted,controlElapsedMs:Date.now()-started};await noteNovelModel('controls-after',p);}
     if(fo11Complete){
      fo11ActualFrame=pair.receipt;
      try{
       await fo11Clock.markDefault({screenshot:await page.screenshot({type:'png'})});
       await page.locator('#pdf-compare-range').evaluate(e=>{e.value='0';e.dispatchEvent(new Event('input',{bubbles:true}));});
       const before=decodePreviewPair(await page.evaluate(captureCurrentPreviewFrame,{edition:row.sha256,page:p,diagnostic:true,traceVocabulary:PREVIEW_ADAPTIVE_TRACE_VOCABULARY}));
       if(before&&await fo11Clock.armFull({frameBefore:before.receipt})){
        const screenshot=await page.screenshot({type:'png'}),after=decodePreviewPair(await page.evaluate(captureCurrentPreviewFrame,{edition:row.sha256,page:p,diagnostic:true,traceVocabulary:PREVIEW_ADAPTIVE_TRACE_VOCABULARY}));
        if(after)await fo11Clock.markFull({frameBefore:before.receipt,frameAfter:after.receipt,screenshot});
        fo11ActualFrame=after?.receipt??fo11ActualFrame;
       }
       fo11ClockReceipt=await fo11Clock.close();
      }catch{/* Independent clock/current frame held; ordinary translation and exact current observation continue. */}
     }
     let visual={status:'independent-ocr-or-raster-held',rows:[]},visualSourceLines=[],graphicObservation=null,independentVisualRefusal='source-ocr-held';let fo11GraphicStage='independent-source-held';
     try{
      visualSourceLines=visualOcr(previewPpm(pair.source),pair.source);
      independentVisualRefusal='target-ocr-held';const targetLines=visualOcr(previewPpm(pair.target),pair.target);
      independentVisualRefusal='raster-comparison-held';
      visual=visibleResiduals({sourceFrame:pair.source,targetFrame:pair.target,sourceLines:visualSourceLines,targetLines});
      // Use the already independently computed source plan at the exact actual Preview viewport.
      // Never rescale a differently sized source plan into mounted frame geometry.
      independentVisualRefusal='graphic-observation-held';const q=sourcePages[p-1],graphicSource=selectPreviewGraphicSourcePlan(q,pair.source);if(fo11Complete||novelCurrent)fo11GraphicStage=!q.fo11GraphicPlan&&!q.graphicPlan?'source-plan-held':!graphicSource?'frame-viewport-held':'source-regions-current';if(graphicSource)
       graphicObservation={...graphicSource.plan,regions:observeGraphicRegions(graphicSource.plan,pair.source,pair.target,visualOcr,visibleResiduals)};
     independentVisualRefusal=null;
     }catch{/* retain first closed stage only, never raw exception */}
     previewFrames.set(p,{receipt:pair.receipt,visual,visualSourceLines,graphicObservation,independentVisualRefusal,...(fo11Complete||novelCurrent?{fo11GraphicStage:graphicObservation?'observed':fo11GraphicStage==='source-regions-current'?'region-observation-held':fo11GraphicStage}:{})});
    }
    const terminal=await page.locator('#progress').evaluate(e=>{e.dispatchEvent(new Event('paperflow-association-terminal-observe'));return JSON.parse(e.dataset.associationBatchTerminal??'null');});
    const stores=await readStoreSnapshot(row.sha256,'after-preview'),terms=await page.evaluate(readAssociationTerms);
    if(previewOnly&&previewMode==='ordinary')novelContextAfter=await page.locator('#progress').evaluate(e=>{try{return JSON.parse(e.dataset.contextualMemory??'null');}catch{return null;}});
    const observed=await page.evaluate(domWitness);need(validateNativeBodyProjectionWitness(observed)&&JSON.stringify(observed.body)===JSON.stringify(body)&&JSON.stringify(terminal)===JSON.stringify(associationTerminal)&&JSON.stringify(stores)===JSON.stringify(associationAfter)&&JSON.stringify(terms)===JSON.stringify(associationTerms));
    // This is actual post-Preview reading readback, NOT a Save result.
    savedParagraphDom=observed;await noteNovelModel('preview-terminal');stage='preview-observed';
   }else{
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
   }
   }
  }catch(error){failureReason=error?.name==='TimeoutError'?'bounded-stage-timeout':error instanceof TypeError?'stage-type-error':error instanceof RangeError?'stage-range-error':'stage-refused';}finally{
   if((knownOnline||knownMaterial)&&context){try{const pages=context.pages();if(pages.length===1&&pages[0].url()===url){knownPreviewUiState=await pages[0].evaluate(()=>{const b=document.getElementById('pdf-compare-open'),p=document.getElementById('pdf-compare'),s=document.getElementById('pdf-compare-stage'),d=s?.dataset;return {buttonPresent:!!b,buttonDisabled:!!b?.disabled,buttonHidden:!!b?.hidden,panelPresent:!!p,panelHidden:!!p?.hidden,ready:d?.ready==='true',imagesReady:d?.imagesReady==='true',updating:d?.updating==='true',page:d?.page==='1'?1:null};});if(currentP1Diagnostic&&['foamtec-33','foamtec-14','foamtec-16'].includes(readyId))knownFo33Profile=await pages[0].evaluate(()=>{if(document.getElementById('profile')?.value!=='auto')return null;const n=document.getElementById('notes')?.textContent;return typeof n==='string'?(n.startsWith('辨識用語：黃光／量測。')?'litho':n.startsWith('辨識用語：共用設備／薄膜。')?'fab':null):null;});localModelBatchObservation=await pages[0].evaluate(()=>{const fn=Object.getOwnPropertyDescriptor(globalThis,'__readLocalModelBatchObservation')?.value;if(typeof fn!=='function')return null;const v=fn();const fields=['schema','batchSends','batchMembers','maxBatchMembers'];if(!v||Object.getPrototypeOf(v)!==Object.prototype||Object.keys(v).sort().join(',')!==fields.sort().join(',')||v.schema!=='local-model-vector-transport-v1'||![v.batchSends,v.batchMembers,v.maxBatchMembers].every(n=>Number.isSafeInteger(n)&&n>=0&&n<=1000000)||v.maxBatchMembers>v.batchMembers||v.batchSends>v.batchMembers)return null;return {schema:v.schema,batchSends:v.batchSends,batchMembers:v.batchMembers,maxBatchMembers:v.maxBatchMembers};});}}catch{}}
   await context?.close().catch(()=>{});}
  const pages=[],associationWitnesses=[];
  if(sourcePages.length===row.pages)for(let i=0;i<sourcePages.length;i++){
   if((readinessFive||readinessP1)&&!readinessPages.includes(i+1))continue;
   const p=sourcePages[i],out=outPages[i];let visual=previewFrames.get(i+1)?.visual??{status:'not-observed',rows:[]},visualSourceLines=previewFrames.get(i+1)?.visualSourceLines??[];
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
   const graphicObservation=previewOnly?(previewFrames.get(i+1)?.graphicObservation??null):p.graphicPlan===null?null:{...p.graphicPlan,...observeGraphicRegionsWithContinuation(p.graphicPlan,sourceFrame,targetFrame,visualOcr,visibleResiduals,{edition:row.sha256,page:i+1,sourceNativeSHA:sha(JSON.stringify(p.items)),sourceGeometrySHA:sha(p.geometry),outputSHA:outputSha})};
   const observer=(previewOnly||needsVisual)&&visual.status!=='not-observed'?await observePrivatePage({...inArgs,visualSourceLines,visible:visual}):preliminary;
   const nativeReadingOwnership=observer.bodyPaired&&observer.omittedRows===0?projectNativeReadingOwnership({edition:row.sha256,page:i+1,raw:p.sourceRaw,section:p.sourceSection,native:p.items,geometry:p.geometry,source:body[i+1].source,target:body[i+1].target,physicalRows:observer.rows,ownershipForPage:nativeItemOwnershipForPage,lineProjection:nativeLineSourceProjection,literalReason}):null;
   associationWitnesses[i]=observer.rows.filter(r=>r.kind==='body').map(r=>({ordinal:r.ordinal,nativeWitness:r.nativeWitness}));
   pages.push(projectCurrentPageQA({document:row.id,page:i+1,edition:row.sha256,packageSHA:packageSha,outputSHA:outputSha,sourceNative:p.items,outputNative:out?.items??null,sourceGeometry:p.geometry,sourceNativeSHA:sha(JSON.stringify(p.items)),sourceGeometrySHA:sha(p.geometry),outputNativeSHA:out?sha(JSON.stringify(out.items)):null,outputGeometrySHA:out?sha(out.geometry):null,graphicObservation,body:body[i+1],ocr:ocr[i+1],layout,observation:observer,nativeReadingOwnership,graphicStatusCoverage:fo11Complete||currentReadyDiagnostic?previewFrames.get(i+1)?.receipt?.passiveGraphicCoverage??null:null}));
   }catch{associationWitnesses[i]=[];pages.push({schema:'actual-current-page-qa-held-v1',document:row.id,page:i+1,edition:row.sha256,packageSHA:packageSha,outputSHA:outputSha,sourceNativeSHA:sha(JSON.stringify(p.items)),sourceGeometrySHA:sha(p.geometry),stage:'independent-page-observation-refused',sourceGraphicObservation:heldGraphic(p.graphicPlan),sourceRegionAcceptance:'unknown',semanticAcceptance:'unknown',visualAcceptance:'unknown'});}

  }
  let successful=stage==='observed'&&outward===0&&pages.length===row.pages&&pages.every(p=>p.schema==='actual-current-page-qa-projection-v1'&&p.bodyPaired&&p.observedPairIdentityComplete&&p.outputGeometrySHA===p.sourceGeometrySHA);
  const modelRequests=observation?.inference?.reduce((n,r)=>n+(Number.isSafeInteger(r.requests)?r.requests:0),0)??null;
  let association=null,reusable=null;
  if(previewOnly){association=projectPreviewAssociation({mode:previewMode,edition:row.sha256,seeds:seedRows,before:associationBefore,after:associationAfter,terminal:associationTerminal});}
  else if(associationTerminal&&associationBefore&&associationAfter){
   try{
    const sections=Array.from({length:row.pages},(_,i)=>({units:(body[i+1]?.source??[]).map(text=>({text}))}));
    const scope=detectAutomaticMemoryScope(sections),profile=detectDocumentProfile(sections);
    reusable=await independentAssociationReproof({edition:row.sha256,pages,sourcePages,body,witnesses:associationWitnesses,snapshot:associationTerms,readers:{detectAutomaticMemoryScope,detectDocumentProfile,automaticReuseSourceEligible,verifyAutomaticRelation,verifySavedProcedure,renderText,translationIssues,printedNumericInvariant,admitsDomainSentence,parseGlossary,defaultTerms,deriveConsumableTerms,reviewedCorpusTerms,verifiedPublicSource,resolveScopedLexicalTerms,applyCatalogFacts,applyCorroboratedPublicTerms,maintenanceContext,detectDocumentChamber,cassetteFeedProcedureContext,identifyReviewedPdf,normalizeSourcePage,exactNativeSpan}});
    association=await projectAssociation({edition:row.sha256,terminal:associationTerminal,before:associationBefore,after:associationAfter,pages,body,pins:bundledReviewedPairSourcePins(),scope,profile,reusableScope:reusable.scope,verifyReusable:reusable.verifyReusable,readingGroups:reusable.readingGroups});
   }catch{failureReason??='stage-refused';}
  }
  let nativeParagraphs=null,previewMainRelations=null,nativeLogicalSourcePages=sourcePages;
  if(!readinessRetry&&sourcePages.length===row.pages&&sourcePages.every(p=>p.sourceSection)){
   try{
    const doc={fileDigest:row.sha256,sections:sourcePages.map(p=>p.sourceSection),renderComparison(){throw Error('observer cannot paint');},scannedPages:[]};
    doc.nativeSourceItemAt=bindNativeItemOwnershipDocument(doc.sections,doc.fileDigest);bindNativeRaisedDegreeDocument(doc);
    const projectedPages=Object.keys(body).filter(p=>body[p].projection).map(Number),approved=new Map(),typedRoles=new WeakMap(),proofByGroup=new WeakMap(),approvedProofs=[],tokens=new Map(),cross=collectNativeCrossMainWitness(observation),split=collectNativeSplitMainWitness(observation);
    need(cross!==null&&JSON.stringify(cross)===JSON.stringify(collectNativeCrossMainWitness(savedParagraphDom))&&split!==null&&JSON.stringify(split)===JSON.stringify(collectNativeSplitMainWitness(savedParagraphDom)));
    let finalPreviewRelations=null;
    if(projectedPages.length){
     need(inputBytes&&sha(inputBytes)===row.sha256&&associationTerms?.preset==='auto'&&associationTerms.terms===defaultTerms('auto')&&associationTerms.publicAuto===false&&paragraphObserverMemoryPolicy({previewOnly,mode:previewMode,memoryEnabled:associationTerms.memoryEnabled,edition:row.sha256,seeds:seedRows,before:associationBefore,after:associationAfter,terminal:associationTerminal})&&doc.sections.every(s=>s.units.length));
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
      const readers={reviewedNativeSingletonGroupsForPage,reviewedPinnedParagraphCandidatesForPage,reviewedNativeCompleteGroupTarget,nativeSemanticGroupCurrent,translateNativeContinuedParagraph,commitContinuedParagraphReading,currentApprovedCommittedParagraphReading,acceptsApprovedEtchText,acceptsApprovedBrandText,prepareReviewedClosedFragmentGroup};
      for(const marker of body[p].projection.groups){
       const exact=await reproveReviewedMainMarker({doc,page:p,marker,completeGroups:groups,profile,scope,terms:resolved.terms,current,blocked,context,readers});
       need(exact?.current());selected.push(exact.group);typedRoles.set(exact.group,exact.marker);proofByGroup.set(exact.group,exact);approvedProofs.push(exact);
      }
      approved.set(p,selected);
     }
     const crossProofs=[];
     for(const marker of cross){
      const sides=await Promise.all(marker.members.map(m=>prepareReviewedCrossPageSourcePage({source:new Uint8Array(inputBytes),edition:row.sha256,pageCount:doc.sections.length,raw:sourcePages[m.page-1].sourceRaw,section:doc.sections[m.page-1],sections:doc.sections})));
      need(sides.every(Boolean));const proof=readReviewedCrossPageSourceGroup(sides[0],sides[1],doc);
      need(proof&&readReviewedCrossPageCurrent(proof,doc)===proof&&proof.profile===profile&&proof.scope===scope&&compatibleReviewedParagraphTerms(resolved.terms,profile,proof.source)&&!blocked(proof.source)&&![...(resolved.terms.userKeys??[])].some(k=>typeof k!=='string'||!k.length||proof.source.toLowerCase().includes(k.toLowerCase()))&&proof.members.every(m=>!blocked(doc.sections[m.page-1].units[m.index].text))&&JSON.stringify(proof.members.map(m=>({page:m.page,ordinal:m.index+1})))===JSON.stringify(marker.members)&&sha(proof.source)===marker.sourceSHA&&sha(proof.target)===marker.targetSHA&&current());
      crossProofs.push(proof);
     }
     if(previewOnly)finalPreviewRelations=()=>{
      need(current()&&crossProofs.every(proof=>readReviewedCrossPageCurrent(proof,doc)===proof)&&reproveSplitMainGroups({markers:split,body,doc,sourcePages:splitProofPages,terms:resolved.terms,profile,current,blocked})&&current());
      const projected=projectPreviewMainRelations({edition:row.sha256,split,cross,sourcePages:splitProofPages,body});
      need(projected&&current());return {projected,pages:splitProofPages};
     };
    }
    need(approvedProofs.every(p=>p.current()));
    nativeParagraphs=projectNativeParagraphs({edition:row.sha256,sourcePages,body,observed:observation?.nativeParagraphs,saved:savedParagraphDom?.nativeParagraphs,live:observation?.liveNativeParagraphs,savedLive:savedParagraphDom?.liveNativeParagraphs,doc,groupsForPage:nativeSemanticGroupsForPage,approvedGroupsForPage:(_doc,i)=>approved.get(i+1)??[],closedRoleForGroup:g=>typedRoles.get(g)?.closedFragmentRole??null,singleRoleForGroup:g=>typedRoles.get(g)?.singleMemberMainRole??null,priorRoleForGroup:g=>typedRoles.get(g)?.priorReviewedParagraphRole??null,approvedProofForGroup:g=>proofByGroup.get(g),ownershipForPage:nativeItemOwnershipForPage,screen:screenNativeSemanticGroup,maintenance:maintenanceContext(doc.sections.flatMap(s=>s.units.map(u=>u.text)))});
    if(projectedPages.length)need(projectedPages.every(p=>body[p].projection.groups.every(g=>nativeParagraphs.rows.some(r=>r.page===p&&r.sourceSHA===g.sourceSHA&&r.targetSHA===g.targetSHA&&r.status==='whole-reading-screened'&&(r.closedFragmentRole??null)===(g.closedFragmentRole??null)&&(r.singleMemberMainRole??null)===(g.singleMemberMainRole??null)&&(r.priorReviewedParagraphRole??null)===(g.priorReviewedParagraphRole??null)&&(r.physicalMemberState==='all-original'||r.reviewedWholeSourceEvidence&&r.physicalMemberState==='not-all-original-or-unknown'&&g.members.every(m=>body[p].target[m.ordinal-1]===body[p].source[m.ordinal-1])||['raised-degree-procedure-v1','raised-celsius-native-v1'].includes(g.closedFragmentRole)&&r.physicalMemberState==='not-all-original-or-unknown'&&g.members.every(m=>body[p].target[m.ordinal-1]===body[p].source[m.ordinal-1]))&&JSON.stringify(r.members.map(({page,ordinal})=>({page,ordinal})))===JSON.stringify(g.members)))));
    if(finalPreviewRelations){const result=finalPreviewRelations();previewMainRelations=result.projected;nativeLogicalSourcePages=result.pages;}
   }catch{if(Object.values(body).some(p=>p?.projection)){successful=false;failureReason??='stage-refused';}} // Unknown observation never changes physical or semantic acceptance.
  }
  let nativeLogical=null;
  if(!readinessRetry&&sourcePages.length===row.pages&&sourcePages.every(p=>p.logicalCandidateCount!==null)){
   try{nativeLogical=projectNativeLogical({edition:row.sha256,sourcePages:nativeLogicalSourcePages,body,observed:observation?.nativeLogical,saved:savedParagraphDom?.nativeLogical,screen:screenClosedSourceOnlyDraft,ownershipForPage:nativeItemOwnershipForPage,maintenance:maintenanceContext(sourcePages.flatMap(p=>p.sourceSection.units.map(u=>u.text)))});}catch{}
  }
  const completionRepair=readinessRetry?null:await reproveCompletionResiduals({edition:row.sha256,pages,body,context:reusable,paragraphs:nativeParagraphs,logical:nativeLogical});
  const bodyFailureEvidence=readinessRetry?null:projectLocalBodyFailureRows({edition:row.sha256,sourcePages,body,pages,observed:observation?.localBodyFailures,ownershipForPage:nativeItemOwnershipForPage});
  const receipt={id:row.id,sourceSha:row.sha256,packageSha,pages:row.pages,stage,failureReason,successful,outputSha,resultSha:outputSha&&pages.length?sha(JSON.stringify([row.sha256,packageSha,outputSha,pages])):null,
   memoryHits:observation?.memoryHits??null,procedureHits:observation?.procedureHits??null,reviewedPack:observation?.reviewedPack??'unknown',modelRequests,pagesObserved:pages,outward,progressSnapshots,ocrPipelineTiming,association,nativeParagraphs,nativeLogical,completionRepair,bodyFailureEvidence};
  if(previewOnly){
   const previewPages=pages.map(p=>({page:p.page,edition:p.edition,sourceNativeSHA:p.sourceNativeSHA,sourceGeometrySHA:p.sourceGeometrySHA,...projectPreviewNativeSourceEvidence(p),
    frame:previewFrames.get(p.page)?.receipt??{schema:'actual-current-preview-held-v1',stage:'not-observed',saveVerified:false},
    bodyPaired:p.bodyPaired??false,observedPairIdentityComplete:p.observedPairIdentityComplete??false,counts:p.counts??null,
    ...(currentP1Diagnostic&&p1GroupPins.some(q=>q.edition===row.sha256&&q.page===p.page)?{currentP1GroupObservation:p1GroupPins.filter(q=>q.edition===row.sha256&&q.page===p.page).flatMap(q=>q.groups.map(g=>{const matches=(body[p.page]?.projection?.groups??[]).filter(v=>v.sourceSHA===g.sourceSHA&&v.targetSHA===g.targetSHA);return {sourceSHA:g.sourceSHA,targetSHA:g.targetSHA,currentReadingMatches:matches.length,readingMarkerOnly:true,independentPhysicalAcceptance:false,saveVerified:false};}))}:{}),
    rows:(p.rows??[]).map(r=>({kind:r.kind,ordinal:r.ordinal,sourceSHA:r.sourceSHA,targetSHA:r.targetSHA,sourceAnchorSHA:r.sourceAnchorSHA,visualAnchorSHA:r.visualAnchorSHA,category:r.category,qaFlags:r.qaFlags,...(r.sourceRole==='generated-image-status'?{sourceRole:r.sourceRole,statusRole:r.statusRole}:{}),placement:'preview-target-identity-unproved'})),
    visualStatus:p.visualStatus??'not-observed',...(p.nativeOnlySourceProof?{nativeOnlySourceProof:p.nativeOnlySourceProof}:{}),independentVisualRefusal:previewFrames.get(p.page)?.independentVisualRefusal??null,independentVisualCounts:p.independentVisualCounts??null,visibleResiduals:p.visibleResiduals??[],sourceGraphicObservation:p.sourceGraphicObservation??null,...(fo11Complete||novelCurrent?{fo11GraphicStage:previewFrames.get(p.page)?.fo11GraphicStage??'not-observed'}:{}),semanticAcceptance:'unknown',saveVerified:false}));
   // The current product private owner receipt is distinct from independent
   // semantic or Save acceptance. Only exact current mounted frame + matching
   // independently bound source/target hashes gets an observational row label.
   if(novelWsu)for(const p of previewPages){
    const proof=p.frame?.adaptive;if(!proof||!validateAdaptivePreviewPlacement(proof,{sourceSha:row.sha256},p))continue;
    for(const r of p.rows)if(r.kind==='body'&&hex(r.sourceAnchorSHA)&&proof.rows.some(q=>q.ordinal+1===r.ordinal&&q.sourceSha===r.sourceSHA&&q.targetSha===r.targetSHA)){
     r.placement='preview-owner-current-product-proof';r.placementObservation='current-private-owner-frame-only';
    }
   }
   const fo11Acceptance=fo11Complete?projectIndependentDynamicStatus(decideIndependentDynamicPage({expected:{edition:row.sha256,page:1,pages:1,independentSourceComplete:false},execution:{generalDynamicPath:observation?.reviewedPack!=='atlas'&&observation?.reviewedPack!=='text',prebuiltResultUsed:observation?.reviewedPack==='text',atlasUsed:observation?.reviewedPack==='atlas',manualPatchUsed:false,unseenEdition:false},clock:fo11ClockReceipt,frame:fo11ActualFrame,packageSHA:packageSha,corpusSHA:sha(JSON.stringify(seedRows))})):null;
   const observationsComplete=stage==='preview-observed'&&outward===0&&previewPages.length===row.pages&&previewPages.every(p=>p.frame.schema==='actual-current-preview-canvas-v1'&&p.bodyPaired&&p.observedPairIdentityComplete&&previewIndependentVisualObserved(p));
   let knownFo33SourceContext=null;
   if(currentP1Diagnostic&&readyId==='foamtec-33'&&row.id===readyId){
    const allNative=sourcePages.length===row.pages&&sourcePages.every(p=>p.sourceSection?.units?.length>0);
    const independentProfile=allNative?detectDocumentProfile(sourcePages.map(p=>p.sourceSection)):null;
    const profileCurrent=associationTerms?.preset==='auto'&&associationTerms.terms===defaultTerms('auto')&&associationTerms.publicAuto===false&&['fab','litho'].includes(knownFo33Profile)&&knownFo33Profile===independentProfile;
    const pins=[{page:1,ordinal:9,sourceSHA:'85842dbf07e455db77ef9afad3fb8bdd08bbcd04293ce78db068085cc940a0b9',expectedTargetSHA:'47dec4a33525ec4223bf4125078b18656bca21bdc0f128e3309cbb3124dd5903'},{page:8,ordinal:13,sourceSHA:'222f3d8d38c275c7093956b8d6285dd21e49f861ee963ee5127e580def7aaf11',expectedTargetSHA:'82c4629aee47994b36c3213a93224a2c71a19f150b567d224fc60ed545354b1d'}];
    const seed=(await import('../src/reviewed-public-contextual-seed.json',{with:{type:'json'}})).default.rows;
    const seedDoc=allNative?{fileDigest:row.sha256,sections:sourcePages.map(p=>p.sourceSection)}:null;
    const history=projectCurrentPreviewHistoryAssociation({edition:row.sha256,terminal:associationTerminal,after:associationAfter,pages:previewPages});
    const owners=await Promise.all(pins.map(async pin=>{const p=sourcePages[pin.page-1],section=p?.sourceSection,units=section?.units??[],i=pin.ordinal-1,u=units[i],proof=nativeItemOwnershipForPage(section)?.rows,o=proof?.[i],prev=proof?.[i-1],next=proof?.[i+1],sources=body[pin.page]?.source,rows=previewPages.find(q=>q.page===pin.page)?.rows??[];
     const exact=!!u&&u.orig===u.text&&sha(u.text)===pin.sourceSHA&&units.filter(x=>typeof x.text==='string'&&sha(x.text)===pin.sourceSHA).length===1;
     const ownerCurrent=exact&&o?.ordinal===i&&o.role==='native-extraction-source-items-only'&&o.sourceSHA===pin.sourceSHA&&hex(o.geometrySHA)&&Array.isArray(o.indices)&&o.indices.length>0&&new Set(o.indices).size===o.indices.length&&!proof.some((r,k)=>k!==i&&r?.indices?.some(n=>o.indices.includes(n)));
     const contextCurrent=ownerCurrent&&!!prev&&!!next&&prev.ordinal===i-1&&next.ordinal===i+1&&prev.role==='native-extraction-source-items-only'&&next.role==='native-extraction-source-items-only'&&hex(prev.sourceSHA)&&hex(next.sourceSHA)&&sha(units[i-1].text)===prev.sourceSHA&&sha(units[i+1].text)===next.sourceSHA&&Array.isArray(sources)&&sources.length===units.length&&sources.every((v,k)=>v===units[k].text);
     const observed=rows.filter(r=>r.kind==='body'&&r.sourceSHA===pin.sourceSHA&&r.ordinal===pin.ordinal);
     const pageSHA=section?await contextualPageDigest(section):null;
     const seedMatches=seed.filter(r=>r.edition===row.sha256&&r.page===pin.page&&r.scope==='fab:document-'+row.sha256&&r.unitSha===pin.sourceSHA&&r.targetSha===pin.expectedTargetSHA&&r.pageSha===pageSHA&&sha(r.translation)===r.targetSha);
     const seedProof=seedDoc&&profileCurrent&&contextCurrent&&seedMatches.length===1?await verifyReviewedContextualSeedPageBindings(seedMatches,{doc:seedDoc,section,ordinals:[i]}):null;
     const seedBindingCurrent=seedProof?.size===1&&seedProof.get(u)===seedMatches[0];
     const shown=previewPages.find(q=>q.page===pin.page),observedTargetSHA=observed.length===1&&hex(observed[0].targetSHA)?observed[0].targetSHA:null;
     const targetCurrent=!!seedBindingCurrent&&shown?.bodyPaired===true&&shown.observedPairIdentityComplete===true&&observedTargetSHA===pin.expectedTargetSHA;
     const stored=history.status==='current-history-readback'?associationAfter?.pages?.find(p=>p.page===pin.page&&p.edition===row.sha256)?.rows?.[i]:null;
     const states=['verified-current-relation','existing-reviewed-context','target-reproof-held','review-required','source-only','untranslated','not-verified'];
     const historyState=stored?.ordinal===i&&stored.sourceSHA===pin.sourceSHA&&stored.targetSHA===observedTargetSHA&&stored.storedTargetSHA===observedTargetSHA&&states.includes(stored.state)?stored.state:null;
     const frameProof=shown?.frame?.adaptive;const ownerPlacementCurrent=targetCurrent&&hex(observed[0]?.sourceAnchorSHA)&&!!frameProof&&validateAdaptivePreviewPlacement(frameProof,{sourceSha:row.sha256},shown)&&frameProof.rows.some(r=>r.ordinal===i&&r.sourceSha===pin.sourceSHA&&r.targetSha===pin.expectedTargetSHA);
     return {...pin,seedBindingCurrent:!!seedBindingCurrent,observedTargetSHA,targetCurrent:!!targetCurrent,historyState,privateOwnerPlacementCurrent:!!ownerPlacementCurrent,independentPhysicalAcceptance:false,independentProtectedExteriorVerified:false,contextualPageSHA:hex(pageSHA)?pageSHA:null,ownerCurrent:!!ownerCurrent,contextCurrent:!!contextCurrent,ownerGeometrySHA:ownerCurrent?o.geometrySHA:null,previousSourceSHA:contextCurrent?prev.sourceSHA:null,nextSourceSHA:contextCurrent?next.sourceSHA:null,sourceAnchorSHA:observed.length===1&&hex(observed[0].sourceAnchorSHA)?observed[0].sourceAnchorSHA:null,observedCurrentSource:observed.length===1,associationApproved:false,physicalAccepted:false};}));
    knownFo33SourceContext={schema:'known-fo33-current-source-context-v1',runtimeProfile:['fab','litho'].includes(knownFo33Profile)?knownFo33Profile:null,independentProfile:['fab','litho'].includes(independentProfile)?independentProfile:null,profileCurrent:!!profileCurrent,owners,associationApproved:false,physicalAccepted:false};
   }
   let knownFo14SourceContext=null;
   if(currentP1Diagnostic&&readyId==='foamtec-14'&&row.id===readyId){
    const allNative=sourcePages.length===row.pages&&sourcePages.every((p,k)=>p?.sourceSection?.p===k+1&&Array.isArray(p.sourceSection.units)&&p.sourceSection.units.length>0);
    const independentProfile=allNative?detectDocumentProfile(sourcePages.map(p=>p.sourceSection)):null;
    const profileCurrent=associationTerms?.preset==='auto'&&associationTerms.terms===defaultTerms('auto')&&associationTerms.publicAuto===false&&['fab','litho'].includes(knownFo33Profile)&&knownFo33Profile===independentProfile;
    const pins=[{page:2,ordinal:19,sourceSHA:'b853f57aec9a9d54eaf6ab23e779e30996329f04f61747389a8963c5c8ac8263',expectedTargetSHA:'4e991d96d01429558f89affbcfc765fc26dbf37b869b523aef97ad604be15f44',expectedPageSHA:'9956215b76f0d41b59632d09b22b0e865555c0c309f4e1f6a5394f060e40dec3',expectedOwnerSHA:'8833411cec491dd9abf601e791ebca255776500b136c7310171f347bb9faeed8',previousSHA:'46ba9b2f47b71a1cc20759620713e7c10fdb31de6d3eb2d00b8b1d8a72cbc94c',previousOwnerSHA:'c55d0be5750d1feae266a906ddba0be12b0f5cf7961c050fd94cda2b9d656762',nextSHA:'e4cfd6470552ad617ff6e52fa3b4612851fc91e3d513add0377df47079a93de2',nextOwnerSHA:'b2d8d93a11bbd9fcefd02b29ccd1f24710939a048a7baad148b2d84937e91f34',nextPage:3},{page:8,ordinal:21,sourceSHA:'8d85129c7b2556d3347ff9687e10882fc43a7f21f16376e5ecbc56b6b68bb542',expectedTargetSHA:'2ac183ae5e6417a979699781807b85cec09d6cadb6dfc0c7ebea7397d03ed982',expectedPageSHA:'5ac33bd903879470c4be23cc463c0eb62b92da9aada51007c24b282f2ff38080',expectedOwnerSHA:'0ceef1449ff7694fb60827e709b511ff8072c868c75f70902db526a2c9f1c976',previousSHA:'2b018bc1fb37f5b42eb966f6f116fc69a43a86fa024cde8505ccf1a08dc771ae',previousOwnerSHA:'4fb0ed7b08f2fb17a3301e08eb60f1fd551f51948cebf3f5c51dc4d3d01c5e93',nextSHA:null,nextOwnerSHA:null,nextPage:null}];
    const seed=(await import('../src/reviewed-public-contextual-seed.json',{with:{type:'json'}})).default.rows;
    const seedDoc=allNative?{fileDigest:row.sha256,sections:sourcePages.map(p=>p.sourceSection)}:null;
    const expectedReviews=Object.freeze({2:'578d1ae121656a844fd0a44f4ae31b1dbb2e84785f897d4a0288abfb6a943148',8:'b5b3b5a9acf4fd8b798c86d026dbdc070ee9124a9e12a5d1ab7bf104d19579e1'});
    const history=projectCurrentPreviewHistoryAssociation({edition:row.sha256,terminal:associationTerminal,after:associationAfter,pages:previewPages});
    const exactOwner=(section,i,sourceSHA,geometrySHA)=>{
     if(!section||!Number.isSafeInteger(i)||i<0||!Array.isArray(section.units))return null;
     const units=section.units,unit=units[i],rows=nativeItemOwnershipForPage(section)?.rows,owner=rows?.[i];
     return !!unit&&typeof unit.text==='string'&&unit.orig===unit.text&&sha(unit.text)===sourceSHA&&units.filter(x=>typeof x.text==='string'&&sha(x.text)===sourceSHA).length===1&&owner?.ordinal===i&&owner.role==='native-extraction-source-items-only'&&owner.sourceSHA===sourceSHA&&owner.geometrySHA===geometrySHA&&Array.isArray(owner.indices)&&owner.indices.length>0&&new Set(owner.indices).size===owner.indices.length&&!rows.some((r,k)=>k!==i&&r?.indices?.some(n=>owner.indices.includes(n)))?owner:null;
    };
    const pairedSource=(p,section)=>{const units=section?.units??[],sources=body[p]?.source;return Array.isArray(sources)&&sources.length===units.length&&sources.every((v,k)=>v===units[k].text);};
    const owners=await Promise.all(pins.map(async pin=>{
     const section=sourcePages[pin.page-1]?.sourceSection,units=section?.units??[],i=pin.ordinal-1,owner=exactOwner(section,i,pin.sourceSHA,pin.expectedOwnerSHA),prev=exactOwner(section,i-1,pin.previousSHA,pin.previousOwnerSHA);
     const nextSection=pin.nextPage===null?null:sourcePages[pin.nextPage-1]?.sourceSection,next=pin.nextPage===null?null:exactOwner(nextSection,0,pin.nextSHA,pin.nextOwnerSHA);
     const terminalOnPage=!!owner&&i===units.length-1,documentEnd=allNative&&terminalOnPage&&pin.page===row.pages&&pin.nextPage===null;
     const boundaryCurrent=terminalOnPage&&(pin.nextPage===null?documentEnd:pin.nextPage===pin.page+1&&nextSection?.p===pin.nextPage&&!!next&&pairedSource(pin.nextPage,nextSection));
     const pageSHA=section?await contextualPageDigest(section):null,contextCurrent=!!owner&&!!prev&&boundaryCurrent&&pairedSource(pin.page,section)&&pageSHA===pin.expectedPageSHA;
     const shown=previewPages.find(q=>q.page===pin.page),observed=shown?.rows?.filter(r=>r.kind==='body'&&r.sourceSHA===pin.sourceSHA&&r.ordinal===pin.ordinal)??[];
     const observedTargetSHA=observed.length===1&&hex(observed[0].targetSHA)?observed[0].targetSHA:null,sourceAnchorSHA=observed.length===1&&hex(observed[0].sourceAnchorSHA)?observed[0].sourceAnchorSHA:null;
     const seedMatches=seed.filter(r=>r.edition===row.sha256&&r.page===pin.page&&r.scope==='fab:document-'+row.sha256&&r.unitSha===pin.sourceSHA&&r.targetSha===pin.expectedTargetSHA&&r.pageSha===pageSHA&&r.reviewSha===expectedReviews[pin.page]&&sha(r.translation)===r.targetSha);
     const seedProof=seedDoc&&profileCurrent&&contextCurrent&&seedMatches.length===1?await verifyReviewedContextualSeedPageBindings(seedMatches,{doc:seedDoc,section,ordinals:[i]}):null;
     const seedBindingCurrent=seedProof?.size===1&&seedProof.get(units[i])===seedMatches[0];
     const targetCurrent=!!seedBindingCurrent&&!!sourceAnchorSHA&&shown?.bodyPaired===true&&shown.observedPairIdentityComplete===true&&observedTargetSHA===pin.expectedTargetSHA;
     const stored=history.status==='current-history-readback'?associationAfter?.pages?.find(p=>p.page===pin.page&&p.edition===row.sha256)?.rows?.[i]:null;
     const states=['verified-current-relation','existing-reviewed-context','target-reproof-held','review-required','source-only','untranslated','not-verified'];
     const historyState=stored?.ordinal===i&&stored.sourceSHA===pin.sourceSHA&&stored.targetSHA===observedTargetSHA&&stored.storedTargetSHA===observedTargetSHA&&states.includes(stored.state)?stored.state:null;
     const frameProof=shown?.frame?.adaptive;const ownerPlacementCurrent=targetCurrent&&!!sourceAnchorSHA&&!!frameProof&&validateAdaptivePreviewPlacement(frameProof,{sourceSha:row.sha256},shown)&&frameProof.rows.some(r=>r.ordinal===i&&r.sourceSha===pin.sourceSHA&&r.targetSha===pin.expectedTargetSHA);
     return {page:pin.page,ordinal:pin.ordinal,sourceSHA:pin.sourceSHA,expectedTargetSHA:pin.expectedTargetSHA,seedBindingCurrent:!!seedBindingCurrent,privateOwnerPlacementCurrent:!!ownerPlacementCurrent,independentPhysicalAcceptance:false,independentProtectedExteriorVerified:false,contextualPageSHA:hex(pageSHA)?pageSHA:null,ownerCurrent:!!owner,contextCurrent:!!contextCurrent,ownerGeometrySHA:owner?.geometrySHA??null,previousSourceSHA:prev?.sourceSHA??null,previousOwnerGeometrySHA:prev?.geometrySHA??null,nextSourceSHA:next?.sourceSHA??null,nextOwnerGeometrySHA:next?.geometrySHA??null,nextPage:pin.nextPage,terminalOnPage,documentEnd:!!documentEnd,boundaryCurrent:!!boundaryCurrent,sourceAnchorSHA,observedCurrentSource:observed.length===1,observedTargetSHA,targetCurrent:!!targetCurrent,historyState,associationApproved:false,physicalAccepted:false};
    }));
    knownFo14SourceContext={schema:'known-fo14-current-source-context-v1',runtimeProfile:['fab','litho'].includes(knownFo33Profile)?knownFo33Profile:null,independentProfile:['fab','litho'].includes(independentProfile)?independentProfile:null,profileCurrent:!!profileCurrent,allNative:!!allNative,owners,associationApproved:false,physicalAccepted:false};
   }
   let knownFo16SourceContext=null;
   if(currentP1Diagnostic&&readyId==='foamtec-16'&&row.id===readyId){
    const allNative=sourcePages.length===row.pages&&sourcePages.every((p,k)=>p?.sourceSection?.p===k+1&&Array.isArray(p.sourceSection.units)&&p.sourceSection.units.length>0);
    const independentProfile=allNative?detectDocumentProfile(sourcePages.map(p=>p.sourceSection)):null;
    const profileCurrent=associationTerms?.preset==='auto'&&associationTerms.terms===defaultTerms('auto')&&associationTerms.publicAuto===false&&['fab','litho'].includes(knownFo33Profile)&&knownFo33Profile===independentProfile;
    const pins=[{page:1,ordinal:20,sourceSHA:'2228c3de8235d52fba433b550192a60ff98146242ee5cd3b01a7f5f67290fa18',expectedTargetSHA:'088e1839f805941b9aad7ef760a9dd0649189a6b0ebf4a044c580aab5bb3283a',historicalPageSHA:'5bcdf5443dc12238d818e8050998cd9cc161ffb5ac11e9d97440b9b2cb789ebd',historicalReviewSHA:'7fdbf52b2ac229e43a38c6fb3a22b20e5cb0a0699bc45395435ae9f1b39a717c',historicalBoxesSHA:'ac69d7d376b2626c5ef744481d7dea9e5b94e5b7fa99cbbb42a20c567e2144c8',historicalNeighbors:['13c83344e3c0aa15f9b674344204107d65cc37fc5d3945e92425c9632d5c4ab0','57cda44b9a935c1f972e5ac714aa23f2b772d3138062a5502ae2dc7b94687168']},{page:2,ordinal:7,sourceSHA:'f2782fffb6c97d1cdf0364dc9eb7723c98824afad3935a50631e82ea18ca9605',expectedTargetSHA:'7b32a10a328cee2327f646caa511ab8ba3404974392619b1fc2555f4fe611141',historicalPageSHA:'e8f4876043f1763201c83f65afe2b3f37e5f7662b0c0ab752046a9d2d56c0237',historicalReviewSHA:'c0e4e2154e58d7610d5d14230b90199a4dc02de63cbf706f5572a3ae3101c6ee',historicalBoxesSHA:'bde960d84b10ae6c8d6cd4d5812f2af20960a60142b0e1e8f08619875a2dc8cb',historicalNeighbors:['1c298bcd53ada50f2c09be24d86071ddb4d57193de3f062241fc7165c0e40915','e1005ce6127453db997d913f3c972acce0e8e747db681704b56e2419f236dc1f']}];
    const currentPins=Object.freeze({1:{pageSHA:'07b3d735a02555b4d1439406813cdbef6c3ce7af1f68ee0e0b458ace770004b1',reviewSHA:'498f5c18d9cbf1f5a61e15282e9bb672c8127c9148b091589684eadc98b360c4'},2:{pageSHA:'f7603e32f4fd75587917901add3a5818994659d4ed78368efea0723f07193c9e',reviewSHA:'4dfe49d72e09e7cba3d834c3525ded2c3cbb918524dc5a3130840e43e177c63a'}});
    const seed=(await import('../src/reviewed-public-contextual-seed.json',{with:{type:'json'}})).default.rows;
    const seedDoc=allNative?{fileDigest:row.sha256,sections:sourcePages.map(p=>p.sourceSection)}:null;
    const history=projectCurrentPreviewHistoryAssociation({edition:row.sha256,terminal:associationTerminal,after:associationAfter,pages:previewPages});
    const ownerAt=(p,i,unique=false)=>{
     const section=sourcePages[p-1]?.sourceSection,units=section?.units;
     if(!Array.isArray(units)||!Number.isSafeInteger(i)||i<0||i>=units.length)return null;
     const unit=units[i],owners=nativeItemOwnershipForPage(section)?.rows,o=owners?.[i];
     if(!unit||typeof unit.text!=='string'||unit.orig!==unit.text||o?.ordinal!==i||o.role!=='native-extraction-source-items-only'||o.sourceSHA!==sha(unit.text)||!hex(o.geometrySHA)||!Array.isArray(o.indices)||!o.indices.length||new Set(o.indices).size!==o.indices.length||owners.some((r,k)=>k!==i&&r?.indices?.some(n=>o.indices.includes(n)))||unique&&units.filter(x=>x.text===unit.text).length!==1)return null;
     return {page:p,ordinal:i+1,sourceSHA:o.sourceSHA,geometrySHA:o.geometrySHA};
    };
    const paired=p=>{const units=sourcePages[p-1]?.sourceSection?.units,sources=body[p]?.source;return Array.isArray(units)&&Array.isArray(sources)&&sources.length===units.length&&sources.every((v,k)=>v===units[k].text);};
    const owners=await Promise.all(pins.map(async pin=>{
     const section=sourcePages[pin.page-1]?.sourceSection,units=section?.units??[],i=pin.ordinal-1,u=units[i],actualOwner=ownerAt(pin.page,i,true),owner=actualOwner?.sourceSHA===pin.sourceSHA?actualOwner:null;
     const previousPage=i>0?pin.page:pin.page-1,nextPage=i<units.length-1?pin.page:pin.page+1;
     const prev=previousPage<1?null:ownerAt(previousPage,previousPage===pin.page?i-1:(sourcePages[previousPage-1]?.sourceSection?.units?.length??0)-1);
     const next=nextPage>row.pages?null:ownerAt(nextPage,nextPage===pin.page?i+1:0);
     const start=allNative&&pin.page===1&&i===0,end=allNative&&pin.page===row.pages&&i===units.length-1;
     const pageSHA=section?await contextualPageDigest(section):null;
     const rect=owner&&Array.isArray(u.boxes)&&u.boxes.length>0&&u.boxes.length<=8&&u.boxes.every(b=>b.noOverlay!==true&&[b.x,b.y,b.w,b.h].every(v=>Number.isFinite(v)&&Math.abs(v)<=16384)&&b.w>0&&b.h>0)?u.boxes.map(b=>[b.x,b.y,b.w,b.h].map(v=>Math.round(v*1000))):null;
     const neighbors=[prev?.sourceSHA??null,next?.sourceSHA??null],contextCurrent=!!owner&&!!rect&&hex(pageSHA)&&paired(pin.page)&&(!!prev?paired(prev.page):start)&&(!!next?paired(next.page):end);
     const liveReviewSHA=profileCurrent&&contextCurrent?sha(JSON.stringify([knownFo33Profile+':document-'+row.sha256,row.sha256,pin.page,0,pin.sourceSHA,pin.expectedTargetSHA,pageSHA,rect,neighbors])):null;
     const boxesSHA=rect?sha(JSON.stringify(rect)):null,historicalBindingMatches=profileCurrent&&contextCurrent&&pageSHA===pin.historicalPageSHA&&boxesSHA===pin.historicalBoxesSHA&&neighbors.every((v,k)=>v===pin.historicalNeighbors[k])&&liveReviewSHA===pin.historicalReviewSHA;
     const shown=previewPages.find(q=>q.page===pin.page),observed=shown?.rows?.filter(r=>r.kind==='body'&&r.sourceSHA===pin.sourceSHA&&r.ordinal===pin.ordinal)??[],observedTargetSHA=observed.length===1&&hex(observed[0].targetSHA)?observed[0].targetSHA:null,sourceAnchorSHA=observed.length===1&&hex(observed[0].sourceAnchorSHA)?observed[0].sourceAnchorSHA:null;
     const currentPin=currentPins[pin.page];
     const currentReviewMatches=profileCurrent&&contextCurrent&&pageSHA===currentPin.pageSHA&&liveReviewSHA===currentPin.reviewSHA;
     const seedMatches=seed.filter(r=>r.edition===row.sha256&&r.page===pin.page&&r.scope==='fab:document-'+row.sha256&&r.unitSha===pin.sourceSHA&&r.targetSha===pin.expectedTargetSHA&&r.pageSha===pageSHA&&r.reviewSha===currentPin.reviewSHA&&sha(r.translation)===r.targetSha);
     const seedProof=seedDoc&&currentReviewMatches&&seedMatches.length===1?await verifyReviewedContextualSeedPageBindings(seedMatches,{doc:seedDoc,section,ordinals:[i]}):null;
     const seedBindingCurrent=seedProof?.size===1&&seedProof.get(u)===seedMatches[0];
     const staleSeed=seedBindingCurrent?{...seedMatches[0],pageSha:pin.historicalPageSHA,reviewSha:pin.historicalReviewSHA}:null;
     const staleProof=staleSeed?await verifyReviewedContextualSeedPageBindings([staleSeed],{doc:seedDoc,section,ordinals:[i]}):null;
     const staleSeedRejected=!!staleProof&&staleProof.size===0&&!historicalBindingMatches;
     const targetCurrent=!!seedBindingCurrent&&staleSeedRejected&&!!sourceAnchorSHA&&shown?.bodyPaired===true&&shown.observedPairIdentityComplete===true&&observedTargetSHA===pin.expectedTargetSHA;
     const stored=history.status==='current-history-readback'?associationAfter?.pages?.find(p=>p.page===pin.page&&p.edition===row.sha256)?.rows?.[i]:null;
     const states=['verified-current-relation','existing-reviewed-context','target-reproof-held','review-required','source-only','untranslated','not-verified'];
     const historyState=stored?.ordinal===i&&stored.sourceSHA===pin.sourceSHA&&stored.targetSHA===observedTargetSHA&&stored.storedTargetSHA===observedTargetSHA&&states.includes(stored.state)?stored.state:null;
     const frameProof=shown?.frame?.adaptive,placementCurrent=targetCurrent&&!!frameProof&&validateAdaptivePreviewPlacement(frameProof,{sourceSha:row.sha256},shown)&&frameProof.rows.some(r=>r.ordinal===i&&r.sourceSha===pin.sourceSHA&&r.targetSha===pin.expectedTargetSHA);
     const placedOwner=placementCurrent?frameProof.rows.find(r=>r.ordinal===i&&r.sourceSha===pin.sourceSHA&&r.targetSha===pin.expectedTargetSHA):null;
     const residuals=previewFrames.get(pin.page)?.visual?.rows??[];
     const exactUnchangedEnglish=residuals.filter(r=>r.kind==='independent-visible-unchanged-english'&&r.sourceSha===pin.sourceSHA).length;
     const visualCurrent=!!shown&&previewIndependentVisualObserved(shown);
     const firstOwnerRefusal=!profileCurrent?'profile-held':!contextCurrent?'native-source-context-held':!currentReviewMatches?'current-review-pin-held':!seedBindingCurrent?'current-reviewed-binding-held':!staleSeedRejected?'stale-page-negative-held':!targetCurrent?'actual-target-association-held':!placementCurrent?'actual-owner-mounted-placement-held':!visualCurrent?'independent-optical-frame-held':exactUnchangedEnglish?'actual-exact-english-residue':'independent-owner-protection-not-proven';
     return {...pin,currentPin,currentReviewMatches:!!currentReviewMatches,seedBindingCurrent:!!seedBindingCurrent,staleSeedRejected:!!staleSeedRejected,sourceBoxCount:rect?.length??null,placedOwner,visualCurrent,exactUnchangedEnglish,firstOwnerRefusal,actualSourceSHA:actualOwner?.sourceSHA??null,contextualPageSHA:hex(pageSHA)?pageSHA:null,ownerGeometrySHA:owner?.geometrySHA??null,ownerCurrent:!!owner,contextCurrent:!!contextCurrent,previous:prev,next,documentStart:!!start,documentEnd:!!end,boxesSHA,quantizedBoxes:rect,liveReviewSHA,historicalBindingMatches:!!historicalBindingMatches,sourceAnchorSHA,observedCurrentSource:observed.length===1,observedTargetSHA,targetCurrent:!!targetCurrent,historyState,privateOwnerPlacementCurrent:!!placementCurrent,independentPhysicalAcceptance:false,independentProtectedExteriorVerified:false,associationApproved:false,physicalAccepted:false};
    }));
    knownFo16SourceContext={schema:'known-fo16-current-source-context-v1',runtimeProfile:['fab','litho'].includes(knownFo33Profile)?knownFo33Profile:null,independentProfile:['fab','litho'].includes(independentProfile)?independentProfile:null,profileCurrent:!!profileCurrent,allNative:!!allNative,owners,associationApproved:false,physicalAccepted:false};
   }
   const requestedPreviewPages=decodeHeldRetry?fixedDecodeHeldPreviewPages(manifest,shard,row,decodeDoc):remainingRetry?fixedRemainingPreviewPages(manifest,shard,row):currentAffectedDiagnostic?[...materialRequested]:null;
   const requestedObservationsComplete=(remainingRetry||decodeHeldRetry||currentAffectedDiagnostic)&&stage==='preview-observed'&&outward===0&&requestedPreviewPages.every(n=>previewPages.filter(p=>p.page===n&&p.frame.schema==='actual-current-preview-canvas-v1'&&p.bodyPaired&&p.observedPairIdentityComplete&&previewIndependentVisualObserved(p)).length===1);
   if(readinessRetry){
    const requestedPreviewPages=[...readinessPages].sort((a,b)=>a-b);
    const compact=previewPages.map(p=>projectReadinessPage({page:p.page,frame:p.frame,bodyPaired:p.bodyPaired,identityComplete:p.observedPairIdentityComplete,visualObserved:previewIndependentVisualObserved(p),nativeSourceVisual:p.visualStatus==='independent-native-source-and-ocr-target-raster-observed',early:readinessEarly.has(p.page),attempt:readinessAttempts.get(p.page),outward,pageErrors:readinessP1?readinessErrors:0}));
    const requestedObservationsComplete=outward===0&&compact.length===requestedPreviewPages.length&&requestedPreviewPages.every(n=>compact.filter(p=>p.page===n&&p.fullyObserved).length===1);
    receipts.push({schema:'actual-current-readiness-page-observation-v1',id:row.id,sourceSha:row.sha256,packageSha,pages:row.pages,stage,failureReason,requestedPreviewPages,previewPages:compact,requestedObservationsComplete,observationsComplete:!readinessFive&&!readinessP1&&requestedObservationsComplete,associationTerminalCurrent:association!==null,finalDomObserved:readinessTerminalBody,finalBodyPages:readinessTerminalBody?Object.keys(body).length:null,...(readinessP1?{uiPhases:readinessReadUiPhases?.()??[],lastCurrentStage:readinessLastStage,selectedFigureTiming:readinessReadUiPhases?.figureTiming?.()??readinessFigureTiming,localModelRequestCounts:typedModelRequestObservation(observation?.localModelRequests),localModelPhaseCounts:readinessReadUiPhases?.modelPhases?.()??[],pageErrors:readinessErrors}:{}),outward,modelRequests,saveVerified:false,wholeDocumentSemanticAcceptance:false});
    console.log(JSON.stringify({id:row.id,stage,pagesObserved:compact.filter(p=>p.fullyObserved).length,earlyBodyObserved:compact.filter(p=>p.earlyBodyCurrent).length,expectedPages:row.pages,outward,modelRequests,saveVerified:false}));continue;
   }
   receipts.push({...((currentP1Diagnostic&&readyId==='foamtec-33')?{knownFo33SourceContext}:{}),...((currentP1Diagnostic&&readyId==='foamtec-14')?{knownFo14SourceContext}:{}),...((currentP1Diagnostic&&readyId==='foamtec-16')?{knownFo16SourceContext}:{}),...((remainingRetry||decodeHeldRetry||currentAffectedDiagnostic)?{requestedPreviewPages,requestedObservationsComplete}:{}),...(fo11Complete?{fo11IndependentCompleteAcceptance:fo11Acceptance}:{}),...((knownOnline||knownMaterial)?{authorizedPublicLookups:novelPublicLookups,firstAppError,localModelBatchObservation,knownPreviewUiState,knownSettlement,knownSettlements,knownBaseFrames,knownPagePaints:knownPagePaints?.()??[],knownFirstPaint:readinessReadUiPhases?.firstPaint?.()??null,knownUiPhases:readinessReadUiPhases?.()??[],knownModelPhases:readinessReadUiPhases?.modelPhases?.()??[],knownFigureTiming:readinessReadUiPhases?.figureTiming?.()??null,knownPageErrors:readinessErrors}:{}),...(novelCurrent?{novelContextual:projectNovelContextualEvidence({terminal:novelContextTerminal,current:novelContextAfter,before:associationBefore,after:associationAfter,pages:previewPages}),ordinaryControls:novelControls,novelReviewPack:observation?.reviewedPack??'unknown',...(novelWsu?{authorizedPublicLookups:novelPublicLookups,firstAppError,bodyFailureEvidence,localModelPhaseCounts:novelModelPhases,localModelRequestCounts:novelModelPhases.at(-1)?.counts??typedModelRequestObservation(observation?.localModelRequests)}:{})}:{}),schema:'actual-current-document-preview-v1',mode:previewMode,id:row.id,sourceSha:row.sha256,packageSha,pages:row.pages,stage,failureReason,observationsComplete,outward,previewPages,association,currentHistoryAssociation:projectCurrentPreviewHistoryAssociation({edition:row.sha256,terminal:associationTerminal,after:associationAfter,pages:previewPages}),currentContextualEvidence:projectNovelContextualEvidence({terminal:novelContextTerminal,current:novelContextAfter,before:associationBefore,after:associationAfter,pages:previewPages}),associationObservation:associationBefore&&associationAfter&&associationTerminal?{beforeSHA:sha(JSON.stringify(associationBefore)),afterSHA:sha(JSON.stringify(associationAfter)),beforeMemory:associationBefore.memoryRows.length,afterMemory:associationAfter.memoryRows.length,terminal:associationTerminal}:null,nativeParagraphs,nativeLogical,previewMainRelations,modelRequests,progressSnapshots,ocrPipelineTiming,previewPageAttempts,progressivePreview,bodyOnlyPreview,provisionalPreview,saveVerified:false,wholeDocumentSemanticAcceptance:false});
   if(fo11Complete)console.log(JSON.stringify({id:row.id,...fo11Acceptance,saveVerified:false}));
   console.log(JSON.stringify({id:row.id,stage,failureReason,observationsComplete,pagesObserved:previewPages.length,expectedPages:row.pages,outward,modelRequests,saveVerified:false}));
   continue;
  }
  receipts.push(receipt);
  const summary={};for(const p of pages)for(const [k,v] of Object.entries(p.counts??{}))summary[k]=(summary[k]??0)+v;
  console.log(JSON.stringify({id:row.id,stage,failureReason,successful,pagesObserved:pages.length,expectedPages:row.pages,outward,memoryHits:receipt.memoryHits,procedureHits:receipt.procedureHits,modelRequests,visibleResiduals:pages.reduce((n,p)=>n+(p.visibleResiduals?.length??0),0),...summary}));

 }
}finally{await browser?.close();if(server.listening)await new Promise(r=>server.close(r));}
if(previewOnly){
 const targetEvidence=receipts.length===1?(targetedCornell?projectCornellReviewedTarget(receipts[0]):targetedTel?projectTelReviewedTarget(receipts[0]):null):null;
 const ownerOnlyFo16=currentP1Diagnostic&&readyId==='foamtec-16';
 const publishedReceipts=ownerOnlyFo16?receipts.map(r=>({schema:r.schema,id:r.id,sourceSha:r.sourceSha,packageSha:r.packageSha,pages:r.pages,stage:r.stage,failureReason:r.failureReason,requestedPreviewPages:r.requestedPreviewPages,requestedObservationsComplete:r.requestedObservationsComplete,outward:r.outward,knownFo16SourceContext:r.knownFo16SourceContext,previewPages:r.previewPages?.filter(p=>[1,2].includes(p.page)).map(p=>({page:p.page,edition:p.edition,bodyPaired:p.bodyPaired,observedPairIdentityComplete:p.observedPairIdentityComplete,visualStatus:p.visualStatus,independentVisualRefusal:p.independentVisualRefusal,independentVisualCounts:p.independentVisualCounts,frame:{schema:p.frame?.schema,stage:p.frame?.stage,route:p.frame?.route,width:p.frame?.width,height:p.frame?.height,originalSHA:p.frame?.originalSHA,targetSHA:p.frame?.targetSHA,changedPixels:p.frame?.changedPixels,privateGenerationCurrent:p.frame?.privateGenerationCurrent,adaptiveTrace:p.frame?.adaptiveTrace},counts:p.counts})),saveVerified:false,wholeDocumentSemanticAcceptance:false})):receipts;
 const content=JSON.stringify({schema:novelWsu?'novel-wsu-cee200-general-dynamic-observation-v1':novelCurrent?'novel-three-roll-general-dynamic-material-observation-v1':fo11Complete?'fo11-general-dynamic-observation-v1':currentReadyDiagnostic?'known-readiness-ocr-current-observation-v1':readinessP1?'cornell-current-page1-preview-observation-v1':readinessFive?'cornell-readiness-held-five-preview-observation-v1':readinessRetry?'fixed51-readiness-held25-preview-observation-v1':decodeHeldRetry?'fixed51-decode-held17-preview-observation-v1':remainingRetry?'fixed51-remaining70-preview-observation-v1':previewTarget===FO15_DECODE_DIAGNOSTIC?'foamtec-15-page1-decode-diagnostic-v1':decodeDiagnostic?'mit-lam-page1-decode-diagnostic-v1':targetedCornell?'cornell-reviewed-preview-observation-v1':targetedTel?'tel-reviewed-preview-observation-v1':'fixed51-preview-observation-v1',...(targeted?{targetEvidence}:{}),mode:previewMode,run,attempt,shard,packageSha,manifestSha:sha(manifestBytes),publicCommit:process.env.PUBLIC_COMMIT,fixtureCheckoutSHA:process.env.FIXTURE_CHECKOUT_SHA,receipts:publishedReceipts,saveVerified:false,wholeDocumentSemanticAcceptance:false});
 const output=path.join(directory,'preview-receipt.json');await writeFile(output,content,{flag:'wx',mode:0o600});const actual=await readFile(output);need(sha(actual)===sha(content));await writeFile(path.join(directory,'preview-receipt.sha256'),sha(actual)+'\n',{flag:'wx',mode:0o600});
 await appendFile(process.env.GITHUB_OUTPUT,`preview_receipt_ready=true\npreview_receipt_path=${directory}\n`);
 if(ownerOnlyFo16){const owners=receipts[0]?.knownFo16SourceContext?.owners??[];console.log(JSON.stringify({schema:'fo16-owner-only-current-v2',owners:owners.map(o=>({page:o.page,sourceBoxCount:o.sourceBoxCount,seedBindingCurrent:o.seedBindingCurrent,staleSeedRejected:o.staleSeedRejected,targetCurrent:o.targetCurrent,privateOwnerPlacementCurrent:o.privateOwnerPlacementCurrent,visualCurrent:o.visualCurrent,firstOwnerRefusal:o.firstOwnerRefusal})),saveVerified:false}));if(owners.length!==2||!owners.every(o=>o.targetCurrent&&o.privateOwnerPlacementCurrent&&o.visualCurrent)||![1,2].every(n=>owners.some(o=>o.sourceBoxCount===n)))process.exitCode=1;}
 if(targeted)console.log(JSON.stringify({schema:targetedCornell?'cornell-reviewed-preview-target-v1':'tel-reviewed-preview-target-v1',targetEvidence,saveVerified:false,wholeDocumentSemanticAcceptance:false}));
 if(novelCurrent&&!novelWsu)process.exitCode=1; // Historical Three Roll observation only.
 if(novelWsu&&(!receipts.length||receipts.some(r=>r.ordinaryControls?.status!=='observed'||['atlas','text'].includes(r.novelReviewPack))))process.exitCode=1; // Actual control/path outcome only; semantic and Save stay explicitly unapproved.
 if(novelWsu&&process.env.MOZILLA_CANDIDATE==='1'&&receipts.some(r=>r.previewPages?.some(p=>['definiteTextUntranslated','unboundIdenticalEnglish','partialEnglishLeft','noChineseBound','emptyBound','qualityFlag','unboundSource'].some(k=>(p.counts?.[k]??0)>0)||p.visibleResiduals?.length)))process.exitCode=1; // material observed incomplete remains held, never a process-only pass

 if(fo11Complete&&receipts.some(r=>r.fo11IndependentCompleteAcceptance?.status!=='accepted-dynamic-page'))process.exitCode=1;
 if(receipts.some(r=>!((remainingRetry||decodeHeldRetry||readinessRetry||currentAffectedDiagnostic)?r.requestedObservationsComplete:r.observationsComplete)||(readinessRetry?r.associationTerminalCurrent!==true:r.association===null))||targetedCornell&&(targetEvidence?.semanticGroupsCurrent!==true||targetEvidence?.physicalGroupCurrent!==true||targetEvidence?.pagesCurrent!==true)||targetedTel&&(targetEvidence?.captionCurrent!==true||targetEvidence?.pagesCurrent!==true))process.exitCode=1;
}else{
const content=JSON.stringify({schema:4,run,attempt,shard,packageSha,manifestSha:sha(manifestBytes),publicCommit:process.env.PUBLIC_COMMIT,fixtureCheckoutSHA:process.env.FIXTURE_CHECKOUT_SHA,prHeadSHA:process.env.PR_HEAD_SHA??'',prBaseSHA:process.env.PR_BASE_SHA??'',receipts}),output=path.join(directory,'receipt.json');
await writeFile(output,content,{flag:'wx',mode:0o600});const check=await readFile(output);need(sha(check)===sha(content));
await writeFile(path.join(directory,'receipt.sha256'),sha(check)+'\n',{flag:'wx',mode:0o600});
await appendFile(process.env.GITHUB_OUTPUT,`receipt_ready=true\nreceipt_path=${directory}\n`);
if(receipts.some(r=>!r.successful||r.association===null))process.exitCode=1;
}
