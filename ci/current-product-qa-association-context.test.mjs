import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {independentNativeAssociationPages,independentAssociationReproof} from './current-product-qa-association-context.mjs';
import {readAssociationStores} from './current-product-qa-association.mjs';
const H=x=>createHash('sha256').update(x).digest('hex'),hash=x=>H(JSON.stringify(x));
const make=()=>{
 const edition=H('invented edition'),texts=['Named equipment header','Verified operation with native context','Neighbor exact procedure'],target='完整譯文';
 const sourcePages=texts.map((text,i)=>({geometry:JSON.stringify([[0,0,100,100],0]),items:[{text,x:1+i,y:20,w:45,h:10,upright:true}]}));
 const witnesses=[],body={},pages=[];
 for(const [i,p] of sourcePages.entries()){
  const nativeWitness={start:0,end:0,itemsSha:hash(p.items),boxes:p.items.map(({x,y,w,h})=>[x,y,w,h])};
  const r={kind:'body',ordinal:1,sourceSHA:H(texts[i]),targetSHA:H(target),sourceAnchorSHA:hash(nativeWitness)};
  witnesses.push([{ordinal:1,nativeWitness}]);body[i+1]={source:[texts[i]],target:[target]};
  pages.push({page:i+1,sourceNativeSHA:hash(p.items),sourceGeometrySHA:H(p.geometry),bodyPaired:true,omittedRows:0,observedPairIdentityComplete:true,rows:[r]});
 }
 const args={edition,pages,sourcePages,body,witnesses,snapshot:{preset:'auto',terms:'default-auto',publicAuto:false,memoryEnabled:true}};
 const seen=[];
 const exactNativeSpan=(items,text)=>{const found=items.flatMap((x,i)=>x.text===text?[i]:[]);if(found.length!==1)return null;const i=found[0],span=[items[i]];return {start:i,end:i,itemsSha:hash(span),boxes:span.map(({x,y,w,h})=>[x,y,w,h])};};
 args.exactNativeSpan=exactNativeSpan;
 const readers={exactNativeSpan,
  defaultTerms:p=>'default-'+p,detectAutomaticMemoryScope:()=> 'fab:amat-p5000-pecvd',detectDocumentProfile:()=> 'fab',
  deriveConsumableTerms:()=>new Map(),applyCatalogFacts:(m)=>Object.assign(m,{conflicts:new Set()}),applyCorroboratedPublicTerms:()=>new Map(),
  parseGlossary:s=>new Map([['term',s]]),reviewedCorpusTerms:()=>new Map(),verifiedPublicSource:()=>true,
  resolveScopedLexicalTerms:({current})=>({terms:current,conflicts:new Set(),userKeys:new Set()}),
  identifyReviewedPdf:async()=>({id:'exact-original',key:H('identity')}),normalizeSourcePage:p=>p,
  detectDocumentChamber:()=>null,cassetteFeedProcedureContext:()=>null,maintenanceContext:()=>true,automaticReuseSourceEligible:()=>true,
  verifyAutomaticRelation:async(source,t,terms,ctx)=>{seen.push({source,t,terms,ctx});return true;}
 };
 return {args:{...args,readers},texts,target,seen};
};
test('actual original native witnesses and both adjacent source pages bind independent term/context verification',async()=>{
 const x=make(),r=await independentAssociationReproof(x.args);
 const proof=await r.verifyReusable(x.texts[1],x.target,r.scope,2,1);
 assert.ok(proof?.contextSHA&&proof.termsSHA);assert.equal(x.seen.length,1);const {ctx,terms}=x.seen[0];
 assert.deepEqual(ctx.nativePageLines,[x.texts[1]]);assert.deepEqual(ctx.nativeAdjacentPageLines,{prev:{page:1,lines:[x.texts[0]]},next:{page:3,lines:[x.texts[2]]}});
 assert.equal(terms.get('term'),'default-fab');assert.equal(ctx.documentDigest,x.args.edition);
 assert.equal(await r.verifyReusable('foreign',x.target,r.scope,2,1),false);
});
test('foreign anchor, changed term or source proof, missing current scope and failed strict verifier cannot mint generic context',async()=>{
 for(const change of [x=>x.args.pages[1].rows[0].sourceAnchorSHA=H('foreign'),x=>{x.args.body[2].source[0]='forged current text';x.args.pages[1].rows[0].sourceSHA=H('forged current text');},x=>x.args.sourcePages[1].items[0].text='other',x=>x.args.snapshot.terms='unapproved custom',x=>x.args.snapshot.publicAuto=true,x=>x.args.readers.verifyAutomaticRelation=async()=>false]){
  const x=make();change(x);const r=await independentAssociationReproof(x.args);assert.equal(await r.verifyReusable(x.texts[1],x.target,r.scope,2,1),false);
 }
});
test('all unclaimed original native items retained and shared span denied',()=>{
 const x=make(),p=x.args.sourcePages[1];p.items.push({text:'original unclaimed reference',x:2,y:10,w:30,h:10,upright:true});x.args.pages[1].sourceNativeSHA=hash(p.items);
 const r=independentNativeAssociationPages(x.args);assert.deepEqual(r.sections[1].units.map(u=>u.text),[x.texts[1],'original unclaimed reference']);
 const duplicate={...x.args.pages[1].rows[0],ordinal:2};x.args.pages[1].rows.push(duplicate);x.args.body[2].source.push(x.texts[1]);x.args.witnesses[1].push({ordinal:2,nativeWitness:x.args.witnesses[1][0].nativeWitness});const held=independentNativeAssociationPages(x.args);assert.equal(held.bound.has('2:1'),false);assert.equal(held.bound.has('2:2'),false);
 x.args.witnesses[1].push({...x.args.witnesses[1][0]});assert.equal(independentNativeAssociationPages(x.args),null);
 const forged=make();forged.args.body[2].source[0]='foreign source';forged.args.pages[1].rows[0].sourceSHA=H('foreign source');const result=independentNativeAssociationPages(forged.args);assert.equal(result.bound.has('2:1'),false);assert.deepEqual(result.sections[1].units.map(x=>x.text),[forged.texts[1]]);
});
test('read-only storage uses bounded history keys then exact get and parallel DB transactions, no getAll or raw export',async()=>{
 const edition=H('edition'),key=H('history key'),sourceSHA=H('source'),target='譯文',targetSHA=H(target),events=[];
 const record={key,fileDigest:edition,state:'saved',body:[{result:[target]}],associationEvidence:[{edition,page:1,pageSHA:H('page'),automaticStore:false,paintAuthority:false,rows:[{ordinal:0,sourceSHA,targetSHA,state:'verified-current-relation'}]}]};
 const memory={version:1,revision:2,cleared:false,data:{automatic:JSON.stringify({version:1,rows:[{key:H('memory'),translation:target}]})}};
 const fake={
  databases:async()=>[{name:'paperflow-document-history-v1'},{name:'paperflow-vetted-memory-v1'}],
  open(name){const q={};queueMicrotask(()=>{q.result={close(){},transaction(store,mode){assert.equal(mode,'readonly');events.push('transaction:'+store);let pending=0;const tx={};const req=(kind,value)=>{events.push(kind+':'+store);pending++;const req={result:value};queueMicrotask(()=>{req.onsuccess?.();if(--pending===0)queueMicrotask(()=>tx.oncomplete?.());});return req;};tx.objectStore=()=>({getAll(){throw Error('unbounded getAll');},getAllKeys(range,count){assert.equal(range,undefined);assert.equal(count,2);return req('keys',[key]);},get(k){assert.equal(k,store==='docs'?key:'vetted');return req('get',store==='docs'?record:memory);}});return tx;}};q.onsuccess?.();});return q;}
 };
 const previous=globalThis.indexedDB;globalThis.indexedDB=fake;
 try{const {snapshot,metrics}=await readAssociationStores({edition,measure:true});assert.equal(snapshot.records,1);assert.equal(snapshot.pages[0].rows[0].storedTargetSHA,targetSHA);assert.equal(snapshot.memoryRows[0].targetSHA,targetSHA);assert.ok(!JSON.stringify(snapshot).includes(target));assert.ok(!JSON.stringify(snapshot).includes(key));assert.deepEqual(events.slice(0,3),['transaction:docs','keys:docs','transaction:memory']);assert.ok(Object.values(metrics).every(Number.isFinite));await assert.rejects(readAssociationStores(null));}
 finally{if(previous===undefined)delete globalThis.indexedDB;else globalThis.indexedDB=previous;}
});

test('existing deterministic complete reading repair uses exact original current context and no actual provider',async()=>{
 const x=make(),canonical='完整核對譯文';let calls=0;
 Object.assign(x.args.readers,{renderText:async (source,terms,provider,ctx)=>{calls++;assert.equal(source,x.texts[1]);assert.deepEqual(ctx.nativeAdjacentPageLines,{prev:{page:1,lines:[x.texts[0]]},next:{page:3,lines:[x.texts[2]]}});return {text:canonical,verifiedProcedure:true};},verifySavedProcedure:async()=>true,translationIssues:()=>[],printedNumericInvariant:()=>({exact:true,rawOrderMatch:true}),admitsDomainSentence:()=>true});
 const r=await independentAssociationReproof(x.args);
 const p=await r.resolveResidual(x.texts[1],x.target,2,1);
 assert.equal(p.state,'existing-approved-reading-available');assert.equal(p.candidateTargetSHA,H(canonical));assert.equal(p.attempts,0);assert.equal(calls,1);
 assert.equal((await r.resolveResidual('foreign',x.target,2,1)).state,'deterministic-held');assert.equal(calls,1);
 x.args.readers.printedNumericInvariant=()=>({exact:true,rawOrderMatch:false});
 assert.equal((await r.resolveResidual(x.texts[1],x.target,2,1)).state,'deterministic-held');
 x.args.readers.renderText=async (s,t,provider)=>provider(s);
 const refused=await r.resolveResidual(x.texts[1],x.target,2,1);assert.equal(refused.state,'deterministic-held');assert.equal(refused.attempts,1);assert.equal(refused.candidateTargetSHA,null);
});
