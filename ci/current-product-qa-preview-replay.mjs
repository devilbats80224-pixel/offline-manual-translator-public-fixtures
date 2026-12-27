// Replay one exact previously authenticated same-repository non-release
// Preview artifact. No new build, release claim, stored credential, or source
// transfer. The ephemeral workflow token is sent only to api.github.com.
import {createHash} from 'node:crypto';
import {createWriteStream} from 'node:fs';
import {readFile,mkdir,rm,lstat,writeFile} from 'node:fs/promises';
import {Readable,Transform} from 'node:stream';
import {pipeline} from 'node:stream/promises';
import {spawnSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import path from 'node:path';
import {previewSourceIdentity,previewPackageCustody} from './current-product-qa-preview-package.mjs';
export const prior=Object.freeze({repository:'devilbats80224-pixel/offline-manual-translator-public-fixtures',repositoryId:1509056338,run:52100640951,attempt:1,producerJob:161100534839,targetJob:161100710943,strict75sReadyElapsedMs:77561,fixtureCheckoutSHA:'8979fa70db255a37628659c48f260c72d538e403',artifactId:17972451867,name:'current-product-preview-package',zipBytes:93902071,zipSHA:'507540e0e4c6f324f9f887b0168a269f21b7404faeba951ab625658adffc618f',expiresAt:'2026-12-28T11:19:41Z',packageSHA:'c7f835c07b41c2cbb595bce8db4a1adadd4641b795bca32cb82150074055e783',publicCommit:'44856b5100d728d63c756050328564ff4e2dd2d2',publicTree:'82a55a8abe7dd29fc241ba9a3a565663c255295c'});
const need=(x,s)=>{if(!x)throw Error(s);};
export function validateReplayMetadata({artifact,job,run,targetJob,now=Date.now()}={}){
 try{
  const r=artifact?.workflow_run;
  return Number.isFinite(now)&&now<Date.parse(prior.expiresAt)&&artifact?.id===prior.artifactId&&artifact.name===prior.name&&artifact.size_in_bytes===prior.zipBytes&&artifact.digest==='sha256:'+prior.zipSHA&&artifact.expired===false&&artifact.expires_at===prior.expiresAt&&r?.id===prior.run&&r.repository_id===prior.repositoryId&&r.head_repository_id===prior.repositoryId&&r.head_sha===prior.fixtureCheckoutSHA&&
   run?.id===prior.run&&run.run_attempt===prior.attempt&&run.event==='workflow_dispatch'&&run.status==='completed'&&run.conclusion==='failure'&&run.head_sha===prior.fixtureCheckoutSHA&&run.repository?.id===prior.repositoryId&&run.head_repository?.id===prior.repositoryId&&job?.id===prior.producerJob&&job.run_id===prior.run&&job.head_sha===prior.fixtureCheckoutSHA&&job.status==='completed'&&job.conclusion==='success'&&job.name==='One exact current candidate build and QA regressions'&&Array.isArray(job.steps)&&
   ['Existing native observer plus current hash-only QA regressions','Existing exact public bundle builder and independent distribution verify','Run actions/upload-artifact@v4'].every(n=>job.steps.some(s=>s.name===n&&s.status==='completed'&&s.conclusion==='success'))&&targetJob?.id===prior.targetJob&&targetJob.run_id===prior.run&&targetJob.head_sha===prior.fixtureCheckoutSHA&&targetJob.status==='completed'&&targetJob.conclusion==='failure'&&targetJob.name==='Actual Preview only shard 1'&&targetJob.steps?.some(s=>s.name==='Exact Fo10 page 5 actual adaptive mobile Preview (no Save)'&&s.status==='completed'&&s.conclusion==='failure');
 }catch{return false;}
}
export function bindReplayExpected(env){
 const current=previewSourceIdentity(env);
 need(env.PUBLIC_BATCH_PREVIEW_TARGET==='foamtec-10-p5'&&env.PUBLIC_BATCH_SHARD==='1'&&env.PUBLIC_BATCH_PACKAGE_SHA===prior.packageSHA&&current.publicCommit===prior.publicCommit&&current.publicTree===prior.publicTree,'replay current source/package identity');
 return {...current,run:String(prior.run),attempt:String(prior.attempt),fixtureCheckoutSHA:prior.fixtureCheckoutSHA};
}
export async function streamExactArchive(body,output,expected=prior){
 let bytes=0;const h=createHash('sha256');const gate=new Transform({transform(chunk,enc,callback){bytes+=chunk.length;if(bytes>expected.zipBytes)return callback(Error('replay archive size'));h.update(chunk);callback(null,chunk);}});
 await pipeline(Readable.fromWeb(body),gate,createWriteStream(output,{flags:'wx',mode:0o600}));
 need(bytes===expected.zipBytes&&h.digest('hex')===expected.zipSHA,'replay archive digest/size');
}
function exactPublicBlobRedirect(location){
 try{const u=new URL(location);return u.protocol==='https:'&&!u.username&&!u.password&&(u.hostname.endsWith('.blob.core.windows.net')||u.hostname.endsWith('.actions.githubusercontent.com'))?u:null;}catch{return null;}
}
const python=String.raw`import os,sys,zipfile,stat,shutil
src,dst=sys.argv[1:]
names={'preview-candidate.json','維修手冊_離線翻譯.html'}
with zipfile.ZipFile(src) as z:
 entries=z.infolist()
 if len(entries)!=2 or set(i.filename for i in entries)!=names: raise ValueError('replay archive entries')
 for i in entries:
  mode=(i.external_attr>>16)&0o170000
  cap=65536 if i.filename=='preview-candidate.json' else 250000000
  if i.is_dir() or i.flag_bits&1 or mode not in (0,stat.S_IFREG) or not 0<i.file_size<=cap: raise ValueError('replay archive member')
  with z.open(i) as f,open(os.path.join(dst,i.filename),'xb') as g: shutil.copyfileobj(f,g,1024*1024)
`;
if(process.argv[1]&&path.resolve(process.argv[1])===fileURLToPath(import.meta.url)){
 let stage='identity',zip=null;
 try{
  const expected=bindReplayExpected(process.env),token=process.env.PREVIEW_REPLAY_TOKEN,root=process.env.RUNNER_TEMP;need(typeof token==='string'&&token.length>0&&path.isAbsolute(root),'same repository replay token/temp');
  const api='https://api.github.com/repos/'+prior.repository+'/actions/',headers={authorization:'Bearer '+token,accept:'application/vnd.github+json','x-github-api-version':'2022-11-28'};
  const get=async p=>{const res=await fetch(api+p,{headers,redirect:'error',signal:AbortSignal.timeout(30000)});need(res.ok,'replay API metadata');return res.json();};
  stage='prior-producer';const [artifact,job,producerRun,targetJob]=await Promise.all([get('artifacts/'+prior.artifactId),get('jobs/'+prior.producerJob),get('runs/'+prior.run+'/attempts/'+prior.attempt),get('jobs/'+prior.targetJob)]);need(validateReplayMetadata({artifact,job,run:producerRun,targetJob}),'replay prior producer/artifact identity or expiry');
  stage='archive-redirect';const res=await fetch(api+'artifacts/'+prior.artifactId+'/zip',{headers,redirect:'manual',signal:AbortSignal.timeout(30000)});need(res.status===302,'replay archive redirect');const location=exactPublicBlobRedirect(res.headers.get('location'));need(location,'exact official artifact storage redirect');
  stage='archive-bytes';zip=path.join(root,'verified-preview-replay-'+prior.artifactId+'.zip');
  const archive=await fetch(location,{redirect:'error',signal:AbortSignal.timeout(180000)});need(archive.ok&&archive.body,'replay archive download');
  await streamExactArchive(archive.body,zip);
  stage='archive-members';const dist=path.resolve('dist');await mkdir(dist,{mode:0o700});
  const unpack=spawnSync('python3',['-c',python,zip,dist],{stdio:['ignore','pipe','pipe'],timeout:30000,maxBuffer:65536});need(unpack.status===0,'replay ZIP exact members');
  stage='package-readback';const packageSHA=await previewPackageCustody({mode:'verify',root:dist,cwd:process.cwd(),expected,packageShaEnv:prior.packageSHA});
  const receipt=JSON.parse(await readFile(path.join(dist,'preview-candidate.json'),'utf8'));
  const meta=await lstat(path.join(dist,'preview-candidate.json'));need(meta.isFile()&&receipt.manifest?.manifestSHA&&receipt.packageSha===packageSHA,'replay manifest receipt');
  const observation={stage:'verified-exact-prior-preview-package-reused',run:prior.run,artifactId:prior.artifactId,zipBytes:prior.zipBytes,zipSHA:prior.zipSHA,packageSHA,manifestSHA:receipt.manifest.manifestSHA,publicCommit:prior.publicCommit,publicTree:prior.publicTree,priorTargetJob:prior.targetJob,priorStrict75sHeld:true,priorReadyElapsedMs:prior.strict75sReadyElapsedMs,buildRepeated:false,saveVerified:false};
  await writeFile(path.join(root,'preview-replay-package-receipt.json'),JSON.stringify(observation),{flag:'wx',mode:0o600});console.log(JSON.stringify(observation));
 }catch{console.error(JSON.stringify({stage:'preview-replay-held',firstStage:stage,buildRepeated:false,saveVerified:false}));process.exitCode=1;}
 finally{if(zip)await rm(zip,{force:true}).catch(()=>{});}
}
