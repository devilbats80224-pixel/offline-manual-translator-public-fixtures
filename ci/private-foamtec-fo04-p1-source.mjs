// Exact fixed rotated page native source; no paint, model, browser or owner device mutation.
import {readFile} from 'node:fs/promises';import {createHash} from 'node:crypto';import {fileURLToPath} from 'node:url';
import {getDocument,OPS} from 'pdfjs-dist/legacy/build/pdf.mjs';import {extractNativePdfPageText} from '../src/native-page-text.mjs';import {renderText,verifySavedProcedure} from '../src/core.mjs';
const edition='d321224692b53902043c190366a761ac219177a4acf0c178db9c4462c36efc9c',title='AMAT Centura®* Chamber',caption='AMAT Centura® 5200 chamber before wet clean.',target='AMAT Centura® 5200 Chamber 濕式清潔前。';
const need=(v,s)=>{if(!v)throw Error(s);},sha=b=>createHash('sha256').update(b).digest('hex');let stage='identity',task;
try{
 need(process.env.GITHUB_REPOSITORY==='devilbats80224-pixel/offline-manual-translator-public-fixtures'&&process.env.PRIVATE_REPO==='true'&&process.env.PRIVATE_REPO_ID==='1509056338','owner-only');
 const bytes=await readFile('../fixtures/foamtec-04.pdf');need(sha(bytes)===edition,'exact-original');stage='exact-native-rotated-source';
 task=getDocument({data:new Uint8Array(bytes),disableFontFace:true,isEvalSupported:false,useSystemFonts:false,useWorkerFetch:false,standardFontDataUrl:fileURLToPath(new URL('../node_modules/pdfjs-dist/standard_fonts/',import.meta.url)),wasmUrl:fileURLToPath(new URL('../node_modules/pdfjs-dist/wasm/',import.meta.url))});const doc=await task.promise,pg=await doc.getPage(1),raw=await pg.getTextContent();
 need(pg.rotate===90&&raw.items.filter(r=>r.str==='5200').length===1,'actual-print-model-atom');const n=await extractNativePdfPageText({pg,raw,view:pg.getViewport({scale:1}),p:1,OPS,documentDigest:edition});const units=n.section.units,lines=units.map(u=>u.text),callsInSource=(lines.join(' ').match(/5200/g)??[]).length;
 if(process.env.FO04_EXPECT_RED==='1'){need(units.length===12&&callsInSource===0&&!lines.includes(caption),'baseline-drops-model');console.log(JSON.stringify({stage,baselineRed:true,nativeUnits:units.length,printedModelAtoms:1,extractedModelAtoms:0,visualAccepted:0}));}
 else{
  need(units.length===3&&lines[0]===title&&lines[1]===caption&&callsInSource===1,'two-distinct-complete-source-groups');
  need(units.slice(0,2).every(u=>u.boxes.length&&u.boxes.every(b=>b.noOverlay&&b.recoveredRotatedCaption))&&units[0].boxes[0].x+units[0].boxes[0].w<units[1].boxes[0].x,'distinct-source-no-overlay');
  stage='verified-source-reading';let callbacks=0;const no=()=>{callbacks++;throw Error('model-disabled');},ctx={documentDigest:edition,sourcePage:1,nativePageLines:lines};
  const a=await renderText(title,new Map(),no,ctx),b=await renderText(caption,new Map(),no,ctx);need(a.text===title&&b.text===target&&await verifySavedProcedure(caption,target,new Map(),ctx)&&callbacks===0,'exact-approved-reading');
  console.log(JSON.stringify({stage,nativeUnits:units.length,printedModelAtoms:1,extractedModelAtoms:1,completeSourceGroups:2,protectedTitle:1,verifiedCaption:1,savedCaption:1,noOverlay:2,providerCalls:0,visualAccepted:0}));}
 pg.cleanup();
}catch(e){console.error(JSON.stringify({stage,expected:'exact original rotated model and separate title and caption source positions',actual:'held',reason:e.message?.match(/^[a-z-]+$/u)?e.message:'typed-stage-held'}));process.exitCode=1;}finally{await task?.destroy().catch(()=>{});}
