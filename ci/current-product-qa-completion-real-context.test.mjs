// Run only beside the exact pinned public product sources in the existing
// package regression job. Reuse their existing reviewed reader fixture
// (controlled context, not a claimed fresh PDF extraction). No source text
// is copied into this fixture, persisted, or included in assertions/logs.
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {pathToFileURL,fileURLToPath} from 'node:url';
import path from 'node:path';
import {independentAssociationReproof} from './current-product-qa-association-context.mjs';
const H=x=>createHash('sha256').update(x).digest('hex'),hash=x=>H(JSON.stringify(x));
const root=process.env.PAPERFLOW_TEST_PRODUCT_ROOT??fileURLToPath(new URL('..',import.meta.url));
test('actual pinned publisher previous-page reader is reached by completion source reproof; wrong key/adjacent edition cannot recover',async()=>{
 const raw=await readFile(path.join(root,'test','publisher-cross-page-relations.test.mjs'),'utf8'),a=raw.indexOf("const digest="),b=raw.indexOf("const no=",a);
 assert.ok(a>=0&&b>a&&b-a<4096,'exact existing fixture declarations');
 // This exact product fixture is already executable reviewed test source.
 // Use its bounded declaration block, not a different edition or copied text.
 const {digest,second,page6,page7}=new Function(raw.slice(a,b)+'return {digest,second,page6,page7};')();
 const reader=(await import(pathToFileURL(path.join(root,'src','publisher-cross-page-relations.mjs')).href)).readPublisherCrossPage;
 const wanted=reader(second,page7,{documentDigest:digest,sourcePage:7,nativeAdjacentPageLines:{prev:{page:6,lines:page6}}});
 assert.ok(typeof wanted==='string');
 assert.equal(reader(second,page7,{documentDigest:digest,sourcePage:7,nativeAdjacentPageLines:{previous:{page:6,lines:page6}}}),null);
 const all=[...Array.from({length:5},(_,i)=>['Controlled fixture page '+(i+1)]),page6,page7],body={},pages=[],witnesses=[],sourcePages=[];
 for(let i=0;i<all.length;i++){
  const lines=all[i],geometry=JSON.stringify([[0,0,600,800],0]),items=lines.map((text,j)=>({text,x:10,y:700-j*20,w:80,h:12,upright:true}));
  const nativeWitness=(j)=>({start:j,end:j,itemsSha:hash([items[j]]),boxes:[[items[j].x,items[j].y,items[j].w,items[j].h]]});
  witnesses.push(lines.map((_,j)=>({ordinal:j+1,nativeWitness:nativeWitness(j)})));sourcePages.push({geometry,items});
  body[i+1]={source:lines.slice(),target:lines.slice()};
  pages.push({page:i+1,sourceNativeSHA:hash(items),sourceGeometrySHA:H(geometry),bodyPaired:true,omittedRows:0,observedPairIdentityComplete:true,rows:lines.map((s,j)=>({kind:'body',ordinal:j+1,sourceSHA:H(s),targetSHA:H(s),sourceAnchorSHA:hash(nativeWitness(j))}))});
 }
 const exactNativeSpan=(items,text)=>{
  const hit=items.flatMap((x,i)=>x.text===text?[i]:[]);if(hit.length!==1)return null;
  const j=hit[0],v=items[j];return {start:j,end:j,itemsSha:hash([v]),boxes:[[v.x,v.y,v.w,v.h]]};
 };
 let readerCalls=0,blocked=0;
 const args={edition:digest,pages,sourcePages,body,witnesses,snapshot:{preset:'auto',terms:'default-auto',publicAuto:false,memoryEnabled:true},readers:{exactNativeSpan,
  defaultTerms:p=>'default-'+p,detectAutomaticMemoryScope:()=> 'fab:controlled',detectDocumentProfile:()=> 'fab',deriveConsumableTerms:()=>new Map(),applyCatalogFacts:m=>Object.assign(m,{conflicts:new Set()}),applyCorroboratedPublicTerms:()=>new Map(),parseGlossary:s=>new Map([['term',s]]),reviewedCorpusTerms:()=>new Map(),verifiedPublicSource:()=>true,resolveScopedLexicalTerms:({current})=>({terms:current,conflicts:new Set(),userKeys:new Set()}),identifyReviewedPdf:async()=>null,normalizeSourcePage:p=>p,detectDocumentChamber:()=>null,cassetteFeedProcedureContext:()=>null,maintenanceContext:()=>true,automaticReuseSourceEligible:()=>true,
  renderText:async(s,terms,provider,ctx)=>{readerCalls++;const text=reader(s,ctx.nativePageLines,ctx);if(text===null){blocked++;return provider(s);}return {text,verifiedProcedure:true};},
  verifySavedProcedure:async(s,t,terms,ctx)=>reader(s,ctx.nativePageLines,ctx)===t,translationIssues:()=>[],printedNumericInvariant:()=>({exact:true,rawOrderMatch:true}),admitsDomainSentence:()=>true}};
 const result=await independentAssociationReproof(args),ordinal=page7.indexOf(second)+1;
 const good=await result.resolveResidual(second,second,7,ordinal);
 assert.equal(good.state,'existing-approved-reading-available');assert.equal(good.candidateTargetSHA,H(wanted));assert.equal(good.attempts,0);assert.equal(readerCalls,1);assert.equal(blocked,0);
 const foreign=await independentAssociationReproof({...args,edition:'0'.repeat(64)});
 const refused=await foreign.resolveResidual(second,second,7,ordinal);assert.equal(refused.state,'deterministic-held');assert.equal(refused.candidateTargetSHA,null);assert.equal(blocked,1);
});
