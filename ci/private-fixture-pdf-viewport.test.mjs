import {test} from 'node:test';import assert from 'node:assert/strict';import {readFile} from 'node:fs/promises';import {getDocument,VerbosityLevel} from 'pdfjs-dist/legacy/build/pdf.mjs';import {sha,viewportPixelBox} from './private-fixture-output-observation.mjs';
test('actual pinned PDF.js current viewport and exact owner fixture native source readback before model',async()=>{
 const root=process.env.PRIVATE_FIXTURE_ROOT;assert.ok(root);
 const m=JSON.parse(await readFile(root+'/manifest.json','utf8')),r=m.rows.find(x=>x.id==='foamtec-03');
 const bytes=await readFile(root+'/fixtures/foamtec-03.pdf');assert.equal(sha(bytes),r.sha256);
 const task=getDocument({data:new Uint8Array(bytes),isEvalSupported:false,disableFontFace:true,useSystemFonts:false,verbosity:VerbosityLevel.ERRORS});
 try{
  const pdf=await task.promise;assert.equal(pdf.numPages,r.pages);const p=await pdf.getPage(1);
  try{
   const viewport=p.getViewport({scale:2}),t=await p.getTextContent(),i=t.items.find(x=>typeof x.str==='string'&&x.str.trim());assert.ok(i);
   assert.equal(typeof viewport.convertToViewportRectangle,'undefined','actual removed API reproduced');
   assert.throws(()=>viewport.convertToViewportRectangle([0,0,1,1]),TypeError);
   const box=viewportPixelBox(viewport,i.transform[4],i.transform[5],i.width,i.height);
   assert.ok(box.every(Number.isFinite)&&box[2]>=box[0]&&box[3]>=box[1]);
  }finally{p.cleanup();}
 }finally{await task.destroy();}
});
