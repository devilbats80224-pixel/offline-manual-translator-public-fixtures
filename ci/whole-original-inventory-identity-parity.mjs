// Renderer-free whole-original inventory for measuring, not admission.
// The independent diagnostic cap is never passed into the product witness.
// No source object, string, operand, raw stream, or individual object signature is emitted.
import assert from 'node:assert/strict';
import {readFile,writeFile,unlink} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {PDFDocument,PDFRawStream,PDFDict,PDFArray,PDFRef,PDFName,PDFNumber,PDFBool,PDFString,PDFHexString,PDFNull,StandardFonts} from 'pdf-lib';
const N=PDFName.of,H=b=>createHash('sha256').update(b).digest('hex'),key=v=>v.toString(),order=(a,b)=>a<b?-1:a>b?1:0;
const path=new URL('../src/native-original-resource-preservation.mjs',import.meta.url),clone=new URL('../src/.qa-original-inventory.mjs',import.meta.url),before=await readFile(path,'utf8');
await writeFile(clone,before+'\nexport {objectInventory as qaOriginalInventory};\n',{flag:'wx',mode:0o600});
const {qaOriginalInventory:old}=await import(clone);
function contentInfo(doc,p){const value=p.node.get(N('Contents')),resolved=value instanceof PDFRef?doc.context.lookup(value):value,refs=resolved instanceof PDFArray?resolved.asArray():[value];if(!refs.length||refs.length>8||refs.some(r=>!(r instanceof PDFRef)||!(doc.context.lookup(r) instanceof PDFRawStream))||new Set(refs.map(key)).size!==refs.length)return null;return {refs:refs.map(key),kind:resolved instanceof PDFArray?(value instanceof PDFRef?'indirect-array':'direct-array'):'single',container:resolved instanceof PDFArray&&value instanceof PDFRef?key(value):null};}
async function measure(doc,selectedPage,sourceStreamLimit){
 const c={nodes:0,refs:0,referenceEdges:0,scalarVisits:0,structureVisits:0,streamVisits:0,directIdentityRepeats:0,scalarIdentityRepeats:0,referenceIdentityRepeats:0,rawBytes:0,maxDepth:0,maxObjectVisits:0,maxObjectBytes:0};
 const ids=new WeakSet(),refKeys=new Set(),scalarValues=new Set(),directCanonical=new Set(),active=new Set(),seenDirect=new WeakSet(),seenScalars=new WeakSet(),seenRefs=new WeakSet(),signatures=new Map();
 let trailerSHA=null,graphSHA=null,phase='input',status='complete';
 const fail=code=>{const e=Error(code);throw e;};
 function count(v,depth){c.nodes++;c.maxDepth=Math.max(c.maxDepth,depth);if(c.nodes>300000||depth>32||active.has(v))fail(c.nodes>300000?'diagnostic-node-bound':depth>32?'depth-bound':'direct-cycle');if(v&&typeof v==='object')ids.add(v);}
 try{
  if(doc.getPageCount()<1||doc.getPageCount()>24||selectedPage<1||selectedPage>doc.getPageCount()||doc.context.trailerInfo.Encrypt!==undefined)fail('page-selection-or-encryption');
  const entries=doc.context.enumerateIndirectObjects(),objects=new Map(entries.map(([r,o])=>[key(r),o]));c.refs=entries.length;
  if(entries.length!==objects.size||entries.length>512||!entries.length)fail('indirect-ref-budget');
  const pages=doc.getPages(),pageRefs=pages.map(p=>key(p.ref)),selected=pages[selectedPage-1],selectedRef=key(selected.ref),contents=contentInfo(doc,selected);
  if(new Set(pageRefs).size!==pages.length||!contents)fail('selected-page-content');
  for(const [i,p] of pages.entries())if(i!==selectedPage-1){const other=contentInfo(doc,p);if(!other||other.refs.some(r=>contents.refs.includes(r))||contents.container&&other.container===contents.container)fail('shared-or-nonselected-content');}
  async function visit(v,depth=0,ignoreContents=false){
   count(v,depth);
   if(v instanceof PDFRef){c.referenceEdges++;if(seenRefs.has(v))c.referenceIdentityRepeats++;seenRefs.add(v);const k=key(v);refKeys.add(k);if(!objects.has(k))fail('missing-ref');return ['ref',k];}
   if(v instanceof PDFRawStream){c.streamVisits++;c.structureVisits++;if(seenDirect.has(v))c.directIdentityRepeats++;seenDirect.add(v);const b=v.getContents(),length=v.dict.lookup(N('Length'));
    if(!(length instanceof PDFNumber)||length.asNumber()!==b.length||b.length>512*1024||(c.rawBytes+=b.length)>sourceStreamLimit)fail(!(length instanceof PDFNumber)||length.asNumber()!==b.length?'stream-length-mismatch':b.length>512*1024?'single-stream-budget':'total-stream-budget');
    c.maxObjectBytes=Math.max(c.maxObjectBytes,b.length);const q=['stream',b.length,H(b),await dictionary(v.dict,depth,true,false)];directCanonical.add(H(JSON.stringify(q)));return q;}
   if(v instanceof PDFDict||v instanceof PDFArray){c.structureVisits++;if(seenDirect.has(v))c.directIdentityRepeats++;seenDirect.add(v);let q;
    if(v instanceof PDFDict)q=['dict',await dictionary(v,depth,false,ignoreContents)];
    else{active.add(v);try{const values=[];for(const x of v.asArray())values.push(await visit(x,depth+1));q=['array',values];}finally{active.delete(v);}}
    directCanonical.add(H(JSON.stringify(q)));return q;}
   if(v===PDFNull||v instanceof PDFName||v instanceof PDFNumber||v instanceof PDFBool||v instanceof PDFString||v instanceof PDFHexString){c.scalarVisits++;if(seenScalars.has(v))c.scalarIdentityRepeats++;seenScalars.add(v);const q=[v.constructor.name,key(v)];scalarValues.add(JSON.stringify(q));return q;}
   fail('unknown-object-type');
  }
  async function dictionary(v,depth,stream,ignoreContents){
   if(active.has(v))fail('direct-cycle');active.add(v);
   try{const keys=v.keys().filter(k=>!(stream&&key(k)==='/Length')&&!(ignoreContents&&key(k)==='/Contents')).sort((a,b)=>order(key(a),key(b))),out=[];for(const k of keys)out.push([key(k),await visit(v.get(k),depth+1)]);return out;}finally{active.delete(v);}
  }
  phase='canonical-object-signatures';
  for(const [ref,o] of entries){const start=c.nodes,k=key(ref),signature=H(JSON.stringify(await visit(o,0,k===selectedRef)));c.maxObjectVisits=Math.max(c.maxObjectVisits,c.nodes-start);signatures.set(k,signature);}
  phase='trailer';const trailer=[];for(const k of Object.keys(doc.context.trailerInfo).sort()){const v=doc.context.trailerInfo[k];trailer.push([k,v===undefined?null:await visit(v)]);}trailerSHA=H(JSON.stringify(trailer));
  graphSHA=H(JSON.stringify([...signatures].sort(([a],[b])=>order(a,b))));
  return {status,phase,graphSHA,trailerSHA,counts:{...c,distinctReferencedKeys:refKeys.size,distinctScalarCanonical:scalarValues.size,distinctContainerCanonical:directCanonical.size},signatures,pageRefs,selectedRef,contents};
 }catch(e){const safe=['page-selection-or-encryption','indirect-ref-budget','selected-page-content','shared-or-nonselected-content','diagnostic-node-bound','depth-bound','direct-cycle','missing-ref','stream-length-mismatch','single-stream-budget','total-stream-budget','unknown-object-type'];return {status:'held',phase,reason:safe.includes(e?.message)?e.message:'inventory-exception-held',graphSHA:null,trailerSHA:null,counts:{...c,distinctReferencedKeys:refKeys.size,distinctScalarCanonical:scalarValues.size,distinctContainerCanonical:directCanonical.size},signatures};}
}
async function compare(doc,sourceBytes,expect=true){
 let baseline=null;try{baseline=await old(doc,1,sourceBytes);}catch{}
 const actual=await measure(doc,1,sourceBytes);
 assert.equal(!!baseline,expect);assert.equal(actual.status==='complete',expect);
 if(expect){assert.deepEqual(actual.signatures,baseline.signatures);assert.deepEqual(actual.pageRefs,baseline.pageRefs);assert.equal(actual.selectedRef,baseline.selectedRef);assert.deepEqual(actual.contents,baseline.contents);assert.equal(actual.trailerSHA,baseline.trailerSHA);assert.equal(actual.counts.rawBytes,baseline.bytes);}
 return actual;
}
async function synthetic(){
 const initial=await PDFDocument.create(),sourcePage=initial.addPage([200,140]),font=await initial.embedFont(StandardFonts.Courier);sourcePage.drawText('Test',{x:20,y:100,font,size:10});const doc=await PDFDocument.load(await initial.save({useObjectStreams:false})),page=doc.getPage(0);
 const alias=doc.context.obj([1,2,3,4]);page.node.Resources().set(N('AliasA'),alias);page.node.Resources().set(N('AliasB'),alias);
 const a=await compare(doc,1024*1024);assert.ok(a.counts.directIdentityRepeats>0);
 alias.set(0,PDFNumber.of(99));const b=await compare(doc,1024*1024);assert.notEqual(a.graphSHA,b.graphSHA);
 const cycle=doc.context.obj({});cycle.set(N('Self'),cycle);page.node.Resources().set(N('Cycle'),cycle);const bad=await compare(doc,1024*1024,false);assert.equal(bad.reason,'direct-cycle');
 console.log(JSON.stringify({schema:'whole-original-inventory-parity-v1',exactCanonicalParity:2,aliasRepeated:true,mutationChangesGraph:true,cycleRejectedBoth:true}));
}
async function actual(){
 const raw=new Uint8Array(await readFile(process.argv[2])),edition=H(raw);assert.equal(raw.length,5440848);assert.equal(edition,'9cc7212b1dedfa326e8af25b61a2944b3e675587e27ac4bf5da8cdf9694a41ac');
 const doc=await PDFDocument.load(raw,{updateMetadata:false,throwOnInvalidObject:true});assert.equal(doc.getPageCount(),7);
 const m=await measure(doc,2,raw.length);
 const result={schema:'fo16-p2-whole-original-inventory-v1',product:process.env.PUBLIC_COMMIT,sourceSHA:edition,sourceBytes:raw.length,selectedPage:2,diagnosticOnly:true,originalLimit:{nodes:60000,refs:512,streamBytes:524288,depth:32},diagnosticNodeCap:300000,status:m.status,phase:m.phase,...(m.reason?{reason:m.reason}:{}),graphSHA:m.graphSHA,trailerSHA:m.trailerSHA,counts:m.counts,rendererRequests:0,providerRequests:0,modelRequests:0,paintAuthority:false,saveVerified:false};
 const encoded=JSON.stringify(result)+'\n';await writeFile(process.argv[3],encoded,{flag:'wx',mode:0o600});console.log(JSON.stringify(result));
}
try{if(process.argv[2])await actual();else await synthetic();}finally{await unlink(clone);assert.equal(await readFile(path,'utf8'),before);}
