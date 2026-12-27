// Actual source-byte/native/operator rebind, not an OCR replay or a metadata
// success assertion. Historical crop receipts remain explicitly source-only.
import {readFile,lstat,realpath,writeFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import path from 'node:path';
import {getDocument,OPS,VerbosityLevel} from 'pdfjs-dist/legacy/build/pdf.mjs';
import {planSourceGraphics} from './current-product-qa-graphics.mjs';
import {viewportPixelBox} from './private-fixture-output-observation.mjs';
import {readDurableGraphicPlan,durableGraphicScope,rebindDurableGraphicPage} from './graphic-durable-source.mjs';
const H=x=>createHash('sha256').update(x).digest('hex'),need=(v,s)=>{if(!v)throw Error(s);};
const manifestSHA='18712042fed9d8f5d6cf903f365b2892f6be934f14910747b55de0e0e0e498a5';
const root=process.env.PRIVATE_FIXTURE_ROOT,output=process.env.GRAPHIC_DURABLE_OUTPUT,run=process.env.HISTORICAL_SOURCE_RUN,shard=Number(process.env.SHARD);
let stage='identity';
try{
 need(process.env.GITHUB_REPOSITORY==='devilbats80224-pixel/offline-manual-translator-public-fixtures'&&process.env.PRIVATE_REPO==='false'&&process.env.PRIVATE_REPO_ID==='1509056338'&&process.env.REPO_OWNER_ID==='260052141'&&process.env.GITHUB_EVENT_NAME==='pull_request'&&process.env.PR_HEAD_REPO_ID==='1509056338','exact fixture CI identity');
 need(path.isAbsolute(root??'')&&path.isAbsolute(output??'')&&process.env.RUNNER_TEMP&&path.relative(process.env.RUNNER_TEMP,output).split(path.sep)[0]!=='..','bounded local CI paths');
 const exact=async(p,max)=>{const st=await lstat(p);need(st.isFile()&&!st.isSymbolicLink()&&await realpath(p)===p&&st.size<=max,'exact regular input');return readFile(p);};
 stage='pinned-historical-custody';const manifest=await exact(path.join(root,'manifest.json'),1_000_000);need(H(manifest)===manifestSHA,'fixed manifest');
 const plan=readDurableGraphicPlan(await exact(path.join(root,'ci','graphic-durable-source-plan.json'),2_000_000),process.env.DURABLE_PLAN_SHA);need(plan.manifestSHA===manifestSHA,'exact historical manifest');
 const specs=JSON.parse(manifest).rows,byId=new Map(specs.map(q=>[q.id,q]));need(byId.size===51&&specs.length===51&&specs.reduce((n,q)=>n+q.pages,0)===384,'fixed source census');
 const scope=durableGraphicScope(plan,run,shard),results=[];
 for(const document of new Set(scope.pages.map(q=>q.document))){
  const spec=byId.get(document);need(spec,'document custody');
  stage='actual-original-bytes';const bytes=await exact(path.join(root,'fixtures',document+'.pdf'),24*1024*1024);need(bytes.length===spec.bytes&&H(bytes)===spec.sha256,'original bytes changed');
  const task=getDocument({data:new Uint8Array(bytes),isEvalSupported:false,disableFontFace:true,useSystemFonts:false,verbosity:VerbosityLevel.ERRORS});
  try{const pdf=await task.promise;need(pdf.numPages===spec.pages,'original page count');
   for(const q of scope.pages.filter(q=>q.document===document)){
    stage='actual-original-native-operator-geometry';need(q.edition===spec.sha256&&q.page<=spec.pages,'original page edition');const page=await pdf.getPage(q.page);
    try{const raw=await page.getTextContent(),viewport=page.getViewport({scale:2});need(raw.items.length<=20000,'bounded native items');
     const items=raw.items.filter(i=>typeof i.str==='string'&&i.str.trim()).map(i=>{const x=i.transform[4],y=i.transform[5],w=i.width,h=i.height,pixelBox=viewportPixelBox(viewport,x,y,w,h);return {text:i.str,x,y,w,h,pixelBox,upright:Math.abs(i.transform[1])<.02&&Math.abs(i.transform[2])<.02&&i.transform[0]>0&&i.transform[3]>0};});
     const current={document,edition:spec.sha256,page:q.page,sourceNativeSHA:H(JSON.stringify(items)),sourceGeometrySHA:H(JSON.stringify([page.view,page.rotate])),graphicPlan:planSourceGraphics(await page.getOperatorList(),OPS,viewport,(await page.getAnnotations({intent:'display'})).length)};
     results.push(rebindDurableGraphicPage(q,current));
    }finally{page.cleanup();}
   }
  }finally{await task.destroy();}
 }
 stage='complete-historical-source-scope';const count=results.reduce((n,q)=>n+q.historicalMembers,0),contexts=results.reduce((n,q)=>n+q.historicalContexts,0);need(count===scope.members&&contexts===scope.contexts&&results.length===scope.pages.length,'scope incomplete');
 const result={schema:'durable-historical-graphic-source-rebind-v1',manifestSHA,planSHA:process.env.DURABLE_PLAN_SHA,historicalIndexSHA:plan.historicalIndexSHA,historicalRun:run,shard,currentProductCommit:process.env.PUBLIC_COMMIT,currentProductTree:process.env.PUBLIC_TREE,fixtureCheckoutSHA:process.env.GITHUB_SHA,workflowRun:process.env.GITHUB_RUN_ID,workflowAttempt:process.env.GITHUB_RUN_ATTEMPT,sourceOnly:true,currentOCR:false,acceptance:false,sourceCoverageAcceptance:'unknown',semanticAcceptance:'unknown',visualAcceptance:'unknown',historicalMembers:count,historicalCropContexts:contexts,results};
 const body=JSON.stringify(result);await writeFile(output,body,{flag:'wx',mode:0o600});
 console.log(JSON.stringify({stage,historicalMembers:count,historicalCropContexts:contexts,affectedPages:results.length,receiptSHA:H(body),currentOCR:false,acceptance:false}));
}catch{console.error(JSON.stringify({stage,expected:'exact historically reviewed source/native/operator and complete ROI identities',actual:'held',nextAction:'obtain exact current typed source receipt and review changed ROI only; never reuse foreign prior evidence'}));process.exitCode=1;}
