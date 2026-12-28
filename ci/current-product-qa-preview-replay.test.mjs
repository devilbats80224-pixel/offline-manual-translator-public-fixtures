import test from 'node:test';
import assert from 'node:assert/strict';
import {prior,priorTel,priorLithiusP2,priorLithiusStream,validateReplayMetadata,bindReplayExpected,streamExactArchive} from './current-product-qa-preview-replay.mjs';
import pin from './current-product-qa-preview-product-pin.json' with {type:'json'};
import {createHash} from 'node:crypto';
import {mkdtemp,readFile,rm} from 'node:fs/promises';
import path from 'node:path';
import os from 'node:os';
const artifact={id:prior.artifactId,name:prior.name,size_in_bytes:prior.zipBytes,digest:'sha256:'+prior.zipSHA,expired:false,expires_at:prior.expiresAt,workflow_run:{id:prior.run,repository_id:prior.repositoryId,head_repository_id:prior.repositoryId,head_sha:prior.fixtureCheckoutSHA}};
const job={id:prior.producerJob,run_id:prior.run,run_attempt:prior.attempt,head_sha:prior.fixtureCheckoutSHA,status:'completed',conclusion:'success',name:'One exact current candidate build and QA regressions',steps:['Existing native observer plus current hash-only QA regressions','Existing exact public bundle builder and independent distribution verify','Run actions/upload-artifact@v4'].map(name=>({name,status:'completed',conclusion:'success'}))};
const run={id:prior.run,run_attempt:prior.attempt,event:'workflow_dispatch',status:'completed',conclusion:'failure',head_sha:prior.fixtureCheckoutSHA,repository:{id:prior.repositoryId},head_repository:{id:prior.repositoryId}};
const targetJob={id:prior.targetJob,run_id:prior.run,head_sha:prior.fixtureCheckoutSHA,status:'completed',conclusion:'failure',name:'Actual Preview only shard 1',steps:[{name:'Exact Fo10 page 5 actual adaptive mobile Preview (no Save)',status:'completed',conclusion:'failure'}]};
test('exact successful prior producer artifact rejects wrong ID, digest, source, failed job and expired',()=>{
 const now=Date.parse(prior.expiresAt)-1;
 assert.equal(validateReplayMetadata({artifact,job,run,targetJob,now}),true);assert.equal(validateReplayMetadata({artifact,job,run,targetJob:{...targetJob,conclusion:'success'},now}),false);assert.equal(validateReplayMetadata({artifact,job,run,targetJob:null,now}),false);assert.equal(validateReplayMetadata({artifact,job,run:{...run,run_attempt:2},targetJob,now}),false);
 for(const patch of [{id:1},{digest:'sha256:'+'a'.repeat(64)},{size_in_bytes:1},{expired:true},{workflow_run:{...artifact.workflow_run,head_sha:'b'.repeat(40)}}])assert.equal(validateReplayMetadata({artifact:{...artifact,...patch},job,run,targetJob,now}),false);
 assert.equal(validateReplayMetadata({artifact,job:{...job,conclusion:'failure'},run,targetJob,now}),false);
 assert.equal(validateReplayMetadata({artifact,job,run,targetJob,now:Date.parse(prior.expiresAt)}),false);
});
test('manual replay pins previous package custody without pretending current build or source',()=>{
 const e={PUBLIC_BATCH_PREVIEW_ONLY:'1',PUBLIC_BATCH_PREVIEW_TARGET:'foamtec-10-p5',PUBLIC_BATCH_SHARD:'1',PUBLIC_BATCH_PACKAGE_SHA:prior.packageSHA,GITHUB_EVENT_NAME:'workflow_dispatch',GITHUB_REPOSITORY:prior.repository,FIXTURE_PRIVATE:'false',FIXTURE_REPO_ID:String(prior.repositoryId),FIXTURE_OWNER_ID:'260052141',PUBLIC_COMMIT:pin.commit,PUBLIC_BRANCH_HEAD:pin.commit,PUBLIC_BASE_COMMIT:pin.parent,PUBLIC_TREE:pin.tree,FIXTURE_CHECKOUT_SHA:'a'.repeat(40),GITHUB_SHA:'a'.repeat(40),GITHUB_RUN_ID:'99',GITHUB_RUN_ATTEMPT:'1'};
 if(pin.commit===prior.publicCommit&&pin.tree===prior.publicTree){
  const current=bindReplayExpected(e);assert.equal(current.run,String(prior.run));assert.equal(current.fixtureCheckoutSHA,prior.fixtureCheckoutSHA);assert.equal(current.officialProducer,false);
 }else{
  // After a new product repin the old artifact must not satisfy either
  // current or prior source env. New targeted build remains separate.
  assert.throws(()=>bindReplayExpected(e));
  assert.throws(()=>bindReplayExpected({...e,PUBLIC_COMMIT:prior.publicCommit,PUBLIC_BRANCH_HEAD:prior.publicCommit,PUBLIC_TREE:prior.publicTree}));
 }
 assert.throws(()=>bindReplayExpected({...e,PUBLIC_BATCH_PACKAGE_SHA:'a'.repeat(64)}));
 assert.throws(()=>bindReplayExpected({...e,PUBLIC_COMMIT:'a'.repeat(40)}));
});
test('streaming archive digest/size exact, wrong bytes and oversized refused',async()=>{
 const dir=await mkdtemp(path.join(os.tmpdir(),'preview-replay-synthetic-'));try{
 const bytes=Buffer.from('invented ZIP payload'),zipSHA=createHash('sha256').update(bytes).digest('hex'),expected={zipBytes:bytes.length,zipSHA};
 await streamExactArchive(new Blob([bytes]).stream(),path.join(dir,'same'),expected);assert.deepEqual(await readFile(path.join(dir,'same')),bytes);
 await assert.rejects(streamExactArchive(new Blob([bytes]).stream(),path.join(dir,'wrong'),{...expected,zipSHA:'a'.repeat(64)}));
 await assert.rejects(streamExactArchive(new Blob([bytes]).stream(),path.join(dir,'over'),{...expected,zipBytes:1}));
 }finally{await rm(dir,{recursive:true,force:true});}
});

test('TEL normal replay exact existing shard5 producer and earlier Save-held target, no Fo10 or wrong metadata reuse',()=>{
 const p=priorTel,now=Date.parse(p.expiresAt)-1,a={...artifact,id:p.artifactId,name:p.name,size_in_bytes:p.zipBytes,digest:'sha256:'+p.zipSHA,expires_at:p.expiresAt,workflow_run:{id:p.run,repository_id:p.repositoryId,head_repository_id:p.repositoryId,head_sha:p.fixtureCheckoutSHA}},j={...job,id:p.producerJob,run_id:p.run,head_sha:p.fixtureCheckoutSHA},r={...run,id:p.run,head_sha:p.fixtureCheckoutSHA},target={...targetJob,id:p.targetJob,run_id:p.run,head_sha:p.fixtureCheckoutSHA,name:'Actual Preview only shard 5',steps:[{name:'Actual exact TEL page2 direct Canvas selected owners (isolated Save only if explicitly selected)',status:'completed',conclusion:'failure'}]};
 const args={artifact:a,job:j,run:r,targetJob:target,now};assert.equal(validateReplayMetadata(args,p),true);assert.equal(validateReplayMetadata(args),false);assert.equal(validateReplayMetadata({...args,artifact:{...a,digest:'sha256:'+'a'.repeat(64)}},p),false);assert.equal(validateReplayMetadata({...args,targetJob:{...target,name:'Actual Preview only shard 1'}},p),false);assert.equal(validateReplayMetadata({...args,now:Date.parse(p.expiresAt)},p),false);
 const env={PUBLIC_BATCH_PREVIEW_ONLY:'1',PUBLIC_BATCH_PREVIEW_TARGET:'tel-current-main-reviewed',PUBLIC_BATCH_SHARD:'5',PUBLIC_BATCH_PACKAGE_SHA:p.packageSHA,GITHUB_EVENT_NAME:'workflow_dispatch',GITHUB_REPOSITORY:p.repository,FIXTURE_PRIVATE:'false',FIXTURE_REPO_ID:String(p.repositoryId),FIXTURE_OWNER_ID:'260052141',PUBLIC_COMMIT:pin.commit,PUBLIC_BRANCH_HEAD:pin.commit,PUBLIC_BASE_COMMIT:pin.parent,PUBLIC_TREE:pin.tree,FIXTURE_CHECKOUT_SHA:'a'.repeat(40),GITHUB_SHA:'a'.repeat(40),GITHUB_RUN_ID:'99',GITHUB_RUN_ATTEMPT:'1'};
 if(pin.commit===p.publicCommit&&pin.tree===p.publicTree){assert.equal(bindReplayExpected(env,p).run,String(p.run));assert.throws(()=>bindReplayExpected({...env,PUBLIC_BATCH_SHARD:'1'},p));}else assert.throws(()=>bindReplayExpected(env,p));
});

test('TEL Lithius p2 replay requires exact prior same-shard held owner Preview package, not Save or p3 repeat',()=>{
 const p=priorLithiusP2,now=Date.parse(p.expiresAt)-1,a={...artifact,id:p.artifactId,name:p.name,size_in_bytes:p.zipBytes,digest:'sha256:'+p.zipSHA,expires_at:p.expiresAt,workflow_run:{id:p.run,repository_id:p.repositoryId,head_repository_id:p.repositoryId,head_sha:p.fixtureCheckoutSHA}},j={...job,id:p.producerJob,run_id:p.run,head_sha:p.fixtureCheckoutSHA},r={...run,id:p.run,head_sha:p.fixtureCheckoutSHA},target={...targetJob,id:p.targetJob,run_id:p.run,head_sha:p.fixtureCheckoutSHA,name:'Actual Preview only shard 2',steps:[{name:'Actual exact TEL Lithius selected whole native owners only',status:'completed',conclusion:'failure'}]};
 const args={artifact:a,job:j,run:r,targetJob:target,now};
 assert.equal(validateReplayMetadata(args,p),true);assert.equal(validateReplayMetadata({...args,targetJob:{...target,name:'Actual Preview only shard 5'}},p),false);assert.equal(validateReplayMetadata({...args,artifact:{...a,digest:'sha256:'+'a'.repeat(64)}},p),false);
 const env={PUBLIC_BATCH_PREVIEW_ONLY:'1',PUBLIC_BATCH_PREVIEW_TARGET:'reviewed-native-lithius-only',PUBLIC_BATCH_TEL_LITHIUS_P2_REPLAY:'1',PUBLIC_BATCH_SHARD:'2',PUBLIC_BATCH_PACKAGE_SHA:p.packageSHA,GITHUB_EVENT_NAME:'workflow_dispatch',GITHUB_REPOSITORY:p.repository,FIXTURE_PRIVATE:'false',FIXTURE_REPO_ID:String(p.repositoryId),FIXTURE_OWNER_ID:'260052141',PUBLIC_COMMIT:pin.commit,PUBLIC_BRANCH_HEAD:pin.commit,PUBLIC_BASE_COMMIT:pin.parent,PUBLIC_TREE:pin.tree,FIXTURE_CHECKOUT_SHA:'a'.repeat(40),GITHUB_SHA:'a'.repeat(40),GITHUB_RUN_ID:'99',GITHUB_RUN_ATTEMPT:'1'};
 if(pin.commit===p.publicCommit&&pin.tree===p.publicTree)assert.equal(bindReplayExpected(env,p).run,String(p.run));else assert.throws(()=>bindReplayExpected(env,p));
 for(const patch of [{PUBLIC_BATCH_TEL_LITHIUS_P2_REPLAY:'0'},{PUBLIC_BATCH_SHARD:'5'},{PUBLIC_BATCH_PREVIEW_TARGET:'fixed51'},{PUBLIC_BATCH_PACKAGE_SHA:'a'.repeat(64)}])assert.throws(()=>bindReplayExpected({...env,...patch},p));
});

test('stream diagnostic reuses exactly cancelled selected p2 artifact, never old failed route or wrong digest',()=>{
 const p=priorLithiusStream,now=Date.parse(p.expiresAt)-1,a={...artifact,id:p.artifactId,name:p.name,size_in_bytes:p.zipBytes,digest:'sha256:'+p.zipSHA,expires_at:p.expiresAt,workflow_run:{id:p.run,repository_id:p.repositoryId,head_repository_id:p.repositoryId,head_sha:p.fixtureCheckoutSHA}},j={...job,id:p.producerJob,run_id:p.run,head_sha:p.fixtureCheckoutSHA},r={...run,id:p.run,head_sha:p.fixtureCheckoutSHA,conclusion:'cancelled'},target={...targetJob,id:p.targetJob,run_id:p.run,head_sha:p.fixtureCheckoutSHA,conclusion:'cancelled',name:'Actual Preview only shard 2',steps:[{name:'Actual exact TEL Lithius selected whole native owners only',status:'completed',conclusion:'cancelled'}]};
 const args={artifact:a,job:j,run:r,targetJob:target,now};assert.equal(validateReplayMetadata(args,p),true);assert.equal(validateReplayMetadata({...args,run:{...r,conclusion:'failure'}},p),false);assert.equal(validateReplayMetadata({...args,targetJob:{...target,conclusion:'success'}},p),false);assert.equal(validateReplayMetadata({...args,artifact:{...a,digest:'sha256:'+'a'.repeat(64)}},p),false);
 const env={PUBLIC_BATCH_PREVIEW_ONLY:'1',PUBLIC_BATCH_PREVIEW_TARGET:'reviewed-native-lithius-only',PUBLIC_BATCH_TEL_LITHIUS_P2_REPLAY:'1',PUBLIC_BATCH_TEL_LITHIUS_P2_STREAM:'1',PUBLIC_BATCH_SHARD:'2',PUBLIC_BATCH_PACKAGE_SHA:p.packageSHA,GITHUB_EVENT_NAME:'workflow_dispatch',GITHUB_REPOSITORY:p.repository,FIXTURE_PRIVATE:'false',FIXTURE_REPO_ID:String(p.repositoryId),FIXTURE_OWNER_ID:'260052141',PUBLIC_COMMIT:pin.commit,PUBLIC_BRANCH_HEAD:pin.commit,PUBLIC_BASE_COMMIT:pin.parent,PUBLIC_TREE:pin.tree,FIXTURE_CHECKOUT_SHA:'a'.repeat(40),GITHUB_SHA:'a'.repeat(40),GITHUB_RUN_ID:'99',GITHUB_RUN_ATTEMPT:'1'};
 if(pin.commit===p.publicCommit&&pin.tree===p.publicTree)assert.equal(bindReplayExpected(env,p).run,String(p.run));else assert.throws(()=>bindReplayExpected(env,p));for(const q of [{PUBLIC_BATCH_TEL_LITHIUS_P2_STREAM:'0'},{PUBLIC_BATCH_SHARD:'5'},{PUBLIC_BATCH_PREVIEW_TARGET:'fixed51'}])assert.throws(()=>bindReplayExpected({...env,...q},p));
});
