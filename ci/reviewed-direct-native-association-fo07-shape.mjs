// One existing authorized original; only Fo07 p7o5 selected.
// Other pages provide whole-document source/profile/lexical context, no output proof.
import {createHash} from 'node:crypto';
import {readFile,realpath,lstat,readdir} from 'node:fs/promises';
import path from 'node:path';
import {getDocument,OPS,VerbosityLevel} from 'pdfjs-dist/legacy/build/pdf.mjs';
import {extractNativePdfPageText} from '../src/native-page-text.mjs';
import {bindNativeItemOwnershipDocument,nativeItemOwnershipForPage,nativeOwnedLineIndicesForPage} from '../src/native-item-ownership.mjs';
import {preparePublicReconstructedBodyReading,readPublicReconstructedBodyReading,readReviewedDirectNativeAssociations} from '../src/public-reconstructed-body-reading.mjs';
import {compatibleReviewedParagraphTerms,screenReviewedSingleMemberMainRole,prepareReviewedCompleteNativeAssociations,reviewedNativeCompleteGroupsForPage,reviewedNativeCompleteGroupTarget,translateNativeContinuedParagraph,commitContinuedParagraphReading,currentApprovedCommittedParagraphReading} from '../src/source-semantic-group.mjs';
import {detectDocumentProfile} from '../src/document-profile.mjs';
import {detectAutomaticMemoryScopeForDocument} from '../src/automatic-translation-memory.mjs';
import {parseGlossary} from '../src/core.mjs';
import {defaultTerms} from '../src/glossary.mjs';
import {deriveConsumableTerms,catalogConflict} from '../src/document-consumables.mjs';
import {applyCatalogFacts} from '../src/public-catalog.mjs';
import {reviewedCorpusTerms} from '../src/verified-corpus-terms.mjs';
import {verifiedPublicSource} from '../src/verified-public-query.mjs';
import {resolveScopedLexicalTerms,scopedLexicalConflict} from '../src/scoped-lexical-resolution.mjs';
import {captureAutomaticSourceGraph} from '../src/automatic-translation-memory.mjs';
import catalog from '../src/public-reconstructed-body-catalog.json' with {type:'json'};
import {admitsDomainSentence} from '../src/domain-candidate-admission.mjs';
import {acceptsApprovedBrandText} from '../src/approved-consumable-brands.mjs';
import {acceptsApprovedEtchText} from '../src/etch-equipment-terms.mjs';
import {conditionScreen,exactBrandOrder} from '../src/whole-source-operational-screen.mjs';
import {translationIssues} from '../src/translation-quality.mjs';
import {printedNumericInvariant} from '../src/printed-literal-policy.mjs';
const H=v=>createHash('sha256').update(v).digest('hex');
const inputs=[
 {id:'foamtec-07',edition:'47ebfb3224f0748255fbe6187fd5daa26be55b5535c892d8fcaee0adb8b9abef',bytes:5231010,pages:17,selected:[
  {page:7,ordinal:4,source:'2e02b4203e67f3c0cfa04604040abe91fd44ae08811e6347ae6cb6858351837f',target:'3cafff0c4eeedf2fe461721799b3f67bdacbff07c073170c92c2ed984f059393'}]}
];
const fail=()=>{throw Error('closed selection held');};
const require=(x)=>{if(!x)fail();};
let accepted=0,rows=[];
let stage='manifest';
try{
 const root=await realpath(process.argv[2]),manifest=await readFile(path.join(root,'manifest.json'));
 require(H(manifest)==='18712042fed9d8f5d6cf903f365b2892f6be934f14910747b55de0e0e0e498a5');
 const registry=JSON.parse(manifest).rows,dir=await realpath(path.join(root,'fixtures'));
 require(JSON.stringify((await readdir(dir)).sort())===JSON.stringify(inputs.map(d=>d.id+'.pdf').sort()));
 for(const d of inputs){
  let task;stage='source-identity';
  try{
   const entry=registry.filter(r=>r.id===d.id);require(entry.length===1&&entry[0].sha256===d.edition&&entry[0].bytes===d.bytes&&entry[0].pages===d.pages);
   const file=path.join(dir,d.id+'.pdf'),st=await lstat(file);require(st.isFile()&&!st.isSymbolicLink()&&await realpath(file)===file&&st.size===d.bytes);
   const source=await readFile(file);require(H(source)===d.edition);
   stage='native-graph';
   task=getDocument({data:new Uint8Array(source),isEvalSupported:false,disableFontFace:true,useSystemFonts:false,verbosity:VerbosityLevel.ERRORS});
   const pdf=await task.promise;require(pdf.numPages===d.pages);
   const sections=[],selectedRaw=new Map(),scannedPages=[];
   for(let p=1;p<=d.pages;p++){
    const pg=await pdf.getPage(p);
    try{
     const raw=await pg.getTextContent();
     const result=await extractNativePdfPageText({pg,raw,view:pg.getViewport({scale:1}),p,OPS});
     require(result?.section);sections.push(result.section);
     if(!raw.items.some(x=>x.str?.trim()))scannedPages.push(p);
     if(d.selected.some(r=>r.page===p))selectedRaw.set(p,result.operatorList?{raw,operatorList:result.operatorList}:{raw});
    }finally{pg.cleanup();}
   }
   const proofs=new Map();
   const doc={fileDigest:d.edition,sections,scannedPages,renderComparison(){throw Error('source-only');},nativeSourceItemAt:bindNativeItemOwnershipDocument(sections,d.edition),publicReconstructedBodyReadingAt:p=>readPublicReconstructedBodyReading(proofs.get(p))};
   const profile=detectDocumentProfile(sections),scope=detectAutomaticMemoryScopeForDocument(doc,profile);
   const catalogue=applyCatalogFacts(deriveConsumableTerms(sections),sections,[]),defaults=parseGlossary(defaultTerms(profile)),resolution=resolveScopedLexicalTerms({defaults,current:defaults,catalogue,reviewed:reviewedCorpusTerms(sections,d.edition),reviewedAuthoritative:!!verifiedPublicSource(d.edition)}),terms=resolution.terms;
   const blocked=source=>Boolean(catalogConflict(source,catalogue)??scopedLexicalConflict(source,resolution));
   for(const q of d.selected){
    const row={id:d.id,page:q.page,ordinal:q.ordinal+1,stage:'source-owner-held',sourceCurrent:false,targetCurrent:false,semanticCurrent:false,paintAuthority:false,automaticStore:false,providerCalls:0};
    rows.push(row);
    stage='selected-owner';const section=sections[q.page-1],unit=section?.units[q.ordinal],selected=selectedRaw.get(q.page);
    if(!unit||!selected||H(unit.text)!==q.source||unit.orig!==unit.text)continue;
    const token=await preparePublicReconstructedBodyReading({source:new Uint8Array(source),edition:d.edition,pageCount:d.pages,section,sections,...selected,OPS});
    if(!token){row.stage='catalogue-source-held';continue;}
    proofs.set(q.page,token);const proof=doc.publicReconstructedBodyReadingAt(q.page);
    if(!proof){row.stage='catalogue-source-held';continue;}
    const entry=catalog.find(x=>x.edition===d.edition&&x.page===q.page),pin=entry?.reviewedDirectNativeAliases?.[0],prior=proof.readings.find(r=>r.sourceSHA===q.source&&r.targetSHA===q.target);
    require(prior&&pin&&H(prior.target)===q.target&&prior.source===unit.text);
    const owner=nativeItemOwnershipForPage(section)?.rows[q.ordinal],indices=nativeOwnedLineIndicesForPage(section,q.ordinal,selected.raw);
    const sourceCurrent=owner?.role==='native-extraction-source-items-only'&&owner.sourceSHA===q.source&&Array.isArray(indices)&&JSON.stringify(indices.flat())===JSON.stringify(owner.indices);
    const contextCurrent=H(section.units[q.ordinal-1].text)===pin.previousSHA&&H(section.units[q.ordinal+1].text)===pin.nextSHA&&section.units.filter(u=>u.text===unit.text).length===1;
    const graph=captureAutomaticSourceGraph(doc,scope),scopeCurrent=!!scope&&graph?.()===true;
    const checks=t=>({numeric:printedNumericInvariant(unit.text,t).exact,quality:translationIssues(unit.text,t,true).length===0,domain:admitsDomainSentence(unit.text,t),brand:acceptsApprovedBrandText(unit.text,t),etch:acceptsApprovedEtchText(unit.text,t),condition:conditionScreen(unit.text,t),brandOrder:exactBrandOrder(unit.text,t)});
    row.sourceCurrent=sourceCurrent;row.contextCurrent=contextCurrent;row.scopeCurrent=scopeCurrent;
    require(sourceCurrent&&contextCurrent&&scopeCurrent);
    // Closed vocabulary: report structural classes, not source text,
    // unknown token values, arbitrary hashes or geometry. The exact
    // immutable source and native owner already independently matched.
    const v=unit.text,head=v.match(/^(?:o |[•*]+ *)?/u)?.[0]??'',lex=v.slice(head.length);
    const n=lex.search(/\b(?:DO NOT|DON'T|NEVER|MUST NOT)\b/iu),left=n<0?lex:lex.slice(0,n).trim(),right=n<0?'':lex.slice(n);
    const expectedFirst=/^Concentrate on scrubbing only the (?:top|upper) portion of (?:the )?chamber walls? \(the areas? above (?:the )?heater\)$/iu;
    const expectedLast=/^DO NOT ALLOW (?:THE )?DI WATER TO (?:RUN|FLOW) BELOW (?:THE )?HEATER$/iu;
    const dropEnd=t=>t.replace(/[ \t.!;:*•]+$/u,'').trim();
    const noMarkup=t=>t.replace(/[•*]/gu,'').replace(/\s+/gu,' ').trim();
    const simpleLeft=dropEnd(left),simpleRight=dropEnd(right);
    row.stage='closed-shape-current';
    row.shape={
      prefix:head===''?'none':head==='o '?'open-circle':'marker',
      oneProhibition:(v.match(/\b(?:DO NOT|DON'T|NEVER|MUST NOT)\b/giu)??[]).length===1,
      firstAction:/^Concentrate on scrubbing only\b/iu.test(lex),
      firstUpperPortion:/\b(?:top|upper) portion\b/iu.test(left),
      firstChamberWalls:/\bchamber walls?\b/iu.test(left),
      firstAboveHeater:/\babove (?:the )?heater\b/iu.test(left),
      firstParenthetical:/\([^()]*\babove (?:the )?heater\b[^()]*\)/iu.test(left),
      firstKnownExact:expectedFirst.test(simpleLeft),
      firstKnownWithoutMarkers:expectedFirst.test(noMarkup(simpleLeft)),
      secondExplicitAllow:/^DO NOT ALLOW\b/iu.test(right),
      secondDiWater:/\bDI WATER\b/iu.test(right),
      secondRunOrFlow:/\b(?:RUN|FLOW)\b/iu.test(right),
      secondBelowHeater:/\bBELOW (?:THE )?HEATER\b/iu.test(right),
      secondKnownExact:expectedLast.test(simpleRight),
      secondKnownWithoutMarkers:expectedLast.test(noMarkup(simpleRight)),
      separator:left.endsWith(')')?'closed-parenthesis':/[.!;:]$/u.test(left)?'punctuation':/[•*]$/u.test(left)?'marker':'other',
      terminal:/[•*]$/u.test(v)?'marker':/[.!?]$/u.test(v)?'punctuation':'other',
      compoundKnownWithoutMarkers:expectedFirst.test(noMarkup(simpleLeft))&&expectedLast.test(noMarkup(simpleRight)),
      currentCompound:screenReviewedSingleMemberMainRole(v,prior.target,'closed-restricted-cleaning-prohibition-v1')
    };
    row.globalTermCompatible=compatibleReviewedParagraphTerms(terms,profile,v);
    accepted++;

   }
  }finally{await task?.destroy().catch(()=>{});}
 }
 stage='closed-result';
 console.log(JSON.stringify({schema:'selected-direct-source-only-shape-v1',selected:1,diagnosed:accepted,rows,physicalVerified:false,saveVerified:false}));
 if(accepted!==1||rows.length!==1)process.exitCode=1;
}catch{console.log(JSON.stringify({schema:'selected-direct-source-only-shape-v1',selected:1,diagnosed:accepted,rows,firstHeldStage:stage,physicalVerified:false,saveVerified:false}));process.exitCode=1;}
