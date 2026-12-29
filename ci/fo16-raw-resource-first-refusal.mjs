// Renderer-free witness taxonomy. Exact source module copied only in disposable hosted harness.
// No operator operands, aliases, text, stream bytes, or PDF are emitted.
import assert from 'node:assert/strict';
import {readFile,writeFile,unlink} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {PDFDocument,PDFName,PDFDict,PDFArray,PDFRef,PDFRawStream,StandardFonts} from 'pdf-lib';
import {readNativePageResourceWitness as baseline} from '../src/pdf-native-resource-witness.mjs';
const N=PDFName.of,H=b=>createHash('sha256').update(b).digest('hex');
const file=new URL('../src/pdf-native-resource-witness.mjs',import.meta.url),clone=new URL('../src/.qa-fo16-resource-witness.mjs',import.meta.url),before=await readFile(file,'utf8');
const replace=(s,a,b)=>{assert.equal(s.split(a).length,2,'unique exact taxonomy seam '+a.slice(0,32));return s.replace(a,b)};
let src=before;let st=src.indexOf('function fontWitness('),en=src.indexOf('function typedExt(',st),z=src.slice(st,en);
z=replace(z,'function fontWitness(resources,name){','function fontWitness(resources,name,observe){');
z=replace(z,"s(f.get(N('Type')))!=='/Font')return null;","s(f.get(N('Type')))!=='/Font'){observe?.('font-table-ref-or-type');return null;}");
z=replace(z,'if(!base||!/^[A-Za-z0-9+_.-]{1,96}$/u.test(base))return null;',"if(!base||!/^[A-Za-z0-9+_.-]{1,96}$/u.test(base)){observe?.('font-base');return null;}");
z=replace(z,"!(descendants.get(0) instanceof PDFRef)||!(f.get(N('ToUnicode')) instanceof PDFRef))return null;","!(descendants.get(0) instanceof PDFRef)||!(f.get(N('ToUnicode')) instanceof PDFRef)){observe?.('font-type0-encoding-descendant-or-unicode');return null;}");
z=replace(z,"s(descendant.get(N('Subtype')))!=='/CIDFontType2')return null;","s(descendant.get(N('Subtype')))!=='/CIDFontType2'){observe?.('font-descendant-subtype');return null;}");
z=replace(z,"encoding!=='/WinAnsiEncoding')return null;","encoding!=='/WinAnsiEncoding'){observe?.('font-subtype-or-encoding');return null;}");
z=replace(z,"if(f.has(N('FontMatrix'))||f.has(N('CharProcs'))||f.has(N('WMode')))return null;","if(f.has(N('FontMatrix'))||f.has(N('CharProcs'))||f.has(N('WMode'))){observe?.('font-explicit-matrix-or-writing-mode');return null;}");
src=src.slice(0,st)+z+src.slice(en);
st=src.indexOf('export async function readNativePageResourceWitness');en=src.indexOf('export function attestHorizontalFont',st);z=src.slice(st,en);
z=replace(z,'adaptiveDecorationResources=false}={}){','adaptiveDecorationResources=false,onRoute}={}){\n const note=s=>{try{onRoute?.(s);}catch{}};const held=s=>{note(s);return null;};');
const tags=[
["!/^"+"[a-f0-9]{64}$/u.test(expectedDecodedSha))return null;","request-held"],
["refs.some(ref=>!(ref instanceof PDFRef)))return null;","content-ref-count-or-mode-held"],
["contentRefs(page.node).some(value=>idSet.has(s(value)))))return null;","content-ref-shared-or-duplicate-held"],
["if(!decoded||at+decoded.length>limit)return null;","stream-decode-or-budget-held"],
["if(expectedDecodedSha!==undefined&&decodedSha!==expectedDecodedSha)return null;","decoded-hash-held"],
["if(!tokens)return null;","tokenize-held"],
["if(!(r instanceof PDFDict))return null;","resource-dict-held"],
["if(soleOverprintModeResources&&!modeOnlyClosure)return null;","sole-overprint-closure-held"],
["if(preservedRasterResources&&!preserved)return null;","preserved-raster-closure-held"],
["if(adaptiveDecorationResources&&!adaptiveDecorationClosure)return null;","adaptive-decoration-closure-held"],
["if(raw?.kind!=='name')return null;","font-operand-held"],
["if(raw?.kind!=='name')return null;","graphics-operand-held"],
["if(!(table instanceof PDFDict)||!(table.get(key) instanceof PDFRef))return null;","graphics-table-or-ref-held"],
["if(!facts)return null;","graphics-role-held"]
];
for(const [a,why] of tags){assert.ok(z.includes(a),'exact witness tag seam '+why);z=z.replace(a,a.replace('return null;',`return held('${why}');`));}
z=replace(z,"const f=fontWitness(r,raw.word);if(!f)return null;","let detail=null;const f=fontWitness(r,raw.word,s=>detail=s);if(!f)return held(detail??'font-policy-held');");
z=replace(z,"if(!facts)return held('graphics-role-held');","if(!facts)return held(t.word==='Do'?'graphics-xobject-role-held':'graphics-extgstate-role-held');");
z=replace(z,'if(!ordered)return result;',"if(!ordered){note('witness-current');return result;}");
z=replace(z,"  return result;\n }catch{return null;}","  note('witness-current');return result;\n }catch(e){const allowed=new Set(['bounded-resource-graph','bounded-resource-refs','bounded-resource-bytes','missing-resource']);return held(allowed.has(e?.message)?e.message:'resource-exception-held');}");
assert.equal((z.match(/return null;/g)||[]).length,2,'only hold and returned ownerOf retain direct null');
src=src.slice(0,st)+z+src.slice(en);await writeFile(clone,src,{flag:'wx',mode:0o600});const {readNativePageResourceWitness:observe}=await import(clone);
async function parity(args,expected=null){
 const oldEvents=[],events=[],old=await baseline({...args,onRoute:x=>oldEvents.push(x)}),actual=await observe({...args,onRoute:x=>events.push(x)});
 assert.equal(oldEvents.length,0);assert.equal(!!old,!!actual);assert.equal(events.length,1);
 if(old){assert.equal(old.decodedSha,actual.decodedSha);assert.deepEqual(old.streams,actual.streams);assert.deepEqual(old.fonts,actual.fonts);assert.deepEqual(old.graphics,actual.graphics);}
 if(expected)assert.equal(events[0],expected);
 return {accepted:!!actual,first:events[0]};
}
async function make(){
 const d=await PDFDocument.create(),p=d.addPage([200,140]),f=await d.embedFont(StandardFonts.Courier);p.node.setFontDictionary(N('Courier'),f.ref);
 const ref=d.context.register(d.context.flateStream('BT /Courier 12 Tf 1 0 0 1 20 80 Tm (TEST) Tj ET\n'));p.node.addContentStream(ref);d.addPage([200,140]);
 return {document:await PDFDocument.load(await d.save({useObjectStreams:false})),ref,font:f.ref};
}
async function synthetic(){
 let x=await make(),args={document:x.document,pageNumber:1,ordered:true};
 assert.equal((await parity(args,'witness-current')).accepted,true);
 x.document.context.lookup(x.font).set(N('Subtype'),N('Type3'));assert.equal((await parity(args,'font-subtype-or-encoding')).accepted,false);
 x=await make();args={document:x.document,pageNumber:1,ordered:true};x.document.getPage(1).node.set(N('Contents'),x.ref);assert.equal((await parity(args,'content-ref-shared-or-duplicate-held')).accepted,false);
 x=await make();args={document:x.document,pageNumber:1,ordered:true,adaptiveDecorationResources:true};assert.equal((await parity(args,'witness-current')).accepted,true);
 const table=x.document.getPage(0).node.Resources();table.set(N('QAExtra'),x.document.context.register(x.document.context.stream(new Uint8Array(512*1024+1))));
 assert.equal((await parity(args,'bounded-resource-bytes')).accepted,false);
 console.log(JSON.stringify({schema:'fo16-resource-witness-taxonomy-synthetic-v1',observerBaselineRed:true,acceptanceParity:5,positive:2,negative:3}));
}
// Independent read-only metadata hashing, NOT an admission gate or a
// larger product resource budget. No raw bytes, values, or aliases leave RAM.
async function graphInventory(document,p){
 const root=p.node.Resources(),seen=new Map(),active=new Set();let bytes=0,nodes=0;
 const S=v=>v?.toString?.();
 async function visit(v,depth=0){
  if(++nodes>60000||depth>32||active.has(v))throw Error('inventory-limit');
  if(v instanceof PDFRef){const k=S(v);if(seen.has(k))return;if(seen.size>=512)throw Error('inventory-ref-limit');const o=document.context.lookup(v);if(!o)throw Error('inventory-missing-resource');seen.set(k,null);
   if(o instanceof PDFRawStream){const b=o.getContents();bytes+=b.length;if(bytes>8*1024*1024)throw Error('inventory-byte-limit');seen.set(k,[H(S(o.dict)),H(b),b.length]);await visit(o.dict,depth+1);}
   else{seen.set(k,[H(S(o))]);await visit(o,depth+1);}return;
  }
  if(v instanceof PDFDict||v instanceof PDFArray){active.add(v);try{if(v instanceof PDFDict){for(const k of v.keys())await visit(v.get(k),depth+1);}else for(let i=0;i<v.size();i++)await visit(v.get(i),depth+1);}finally{active.delete(v);}}
 }
 try{await visit(root);return {graphSHA:H(JSON.stringify([H(S(root)),Array.from(seen.entries()).sort(([a],[b])=>a<b?-1:a>b?1:0)])),refs:seen.size,rawBytes:bytes};}
 catch(e){return {graphSHA:null,refs:seen.size,rawBytes:bytes,inventoryHeld:['inventory-limit','inventory-ref-limit','inventory-missing-resource','inventory-byte-limit'].includes(e?.message)?e.message:'inventory-exception-held'};}
}
async function actual(){
 const b=new Uint8Array(await readFile(process.argv[2])),edition=H(b);assert.equal(b.length,5440848);assert.equal(edition,'9cc7212b1dedfa326e8af25b61a2944b3e675587e27ac4bf5da8cdf9694a41ac');
 const doc=await PDFDocument.load(b,{updateMetadata:false,throwOnInvalidObject:true});assert.equal(doc.getPageCount(),7);
 const pages=[];
 for(const pageNumber of [1,2]){
  const p=doc.getPage(pageNumber-1),base={document:doc,pageNumber,ordered:true,scopedOriginalSha:edition},graph=await graphInventory(doc,p);
  const ordinary=await parity(base),adaptive=await parity({...base,adaptiveDecorationResources:true});const resources=p.node.Resources(),table=resources?.lookup(N('ExtGState'));
  const exactModeCandidate=resources instanceof PDFDict&&JSON.stringify(resources.keys().map(x=>x.toString()).sort())===JSON.stringify(['/ExtGState','/Font','/ProcSet'])&&table instanceof PDFDict&&table.keys().length===1&&(()=>{const key=table.keys()[0],d=table.lookup(key);return table.get(key) instanceof PDFRef&&d instanceof PDFDict&&JSON.stringify(d.keys().map(x=>x.toString()).sort())===JSON.stringify(['/OPM','/Type'])&&d.get(N('Type'))?.toString()==='/ExtGState'&&d.get(N('OPM'))?.toString()==='1';})();
  const soleOverprint=exactModeCandidate?await parity({...base,soleOverprintModeResources:true}):null;
  pages.push({page:pageNumber,graph,...{ordinary,adaptive,soleOverprintCandidate:!!exactModeCandidate,soleOverprint}});
 }
 const out={schema:'fo16-raw-resource-first-refusal-v1',product:process.env.PUBLIC_COMMIT,sourceSHA:edition,pages,rendererRequests:0,providerRequests:0,modelRequests:0,paintAuthority:false,saveVerified:false};
 const bytes=JSON.stringify(out)+'\n';await writeFile(process.argv[3],bytes,{flag:'wx',mode:0o600});console.log(JSON.stringify(out));
}
try{if(process.argv[2])await actual();else await synthetic();}finally{await unlink(clone);assert.equal(await readFile(file,'utf8'),before);}
