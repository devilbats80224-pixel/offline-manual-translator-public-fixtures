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
export const priorTel=Object.freeze({repository:prior.repository,repositoryId:prior.repositoryId,run:52164823461,attempt:1,producerJob:161305932664,targetJob:161306171029,fixtureCheckoutSHA:'15002e445ac6351581e1e4045155cbe31b3f4a5c',artifactId:17998237134,name:'current-product-preview-package',zipBytes:93990928,zipSHA:'2bcda19b39d2c35a271a6d893f6bbbd0baeea9c7176a63776741ff0c750ac498',expiresAt:'2026-12-28T20:11:03Z',packageSHA:'4e5cdbf01cf16b0cb4d5bf8ac9650071b25cfeec92e96be778b5c431671c33f7',publicCommit:'93a79b357b98dc0eca5a6aa543090f214a796153',publicTree:'d0da5171cdf373c90bfe826f14b2d35fa4373492'});
export const priorTelSetup=Object.freeze({repository:prior.repository,repositoryId:prior.repositoryId,run:52167089959,attempt:1,producerJob:161313287731,targetJob:161313540733,fixtureCheckoutSHA:'d33461190c720c95009fc51696ab19e396cbe510',artifactId:17998693600,name:'current-product-preview-package',zipBytes:93994079,zipSHA:'30b49911da47bdbc1a7737dc0288386be06bc307099acf1cf8d8fef930ba563c',expiresAt:'2026-12-28T20:30:06Z',packageSHA:'c969bdb06c5e1ca6a94d2a7c6ac2ee448209f79c2fa6af32aa9e7c2ae0543285',publicCommit:'8475b9fa702595aa8364dab2357cf9b2f6e0d84d',publicTree:'780dbdf2ddee02ec9c31511099a88651f2e90986'});
export const priorLithiusP2=Object.freeze({repository:prior.repository,repositoryId:prior.repositoryId,run:52195132871,attempt:1,producerJob:161403728299,targetJob:161403946853,fixtureCheckoutSHA:'54c205f051f1a56e4a9c2c4c96ee61f83703be24',artifactId:18010041389,name:'current-product-preview-package',zipBytes:94026987,zipSHA:'d74084d268b2e18c9a723982a4034502b367ff78b8b7560cca8690222134c1e5',expiresAt:'2026-12-29T00:29:02Z',packageSHA:'f92965d751284ba21073ff5494ba8f982796310a4835954e58fa6cbb209e11a5',publicCommit:'efeb370613ef324efb476e1d4a00468e8e1b62f6',publicTree:'f8e604060b839a69a6d60875e410a89f08d78b9b'});
export const priorLithiusStream=Object.freeze({repository:prior.repository,repositoryId:prior.repositoryId,run:52212840264,attempt:1,producerJob:161460516156,targetJob:161460805915,fixtureCheckoutSHA:'86be47384fbfeadf7ade4a6d029516327b23550b',artifactId:18017685868,name:'current-product-preview-package',zipBytes:94038813,zipSHA:'4e958063ad442b0e0232f49c67ed75cacb63eb8588c80342f790575910c73aed',expiresAt:'2026-12-29T02:54:42Z',packageSHA:'2d7efeff34d49b7b5913a5446e4db2b7b0f1c05701998cb834603811221eb3a5',publicCommit:'3b91caa882c979757d115b2737ed0d98e80ab50a',publicTree:'721012799b1ac54ea7054f2b26e566b802648ee6'});
const isLithius=spec=>spec===priorLithiusP2||spec===priorLithiusStream;
const need=(x,s)=>{if(!x)throw Error(s);};
export function validateReplayMetadata({artifact,job,run,targetJob,now=Date.now()}={},spec=prior){
 try{
  if(spec!==prior&&spec!==priorTel&&spec!==priorTelSetup&&spec!==priorLithiusP2&&spec!==priorLithiusStream)return false;const r=artifact?.workflow_run;
  return Number.isFinite(now)&&now<Date.parse(spec.expiresAt)&&artifact?.id===spec.artifactId&&artifact.name===spec.name&&artifact.size_in_bytes===spec.zipBytes&&artifact.digest==='sha256:'+spec.zipSHA&&artifact.expired===false&&artifact.expires_at===spec.expiresAt&&r?.id===spec.run&&r.repository_id===spec.repositoryId&&r.head_repository_id===spec.repositoryId&&r.head_sha===spec.fixtureCheckoutSHA&&
   run?.id===spec.run&&run.run_attempt===spec.attempt&&run.event==='workflow_dispatch'&&run.status==='completed'&&run.conclusion===(spec===priorLithiusStream?'cancelled':'failure')&&run.head_sha===spec.fixtureCheckoutSHA&&run.repository?.id===spec.repositoryId&&run.head_repository?.id===spec.repositoryId&&job?.id===spec.producerJob&&job.run_id===spec.run&&job.head_sha===spec.fixtureCheckoutSHA&&job.status==='completed'&&job.conclusion==='success'&&job.name==='One exact current candidate build and QA regressions'&&Array.isArray(job.steps)&&
   ['Existing native observer plus current hash-only QA regressions','Existing exact public bundle builder and independent distribution verify','Run actions/upload-artifact@v4'].every(n=>job.steps.some(s=>s.name===n&&s.status==='completed'&&s.conclusion==='success'))&&targetJob?.id===spec.targetJob&&targetJob.run_id===spec.run&&targetJob.head_sha===spec.fixtureCheckoutSHA&&targetJob.status==='completed'&&targetJob.conclusion===(spec===priorLithiusStream?'cancelled':'failure')&&targetJob.name===(isLithius(spec)?'Actual Preview only shard 2':spec!==prior?'Actual Preview only shard 5':'Actual Preview only shard 1')&&targetJob.steps?.some(s=>s.name===(isLithius(spec)?'Actual exact TEL Lithius selected whole native owners only':spec!==prior?'Actual exact TEL page2 direct Canvas selected owners (isolated Save only if explicitly selected)':'Exact Fo10 page 5 actual adaptive mobile Preview (no Save)')&&s.status==='completed'&&s.conclusion===(spec===priorLithiusStream?'cancelled':'failure'));
 }catch{return false;}
}
export function bindReplayExpected(env,spec=prior){
 need(spec===prior||spec===priorTel||spec===priorTelSetup||spec===priorLithiusP2||spec===priorLithiusStream,'exact replay spec');
 const current=previewSourceIdentity(env);
 need(env.PUBLIC_BATCH_PREVIEW_TARGET===(isLithius(spec)?'reviewed-native-lithius-only':spec!==prior?'tel-current-main-reviewed':'foamtec-10-p5')&&env.PUBLIC_BATCH_SHARD===(isLithius(spec)?'2':spec!==prior?'5':'1')&&(!isLithius(spec)||env.PUBLIC_BATCH_TEL_LITHIUS_P2_REPLAY==='1')&&(spec===priorLithiusStream?env.PUBLIC_BATCH_TEL_LITHIUS_P2_STREAM==='1':env.PUBLIC_BATCH_TEL_LITHIUS_P2_STREAM!=='1')&&env.PUBLIC_BATCH_PACKAGE_SHA===spec.packageSHA&&current.publicCommit===spec.publicCommit&&current.publicTree===spec.publicTree,'replay current source/package identity');
 return {...current,run:String(spec.run),attempt:String(spec.attempt),fixtureCheckoutSHA:spec.fixtureCheckoutSHA};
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
 let stage='identity',zip=null;const spec=process.env.PUBLIC_BATCH_TEL_LITHIUS_P2_STREAM==='1'?priorLithiusStream:process.env.PUBLIC_BATCH_TEL_LITHIUS_P2_REPLAY==='1'?priorLithiusP2:process.env.PUBLIC_BATCH_TEL_DIRECT_SETUP_REPLAY==='1'?priorTelSetup:process.env.PUBLIC_BATCH_TEL_NORMAL_REPLAY==='1'?priorTel:prior;
 try{
  const expected=bindReplayExpected(process.env,spec),token=process.env.PREVIEW_REPLAY_TOKEN,root=process.env.RUNNER_TEMP;need(typeof token==='string'&&token.length>0&&path.isAbsolute(root),'same repository replay token/temp');
  const api='https://api.github.com/repos/'+spec.repository+'/actions/',headers={authorization:'Bearer '+token,accept:'application/vnd.github+json','x-github-api-version':'2022-11-28'};
  const get=async p=>{const res=await fetch(api+p,{headers,redirect:'error',signal:AbortSignal.timeout(30000)});need(res.ok,'replay API metadata');return res.json();};
  stage='prior-producer';const [artifact,job,producerRun,targetJob]=await Promise.all([get('artifacts/'+spec.artifactId),get('jobs/'+spec.producerJob),get('runs/'+spec.run+'/attempts/'+spec.attempt),get('jobs/'+spec.targetJob)]);need(validateReplayMetadata({artifact,job,run:producerRun,targetJob},spec),'replay prior producer/artifact identity or expiry');
  stage='archive-redirect';const res=await fetch(api+'artifacts/'+spec.artifactId+'/zip',{headers,redirect:'manual',signal:AbortSignal.timeout(30000)});need(res.status===302,'replay archive redirect');const location=exactPublicBlobRedirect(res.headers.get('location'));need(location,'exact official artifact storage redirect');
  stage='archive-bytes';zip=path.join(root,'verified-preview-replay-'+spec.artifactId+'.zip');
  const archive=await fetch(location,{redirect:'error',signal:AbortSignal.timeout(180000)});need(archive.ok&&archive.body,'replay archive download');
  await streamExactArchive(archive.body,zip,spec);
  stage='archive-members';const dist=path.resolve('dist');await mkdir(dist,{mode:0o700});
  const unpack=spawnSync('python3',['-c',python,zip,dist],{stdio:['ignore','pipe','pipe'],timeout:30000,maxBuffer:65536});need(unpack.status===0,'replay ZIP exact members');
  stage='package-readback';const packageSHA=await previewPackageCustody({mode:'verify',root:dist,cwd:process.cwd(),expected,packageShaEnv:spec.packageSHA});
  const receipt=JSON.parse(await readFile(path.join(dist,'preview-candidate.json'),'utf8'));
  const meta=await lstat(path.join(dist,'preview-candidate.json'));need(meta.isFile()&&receipt.manifest?.manifestSHA&&receipt.packageSha===packageSHA,'replay manifest receipt');
  const observation={stage:'verified-exact-prior-preview-package-reused',run:spec.run,artifactId:spec.artifactId,zipBytes:spec.zipBytes,zipSHA:spec.zipSHA,packageSHA,manifestSHA:receipt.manifest.manifestSHA,publicCommit:spec.publicCommit,publicTree:spec.publicTree,priorTargetJob:spec.targetJob,...(isLithius(spec)?{priorSelectedNativePreviewHeld:true,priorSelectedPage:2,...(spec===priorLithiusStream?{priorSelectedCancelled:true,diagnosticOnly:true}:{})}:spec===prior?{priorStrict75sHeld:true,priorReadyElapsedMs:spec.strict75sReadyElapsedMs}:{priorSelectedSaveHeld:true,...(spec===priorTelSetup?{priorSyntheticSetupHeld:true}:{})}),buildRepeated:false,saveVerified:false};
  await writeFile(path.join(root,'preview-replay-package-receipt.json'),JSON.stringify(observation),{flag:'wx',mode:0o600});console.log(JSON.stringify(observation));
 }catch{console.error(JSON.stringify({stage:'preview-replay-held',firstStage:stage,buildRepeated:false,saveVerified:false}));process.exitCode=1;}
 finally{if(zip)await rm(zip,{force:true}).catch(()=>{});}
}
