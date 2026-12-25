// Reuse exact source-only physical OCR observer; no product upload, model,
// full-document scan, target paint, or raw artifact.
import {readFile,lstat,realpath,writeFile} from 'node:fs/promises';
import {spawnSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import path from 'node:path';
import {getDocument,VerbosityLevel,OPS} from 'pdfjs-dist/legacy/build/pdf.mjs';
import {planSourceGraphics} from './current-product-qa-graphics.mjs';
import {selectCurrentUncoveredGraphicScope} from './current-uncovered-graphic-scope.mjs';
import {observeRemainingGraphicPage} from './graphic-followup-grouping.mjs';
import {viewportPixelBox,parsePpm} from './private-fixture-output-observation.mjs';
const H=x=>createHash('sha256').update(x).digest('hex'),need=(v,s)=>{if(!v)throw Error(s)};
const root=process.env.PRIVATE_FIXTURE_ROOT,temp=process.env.RUNNER_TEMP,receiptPath=process.env.UNCOVERED_RECEIPT,output=process.env.UNCOVERED_OUTPUT,shard=Number(process.env.SHARD);
let stage='identity';
try{
 need(process.env.GITHUB_REPOSITORY==='devilbats80224-pixel/offline-manual-translator-public-fixtures'&&process.env.PRIVATE_REPO==='false'&&process.env.PRIVATE_REPO_ID==='1509056338'&&process.env.REPO_OWNER_ID==='260052141'&&process.env.GITHUB_EVENT_NAME==='pull_request'&&process.env.PR_HEAD_REPO_ID==='1509056338','exact fixture CI identity');
 const under=(base,file)=>path.isAbsolute(base??'')&&path.isAbsolute(file??'')&&path.relative(base,file)!==''&&!path.relative(base,file).startsWith('..'+path.sep)&&path.relative(base,file)!=='..';
 need(path.isAbsolute(root??'')&&under(temp,receiptPath)&&under(temp,output),'bounded input/output');
 const readExact=async(p,max)=>{const st=await lstat(p);need(st.isFile()&&!st.isSymbolicLink()&&await realpath(p)===p&&st.size<=max,'exact regular input');return readFile(p);};
 const pb=await readExact(path.join(root,'ci','current-uncovered-graphic-plan.json'),100_000);need(H(pb)===process.env.UNCOVERED_PLAN_SHA,'current plan seal');const plan=JSON.parse(pb);
 const mb=await readExact(path.join(root,'manifest.json'),1_000_000);need(H(mb)===plan.manifestSHA,'fixed manifest');const manifest=JSON.parse(mb),byId=new Map(manifest.rows.map(x=>[x.id,x]));need(byId.size===51&&manifest.rows.length===51&&manifest.rows.reduce((n,x)=>n+x.pages,0)===384,'fixed source census');
 stage='exact-current-artifact';
 const scope=selectCurrentUncoveredGraphicScope(plan,await readExact(receiptPath,25_000_000),shard);
 const results=[];
 for(const id of [...new Set(scope.pages.map(p=>p.document))]){
  const row=byId.get(id);need(row&&/^[a-z0-9-]{1,100}$/u.test(id),'fixed selected document');
  const bytes=await readExact(path.join(root,'fixtures',id+'.pdf'),24*1024*1024);need(bytes.length===row.bytes&&H(bytes)===row.sha256,'fixed edition');
  const task=getDocument({data:new Uint8Array(bytes),isEvalSupported:false,disableFontFace:true,useSystemFonts:false,verbosity:VerbosityLevel.ERRORS});
  try{
   const pdf=await task.promise;need(pdf.numPages===row.pages,'fixed page count');
   for(const p of scope.pages.filter(x=>x.document===id)){
    stage='exact-source-page';need(p.edition===row.sha256&&p.page<=row.pages,'fixed source page');
    const page=await pdf.getPage(p.page);
    try{
     const text=await page.getTextContent(),view=page.getViewport({scale:2});need(text.items.length<=20000,'bounded native page');
     const list=await page.getOperatorList(),annotations=await page.getAnnotations({intent:'any'});need(annotations.length===0,'annotation source held');
     const graphicPlan=planSourceGraphics(list,OPS,view,0),names=new Map(Object.entries(OPS).map(([k,v])=>[v,k])),operatorNames=list.fnArray.map(v=>names.get(v));
     const geometry=JSON.stringify([page.view,page.rotate]),items=text.items.filter(i=>typeof i.str==='string'&&i.str.trim()).map(i=>{const x=i.transform[4],y=i.transform[5],w=i.width,h=i.height,pixelBox=viewportPixelBox(view,x,y,w,h);return {text:i.str,x,y,w,h,pixelBox,upright:Math.abs(i.transform[1])<.02&&Math.abs(i.transform[2])<.02&&i.transform[0]>0&&i.transform[3]>0};});
     stage='current-original-source-raster';const r=spawnSync('pdftoppm',['-f',String(p.page),'-l',String(p.page),'-r','144','-cropbox','-singlefile','-'],{input:bytes,maxBuffer:50*1024*1024,timeout:20000,windowsHide:true});need(r.status===0&&r.stdout?.length,'source raster held');
     const frame=parsePpm(r.stdout);need(Math.abs(frame.width-view.width)<=1&&Math.abs(frame.height-view.height)<=1,'source raster geometry');
     stage='only-uncovered-source-rois';
     results.push(await observeRemainingGraphicPage(p,{document:id,page:p.page,edition:row.sha256,sourceNativeSHA:H(JSON.stringify(items)),sourceGeometrySHA:H(geometry),graphicPlan,operatorNames,frame},{recognize:(ppm,_input,{psm,timeoutMs})=>{
      const o=spawnSync('tesseract',['stdin','stdout','-l','eng','--psm',String(psm),'tsv'],{input:ppm,maxBuffer:2*1024*1024,timeout:timeoutMs,windowsHide:true});need(o.status===0&&o.stdout?.length,'independent OCR held');return o.stdout.toString('utf8');
     }}));
    }finally{page.cleanup();}
   }
  }finally{await task.destroy();}
 }
 const selectedRegions=results.reduce((n,p)=>n+p.originalMemberCount,0);need(selectedRegions===scope.selected.length&&results.length===scope.pages.length,'complete exact selected source census');
 const body=JSON.stringify({schema:'current-uncovered-graphic-source-run-v1',run:plan.run,attempt:plan.attempt,publicCommit:plan.publicCommit,packageSHA:plan.packageSHA,selectionSHA:scope.selectionSHA,shard,selectedRegions,sourceOnly:true,acceptance:false,modelCalls:0,paintAccepted:0,results});
 await writeFile(output,body,{flag:'wx',mode:0o600});
 console.log(JSON.stringify({stage:'current-uncovered-source-followup',selectedRegions,affectedPages:results.length,ocrAttempts:results.reduce((n,p)=>n+p.attempted,0),receiptSHA:H(body),acceptance:false,modelCalls:0,paintAccepted:0}));
}catch{console.error(JSON.stringify({stage,expected:'exact latest current uncovered source scope only',actual:'held',acceptance:false}));process.exitCode=1;}
