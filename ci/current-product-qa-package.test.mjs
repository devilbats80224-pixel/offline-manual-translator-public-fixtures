import {test} from 'node:test';
import assert from 'node:assert/strict';
import {mkdtemp,mkdir,writeFile,rm} from 'node:fs/promises';
import {join} from 'node:path';
import {spawnSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {tmpdir} from 'node:os';
const script=fileURLToPath(new URL('./current-product-qa-package.mjs',import.meta.url));
// Synthetic product custody only. No real build or fixture input.
test('product-only receipt exact SHA/run and no unexpected file',async()=>{
 const scratch=await mkdtemp(join(process.env.RUNNER_TEMP??tmpdir(),'qa-product-synthetic-'));
 try{
  const dist=join(scratch,'dist'),product=join(scratch,'product');await mkdir(dist);await mkdir(product);
  const f='維修手冊_離線翻譯.html';await writeFile(join(dist,f),'synthetic QA fixture only');
  const env={...process.env,PUBLIC_COMMIT:'fe1f50c5e98493f6db2389b12b7c4d21dca25f0e',PUBLIC_TREE:'74685d449420388da2ecfe873444556e5fd1b3ad',GITHUB_RUN_ID:'1',GITHUB_RUN_ATTEMPT:'1',FIXTURE_CHECKOUT_SHA:'a'.repeat(40),PR_HEAD_SHA:'b'.repeat(40),PR_BASE_SHA:'c'.repeat(40)};
  const run=(mode,over={})=>spawnSync(process.execPath,[script,mode,product],{cwd:scratch,env:{...env,...over},encoding:'utf8'});
  const sealed=run('seal');assert.equal(sealed.status,0);const PUBLIC_BATCH_PACKAGE_SHA=sealed.stdout.trim();assert.match(PUBLIC_BATCH_PACKAGE_SHA,/^[a-f0-9]{64}$/);
  assert.equal(run('verify',{PUBLIC_BATCH_PACKAGE_SHA}).status,0);
  assert.notEqual(run('verify',{PUBLIC_BATCH_PACKAGE_SHA,GITHUB_RUN_ATTEMPT:'2'}).status,0);
  assert.notEqual(run('verify',{PUBLIC_BATCH_PACKAGE_SHA,FIXTURE_CHECKOUT_SHA:'d'.repeat(40)}).status,0);
  assert.notEqual(run('verify',{PUBLIC_BATCH_PACKAGE_SHA,PR_HEAD_SHA:'d'.repeat(40)}).status,0);
  await writeFile(join(product,'unexpected.txt'),'synthetic extra');assert.notEqual(run('verify',{PUBLIC_BATCH_PACKAGE_SHA}).status,0);await rm(join(product,'unexpected.txt'));
  await writeFile(join(product,f),'changed synthetic bytes');assert.notEqual(run('verify',{PUBLIC_BATCH_PACKAGE_SHA}).status,0);
 }finally{await rm(scratch,{recursive:true,force:true});}
});
