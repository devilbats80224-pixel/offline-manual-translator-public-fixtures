// Closed isolated source route witness; no provider, model, Save, product write, or raw document output.
import assert from 'node:assert/strict';
import {readFile,writeFile,unlink} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {fileURLToPath} from 'node:url';
import {createCanvas,ImageData} from '@napi-rs/canvas';
import {PDFDocument,StandardFonts,PDFName,PDFRef,PDFRawStream} from 'pdf-lib';
import {getDocument,OPS} from 'pdfjs-dist/legacy/build/pdf.mjs';
import {extractNativePdfPageText} from '../src/native-page-text.mjs';
import {bindNativeItemOwnershipDocument,nativeOwnedOrdinaryLineIndicesForDocument,readNativeOwnedMultilineLineIndicesAndOwner} from '../src/native-item-ownership.mjs';
import * as original from '../src/ordinary-native-draft-owner.mjs';
import {captureOrdinaryAdaptiveSourceBytes,prepareOrdinaryDraftNativeParagraphAdaptiveSource,readAdaptiveParagraphSource} from '../src/native-ordinary-primary-adaptive-source.mjs';
import {contextualPageDigest,verifyReviewedContextualSeedPageBindings} from '../src/private-contextual-reviewed-batch.mjs';
import {detectDocumentProfile} from '../src/document-profile.mjs';
import {defaultTerms} from '../src/glossary.mjs';
import {maintenanceContext,translationIssues} from '../src/translation-quality.mjs';
import {printedNumericInvariant} from '../src/printed-literal-policy.mjs';
import {guardDomainSenseDraft,admitsDomainSentence} from '../src/domain-candidate-admission.mjs';
import {conditionScreen,exactBrandOrder} from '../src/whole-source-operational-screen.mjs';
import {acceptsApprovedEtchText} from '../src/etch-equipment-terms.mjs';
import {acceptsApprovedBrandText} from '../src/approved-consumable-brands.mjs';
import {preserveInstruction} from '../src/core.mjs';
import {canonicalMiraWipeReading} from '../src/approved-domain-relations.mjs';
import {proposeNativePaperSafetyLabel} from '../src/native-white-island.mjs';
import pack from '../src/reviewed-public-contextual-seed.json' with {type:'json'};
const H=b=>createHash('sha256').update(b).digest('hex'),hex=x=>typeof x==='string'&&/^[a-f0-9]{64}$/.test(x);
const file=new URL('../src/ordinary-native-draft-owner.mjs',import.meta.url),clone=new URL('../src/.qa-fo16-owner-route.mjs',import.meta.url);
const before=await readFile(file,'utf8');
const replace=(s,a,b)=>{assert.equal(s.split(a).length,2,'exact observation seam');return s.replace(a,b);};
let instrumented=replace(before,'terms,context,current}={},single=false){\n try{','terms,context,current,onRoute}={},single=false){\n const note=s=>{try{onRoute?.(s);}catch{}};const held=s=>{note(s);return null;};\n try{');
instrumented=replace(instrumented,"context.nativePageView!==section.view)return null;","context.nativePageView!==section.view)return held('input-held');");
instrumented=replace(instrumented,"!same(membership.lines.flatMap(x=>x.indices),checked.owner.indices))return null;","!same(membership.lines.flatMap(x=>x.indices),checked.owner.indices))return held('membership-held');");
instrumented=replace(instrumented,"!Array.isArray(unresolved))return null;","!Array.isArray(unresolved))return held('body-context-held');");
instrumented=replace(instrumented,"if(!active()||!semantic()||!active())return null;","if(!active())return held('body-current-held');if(!semantic())return held('semantic-held');if(!active())return held('terminal-current-held');");
instrumented=replace(instrumented,"semanticApproved:false,saveVerified:false}));return token;","semanticApproved:false,saveVerified:false}));note('token-current');return token;");
instrumented=replace(instrumented," }catch{return null;}\n}\nexport function readOrdinaryDraftNativeOwner"," }catch{return held('exception-held');}\n}\nexport function readOrdinaryDraftNativeOwner");
await writeFile(clone,instrumented,{flag:'wx',mode:0o600});
const traced=await import(clone);
async function parse(source){
 source=new Uint8Array(source);assert.ok(captureOrdinaryAdaptiveSourceBytes(source),'fixture must supply genuine fixed Uint8Array');const digest=H(source),open=(bytes,extra={})=>getDocument({data:new Uint8Array(bytes),disableFontFace:false,fontExtraProperties:true,useSystemFonts:false,standardFontDataUrl:fileURLToPath(new URL('../node_modules/pdfjs-dist/standard_fonts/',import.meta.url)),...extra});
 const task=open(source,{disableFontFace:true}),pdf=await task.promise,sections=[];
 for(let p=1;p<=pdf.numPages;p++){const pg=await pdf.getPage(p),raw=await pg.getTextContent(),view=pg.getViewport({scale:1}),{section}=await extractNativePdfPageText({pg,raw,view,p,OPS});sections.push(section);}
 return {source,task,doc:{fileDigest:digest,sections,nativeSourceItemAt:bindNativeItemOwnershipDocument(sections,digest)},open,OPS};
}
function argsFor(f,section,ordinal,target,unresolved=false){
 const {doc}=f,u=section.units[ordinal],terms=defaultTerms('fab'),context=Object.freeze({nativeDocumentRef:doc,nativeSectionRef:section,nativePageUnits:section.units,nativePageView:section.view,nativePageRotation:section.view.rotation,sourcePage:section.p,sourceOrdinal:ordinal,nativePageLines:section.units.map(q=>q.text),maintenanceContext:maintenanceContext(section.units.map(q=>q.text)),documentDigest:doc.fileDigest});
 const body={lines:section.units.map(q=>q.orig),result:section.units.map(q=>q.orig),unresolved:section.units.map(()=>false)};body.result[ordinal]=target;body.unresolved[ordinal]=unresolved;
 return {doc,section,body,ordinal,terms,context,current:()=>true};
}
function captureBoth(args){
 const source=args.section.units[args.ordinal],name=source.boxes.length===1?'captureOrdinarySingleLineDraftNativeOwner':'captureOrdinaryDraftNativeOwner',events=[],baselineEvents=[];
 const baseline=original[name]({...args,onRoute:x=>baselineEvents.push(x)}),token=traced[name]({...args,onRoute:x=>events.push(x)});
 assert.equal(!!baseline,!!token,'observer must not change acceptance');assert.equal(baselineEvents.length,0);assert.throws(()=>assert.equal(baselineEvents.length,1),/Expected values to be strictly equal/,'baseline RED lacks exact observer');
 assert.equal(events.length,1,'observer must report exactly first gate or admitted');
 return {baseline,events};
}
async function synthetic(){
 const pdf=await PDFDocument.create(),pg=pdf.addPage([600,800]),font=await pdf.embedFont(StandardFonts.Helvetica);pg.drawText('Inspect the cover.',{x:54,y:720,font,size:12});
 const nodeBuffer=Buffer.from(await pdf.save());assert.equal(captureOrdinaryAdaptiveSourceBytes(nodeBuffer),null,'RED fixture Buffer cannot pass current byte custody');const f=await parse(nodeBuffer);
 try{
  const s=f.doc.sections[0],i=s.units.findIndex(u=>u.orig==='Inspect the cover.'),u=s.units[i],target='檢查外蓋。';assert.ok(i>=0&&u.boxes.length===1);u.put(target);
  let a=argsFor(f,s,i,target),q=captureBoth(a);assert.ok(q.baseline);assert.deepEqual(q.events,['token-current']);const stages=[];await prepareOrdinaryDraftNativeParagraphAdaptiveSource({...f,...a,committedTarget:target,ordinaryDraftOwner:q.baseline,onStage:s=>stages.push(s)});assert.equal(stages[0],'ordinary-primary-current-target','GREEN genuine fixed bytes must enter physical source stage');
  a.body.unresolved[i]=true;q=captureBoth(a);assert.equal(q.baseline,null);assert.deepEqual(q.events,['body-current-held']);
  u.put(null);a.body.unresolved[i]=false;q=captureBoth(a);assert.equal(q.baseline,null);assert.deepEqual(q.events,['input-held']);
  console.log(JSON.stringify({schema:'fo16-owner-route-observer-regression-v1',baselineTraceAbsent:true,tracedGreen:3,acceptanceEqual:3,bufferCustodyRed:true,physicalSourceStageGreen:true}));
 }finally{await f.task.destroy();}
}
// Isolated same-scale source-vs-clean raster census. No target is rendered,
// no candidate is Save-eligible, and protected pixel failure is never hidden.
async function sourceRaster(f,bytes,pageNumber,scale){
 const task=f.open(bytes,{disableFontFace:false,fontExtraProperties:true}),previous=globalThis.ImageData;globalThis.ImageData=ImageData;
 try{const pg=await(await task.promise).getPage(pageNumber),view=pg.getViewport({scale}),width=Math.ceil(view.width),height=Math.ceil(view.height);assert.ok(width*height<=1440000);
  const c=createCanvas(width,height),g=c.getContext('2d',{alpha:true,colorSpace:'srgb'});if(!g.getContextAttributes)g.getContextAttributes=()=>({alpha:true,colorSpace:'srgb',willReadFrequently:true});
  await pg.render({canvasContext:g,viewport:view}).promise;
  return {width,height,view,rgba:new Uint8Array(g.getImageData(0,0,width,height).data)};
 }finally{globalThis.ImageData=previous;await task.destroy();}
}
function scopeMask(frame,scopes){
 const m=new Uint8Array(frame.width*frame.height);for(const q of scopes){const a=frame.view.convertToViewportRectangle(q),x0=Math.max(0,Math.floor(Math.min(a[0],a[2]))),x1=Math.min(frame.width,Math.ceil(Math.max(a[0],a[2]))),y0=Math.max(0,Math.floor(Math.min(a[1],a[3]))),y1=Math.min(frame.height,Math.ceil(Math.max(a[1],a[3])));for(let y=y0;y<y1;y++)m.fill(1,y*frame.width+x0,y*frame.width+x1);}return m;
}
function rasterCensus(before,after,sourceScopes,protectedScopes){
 assert.equal(before.width,after.width);assert.equal(before.height,after.height);assert.equal(JSON.stringify(before.view.transform),JSON.stringify(after.view.transform));
 const source=scopeMask(before,sourceScopes),foreign=scopeMask(before,protectedScopes);let changed=0,inOwner=0,exterior=0,protectedChanged=0;
 for(let i=0;i<source.length;i++){const p=i*4;if(before.rgba[p]!==after.rgba[p]||before.rgba[p+1]!==after.rgba[p+1]||before.rgba[p+2]!==after.rgba[p+2]||before.rgba[p+3]!==after.rgba[p+3]){changed++;if(source[i])inOwner++;else exterior++;if(foreign[i])protectedChanged++;}}
 return {width:before.width,height:before.height,beforeSHA:H(before.rgba),afterSHA:H(after.rgba),changed,inOwner,exterior,protectedChanged,exteriorEqual:exterior===0,protectedEqual:protectedChanged===0};
}
const graphFile=new URL('../src/native-original-resource-preservation.mjs',import.meta.url),graphClone=new URL('../src/.qa-fo16-optical-original-graph.mjs',import.meta.url),carrierFile=new URL('../src/pdf-adaptive-paragraph-carrier.mjs',import.meta.url),carrierClone=new URL('../src/.qa-fo16-optical-carrier.mjs',import.meta.url),graphBefore=await readFile(graphFile,'utf8'),carrierBefore=await readFile(carrierFile,'utf8');
let graphCode="import {createHash as qaGraphHash} from 'node:crypto';\\nlet qaOptical=null,qaSide=null;function qaNote(reason,extra={}){if(qaOptical&&!qaOptical.first)qaOptical.first={reason,side:qaSide,...extra};}export function qaReadOptical(){const x=qaOptical;qaOptical=null;qaSide=null;return x;}\\n".replaceAll('\\n','\n')+graphBefore;
graphCode=replace(graphCode,"if(!withinBudget()||++nodes>(certifiedBudget?.nodes??maxNodes)||certifiedBudget&&nodes-objectStart>certifiedBudget.maxObjectNodes||depth>maxDepth||active.has(v))throw Error('preservation-bound');","if(!withinBudget()){qaNote('deadline-or-current',{nodes});throw Error('preservation-bound');}if(++nodes>(certifiedBudget?.nodes??maxNodes)){qaNote('node-bound',{nodes,limit:certifiedBudget?.nodes??maxNodes});throw Error('preservation-bound');}if(certifiedBudget&&nodes-objectStart>certifiedBudget.maxObjectNodes){qaNote('object-node-bound',{nodes,objectNodes:nodes-objectStart});throw Error('preservation-bound');}if(depth>maxDepth){qaNote('depth-bound',{nodes,depth});throw Error('preservation-bound');}if(active.has(v)){qaNote('cycle',{nodes,depth});throw Error('preservation-bound');}");
graphCode=replace(graphCode,"if(!objects.has(k))throw Error('missing-ref');","if(!objects.has(k)){qaNote('missing-ref',{nodes});throw Error('missing-ref');}");
graphCode=replace(graphCode,"if(!(length instanceof PDFNumber)||length.asNumber()!==b.length||b.length>objectBytes||(bytes+=b.length)>sourceStreamLimit)throw Error('stream-bound');","if(!(length instanceof PDFNumber)||length.asNumber()!==b.length||b.length>objectBytes||(bytes+=b.length)>sourceStreamLimit){qaNote('stream-bound',{nodes});throw Error('stream-bound');}");
graphCode=replace(graphCode,"const v=paired[streamAt++];if(!v||!equalReviewedFixedBytes(v.bytes,bytes))throw Error('stream-content-changed');","const v=paired[streamAt++];if(!v||!equalReviewedFixedBytes(v.bytes,bytes)){qaNote('raw-stream-changed',{streamAt});throw Error('stream-content-changed');}");
graphCode=replace(graphCode,"paired=[];streamAt=0;const x=await av.canonicalValue(k,old.objects.get(k)),y=await bv.canonicalValue(k,now.objects.get(k));\n   if(streamAt!==paired.length||JSON.stringify(x)!==JSON.stringify(y))return null;","paired=[];streamAt=0;qaSide='original';if(qaOptical)qaOptical.visiting=qaGraphHash('sha256').update(k).digest('hex');const x=await av.canonicalValue(k,old.objects.get(k));qaSide='candidate';const y=await bv.canonicalValue(k,now.objects.get(k));\n   if(streamAt!==paired.length||JSON.stringify(x)!==JSON.stringify(y)){qaNote(streamAt!==paired.length?'raw-stream-count-changed':'canonical-object-changed',{originalNodes:av.nodes(),candidateNodes:bv.nodes()});return null;}");
graphCode=replace(graphCode,"let phase='input',deadline=0,complete=false;","let phase='input',deadline=0,complete=false;if(opticalRows){qaOptical={first:null,compared:0,refs:null};qaSide=null;}");
graphCode=replace(graphCode,"phase='original-objects';const paired=opticalRows&&reviewedFixedBytes(a)&&reviewedFixedBytes(b)?","phase='original-objects';if(qaOptical)qaOptical.refs=[old.keys.length,now.keys.length];const paired=opticalRows&&reviewedFixedBytes(a)&&reviewedFixedBytes(b)?");
graphCode=replace(graphCode,"pairs.push(...batch);compared+=batch.length;verified+=batch.length;","pairs.push(...batch);compared+=batch.length;verified+=batch.length;if(qaOptical)qaOptical.compared=compared;");
graphCode=replace(graphCode,"}catch{return null;}finally{if(opticalRows&&!complete){try{onRefusal?.(Object.freeze({phase,reason:deadline&&performance.now()>=deadline?'deadline':'held'}));}catch{}}}","}catch(e){qaNote(['preservation-bound','stream-content-changed','missing-ref','stream-bound','direct-cycle','unknown-object-type','stream-marker'].includes(e?.message)?e.message:'exception-held');return null;}finally{if(opticalRows&&qaOptical){qaOptical.phase=phase;qaOptical.completed=complete;qaOptical.deadline=!!deadline&&performance.now()>=deadline;}if(opticalRows&&!complete){try{onRefusal?.(Object.freeze({phase,reason:deadline&&performance.now()>=deadline?'deadline':'held'}));}catch{}}}");
await writeFile(graphClone,graphCode,{flag:'wx',mode:0o600});
const carrierCode=carrierBefore.replaceAll("'./native-original-resource-preservation.mjs'","'./.qa-fo16-optical-original-graph.mjs'");assert.notEqual(carrierCode,carrierBefore);await writeFile(carrierClone,carrierCode,{flag:'wx',mode:0o600});
const graphObserved=await import(graphClone),graphOriginal=await import(graphFile),carrierObserved=await import(carrierClone);
async function graphSynthetic(){
 const {appendNativeLogicalRoleImageOperators}=await import('../src/pdf-native-chinese-carrier.mjs'),N=PDFName.of;
 const build=async huge=>{const d=await PDFDocument.create({updateMetadata:false}),p=d.addPage([300,180]),font=await d.embedFont(StandardFonts.Helvetica);p.drawText('Retain neighbor',{x:20,y:100,font,size:10});d.setTitle('original title');if(huge)d.context.register(d.context.obj(Array.from({length:60100},()=>0)));return new Uint8Array(await d.save({useObjectStreams:false}));};
 const candidate=async (clean,mutate=false)=>{const d=await PDFDocument.load(clean,{updateMetadata:false,throwOnInvalidObject:true}),p=d.getPage(0);if(mutate)d.setTitle('changed original title');const c=createCanvas(24,24),x=c.getContext('2d');x.fillStyle='black';x.fillRect(5,5,12,12);const image=await d.embedPng(c.toBuffer('image/png'));assert.ok(appendNativeLogicalRoleImageOperators(d,p,[{image,x:20,y:20,width:12,height:12}]));return new Uint8Array(await d.save({useObjectStreams:false}));};
 for(const [label,huge,mutate,expected]of [['positive',false,false,true],['original-mutation',false,true,false],['node-bound',true,false,false]]){
  const clean=await build(huge),b=await candidate(clean,mutate),base={clean,cleanSha:H(clean),candidate:b,selectedPage:1,opticalRows:1,current:()=>true},aStages=[],bStages=[];
  const old=await graphOriginal.proveAdaptiveOpticalCarrierPreservation({...base,onRefusal:q=>aStages.push(q)}),actual=await graphObserved.proveAdaptiveOpticalCarrierPreservation({...base,onRefusal:q=>bStages.push(q)}),diag=graphObserved.qaReadOptical();assert.equal(!!old,expected,label+' original expected');assert.deepEqual([!!actual,bStages],[!!old,aStages],label+' observed parity');assert.ok(diag&&diag.completed===expected);
  if(label==='node-bound')assert.equal(diag.first?.reason,'node-bound');if(label==='original-mutation')assert.equal(diag.first?.reason,'canonical-object-changed');
 }
 console.log(JSON.stringify({wholeOpticalGraphSyntheticParity:3,positive:true,mutationNegative:true,boundNegative:true}));
}
async function kernelActual(f,t){
 const proof=readAdaptiveParagraphSource(t);if(!proof||proof.current()!==true||proof.paintAuthority!==false||H(proof.cleanPdf)!==proof.cleanSha)return {status:'source-proof-held'};
 const {prepareAdaptiveParagraphPreviewCandidate,mergeAdaptiveParagraphHostPreview,readAdaptiveParagraphPreviewReceipt}=carrierObserved;
 const pageView=f.doc.sections[proof.page-1].view,scale=Math.min(1.8,1200/Math.max(pageView.width,pageView.height)),canvas=(w,h)=>{const c=createCanvas(w,h),g=c.getContext('2d',{alpha:true,colorSpace:'srgb'});if(!g.getContextAttributes)g.getContextAttributes=()=>({alpha:true,colorSpace:'srgb',willReadFrequently:true});return c;},live=()=>proof.current()===true,stages=[],note=s=>{if(typeof s==='string'&&/^[a-z0-9-]{1,130}$/.test(s))stages.push(s);};
 const prior=globalThis.ImageData;globalThis.ImageData=ImageData;let task=null,before=null,after=null,phase='actual-product-preview-kernel-held';
 try{
  // Genuine existing production kernel; no model, worker inference or
  // fake candidate. Actual current target comes only from reviewed seed.
  const cand=await prepareAdaptiveParagraphPreviewCandidate({source:f.source,sourceToken:t,open:f.open,createCanvas:canvas,previewScale:scale,onStage:note});
  if(!cand)return {status:phase,stages:stages.slice(-160),kernelInvoked:true,graph:graphObserved.qaReadOptical(),normalUI:false};
  if(cand.binding.pageNumber!==proof.page||!live())return {status:'kernel-owner-currentness-held',stages};
  task=f.open(f.source);const pdf=await task.promise,pg=await pdf.getPage(proof.page),vp=pg.getViewport({scale}),w=Math.ceil(vp.width),h=Math.ceil(vp.height);before=canvas(w,h);after=canvas(w,h);
  await pg.render({canvas:before,viewport:vp,background:'white'}).promise;after.getContext('2d').putImageData(before.getContext('2d').getImageData(0,0,w,h),0,0);
  const project=q=>{const a=[[q[0],q[1]],[q[0],q[3]],[q[2],q[1]],[q[2],q[3]]].map(p=>vp.convertToViewportPoint(...p));return [Math.floor(Math.min(...a.map(v=>v[0]))),Math.floor(Math.min(...a.map(v=>v[1]))),Math.ceil(Math.max(...a.map(v=>v[0]))),Math.ceil(Math.max(...a.map(v=>v[1])))];};
  const inside=(q,x,y)=>x>=q[0]&&x<q[2]&&y>=q[1]&&y<q[3],guard=proof.protectedScopes.map(project);
  const host=await mergeAdaptiveParagraphHostPreview({candidate:cand,source:f.source,before,after,viewport:vp,protectedBoxes:guard,open:f.open,createCanvas:canvas,current:live,postCommit:live,onStage:note});
  if(!host?.wholePageComposed)return {status:'actual-product-host-held',stages:stages.slice(-160),kernelAccepted:true,normalUI:false};
  const globalReceipt=readAdaptiveParagraphPreviewReceipt(cand,f.source,'normal');if(!globalReceipt?.wholePageComposed||!globalReceipt.current()||globalReceipt.saveVerified!==false||H(globalReceipt.target)!==proof.targetSha)return {status:'actual-product-host-receipt-held',stages};
  const a=new Uint8Array(before.getContext('2d').getImageData(0,0,w,h).data),b=new Uint8Array(after.getContext('2d').getImageData(0,0,w,h).data),scopes=[...cand.binding.sourceScopes,...cand.binding.targetScopes].map(project),sourceQ=cand.binding.sourceScopes.map(project),targetQ=cand.binding.targetScopes.map(project),counts=targetQ.map(()=>({changed:0,ink:0}));let changed=0,removed=0,added=0,protectedPixels=0,protectedChanged=0,exteriorPixels=0,exteriorChanged=0;
  const colorDist=(z,k)=>255-Math.min(z[k],z[k+1],z[k+2]);
  for(let k=0;k<a.length;k+=4){const x=k/4%w,y=Math.floor(k/4/w),different=!a.subarray(k,k+4).every((v,i)=>b[k+i]===v);if(guard.some(q=>inside(q,x,y))){protectedPixels++;if(different)protectedChanged++;}if(!scopes.some(q=>inside(q,x,y))){exteriorPixels++;if(different)exteriorChanged++;}if(!different)continue;changed++;if(sourceQ.some(q=>inside(q,x,y))&&colorDist(a,k)>colorDist(b,k))removed++;if(targetQ.some(q=>inside(q,x,y))&&colorDist(b,k)>colorDist(a,k))added++;for(const [i,q]of targetQ.entries())if(inside(q,x,y)){counts[i].changed++;if(colorDist(b,k)>colorDist(a,k))counts[i].ink++;}}
  const pass=live()&&changed===host.changed&&changed>0&&removed>0&&added>0&&protectedPixels>0&&protectedChanged===0&&exteriorPixels>0&&exteriorChanged===0&&counts.every(r=>r.changed>=20&&r.ink>=8);
  return {status:pass?'actual-product-owner-preview-physical-current':'actual-product-independent-host-delta-held',stages:stages.slice(-160),kernelAccepted:true,normalUI:false,scale,w,h,sourceSHA:H(a),mountedSHA:H(b),changed,removed,added,protectedPixels,protectedChanged,exteriorPixels,exteriorChanged,counts,independentSourceAndTargetScopeCurrent:pass,targetSHA:proof.targetSha,originalPositionCurrent:pass,physicalAcceptance:pass?'verified-preview-only':'held',saveVerified:false};
 }catch(e){return {status:phase,stages:stages.slice(-160),fixtureException:e?.name??'error',normalUI:false};}
 finally{await task?.destroy().catch(()=>{});if(before)before.width=before.height=1;if(after)after.width=after.height=1;globalThis.ImageData=prior;}
}
const pins=[{page:1,ordinal:19,sourceSHA:'2228c3de8235d52fba433b550192a60ff98146242ee5cd3b01a7f5f67290fa18',targetSHA:'088e1839f805941b9aad7ef760a9dd0649189a6b0ebf4a044c580aab5bb3283a',pageSHA:'07b3d735a02555b4d1439406813cdbef6c3ce7af1f68ee0e0b458ace770004b1',reviewSHA:'498f5c18d9cbf1f5a61e15282e9bb672c8127c9148b091589684eadc98b360c4',geometrySHA:'d6524c7d39c39f1e3fd9195f37af763c0fc1a305f6e32d288e60742a7d1e9849',boxes:1},{page:2,ordinal:6,sourceSHA:'f2782fffb6c97d1cdf0364dc9eb7723c98824afad3935a50631e82ea18ca9605',targetSHA:'7b32a10a328cee2327f646caa511ab8ba3404974392619b1fc2555f4fe611141',pageSHA:'f7603e32f4fd75587917901add3a5818994659d4ed78368efea0723f07193c9e',reviewSHA:'4dfe49d72e09e7cba3d834c3525ded2c3cbb918524dc5a3130840e43e177c63a',geometrySHA:'cb39192a449812539a4e56be2aafe20caa6912a4a56dc8e11d5f41ca52dd6d93',boxes:2}];
async function actual(){
 const source=await readFile(process.argv[2]);assert.equal(source.length,5440848);assert.equal(H(source),'9cc7212b1dedfa326e8af25b61a2944b3e675587e27ac4bf5da8cdf9694a41ac');
 const f=await parse(source),owners=[];
 const app=await readFile(new URL('../src/app.mjs',import.meta.url),'utf8');assert.ok(app.includes('text:seed.text,caution:preserveInstruction(u.text),review:false')&&app.includes('else if(a.caution&&!(j.doc.renderComparison&&(a.verifiedProcedure||publicTechnicalValid||isReviewedCorrection')&&app.includes('if(priorSeedReceipt&&pairPlaced&&u.tr===a.text')&&app.includes('capture=u.boxes.length===1?captureOrdinarySingleLineDraftNativeOwner:captureOrdinaryDraftNativeOwner'),'exact app body and capture route seam');
 try{
  assert.equal(f.doc.sections.length,7);assert.equal(detectDocumentProfile(f.doc.sections),'fab');
  for(const pin of pins.filter(p=>p.page===2)){
   const s=f.doc.sections[pin.page-1],i=pin.ordinal,u=s.units[i],sourceText=u.orig;assert.equal(H(sourceText),pin.sourceSHA);assert.equal(u.boxes.length,pin.boxes);assert.equal(await contextualPageDigest(s),pin.pageSHA);
   const matches=pack.rows.filter(r=>r.edition===f.doc.fileDigest&&r.page===pin.page&&r.unitSha===pin.sourceSHA&&r.targetSha===pin.targetSHA&&r.pageSha===pin.pageSHA&&r.reviewSha===pin.reviewSHA);assert.equal(matches.length,1);
   const reviewed=await verifyReviewedContextualSeedPageBindings(matches,{doc:f.doc,section:s,ordinals:[i]});assert.equal(reviewed.size,1);assert.equal(reviewed.get(u),matches[0]);const target=matches[0].translation;assert.equal(H(target),pin.targetSHA);
   const membership=nativeOwnedOrdinaryLineIndicesForDocument(f.doc,pin.page,i),proof=membership&&readNativeOwnedMultilineLineIndicesAndOwner(membership,{doc:f.doc,page:pin.page,ordinal:i});
   const a=argsFor(f,s,i,target),draft={text:target,caution:preserveInstruction(sourceText),review:false},canon=canonicalMiraWipeReading(sourceText,target),guard=guardDomainSenseDraft(sourceText,canon===target?draft:{...draft,text:canon});
   const safetyLabel=proposeNativePaperSafetyLabel(u,guard.text,{nativePdf:true}),cautionHeld=guard.caution===true&&!guard.verifiedProcedure;
   // Same first seed-commit ordering for a fresh isolated no-override source.
   // Actual full-app group/override state is not reconstructed or claimed.
   if(!guard.untranslated&&!safetyLabel&&!cautionHeld)u.put(guard.text);
   const admission=captureBoth(a),checks={numeric:printedNumericInvariant(sourceText,target).exact,quality:translationIssues(sourceText,target,a.context.maintenanceContext).length===0,domain:admitsDomainSentence(sourceText,target),condition:conditionScreen(sourceText,target),brandOrder:exactBrandOrder(sourceText,target),etch:acceptsApprovedEtchText(sourceText,target),brand:acceptsApprovedBrandText(sourceText,target)};
   const stages=[];let nativeSourceProof=false,optical={status:'source-proof-held'};
   if(admission.baseline){const t=await prepareOrdinaryDraftNativeParagraphAdaptiveSource({...f,...a,committedTarget:target,ordinaryDraftOwner:admission.baseline,onStage:s=>{if(typeof s==='string'&&/^[a-z0-9-]{1,160}$/.test(s))stages.push(s);}});nativeSourceProof=!!t;assert.ok(stages.length,'actual source adapter must enter physical stage after verified capture');if(t)optical=await kernelActual(f,t);}
   if(pin.page===1)assert.ok(!nativeSourceProof&&stages.some(x=>x.includes('asp-p5')),'mixed and crossed owner must remain held');
   owners.push({page:pin.page,ordinal:i+1,sourceSHA:pin.sourceSHA,targetSHA:pin.targetSHA,geometrySHA:pin.geometrySHA,reviewCurrent:true,sourceBoxes:pin.boxes,sourceNoOverlay:u.noOverlay===true,lineNoOverlay:u.boxes.some(b=>b.noOverlay===true),membershipCurrent:!!proof&&proof.owner.geometrySHA===pin.geometrySHA,membershipLines:membership?.lines.length??null,caution:draft.caution===true,safetyLabel:!!safetyLabel,cautionHeld,guardTargetCurrent:H(guard.text)===pin.targetSHA,guardUntranslated:guard.untranslated===true,committedNativeTarget:typeof u.tr==='string'&&H(u.tr)===pin.targetSHA,checks,firstCapture:admission.events[0],sourceStages:stages.slice(0,160),sourceProof:nativeSourceProof,optical,actualFullAppGroupStateObserved:false,paintAuthority:false,saveVerified:false});
  }
  const out={schema:'fo16-approved-owner-actual-product-preview-kernel-v1',product:process.env.PUBLIC_COMMIT,sourceSHA:f.doc.fileDigest,owners,providerRequests:0,modelRequests:0,paintAuthority:false,saveVerified:false};const bytes=JSON.stringify(out)+'\n';await writeFile(process.argv[3],bytes,{flag:'wx',mode:0o600});console.log(JSON.stringify(out));
 }finally{await f.task.destroy();}
}
try{if(process.argv[2])await actual();else {await synthetic();await graphSynthetic();}}finally{await unlink(clone);await unlink(graphClone);await unlink(carrierClone);assert.equal(await readFile(file,'utf8'),before);assert.equal(await readFile(graphFile,'utf8'),graphBefore);assert.equal(await readFile(carrierFile,'utf8'),carrierBefore);}
