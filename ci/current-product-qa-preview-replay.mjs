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
export const priorMitDecode=Object.freeze({repository:prior.repository,repositoryId:prior.repositoryId,...{"run":52182159816,"attempt":1,"producerJob":161361941145,"targetJob":161362208933,"fixtureCheckoutSHA":"a69f722fc60a72f970c6cce2cb35b994348a7ff8","artifactId":18005122062,"name":"current-product-preview-package","zipBytes":94013498,"zipSHA":"da1111808b20e08816900f4a6d76ac6de598de5690332f7cc3173f77eba91efe","expiresAt":"2026-12-28T22:36:47Z","packageSHA":"1c1f1b84e05cff4fa35e08df24f656560e64bfe529c349ac7f57856cd999826b","publicCommit":"9b67ff4b60798b2839a218312d46e7b8c1b87e50","publicTree":"81c9ff67ed71b759c6a42576e8501954b02e66fb"}});
export const priorRemaining=Object.freeze({
 '4':Object.freeze({...priorMitDecode,targetJob:161362208937,shard:'4'}),
 '5':Object.freeze({...priorMitDecode,targetJob:161362208972,shard:'5'}),
 '7':Object.freeze({...priorMitDecode,targetJob:161362208933,shard:'7'})
});
export const priorFo15Decode=Object.freeze({...priorRemaining['4']});
export const priorDecodeHeld17=Object.freeze({...priorRemaining['4']});
export const priorReadinessHeld=Object.freeze({'4':Object.freeze({...priorRemaining['4']}),'7':Object.freeze({...priorRemaining['7']})});
export const priorCornellHeldFive=Object.freeze({...priorReadinessHeld['4']});
export const priorCornellCurrentP1=Object.freeze({repository:prior.repository,repositoryId:prior.repositoryId,run:52192043379,attempt:1,producerJob:161393815571,targetJob:161394055275,fixtureCheckoutSHA:'2a69c0015a0952fdd6112a345a15797eea0b7c05',artifactId:18007144848,name:'current-product-preview-package',zipBytes:94020470,zipSHA:'02fa600930438132640869441d12b1410903fe383e63f425317234976d820cec',expiresAt:'2026-12-29T00:03:37Z',packageSHA:'d0d616f2a174be8026cdc8c6aa9ed34f05ec102b423c25e357b831cdbdbe7b99',publicCommit:'a897368cff7159ac04ec5cff77fb35e5beafbb46',publicTree:'cf46b19f4ea635518c421bf3f3e04db4e95f0d9f',shard:'4'});

const readinessSpec=spec=>Object.values(priorReadinessHeld).includes(spec)||spec===priorCornellHeldFive||spec===priorCornellCurrentP1;
const remainingSpec=spec=>Object.values(priorRemaining).includes(spec);
const need=(x,s)=>{if(!x)throw Error(s);};
export function validateReplayMetadata({artifact,job,run,targetJob,now=Date.now()}={},spec=prior){
 try{
  if(spec!==prior&&spec!==priorTel&&spec!==priorTelSetup&&spec!==priorMitDecode&&spec!==priorFo15Decode&&spec!==priorDecodeHeld17&&!remainingSpec(spec)&&!readinessSpec(spec))return false;const r=artifact?.workflow_run;
  return Number.isFinite(now)&&now<Date.parse(spec.expiresAt)&&artifact?.id===spec.artifactId&&artifact.name===spec.name&&artifact.size_in_bytes===spec.zipBytes&&artifact.digest==='sha256:'+spec.zipSHA&&artifact.expired===false&&artifact.expires_at===spec.expiresAt&&r?.id===spec.run&&r.repository_id===spec.repositoryId&&r.head_repository_id===spec.repositoryId&&r.head_sha===spec.fixtureCheckoutSHA&&
   run?.id===spec.run&&run.run_attempt===spec.attempt&&run.event==='workflow_dispatch'&&run.status==='completed'&&run.conclusion===(spec===priorCornellCurrentP1?'success':'failure')&&run.head_sha===spec.fixtureCheckoutSHA&&run.repository?.id===spec.repositoryId&&run.head_repository?.id===spec.repositoryId&&job?.id===spec.producerJob&&job.run_id===spec.run&&job.head_sha===spec.fixtureCheckoutSHA&&job.status==='completed'&&job.conclusion==='success'&&job.name==='One exact current candidate build and QA regressions'&&Array.isArray(job.steps)&&
   ['Existing native observer plus current hash-only QA regressions','Existing exact public bundle builder and independent distribution verify','Run actions/upload-artifact@v4'].every(n=>job.steps.some(s=>s.name===n&&s.status==='completed'&&s.conclusion==='success'))&&targetJob?.id===spec.targetJob&&targetJob.run_id===spec.run&&targetJob.head_sha===spec.fixtureCheckoutSHA&&targetJob.status==='completed'&&targetJob.conclusion===(spec===priorCornellCurrentP1?'success':'failure')&&targetJob.name===(spec===priorCornellCurrentP1?'Actual current ordinary TEL body-first UI in same shared package':remainingSpec(spec)||readinessSpec(spec)||spec===priorFo15Decode||spec===priorDecodeHeld17?'Actual Preview only shard '+spec.shard:spec===priorMitDecode?'Actual Preview only shard 7':spec!==prior?'Actual Preview only shard 5':'Actual Preview only shard 1')&&targetJob.steps?.some(s=>s.name===(spec===priorCornellCurrentP1?'Actual ordinary own-page body-first current Canvas and original target':spec===priorMitDecode||spec===priorFo15Decode||spec===priorDecodeHeld17||remainingSpec(spec)||readinessSpec(spec)?'Actual fixed originals Preview only (independent observation)':spec!==prior?'Actual exact TEL page2 direct Canvas selected owners (isolated Save only if explicitly selected)':'Exact Fo10 page 5 actual adaptive mobile Preview (no Save)')&&s.status==='completed'&&s.conclusion===(spec===priorCornellCurrentP1?'success':'failure'));
 }catch{return false;}
}
export function bindReplayExpected(env,spec=prior){
 need(spec===prior||spec===priorTel||spec===priorTelSetup||spec===priorMitDecode||spec===priorFo15Decode||spec===priorDecodeHeld17||remainingSpec(spec)||readinessSpec(spec),'exact replay spec');
 const current=previewSourceIdentity(env);
 need(env.PUBLIC_BATCH_PREVIEW_TARGET===(spec===priorCornellCurrentP1?'cornell-current-page1-only':spec===priorCornellHeldFive?'cornell-readiness-held-five':readinessSpec(spec)?'fixed51-readiness-held25':spec===priorDecodeHeld17?'fixed51-decode-held17':spec===priorFo15Decode?'foamtec-15-page1-decode-diagnostic':remainingSpec(spec)?'fixed51-remaining70':spec===priorMitDecode?'mit-lam-page1-decode-diagnostic':spec!==prior?'tel-current-main-reviewed':'foamtec-10-p5')&&env.PUBLIC_BATCH_SHARD===(remainingSpec(spec)||readinessSpec(spec)||spec===priorFo15Decode||spec===priorDecodeHeld17?spec.shard:spec===priorMitDecode?'7':spec!==prior?'5':'1')&&(spec!==priorDecodeHeld17||['yale-kla-p7','foamtec-06','foamtec-15'].includes(env.PUBLIC_BATCH_DECODE_DOC))&&env.PUBLIC_BATCH_PACKAGE_SHA===spec.packageSHA&&current.publicCommit===spec.publicCommit&&current.publicTree===spec.publicTree,'replay current source/package identity');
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
 let stage='identity',zip=null;const spec=process.env.PUBLIC_BATCH_CORNELL_CURRENT_P1_REPLAY==='1'?priorCornellCurrentP1:process.env.PUBLIC_BATCH_CORNELL_HELD_FIVE_REPLAY==='1'?priorCornellHeldFive:process.env.PUBLIC_BATCH_READINESS_HELD_REPLAY==='1'?priorReadinessHeld[process.env.PUBLIC_BATCH_SHARD]:process.env.PUBLIC_BATCH_DECODE_HELD_REPLAY==='1'?priorDecodeHeld17:process.env.PUBLIC_BATCH_FO15_DECODE_REPLAY==='1'?priorFo15Decode:process.env.PUBLIC_BATCH_REMAINING_REPLAY==='1'?priorRemaining[process.env.PUBLIC_BATCH_SHARD]:process.env.PUBLIC_BATCH_MIT_DECODE_REPLAY==='1'?priorMitDecode:process.env.PUBLIC_BATCH_TEL_DIRECT_SETUP_REPLAY==='1'?priorTelSetup:process.env.PUBLIC_BATCH_TEL_NORMAL_REPLAY==='1'?priorTel:prior;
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
  const observation={stage:'verified-exact-prior-preview-package-reused',run:spec.run,artifactId:spec.artifactId,zipBytes:spec.zipBytes,zipSHA:spec.zipSHA,packageSHA,manifestSHA:receipt.manifest.manifestSHA,publicCommit:spec.publicCommit,publicTree:spec.publicTree,priorTargetJob:spec.targetJob,...(spec===priorCornellCurrentP1?{priorDifferentEditionNormalCurrent:true,shard:'4',priorCornellHeldRun:52193796398}:spec===priorCornellHeldFive?{priorFixedMissingFrames:true,shard:spec.shard,priorReadinessRun:52192074805}:readinessSpec(spec)?{priorFixedMissingFrames:true,shard:spec.shard}:spec===priorDecodeHeld17?{priorFixedMissingFrames:true,shard:spec.shard,document:process.env.PUBLIC_BATCH_DECODE_DOC}:remainingSpec(spec)?{priorFixedMissingFrames:true,shard:spec.shard}:spec===priorMitDecode||spec===priorFo15Decode?{priorFixedMissingFrame:true}:spec===prior?{priorStrict75sHeld:true,priorReadyElapsedMs:spec.strict75sReadyElapsedMs}:{priorSelectedSaveHeld:true,...(spec===priorTelSetup?{priorSyntheticSetupHeld:true}:{})}),buildRepeated:false,saveVerified:false};
  await writeFile(path.join(root,'preview-replay-package-receipt.json'),JSON.stringify(observation),{flag:'wx',mode:0o600});console.log(JSON.stringify(observation));
 }catch{console.error(JSON.stringify({stage:'preview-replay-held',firstStage:stage,buildRepeated:false,saveVerified:false}));process.exitCode=1;}
 finally{if(zip)await rm(zip,{force:true}).catch(()=>{});}
}
