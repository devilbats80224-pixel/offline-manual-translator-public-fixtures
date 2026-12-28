// Exact two existing authorized originals; only three selected owner claims.
// Other pages provide whole-document source/profile/lexical context, no output proof.
import {createHash} from 'node:crypto';
import {readFile,realpath,lstat,readdir} from 'node:fs/promises';
import path from 'node:path';
import {getDocument,OPS,VerbosityLevel} from 'pdfjs-dist/legacy/build/pdf.mjs';
import {extractNativePdfPageText} from '../src/native-page-text.mjs';
import {bindNativeItemOwnershipDocument} from '../src/native-item-ownership.mjs';
import {preparePublicReconstructedBodyReading,readPublicReconstructedBodyReading,readReviewedDirectNativeAssociations} from '../src/public-reconstructed-body-reading.mjs';
import {prepareReviewedCompleteNativeAssociations,reviewedNativeCompleteGroupsForPage,reviewedNativeCompleteGroupTarget,translateNativeContinuedParagraph,commitContinuedParagraphReading,currentApprovedCommittedParagraphReading} from '../src/source-semantic-group.mjs';
import {detectDocumentProfile} from '../src/document-profile.mjs';
import {detectAutomaticMemoryScopeForDocument} from '../src/automatic-translation-memory.mjs';
import {parseGlossary} from '../src/core.mjs';
import {defaultTerms} from '../src/glossary.mjs';
import {deriveConsumableTerms,catalogConflict} from '../src/document-consumables.mjs';
import {applyCatalogFacts} from '../src/public-catalog.mjs';
import {reviewedCorpusTerms} from '../src/verified-corpus-terms.mjs';
import {verifiedPublicSource} from '../src/verified-public-query.mjs';
import {resolveScopedLexicalTerms,scopedLexicalConflict} from '../src/scoped-lexical-resolution.mjs';
import {translationIssues} from '../src/translation-quality.mjs';
import {printedNumericInvariant} from '../src/printed-literal-policy.mjs';
const H=v=>createHash('sha256').update(v).digest('hex');
const inputs=[
 {id:'foamtec-13',edition:'fb13fa4bc3db01823fa9c11b8425efb7b217bf77f2fb5c4f4c368acbede93899',bytes:862581,pages:6,selected:[
  {page:5,ordinal:10,source:'21c5a09cdfdf4390f1ef89e4a16e9f17476df39adef2249bb1f42fac1da5252a',target:'f4548cdbf52b8a46360b2fc3bf3dca3edd11cf85cadd532abb7f78ff573d70f9'},
  {page:6,ordinal:5,source:'a38168ee6aae2e0ca2c9bdd400e4f735f0ce3f080892f64e7e384d4e9a313c2c',target:'9373bf7e822797d77389e028ad6610b04e415aa980f0ab66f349ed4ef9d76762'}]},
 {id:'foamtec-07',edition:'47ebfb3224f0748255fbe6187fd5daa26be55b5535c892d8fcaee0adb8b9abef',bytes:5231010,pages:17,selected:[
  {page:7,ordinal:4,source:'2e02b4203e67f3c0cfa04604040abe91fd44ae08811e6347ae6cb6858351837f',target:'7ee5cc93dd52ff45aa44cf5d96c752d519eb924e8f86593401343c74bdba5016'}]}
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
    const direct=readReviewedDirectNativeAssociations(proof,{doc,page:q.page,profile,scope}).filter(r=>r.ordinals.length===1&&r.ordinals[0]===q.ordinal&&r.reading.sourceSHA===q.source&&r.reading.targetSHA===q.target);
    if(direct.length!==1||!direct[0].current()){row.stage='direct-current-source-held';continue;}
    row.sourceCurrent=true;row.stage='current-term-or-quality-held';
    let active=true;const current=()=>active&&doc.sections===sections&&section.units[q.ordinal]===unit&&unit.text===unit.orig&&unit.tr===null;
    const association=prepareReviewedCompleteNativeAssociations(doc,q.page-1,{profile,scope,terms,current,blocked});
    const groups=reviewedNativeCompleteGroupsForPage(doc,q.page-1,association).filter(g=>g.members.length===1&&g.members[0].ordinal===q.ordinal&&g.members[0].page===q.page&&H(g.source)===q.source);
    if(groups.length!==1)continue;
    const group=groups[0],prior=reviewedNativeCompleteGroupTarget(group,doc);
    if(prior?.sourceOnlyDirectAlias!==true||!prior.current()||H(prior.text)!==q.target)continue;
    row.targetCurrent=true;row.stage='whole-reading-held';
    const reading=await translateNativeContinuedParagraph(group,doc,{current,maintenance:true,reviewedTerms:terms,reviewedProfile:profile,reviewedScope:scope,translate:()=>{row.providerCalls++;throw Error('provider forbidden');},accept:t=>H(t)===q.target});
    if(!reading||H(reading.text)!==q.target||translationIssues(unit.text,reading.text,true).length||!printedNumericInvariant(unit.text,reading.text).exact||reading.paintAuthority!==false||reading.automaticMemory!==false||!commitContinuedParagraphReading(reading,doc,current)||!currentApprovedCommittedParagraphReading(reading,doc,q.page)||!current()||row.providerCalls)continue;
    row.semanticCurrent=true;row.stage='whole-reading-current';accepted++;
    // Private current application reading only; no unit.put, no persistence.
    require(unit.tr===null);
   }
  }finally{await task?.destroy().catch(()=>{});}
 }
 stage='closed-result';
 console.log(JSON.stringify({schema:'selected-direct-source-only-proof-v1',selected:3,accepted,rows,physicalVerified:false,saveVerified:false}));
 if(accepted!==3||rows.length!==3)process.exitCode=1;
}catch{console.log(JSON.stringify({schema:'selected-direct-source-only-proof-v1',selected:3,accepted,rows,firstHeldStage:stage,physicalVerified:false,saveVerified:false}));process.exitCode=1;}
