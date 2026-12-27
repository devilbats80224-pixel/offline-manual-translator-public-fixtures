// Single independently read original p1, no translation, no omission,
// no target paint or Save. Output only exact source hashes and numeric
// source operator/geometry/ink/ROI facts.
import {getDocument,OPS} from 'pdfjs-dist/legacy/build/pdf.mjs';
import {WorkerMessageHandler} from 'pdfjs-dist/legacy/build/pdf.worker.mjs';
import {EmbeddedPdfBinaryData} from '../src/pdf-local-codecs.mjs';
import {extractNativePdfPageText} from '../src/native-page-text.mjs';
import {nativeItemOwnershipForPage,nativeOwnedLineIndicesForPage} from '../src/native-item-ownership.mjs';
import {recoverNativeDamagedLigatureSource} from '../src/native-damaged-ligature-source.mjs';
import {compileExactNativeOwnedShowTranscript} from '../src/native-logical-role-page-omission.mjs';
import {captureBoundedNativeLogicalStyleTranscript} from '../src/pdf-native-scoped-omission.mjs';
import {sourceInkFont} from '../src/native-artwork-source.mjs';
import {reviewedLogicalRoleGeometryCensus} from '../src/native-logical-role-clip-geometry.mjs';
import {pdfVectorMarks} from '../src/pdf-style.mjs';
import {atomicSourceProtectedGeometry} from '../src/pdf-native-atomic-removal-proof.mjs';
import {boundedSourceSHA256 as H} from '../src/bounded-source-sha.mjs';
globalThis.pdfjsWorker={WorkerMessageHandler};
const need=(x)=>{if(!x)throw Error('closed-source-proof');},hash=async b=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',b)),v=>v.toString(16).padStart(2,'0')).join(''),overlap=(a,b)=>a[0]<b[2]&&b[0]<a[2]&&a[1]<b[3]&&b[1]<a[3],inside=(a,b)=>a[0]>=b[0]&&a[1]>=b[1]&&a[2]<=b[2]&&a[3]<=b[3],hex=v=>v.map(x=>x.toString(16).padStart(2,'0')).join('');
let stage='source-read';globalThis.telP1BackgroundProbe=async()=>{
 let task;const at=performance.now();
 try{
  const source=new Uint8Array(await (await fetch('/source.pdf',{cache:'no-store'})).arrayBuffer()),sourceSHA=await hash(source);need(sourceSHA==='74e5101041acbe79c79ffbb571f20b04756fec4f42e5b6223520d47c49321e03');
  stage='source-page1';task=getDocument({data:source.slice(),disableFontFace:true,fontExtraProperties:true,useSystemFonts:true,isEvalSupported:false,useWasm:true,useWorkerFetch:false,BinaryDataFactory:EmbeddedPdfBinaryData,stopAtErrors:true});
  const doc=await task.promise;need(doc.numPages===7);const pg=await doc.getPage(1),raw=await pg.getTextContent(),view=pg.getViewport({scale:1}),{section}=await extractNativePdfPageText({pg,raw,view,p:1,OPS}),u=section.units[9],owner=nativeItemOwnershipForPage(section)?.rows?.[9];need(owner&&H(u.orig)==='4d745a714164f1b46bfa8dccd3c471f32952b3eb781b9fc1d9119f4bf8dd3939');
  stage='source-operators';const list=await pg.getOperatorList(),annotations=await pg.getAnnotations({intent:'any'});need(list.fnArray.length<=6000);
  stage='source-exact-style';const transcript=captureBoundedNativeLogicalStyleTranscript(pg,list,OPS);need(transcript&&!transcript.modes.length);const owned=compileExactNativeOwnedShowTranscript(raw.items,transcript.out);need(owned);
  const pins=[
   [4,'8bd133cfd550642d00ecb79a79b3c7186aa25775005ba1fbd4e9f03d11d0651b','94910b1979b43c724b10ea2dc2ace23d008dcc3b1cea6653068dc015cb42b05e'],
   [5,'07f6348232fa8fe7781d56d0db77330205eb126c30c5a0f8e5ecbf0f26b282e0','580fbf18d4232c86c4623a7949b42ca8943dbbd9c769625eb8cd41f631577c27'],
   [9,'4d745a714164f1b46bfa8dccd3c471f32952b3eb781b9fc1d9119f4bf8dd3939','7b68fe5510851da3d89100c569d3265e044d8656d95750c376b7a0972dea7330'],
   [11,'a10450e47a5eb4b5576be93e5da0c4c33a88078b18d222e3e18d9b45e309d949','9b9623820f01c15c4e95ce6c89e38b185ecfee7bbb5f6a787ec4398f13145d72']
  ],rows=[];
  for(const [ordinal,rawSHA,logicalSHA] of pins){
   const u=section.units[ordinal],owner=nativeItemOwnershipForPage(section)?.rows?.[ordinal];need(owner&&H(u.orig)===rawSHA);const recovered=recoverNativeDamagedLigatureSource({section,unit:u,raw,list,OPS,resolveFont:id=>pg.commonObjs.get(id),resolvePath:(f,c)=>pg.commonObjs.get(f.loadedName+'_path_'+c)?.path});need(recovered?.sourceSHA===logicalSHA);
   const membership=nativeOwnedLineIndicesForPage(section,ordinal,raw);need(membership?.length===u.boxes.length);const lines=u.boxes.map((b,i)=>{const proof=owned.line(membership[i],b.text);need(proof?.indexes?.length);return proof.indexes.map(index=>{const r=transcript.out[index],style=r.style;return {operator:r.i,sourceSHA:H(r.text),characters:r.text.length,eligible:r.eligible,endsColon:/[:：]\s*$/u.test(r.text),hasColon:/[:：]/u.test(r.text),style:style?{ink:style.ink,bold:style.bold,italic:style.italic,faceSHA:H(style.font)}:null};});});
   rows.push({ordinal,rawSHA,logicalSHA,lines});
  }
  stage='source-style-current';return {status:'source-only-observed',sourceSHA,page:1,rows,annotationCount:annotations.length,elapsedMs:Math.round(performance.now()-at),physicalAcceptance:'held',saveVerified:false,wholeDocumentSemanticAcceptance:false};
 }catch(e){return {status:'source-only-held',stage,elapsedMs:Math.round(performance.now()-at),physicalAcceptance:'held',saveVerified:false,wholeDocumentSemanticAcceptance:false};}
 finally{await task?.destroy();}
};
