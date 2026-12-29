// Source-only five already reviewed current native p1 owners. No model,
// worker translation, OCR, renderer, output, Save, association or other owner.
import {readFile,writeFile,unlink} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {fileURLToPath} from 'node:url';
import {getDocument,OPS} from 'pdfjs-dist/legacy/build/pdf.mjs';
import {pdfDirectSourceSession} from '../src/pdf-preview-session.mjs';
import {readAdaptiveUploadSourcePage,createAdaptivePreviewSourceSession,closeAdaptivePreviewSourceSession} from '../src/adaptive-preview-source-session.mjs';
import {bindNativeItemOwnershipDocument,captureNativeItemOwnershipRowsForDocument} from '../src/native-item-ownership.mjs';
import {verifyReviewedContextualSeedPageBindings} from '../src/private-contextual-reviewed-batch.mjs';
import {captureOrdinaryDraftNativeOwner} from '../src/ordinary-native-draft-owner.mjs';
import {detectDocumentProfile} from '../src/document-profile.mjs';
import {defaultTerms} from '../src/glossary.mjs';
import {parseGlossary} from '../src/core.mjs';
import {resolveScopedLexicalTerms} from '../src/scoped-lexical-resolution.mjs';
import {deriveConsumableTerms} from '../src/document-consumables.mjs';
import {reviewedCorpusTerms} from '../src/verified-corpus-terms.mjs';
import {maintenanceContext} from '../src/translation-quality.mjs';
import {detectDocumentChamber} from '../src/chamber-context.mjs';
import {cassetteFeedProcedureContext} from '../src/procedure-zh.mjs';
import {automaticRenderingScope,detectAutomaticMemoryScopeForDocument} from '../src/automatic-translation-memory.mjs';
import {verifiedPublicSource} from '../src/verified-public-query.mjs';
const edition='f0d40bf22a3232151c25116b5c7320b775e0e84d4df0f60b9272a90547036c04',git='c8b71aa0dd006a50e13c6dea50f7a5c73ea4d2fd',product='68a8c4b8c74a4140cc755415b038e05eae43d0e9',pageSha='71d4c0cd4c36e73a19ebdc5926834860f899ff16b5d21d554fa1571a0eb3dd7c';
const pins=Object.freeze([
 ['aefbd053fb31c52f1ac9483c5f162d7aa38b05bdb8f0d6f8f66139f5a78a5d77','f3cfdc908af1b2e962a6efa2ac9a8a766d8f33e92b279638b4e44c3ad6989bca'],
 ['db7b53a90420805a94780dbd990d4a3e1ba8a88de64051cbba95db9f0a7a846a','10b5b51c1a4a36cf7a7aff2f4f427764cee7f21470bff49d78eae45d221f2c86'],
 ['cc4c057a35f154f8443a9437600d4756360c373753fc46f1561c42bd3f86090e','129c0ce8871d53fcfe601e9c29ded54e00d782176f3ee002a30243de9fa85da8'],
 ['c341c7fe1027f9487e8019198223ad7af0b9cfe1564d41c7e7c4d139cd0226f3','1338c2d4c9e0eb6f27b869516a11d0d6ecf55d61d9ca311d0b6ad4de7c1aa8e5'],
 ['94c3f1415d2061d05e4cce4d33e43e26a5ad7ebcf6e89acace6e8b84240a629c','3a146d30e34e937e42cd17c908f4cb91a8dffe248f4d7ec061a0f66e46bddbbd']
].map(Object.freeze));
const H=x=>createHash('sha256').update(x).digest('hex'),gitSHA=x=>createHash('sha1').update('blob '+x.length+'\0').update(x).digest('hex');
const codes=/^asp-(?:l[1-5]|m[1-9]|s1|p[1-8]|r[1-9]|u[1-7])[go]-([1-9][0-9]{0,3})-([a-f0-9]{64})$/u;
const finite=new Set(['ordinary-primary-current-target','ordinary-primary-source-style','ordinary-primary-source-session-held','ordinary-primary-source-rebind-held','ordinary-primary-source-protected-inventory-held','ordinary-primary-source-transcript-held','ordinary-primary-source-line-show-missing','ordinary-primary-source-line-show-ambiguous','ordinary-primary-source-line-membership-held','ordinary-primary-source-protected-overlap-held','ordinary-primary-authored-font-boundary','ordinary-primary-authored-font-operator-snapshot-held','ordinary-primary-authored-font-selected-show-state-held','ordinary-primary-authored-font-resource-witness-held','ordinary-primary-authored-font-raw-show-order-held','ordinary-primary-authored-font-selected-show-size-held','ordinary-primary-authored-font-renderer-facts-missing','ordinary-primary-authored-font-resource-face-held','ordinary-primary-authored-font-role-current','ordinary-primary-source-font-role-held','ordinary-primary-source-font-membership-held','ordinary-primary-source-style-semantic-held','qa-owner-source-style-cleared']);
const reasons=new Set(['source-custody-held','seed-custody-held','module-seam-held','native-document-held','native-page-metadata-held','source-profile-held','source-seed-binding-held','current-page-reuse-held','native-owner-held','not-multiline','ordinary-draft-owner-held','source-adapter-held','source-style-cleared','closed-owner-refusal','source-adapter-unexpected-token','source-session-held','unexpected-held']);
const receipt={schema:'fo22-p1-closed-source-diagnostic-v1',product,edition,git,bytes:1322116,documentPages:7,targetPage:1,requested:5,nativeMetadataPages:0,originalOpens:0,retainedPage:false,boundSeeds:0,owners:[],noRender:true,noOCR:true,noModel:true,noSave:true,physicalVerified:false,approvalGranted:false,terminal:'unexpected-held'};
const need=(ok,reason)=>{if(!ok)throw Error(reason);};
const path=new URL('../src/.qa-fo22-source-only.mjs',import.meta.url);
let direct,session;
try{
 const source=new Uint8Array(await readFile(process.argv[2]));need(source.length===1322116&&H(source)===edition&&gitSHA(source)===git&&verifiedPublicSource(edition),'source-custody-held');
 const file=await readFile(new URL('../src/reviewed-public-contextual-seed.json',import.meta.url));need(gitSHA(file)==='aa44ea671fdc632c4b369c411798f39eb8e40052','seed-custody-held');
 const pack=JSON.parse(file),rows=pack.rows.filter(r=>r.edition===edition&&r.page===1);
 need(rows.length===5&&rows.every(r=>r.pageSha===pageSha&&r.scope==='fab:document-'+edition&&pins.some(p=>p[0]===r.unitSha&&p[1]===r.targetSha)&&H(r.translation)===r.targetSha)&&new Set(rows.map(r=>r.unitSha)).size===5,'seed-custody-held');
 // Exact source-only cut after all existing line/style predicates. The
 // candidate's source module remains untouched; stop before clean/omission
 // generation (even a clear style is not placement or Save authority).
 const module=await readFile(new URL('../src/native-ordinary-primary-adaptive-source.mjs',import.meta.url),'utf8');
 const seam='  const selectedItems=[];for(const [i,r] of raw.items.entries())';
 need(module.split(seam).length===2,'module-seam-held');
 const instrumented=module.replace(seam,"  stage('qa-owner-source-style-cleared');return null;\n"+seam);
 await writeFile(path,instrumented,{flag:'wx',mode:0o600});
 const {prepareOrdinaryDraftNativeParagraphAdaptiveSource}=await import(path.href);
 const noOpen=()=>{throw Error('source-session-held');};
 direct=pdfDirectSourceSession({open:noOpen,sourceBytes:source,readEdition:()=>edition,openSource:data=>{
  receipt.originalOpens++;need(receipt.originalOpens===1,'source-custody-held');
  return getDocument({data,disableFontFace:false,fontExtraProperties:true,useSystemFonts:false,standardFontDataUrl:fileURLToPath(new URL('../node_modules/pdfjs-dist/standard_fonts/',import.meta.url)),verbosity:0});
 }});
 await direct.withDocument(async(pdf,directLease)=>{
  need(pdf.numPages===7&&directLease,'native-document-held');
  const sections=[],missing=[];let p1=null;
  for(let p=1;p<=7;p++){
   const x=await readAdaptiveUploadSourcePage({directLease,source,edition,page:p,sections,OPS});
   need(x?.extracted?.section?.p===p,'native-page-metadata-held');
   sections.push(x.extracted.section);if(!x.raw.items.some(q=>q.str?.trim()))missing.push(p);receipt.nativeMetadataPages++;
   if(p===1)p1=x;
  }
  receipt.retainedPage=p1?.retained===true;
  need(receipt.retainedPage,'current-page-reuse-held');
  const doc={sections,fileDigest:edition,scannedPages:missing,nativeSourceItemAt:bindNativeItemOwnershipDocument(sections,edition)},section=sections[0];
  const profile=detectDocumentProfile(sections);need(profile==='fab'&&!missing.includes(1),'source-profile-held');
  const bound=await verifyReviewedContextualSeedPageBindings(rows,{doc,section});receipt.boundSeeds=bound.size;
  need(bound.size===5&&rows.every(r=>[...bound.values()].includes(r)),'source-seed-binding-held');
  const ordinals=[...bound.keys()].map(u=>section.units.indexOf(u)).sort((a,b)=>a-b);
  const owners=captureNativeItemOwnershipRowsForDocument(doc,1,ordinals);
  need(owners,'native-owner-held');
  const terms=resolveScopedLexicalTerms({defaults:parseGlossary(defaultTerms(profile)),current:parseGlossary(defaultTerms(profile)),catalogue:deriveConsumableTerms(sections),reviewed:reviewedCorpusTerms(sections,edition),reviewedAuthoritative:true}).terms;
  const lines=section.units.map(u=>u.orig),body={lines:lines.slice(),result:lines.slice(),unresolved:lines.map(()=>true)};
  const automaticScope=detectAutomaticMemoryScopeForDocument(doc,profile),chamberScope=detectDocumentChamber(sections,profile)?.scope??null,cassetteFeedContext=cassetteFeedProcedureContext(sections,null);
  const firstTwo=sections.slice(0,2).flatMap(s=>s.units.map(u=>u.text)),pageLines=section.units.map(u=>u.text);
  session=createAdaptivePreviewSourceSession({doc,source,page:1,edition,open:noOpen,OPS,directLease,borrowedPage:p1.page});need(session,'source-session-held');
  for(const ordinal of ordinals){
   const u=section.units[ordinal],row=bound.get(u),o=owners.get(ordinal);
   const entry={ordinal:ordinal+1,sourceSHA:row.unitSha,targetSHA:row.targetSha,sourceOwnerCurrent:false,boxCount:Array.isArray(u.boxes)?u.boxes.length:null,terminal:'native-owner-held',stages:[],code:null};
   receipt.owners.push(entry);
   if(!o?.current()||o.owner.sourceSHA!==row.unitSha||H(u.orig)!==row.unitSha)continue;
   entry.sourceOwnerCurrent=true;
   if(u.boxes.length<2){entry.terminal='not-multiline';continue;}
   u.tr=row.translation;body.result[ordinal]=row.translation;body.unresolved[ordinal]=false;
   const context=Object.freeze({nativeAdjacentPageLines:{prev:null,next:{page:2,lines:sections[1].units.map(x=>x.text)}},maintenanceContext:maintenanceContext(pageLines),documentMaintenanceContext:maintenanceContext(firstTwo),chamberScope,cassetteFeedContext,documentScope:automaticRenderingScope(automaticScope),automaticMemoryScope:automaticScope,documentDigest:edition,sourcePage:1,sourceOrdinal:ordinal,nativePageLines:pageLines,nativeDocumentRef:doc,nativeSectionRef:section,nativePageUnits:section.units,nativePageRotation:section.view.rotation,nativePageView:section.view,nativeDocumentLines:firstTwo});
   const current=()=>o.current()===true&&u.tr===row.translation&&body.result[ordinal]===row.translation&&H(u.orig)===row.unitSha&&H(u.tr)===row.targetSha;
   const ordinaryDraftOwner=captureOrdinaryDraftNativeOwner({doc,section,body,ordinal,terms,context,current});
   if(!ordinaryDraftOwner){entry.terminal='ordinary-draft-owner-held';continue;}
   entry.terminal='source-adapter-held';
   const token=await prepareOrdinaryDraftNativeParagraphAdaptiveSource({doc,section,ordinal,source,open:noOpen,OPS,terms,context,current,committedTarget:row.translation,ordinaryDraftOwner,sourceSession:session,onStage:s=>{
    if(finite.has(s)&&entry.stages.length<40)entry.stages.push(s);
    const m=typeof s==='string'&&codes.exec(s);
    if(m&&Number(m[1])===ordinal+1&&m[2]===row.unitSha&&s.includes('o-')&&entry.code===null)entry.code=s;
   }});
   if(token){entry.terminal='source-adapter-unexpected-token';throw Error('source-adapter-unexpected-token');}
   if(entry.code)entry.terminal='closed-owner-refusal';
   else if(entry.stages.includes('qa-owner-source-style-cleared'))entry.terminal='source-style-cleared';
  }
  receipt.terminal='source-only-complete';
 });
}catch(e){receipt.terminal=reasons.has(e?.message)?e.message:'unexpected-held';}
finally{await closeAdaptivePreviewSourceSession(session);await direct?.close();await unlink(path).catch(()=>{});}
console.log(JSON.stringify(receipt));
if(receipt.terminal!=='source-only-complete'||receipt.originalOpens!==1||receipt.nativeMetadataPages!==7||receipt.boundSeeds!==5||receipt.owners.length!==5||receipt.owners.some(o=>o.terminal==='source-adapter-unexpected-token'))process.exitCode=1;
