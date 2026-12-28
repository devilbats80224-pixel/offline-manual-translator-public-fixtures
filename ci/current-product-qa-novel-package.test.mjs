import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {mkdtemp,writeFile,rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import path from 'node:path';
import pin from './current-product-qa-preview-product-pin.json' with {type:'json'};
import {previewSourceIdentity,novelPriorPackageIdentity,previewPackageCustody} from './current-product-qa-preview-package.mjs';
import {full,ciFixture,sidecar,verifiedProducerManifest} from './current-product-qa-producer.mjs';
const env={PUBLIC_BATCH_PREVIEW_ONLY:'1',GITHUB_EVENT_NAME:'workflow_dispatch',GITHUB_REPOSITORY:'devilbats80224-pixel/offline-manual-translator-public-fixtures',FIXTURE_PRIVATE:'false',FIXTURE_REPO_ID:'1509056338',FIXTURE_OWNER_ID:'260052141',PUBLIC_COMMIT:pin.commit,PUBLIC_BRANCH_HEAD:pin.commit,PUBLIC_BASE_COMMIT:pin.parent,PUBLIC_TREE:pin.tree,FIXTURE_CHECKOUT_SHA:'a'.repeat(40),GITHUB_SHA:'a'.repeat(40),GITHUB_RUN_ID:'987654',GITHUB_RUN_ATTEMPT:'2',NOVEL_THREE_ROLL_CURRENT:'1',PUBLIC_BATCH_PREVIEW_TARGET:'novel-three-roll-current',PUBLIC_BATCH_PREVIEW_MODE:'ordinary',PUBLIC_BATCH_SHARD:'8'};
const sha=x=>createHash('sha256').update(x).digest('hex');
test('real prior package verifier keeps actual consumer and historical producer distinct',async()=>{
 const before={...env},current=previewSourceIdentity(env),prior=novelPriorPackageIdentity(env);
 assert.deepEqual(env,before);assert.equal(current.fixtureCheckoutSHA,env.GITHUB_SHA);assert.equal(current.run,env.GITHUB_RUN_ID);
 assert.equal(prior.fixtureCheckoutSHA,'7cc7feca30871630463a37473fd0cb7680d065e5');assert.equal(prior.run,'52237341244');assert.equal(prior.attempt,'1');
 for(const [key,value] of Object.entries(current))if(!['fixtureCheckoutSHA','run','attempt'].includes(key))assert.equal(prior[key],value);
 for(const update of [{GITHUB_SHA:prior.fixtureCheckoutSHA},{FIXTURE_CHECKOUT_SHA:prior.fixtureCheckoutSHA},{GITHUB_RUN_ID:prior.run},{PUBLIC_COMMIT:'b'.repeat(40)},{PUBLIC_BATCH_SHARD:'7'},{PUBLIC_BATCH_PREVIEW_MODE:'sop'},{NOVEL_THREE_ROLL_CURRENT:'0'}])assert.throws(()=>novelPriorPackageIdentity({...env,...update}));
 const root=await mkdtemp(path.join(tmpdir(),'novel-package-verifier-'));
 try{
  const html=Buffer.from('synthetic locked product HTML'),htmlSHA=sha(html),ciFixtureSHA=sha('synthetic fixture'),sidecarSHA=sha('synthetic sidecar');
  const manifestText=[[htmlSHA,full],[ciFixtureSHA,ciFixture],[sidecarSHA,sidecar]].map(([h,f])=>h+'  '+f+'\n').join('');
  const manifest=verifiedProducerManifest(manifestText,{manifestSHA:sha(manifestText),manifestBytes:Buffer.byteLength(manifestText),htmlSHA,htmlBytes:html.length,ciFixtureSHA});
  const metadata={...prior,manifest,packageSha:htmlSHA,bytes:html.length,node:'v24.22.3',distributionVerified:true};
  await writeFile(path.join(root,full),html);const meta=path.join(root,'preview-candidate.json');
  const verify=expected=>previewPackageCustody({mode:'verify',root,cwd:root,expected,packageShaEnv:htmlSHA});
  await writeFile(meta,JSON.stringify(metadata));assert.equal(await verify(prior),htmlSHA);await assert.rejects(verify(current));
  for(const [key,value] of Object.entries(prior)){
   const changed=typeof value==='boolean'?!value:'bad';await writeFile(meta,JSON.stringify({...metadata,[key]:changed}));await assert.rejects(verify(prior));
  }
  await writeFile(meta,JSON.stringify(metadata));await writeFile(path.join(root,full),Buffer.from('wrong content'));await assert.rejects(verify(prior));
 }finally{await rm(root,{recursive:true,force:true});}
});
