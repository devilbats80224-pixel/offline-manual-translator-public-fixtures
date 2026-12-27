import test from 'node:test';
import assert from 'node:assert/strict';
import {previewSourceIdentity,producePreviewManifest,previewPackageCustody,rawPreviewCommitParents,verifyPreviewSourceCheckout} from './current-product-qa-preview-package.mjs';
import pin from './current-product-qa-preview-product-pin.json' with {type:'json'};
const e={PUBLIC_BATCH_PREVIEW_ONLY:'1',GITHUB_EVENT_NAME:'workflow_dispatch',GITHUB_REPOSITORY:'devilbats80224-pixel/offline-manual-translator-public-fixtures',FIXTURE_PRIVATE:'false',FIXTURE_REPO_ID:'1509056338',FIXTURE_OWNER_ID:'260052141',PUBLIC_COMMIT:pin.commit,PUBLIC_BRANCH_HEAD:pin.commit,PUBLIC_BASE_COMMIT:pin.parent,PUBLIC_TREE:pin.tree,FIXTURE_CHECKOUT_SHA:'a'.repeat(40),GITHUB_SHA:'a'.repeat(40),GITHUB_RUN_ID:'123',GITHUB_RUN_ATTEMPT:'1'};
test('manual Preview pin admits exact single-parent candidate only, never official release/Save or default PR mode',()=>{
 const p=previewSourceIdentity(e);assert.equal(p.publicCommit,pin.commit);assert.equal(p.publicParent,pin.parent);assert.equal(p.officialProducer,false);assert.equal(p.releaseAcceptance,false);assert.equal(p.saveVerified,false);
 for(const d of [{PUBLIC_BATCH_PREVIEW_ONLY:'0'},{GITHUB_EVENT_NAME:'pull_request'},{PUBLIC_TREE:'d'.repeat(40)},{PUBLIC_COMMIT:pin.parent},{PUBLIC_BASE_COMMIT:'b'.repeat(40)},{PR_HEAD_SHA:'e'.repeat(40)},{FIXTURE_OWNER_ID:'wrong'}])assert.throws(()=>previewSourceIdentity({...e,...d}));
});

import {createHash} from 'node:crypto';
import {mkdtemp,mkdir,writeFile,readFile,rm} from 'node:fs/promises';
import path from 'node:path';
import os from 'node:os';
import {full,ciFixture,sidecar} from './current-product-qa-producer.mjs';
test('same-run manual Preview build manifest and actual sealed bytes, wrong package/source refused',async()=>{
 const root=await mkdtemp(path.join(os.tmpdir(),'preview-custody-synthetic-'));
 try{
  const dist=path.join(root,'dist'),artifact=path.join(root,'artifact');await mkdir(dist);await mkdir(artifact);
  const sha=b=>createHash('sha256').update(b).digest('hex'),files=[[full,'invented html'],[ciFixture,'invented CI fixture'],[sidecar,'invented script']];
  for(const [name,text] of files)await writeFile(path.join(dist,name),text);
  await writeFile(path.join(dist,'SHA256SUMS'),files.map(([name,text])=>sha(text)+'  '+name+'\n').join(''));
  const producer=await producePreviewManifest(dist);assert.equal(producer.manifest.htmlSHA,sha(files[0][1]));
  await writeFile(path.join(root,'manual-preview-producer.json'),JSON.stringify(producer));await rm(path.join(dist,ciFixture));const expected=previewSourceIdentity(e);
  const digest=await previewPackageCustody({mode:'seal',root:artifact,cwd:root,expected});assert.equal(digest,producer.manifest.htmlSHA);
  assert.equal(await previewPackageCustody({mode:'verify',root:artifact,cwd:root,expected,packageShaEnv:digest}),digest);
  await assert.rejects(previewPackageCustody({mode:'verify',root:artifact,cwd:root,expected:{...expected,publicCommit:'b'.repeat(40)},packageShaEnv:digest}));
  await assert.rejects(previewPackageCustody({mode:'verify',root:artifact,cwd:root,expected,packageShaEnv:'a'.repeat(64)}));
  await writeFile(path.join(artifact,full),'invented tampered HTML');await assert.rejects(previewPackageCustody({mode:'verify',root:artifact,cwd:root,expected,packageShaEnv:digest}));
 }finally{await rm(root,{recursive:true,force:true});}
});

import {execFileSync} from 'node:child_process';
import {pathToFileURL} from 'node:url';
test('actual depth=1 Git checkout keeps exact raw parent while pretty %P is empty',async()=>{
 const temp=await mkdtemp(path.join(os.tmpdir(),'preview-shallow-synthetic-'));
 try{
  const origin=path.join(temp,'origin'),shallow=path.join(temp,'shallow');
  const git=(cwd,...args)=>execFileSync('git',['-C',cwd,...args],{encoding:'utf8',stdio:['ignore','pipe','pipe']}).trim();
  await mkdir(origin);git(origin,'init','-q');
  git(origin,'-c','user.name=Preview QA','-c','user.email=review@users.noreply.github.com','commit','--allow-empty','-qm','synthetic parent');
  const publicParent=git(origin,'rev-parse','HEAD');
  git(origin,'-c','user.name=Preview QA','-c','user.email=review@users.noreply.github.com','commit','--allow-empty','-qm','synthetic candidate');
  const publicCommit=git(origin,'rev-parse','HEAD'),publicTree=git(origin,'rev-parse','HEAD^{tree}'),expected={publicCommit,publicParent,publicTree};
  git(temp,'clone','--depth=1','--no-tags','-q',pathToFileURL(origin).href,shallow);
  assert.equal(git(shallow,'rev-parse','--is-shallow-repository'),'true');
  const raw=git(shallow,'cat-file','-p','HEAD'),head=git(shallow,'rev-parse','HEAD'),tree=git(shallow,'rev-parse','HEAD^{tree}');
  assert.equal(git(shallow,'show','-s','--format=%P','HEAD'),'','prior exact parent guard is RED on real shallow checkout');
  assert.deepEqual(rawPreviewCommitParents(raw),[publicParent]);assert.equal(verifyPreviewSourceCheckout({head,tree,raw,expected}),true);
  assert.equal(verifyPreviewSourceCheckout({head,tree,raw,expected:{...expected,publicParent:'f'.repeat(40)}}),false);
  assert.equal(verifyPreviewSourceCheckout({head,tree,raw:raw.replace('parent '+publicParent,'parent '+publicParent+'\nparent '+'f'.repeat(40)),expected}),false);
  assert.deepEqual(rawPreviewCommitParents(raw+'\nparent '+'f'.repeat(40)),[publicParent]);
 }finally{await rm(temp,{recursive:true,force:true});}
});
