import {createHash} from 'node:crypto';
import {readFile} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import {getDocument,OPS,VerbosityLevel} from 'pdfjs-dist/legacy/build/pdf.mjs';
import {createCanvas} from '@napi-rs/canvas';
import {extractNativePdfPageText} from './src/native-page-text.mjs';
import {readNativeRunInCelsiusPhysicalGroup} from './src/native-run-in-celsius-source.mjs';
import {captureBoundedNativeLogicalOmissionTranscript,reviewedSingletonSelectedRawSHAs} from './src/pdf-native-scoped-omission.mjs';
import {matchRecoveredPhysicalLineShows} from './src/native-recovered-line-matching.mjs';
import {captureRecoveredRecordedBBoxes,recoveredNativeDisplayTaskFinished,bindRecoveredNativeDisplayShows} from './src/native-recovered-display-binding.mjs';
import {adjacentOperatorSnapshot} from './src/rotated-native-frame.mjs';
const H=x=>createHash('sha256').update(x).digest('hex'),edition='055856c92056b76851d49f2ca0d54e52104967bdfb3f41f4062098bb4cd91e39';
let task,canvas,phase='source-identity';const result={sourceOnly:true,paintAuthority:false,previewAccepted:false,renderCount:0};
const need=(v,s)=>{if(!v)throw Error(s);};
try{
 const bytes=await readFile(process.argv[2]);need(bytes.length===260725&&H(bytes)===edition,'source-identity');
 phase='exact-native-source';task=getDocument({data:new Uint8Array(bytes),disableFontFace:false,fontExtraProperties:true,isEvalSupported:false,useSystemFonts:false,useWorkerFetch:false,standardFontDataUrl:fileURLToPath(new URL('./node_modules/pdfjs-dist/standard_fonts/',import.meta.url)),wasmUrl:fileURLToPath(new URL('./node_modules/pdfjs-dist/wasm/',import.meta.url)),verbosity:VerbosityLevel.ERRORS});
 const doc=await task.promise,page=await doc.getPage(1),raw=await page.getTextContent(),list=await page.getOperatorList(),base=page.getViewport({scale:1}),ex=await extractNativePdfPageText({pg:page,raw,view:base,p:1,OPS}),p=readNativeRunInCelsiusPhysicalGroup(ex.section,9);
 need(p?.current()&&p.members.length===2&&H(p.sources[0])==='9bb9d8b6627d4dc0213cc7cb813376f20aa547b30e1f752788fdc32a0174ec15'&&H(p.sources[1])==='901bd9b2454da41fb8c1bc9618eaf5a80fe3f0a54aa93c0bc28a703882c5d868','source-physical-group');
 const trace=captureBoundedNativeLogicalOmissionTranscript(page,list,OPS);need(trace,'source-transcript');
 const groups=p.rows.map(r=>{const m=matchRecoveredPhysicalLineShows(trace.out,r.scope,r.text,{microIdentity:true});need(m?.length===1,'source-row-match');return m[0].map(i=>trace.out[i].i);});
 result.groupSizes=groups.map(g=>g.length);need(JSON.stringify(result.groupSizes)==='[13,13,23,13,14]','source-group-count');
 const hashes=reviewedSingletonSelectedRawSHAs(list,OPS,groups);need(hashes&&p.current(),'source-raw-hashes');
 phase='pre-render';need(page.recordedBBoxes===null,'record-before-render');
 const scale=Math.min(1.8,1200/Math.max(base.width,base.height)),vp=page.getViewport({scale}),w=Math.ceil(vp.width),h=Math.ceil(vp.height);
 need(w<=1200&&h<=1200&&w*h<=1440000,'bounded-viewport');
 canvas=createCanvas(w,h);const normalTask=page.render({canvas,viewport:vp,background:'white',recordOperations:true});result.renderCount++;await normalTask.promise;
 phase='record-capture';const display=normalTask?._internalRenderTask?.operatorList,record=page.recordedBBoxes,proof=captureRecoveredRecordedBBoxes(page,record,display?.fnArray?.length);
 result.sourceOperators=list.fnArray.length;result.displayOperators=display?.fnArray?.length??null;result.recordLength=record?.length??null;
 need(proof?.current(),'record-proof');need(recoveredNativeDisplayTaskFinished(normalTask,page,canvas,vp,null,display),'display-task-finished');
 phase='recorded-bounds';const binding=bindRecoveredNativeDisplayShows({sourceList:list,displayList:display,ops:OPS,groups,hashes});
 result.binding=!!binding;
 if(!binding){
 const skip=new Set(['dependency','paintImageXObject','paintInlineImageXObject','paintImageMaskXObject','paintImageXObjectRepeat','paintInlineImageXObjectGroup','paintImageMaskXObjectGroup','paintImageMaskXObjectRepeat'].map(k=>OPS[k]));
 const a=list.fnArray.map((op,j)=>[op,j]).filter(([op])=>!skip.has(op)),b=display.fnArray.map((op,j)=>[op,j]).filter(([op])=>!skip.has(op));
 result.nonImageSource=a.length;result.nonImageDisplay=b.length;
 result.sourceSeal=!!adjacentOperatorSnapshot(list);result.displaySeal=!!adjacentOperatorSnapshot(display);
 const first=a.findIndex(([op,j],i)=>!b[i]||op!==b[i][0]||adjacentOperatorSnapshot({fnArray:[op],argsArray:[list.argsArray[j]]})?.seal!==adjacentOperatorSnapshot({fnArray:[b[i][0]],argsArray:[display.argsArray[b[i][1]]]})?.seal);
 const name=n=>Object.keys(OPS).find(k=>OPS[k]===n)??'missing';
 result.firstStateDifference=first<0?null:{index:first,sourceOp:name(a[first]?.[0]),displayOp:name(b[first]?.[0]),sameOpcode:a[first]?.[0]===b[first]?.[0]};
 throw Error('display-binding');
 }
 need(binding.current()&&proof.current()&&proof.record===record&&page.recordedBBoxes===record&&recoveredNativeDisplayTaskFinished(normalTask,page,canvas,vp,null,display),'display-binding-terminal');
 need(record&&Number.isSafeInteger(record.length)&&record.length>=binding.count&&record.length<=10000,'record-count');
 const empty=[],nonfinite=[],invalid=[],full=[];for(const [row,g] of binding.groups.entries())for(const [column,i] of g.entries()){
 const location=[row,column];if(record.isEmpty(i)){empty.push(location);continue;}const q=[record.minX(i),record.minY(i),record.maxX(i),record.maxY(i)];if(!q.every(Number.isFinite)){nonfinite.push(location);continue;}if(q[0]===0&&q[1]===0&&q[2]===1&&q[3]===1)full.push(location);else if(q[0]<0||q[1]<0||q[2]>1||q[3]>1||q[0]>=q[2]||q[1]>=q[3])invalid.push(location);}
 result.empty=empty;result.nonfinite=nonfinite;result.invalid=invalid;result.full=full;
 need(!empty.length&&!nonfinite.length&&!invalid.length&&!full.length,'record-scope');
 need(binding.current()&&proof.current()&&page.recordedBBoxes===record&&p.current(),'record-terminal');
 phase='recorded-bounds-current';result.ok=true;
}catch(e){const code=e?.message;result.firstRefusal=new Set(['source-identity','source-physical-group','source-transcript','source-row-match','source-group-count','source-raw-hashes','record-before-render','bounded-viewport','record-proof','display-task-finished','display-binding','display-binding-terminal','record-count','record-scope','record-terminal']).has(code)?code:'unexpected-source-assay';result.ok=false;}
finally{if(canvas)canvas.width=canvas.height=1;await task?.destroy().catch(()=>{});console.log(JSON.stringify({...result,phase}));}
