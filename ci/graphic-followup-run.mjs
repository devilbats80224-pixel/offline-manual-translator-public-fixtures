// Follow-up harness adapter, not yet wired to a repository workflow.
// Its receipt bytes/pin and fixed manifest pin must come from the previously
// verified run artifact, not from OCR or self-hashing an arbitrary file.
import {readFile,lstat,realpath,writeFile} from 'node:fs/promises';
import {spawnSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import path from 'node:path';
import {getDocument,VerbosityLevel,OPS} from 'pdfjs-dist/legacy/build/pdf.mjs';
import {planSourceGraphics} from './current-product-qa-graphics.mjs';
import {selectRemainingGraphicScope,observeRemainingGraphicPage} from './graphic-followup-grouping.mjs';
import {viewportPixelBox,parsePpm} from './private-fixture-output-observation.mjs';
const sha=x=>createHash('sha256').update(x).digest('hex'),need=(v,s)=>{if(!v)throw Error(s)};
const manifestSHA='18712042fed9d8f5d6cf903f365b2892f6be934f14910747b55de0e0e0e498a5';
const fixtureRoot=process.env.PRIVATE_FIXTURE_ROOT,receiptPath=process.env.GRAPHIC_NEGATIVE_PRIOR_RECEIPT,receiptSHA=process.env.GRAPHIC_NEGATIVE_PRIOR_SHA,packageSHA=process.env.GRAPHIC_NEGATIVE_PACKAGE_SHA,expectedNegativeCount=Number(process.env.GRAPHIC_NEGATIVE_COUNT),out=process.env.GRAPHIC_NEGATIVE_OUTPUT;
let stage='identity';
try{
 need(process.env.GITHUB_REPOSITORY==='devilbats80224-pixel/offline-manual-translator-public-fixtures'&&process.env.PRIVATE_REPO==='false'&&process.env.PRIVATE_REPO_ID==='1509056338'&&process.env.REPO_OWNER_ID==='260052141'&&process.env.GITHUB_EVENT_NAME==='pull_request'&&process.env.PR_HEAD_REPO_ID==='1509056338','exact fixture CI identity');
 need([fixtureRoot,receiptPath,out].every(p=>path.isAbsolute(p??''))&&process.env.RUNNER_TEMP&&path.relative(process.env.RUNNER_TEMP,receiptPath).split(path.sep)[0]!=='..'&&path.relative(process.env.RUNNER_TEMP,out).split(path.sep)[0]!=='..','bounded local CI paths');
 const readExact=async(p,max)=>{const st=await lstat(p);need(st.isFile()&&!st.isSymbolicLink()&&await realpath(p)===p&&st.size<=max,'exact regular input');return readFile(p);};
 const mb=await readExact(path.join(fixtureRoot,'manifest.json'),1_000_000);need(sha(mb)===manifestSHA,'fixed original manifest');
 const manifest=JSON.parse(mb),byId=new Map(manifest.rows.map(x=>[x.id,x]));need(byId.size===51&&manifest.rows.length===51&&manifest.rows.reduce((n,x)=>n+x.pages,0)===384,'fixed source census');
 stage='prior-exact-receipt';
 const planPath=path.join(fixtureRoot,'ci','remaining615-unscreened2779-scope.json'),planBytes=await readExact(planPath,100_000);need(sha(planBytes)===process.env.FOLLOWUP_PLAN_SHA,'exact followup plan');const plan=JSON.parse(planBytes),shard=Number(process.env.SHARD);const entry=plan.shards.find(r=>r.shard===shard);need(entry&&entry.receiptSHA===receiptSHA&&entry.packageSHA===packageSHA&&Object.values(entry.counts).reduce((n,x)=>n+x,0)===expectedNegativeCount,'exact followup artifact binding');
 const receiptBytes=await readExact(receiptPath,32*1024*1024),scope=selectRemainingGraphicScope(plan,receiptBytes,shard);
 const results=[];
 for(const id of [...new Set(scope.pages.map(p=>p.document))]){
  const row=byId.get(id);need(row,'fixed selected document');
  const bytes=await readExact(path.join(fixtureRoot,'fixtures',id+'.pdf'),24*1024*1024);need(bytes.length===row.bytes&&sha(bytes)===row.sha256,'fixed edition bytes');
  const task=getDocument({data:new Uint8Array(bytes),isEvalSupported:false,disableFontFace:true,useSystemFonts:false,verbosity:VerbosityLevel.ERRORS});
  try{
   const pdf=await task.promise;need(pdf.numPages===row.pages,'fixed page count');
   for(const p of scope.pages.filter(x=>x.document===id)){
    stage='exact-source-page-identity';need(p.edition===row.sha256&&p.page<=row.pages,'fixed source page');
    const page=await pdf.getPage(p.page);
    try{
     const t=await page.getTextContent(),viewport=page.getViewport({scale:2});need(t.items.length<=20000,'bounded native page');
     const operatorList=await page.getOperatorList(),graphicPlan=planSourceGraphics(operatorList,OPS,viewport,(await page.getAnnotations({intent:'display'})).length),names=new Map(Object.entries(OPS).map(([k,v])=>[v,k])),operatorNames=operatorList.fnArray.map(v=>names.get(v));
     const geometry=JSON.stringify([page.view,page.rotate]),items=t.items.filter(i=>typeof i.str==='string'&&i.str.trim()).map(i=>{const x=i.transform[4],y=i.transform[5],w=i.width,h=i.height,pixelBox=viewportPixelBox(viewport,x,y,w,h);return {text:i.str,x,y,w,h,pixelBox,upright:Math.abs(i.transform[1])<.02&&Math.abs(i.transform[2])<.02&&i.transform[0]>0&&i.transform[3]>0};});
     // Reproduce the original independent 144dpi source raster once per
     // affected page; no product upload, target Save, full-document OCR, or
     // OCR on any other region.
     stage='exact-source-raster';const r=spawnSync('pdftoppm',['-f',String(p.page),'-l',String(p.page),'-r','144','-cropbox','-singlefile','-'],{input:bytes,maxBuffer:50*1024*1024,timeout:20000,windowsHide:true});need(r.status===0&&r.stdout?.length,'source raster held');
     const frame=parsePpm(r.stdout);need(Math.abs(frame.width-viewport.width)<=1&&Math.abs(frame.height-viewport.height)<=1,'source raster geometry');
     stage='exact-negative-crops';
     const current={document:id,page:p.page,edition:row.sha256,sourceNativeSHA:sha(JSON.stringify(items)),sourceGeometrySHA:sha(geometry),graphicPlan,operatorNames,frame};
     const result=await observeRemainingGraphicPage(p,current,{recognize:(ppm,input,{psm,timeoutMs})=>{
      const o=spawnSync('tesseract',['stdin','stdout','-l','eng','--psm',String(psm),'tsv'],{input:ppm,maxBuffer:2*1024*1024,timeout:timeoutMs,windowsHide:true});need(o.status===0&&o.stdout?.length,'alternate OCR held');return o.stdout.toString('utf8');
     }});
     results.push(result);
    }finally{page.cleanup();}
   }
  }finally{await task.destroy();}
 }
 const total=results.reduce((n,p)=>n+p.originalMemberCount,0),tinyGroupCount=results.reduce((n,p)=>n+p.tinyGroupCount,0);need(total===expectedNegativeCount&&tinyGroupCount===(({1:67,6:1,11:2})[shard]??0),'complete selected member/group census');
 const content=JSON.stringify({schema:'graphic-remaining-followup-run-v1',receiptSHA,manifestSHA,packageSHA,scopeSHA:sha(JSON.stringify(scope)),selectedRegions:total,tinyGroupCount,sourceOnly:true,acceptance:false,results});
 await writeFile(out,content,{flag:'wx',mode:0o600});
 console.log(JSON.stringify({stage:'exact-remaining-source-followup',selectedRegions:total,tinyGroupCount,affectedPages:results.length,receiptSHA:sha(content),acceptance:false,modelCalls:0,paintAccepted:0}));
}catch{console.error(JSON.stringify({stage,expected:'exact previous source-negative regions and independently bound source geometry',actual:'held'}));process.exitCode=1;}
