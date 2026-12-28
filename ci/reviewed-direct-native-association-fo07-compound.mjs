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
    // Exact prior target reconstructed only as a one-term inverse, then its
    // already approved historical digest independently checked. No other word
    // may differ and the old genuine source/target must still be domain RED.
    const changed=prior.target.split('腔室壁');require(changed.length===2);
    const historical=changed.join('Chamber 壁');
    require(H(historical)==='7ee5cc93dd52ff45aa44cf5d96c752d519eb924e8f86593401343c74bdba5016');
    const old=checks(historical),canonical=checks(prior.target);
    row.sourceCurrent=sourceCurrent;row.contextCurrent=contextCurrent;row.scopeCurrent=scopeCurrent;row.lexicalBlocked=blocked(unit.text);
    row.old=old;row.canonical=canonical;row.stage='canonical-quality-held';
    if(!sourceCurrent||!contextCurrent||!scopeCurrent||row.lexicalBlocked||old.domain!==false||Object.entries(old).some(([k,v])=>k!=='domain'&&v!==true)||!Object.values(canonical).every(v=>v===true))continue;
    const direct=readReviewedDirectNativeAssociations(proof,{doc,page:q.page,profile,scope}).filter(r=>r.ordinals.length===1&&r.ordinals[0]===q.ordinal&&r.reading.sourceSHA===q.source&&r.reading.targetSHA===q.target);
    row.stage='direct-current-source-held';if(direct.length!==1||!direct[0].current())continue;
    row.stage='current-term-or-quality-held';row.closedCompound=screenReviewedSingleMemberMainRole(unit.text,prior.target,'closed-restricted-cleaning-prohibition-v1');row.globalTermCompatible=compatibleReviewedParagraphTerms(terms,profile,unit.text);if(!row.closedCompound||!row.globalTermCompatible)continue;const current=()=>doc.sections===sections&&section.units[q.ordinal]===unit&&unit.text===unit.orig&&unit.tr===null;
    const association=prepareReviewedCompleteNativeAssociations(doc,q.page-1,{profile,scope,terms,current,blocked});
    const groups=reviewedNativeCompleteGroupsForPage(doc,q.page-1,association).filter(g=>g.members.length===1&&g.members[0].ordinal===q.ordinal&&g.members[0].page===q.page&&H(g.source)===q.source);
    if(groups.length!==1)continue;
    const group=groups[0],resolved=reviewedNativeCompleteGroupTarget(group,doc);
    if(resolved?.sourceOnlyDirectAlias!==true||resolved.singleMemberMainRole!=='closed-restricted-cleaning-prohibition-v1'||!resolved.current()||H(resolved.text)!==q.target)continue;
    row.targetCurrent=true;row.stage='whole-reading-held';
    const reading=await translateNativeContinuedParagraph(group,doc,{current,maintenance:true,reviewedTerms:terms,reviewedProfile:profile,reviewedScope:scope,translate:()=>{row.providerCalls++;throw Error('provider forbidden');},accept:t=>H(t)===q.target});
    if(!reading||H(reading.text)!==q.target||translationIssues(unit.text,reading.text,true).length||!printedNumericInvariant(unit.text,reading.text).exact||reading.paintAuthority!==false||reading.automaticMemory!==false||!commitContinuedParagraphReading(reading,doc,current)||!currentApprovedCommittedParagraphReading(reading,doc,q.page)||!current()||row.providerCalls)continue;
    row.semanticCurrent=true;row.stage='whole-reading-current';accepted++;
    require(unit.tr===null);
   }
  }finally{await task?.destroy().catch(()=>{});}
 }
 stage='closed-result';
 console.log(JSON.stringify({schema:'selected-direct-source-only-compound-v1',selected:1,accepted,rows,physicalVerified:false,saveVerified:false}));
 if(accepted!==1||rows.length!==1)process.exitCode=1;
}catch{console.log(JSON.stringify({schema:'selected-direct-source-only-compound-v1',selected:1,accepted,rows,firstHeldStage:stage,physicalVerified:false,saveVerified:false}));process.exitCode=1;}
