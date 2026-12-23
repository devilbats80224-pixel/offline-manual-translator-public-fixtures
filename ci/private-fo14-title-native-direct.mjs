// Direct exact fixed-source candidate, not ordinary Save or a Worker claim.
import {readFile} from 'node:fs/promises';import {createHash} from 'node:crypto';import {fileURLToPath} from 'node:url';
import {getDocument,OPS} from 'pdfjs-dist/legacy/build/pdf.mjs';import {createCanvas as canvas} from '@napi-rs/canvas';
import {prepareFo14TitleNative} from '../src/native-fo14-title-replacement.mjs';
const hash=b=>createHash('sha256').update(b).digest('hex'),need=(v,s)=>{if(!v)throw Error(s);};
const open=data=>getDocument({data,disableFontFace:true,isEvalSupported:false,useSystemFonts:false,useWorkerFetch:false,standardFontDataUrl:fileURLToPath(new URL('../node_modules/pdfjs-dist/standard_fonts/',import.meta.url)),wasmUrl:fileURLToPath(new URL('../node_modules/pdfjs-dist/wasm/',import.meta.url))});
function createCanvas(w,h){const c=canvas(w,h);c.toBlob=f=>void c.encode('png').then(b=>f(new Blob([b],{type:'image/png'})));return c;}
let stage='exact-private-identity',page=null;
try{
 need(process.env.GITHUB_REPOSITORY==='devilbats80224-pixel/offline-manual-translator-public-fixtures'&&process.env.PRIVATE_REPO==='true'&&process.env.PRIVATE_REPO_ID==='1509056338','private-owner');
 const sourceSHA='6b257c08507a149d252142216543f372a3c835b7af2f9fb9fba6625834a596e7',bank=await readFile('../ci/owner-reviewed-residual-next25.json');
 need(hash(bank)==='ef450f786a0480dc4fb0439959394d3b8f22b02094fda24b815c9f074ade567e','exact-review-bank');
 const ids=['1:13','2:10','3:4','4:4','5:4','6:4','7:4','8:4'],rows=JSON.parse(bank).rows.filter(r=>r.document==='foamtec-14'&&ids.includes(r.uid));
 const title='真空腔室預防保養（PM）程序應用說明';
 need(rows.length===8&&new Set(rows.map(r=>r.uid)).size===8&&rows.every(r=>r.edition===sourceSHA&&r.draft===title&&r.paintBlocked===true),'exact-eight-approved-title-bindings');
 const source=new Uint8Array(await readFile('../fixtures/foamtec-14.pdf'));need(source.length===14780934&&hash(source)===sourceSHA,'exact-original');
 const result=await prepareFo14TitleNative({source,reviewedTitle:title,open,OPS,createCanvas,signal:new AbortController().signal,onStage:(s,p)=>{stage=s;page=p??null;}});
 need(result&&result.binding.sourceSha===sourceSHA&&result.binding.finalSha===hash(result.bytes)&&result.binding.pages===8&&result.binding.operators===16&&result.binding.changedStreams===10&&result.binding.originalObjects===413&&result.binding.searchableSegments===16&&result.binding.scopeCount===16&&result.binding.changes.length===8&&result.binding.ordinarySaveVerified===false,'direct-native-title-proof');
 console.log(JSON.stringify({stage:'exact-fixed-title-direct-proof',...result.binding,ownerDeviceImported:false,workerVerified:false,modelCalls:0}));
}catch(e){console.error(JSON.stringify({stage,page,expected:'exact original eight title occurrences and all original object/stream, native, foreground, and carrier proofs',actual:'held',reason:['private-owner','exact-review-bank','exact-eight-approved-title-bindings','exact-original','direct-native-title-proof'].includes(e?.message)?e.message:'typed-stage-held'}));process.exitCode=1;}
