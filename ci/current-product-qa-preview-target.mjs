// Actual hosted targeted Preview: one pre-existing original, product's same
// real mobile UI harness, no Save. Child output is private scratch memory;
// project only closed fields, never raw DOM/progress/exception messages.
import {spawnSync} from 'node:child_process';
import {readFile,lstat,mkdir,writeFile,appendFile,realpath} from 'node:fs/promises';
import {createReadStream} from 'node:fs';
import {createHash} from 'node:crypto';
import {fileURLToPath} from 'node:url';
import path from 'node:path';
export const target=Object.freeze({id:'foamtec-10',edition:'e0d1ddd1ce70631d6b9eec37859238098472c962a8028444de849a10c5d07acf',page:5,ordinal:4,sourceSHA:'b9ca42d0d48d396d82ea045f3d6eedf300684ecdb3d21c364987b9895b9b3154',targetSHA:'76907a1ac23764bfefce11a1ec022662d44df7d2461e97482fd73cdfd326db2b',pages:7,bytes:2793081,shard:1});
const sha=b=>createHash('sha256').update(b).digest('hex'),hex=x=>typeof x==='string'&&/^[0-9a-f]{64}$/u.test(x),need=(v,s)=>{if(!v)throw Error(s);};
const fileSHA=async p=>{const h=createHash('sha256');for await(const b of createReadStream(p))h.update(b);return h.digest('hex');};
const heldStages=new Set(['held-launch','held-load','held-upload','held-whole-translation','held-target-preview-open','held-target-preview-select','held-target-preview-ready','held-target-preview-readback','actual-adaptive-preview-held','browser-page-crash','browser-disconnected']);
const details=new Set(['target-closed','timeout','assertion-held','other-held']);
export function projectTargetOutcome({stdout,status,packageSHA}={}){
 const base={schema:'targeted-actual-adaptive-preview-v1',...target,packageSHA,saveVerified:false,wholeDocumentSemanticAcceptance:false,accepted:false};
 if(!hex(packageSHA)||typeof stdout!=='string'||stdout.length>1024*1024)return {...base,stage:'target-harness-output-held'};
 let rows=[];for(const line of stdout.split(/\r?\n/u)){try{const r=JSON.parse(line);if(r&&typeof r==='object')rows.push(r);}catch{/* untrusted child logs never printed */}}
 const completed=rows.filter(r=>r.stage==='actual-adaptive-preview-accepted');
 const frame=x=>Array.isArray(x)&&x.length===3&&Number.isSafeInteger(x[0])&&Number.isSafeInteger(x[1])&&x[0]>1&&x[1]>1&&x[0]*x[1]<=1440000&&hex(x[2]);
 if(status===0&&completed.length===1){
  const r=completed[0],s=r.dataset;let trace=[];try{trace=JSON.parse(s?.adaptivePreviewTrace??'[]');}catch{}
  if(r.packageSHA===packageSHA&&r.edition===target.edition&&r.targetPage===target.page&&r.knownTarget===true&&r.outward===0&&Array.isArray(r.errors)&&r.errors.length===0&&s?.renderPath==='direct'&&s.page===String(target.page)&&s.ready==='true'&&s.imagesReady==='true'&&s.updating!=='true'&&Array.isArray(trace)&&trace.includes('adaptive-owner-accepted')&&trace.includes('direct-adaptive-committed')&&frame(r.before)&&frame(r.after)&&r.before[0]===r.after[0]&&r.before[1]===r.after[1]&&r.before[2]!==r.after[2])
   return {...base,stage:'actual-targeted-adaptive-preview-accepted',accepted:true,knownTarget:true,adaptiveOwnerAccepted:true,renderPath:'direct',width:r.before[0],height:r.before[1],originalCanvasSHA:r.before[2],translatedCanvasSHA:r.after[2],outward:0,errors:0};
 }
 const last=rows.filter(r=>heldStages.has(r.stage)).at(-1);
 return {...base,stage:last?.stage??'target-harness-held',detail:details.has(last?.detail)?last.detail:'unproved',outward:Number.isSafeInteger(last?.outward)&&last.outward>=0?last.outward:null,errors:Array.isArray(last?.errors)?Math.min(last.errors.length,100):null};
}
if(process.argv[1]&&path.resolve(process.argv[1])===fileURLToPath(import.meta.url)){
 const root=process.env.PRIVATE_FIXTURE_ROOT,packageSHA=process.env.PUBLIC_BATCH_PACKAGE_SHA,run=process.env.GITHUB_RUN_ID,attempt=process.env.GITHUB_RUN_ATTEMPT;
 need(process.env.PUBLIC_BATCH_PREVIEW_ONLY==='1'&&process.env.PUBLIC_BATCH_PREVIEW_TARGET==='foamtec-10-p5'&&process.env.PUBLIC_BATCH_SHARD==='1'&&process.env.GITHUB_EVENT_NAME==='workflow_dispatch'&&path.isAbsolute(root)&&hex(packageSHA)&&/^\d+$/u.test(run??'')&&/^\d+$/u.test(attempt??'')&&path.isAbsolute(process.env.RUNNER_TEMP??'')&&path.isAbsolute(process.env.GITHUB_OUTPUT??''),'targeted Preview identity');
 const manifest=await readFile(path.join(root,'manifest.json'));need(sha(manifest)==='18712042fed9d8f5d6cf903f365b2892f6be934f14910747b55de0e0e0e498a5','targeted source manifest');
 const rows=JSON.parse(manifest).rows.filter(r=>r.id===target.id);need(rows.length===1&&rows[0].sha256===target.edition&&rows[0].bytes===target.bytes&&rows[0].pages===target.pages,'targeted original edition');
 const source=path.join(await realpath(path.join(root,'fixtures')),target.id+'.pdf'),html=path.resolve('dist/維修手冊_離線翻譯.html'),st=await lstat(source);
 need(st.isFile()&&!st.isSymbolicLink()&&st.size===target.bytes&&await realpath(source)===source&&await fileSHA(source)===target.edition&&await fileSHA(html)===packageSHA,'targeted actual source/package bytes');
 const child=spawnSync(process.execPath,['test/native-adaptive-live-preview.mjs',source,target.edition,target.targetSHA,String(target.page),html],{encoding:'utf8',stdio:['ignore','pipe','pipe'],timeout:300000,maxBuffer:1024*1024});
 const projected=projectTargetOutcome({stdout:child.stdout,status:child.status,packageSHA});
 const result={...projected,run,attempt,fixtureCheckoutSHA:process.env.FIXTURE_CHECKOUT_SHA,publicCommit:process.env.PUBLIC_COMMIT};
 const dir=path.join(process.env.RUNNER_TEMP,'preview-target-'+run+'-'+attempt);await mkdir(dir,{mode:0o700});
 const text=JSON.stringify(result);await writeFile(path.join(dir,'target-preview-receipt.json'),text,{flag:'wx',mode:0o600});await writeFile(path.join(dir,'target-preview-receipt.sha256'),sha(text)+'\n',{flag:'wx',mode:0o600});
 await appendFile(process.env.GITHUB_OUTPUT,'targeted_receipt_ready=true\ntargeted_receipt_path='+dir+'\n');console.log(text);
 if(!result.accepted)process.exitCode=1;
}
