import {test} from 'node:test';
import assert from 'node:assert/strict';
import {mkdtemp,mkdir,writeFile,rm,readFile} from 'node:fs/promises';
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
  const env={...process.env,PUBLIC_COMMIT:'53e3ee73ba8563e8f0f3404440ce188c770a63d1',PUBLIC_TREE:'52fef1840e1d14206675efa7567bef312842a9b1',GITHUB_RUN_ID:'1',GITHUB_RUN_ATTEMPT:'1',FIXTURE_CHECKOUT_SHA:'a'.repeat(40),PR_HEAD_SHA:'b'.repeat(40),PR_BASE_SHA:'c'.repeat(40)};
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

// The next fixed51 lane consumes only the exact verified full distribution.
// This tests the real workflow source, not a synthetic build or a new package.
test('fixed51 builds one full product and verifies exact full-only distribution before sealing',async()=>{
 const relative=script.includes('/harness/test/')?'../../':'../';
 const workflow=await readFile(new URL(relative+'.github/workflows/current-product-qa.yml',import.meta.url),'utf8');
 const bootstrap=await readFile(new URL(relative+'ci/current-product-qa-bootstrap.sh',import.meta.url),'utf8');
 const step=workflow.match(/- name: Existing exact public bundle builder and independent distribution verify\n[\s\S]*?(?=\n      - uses: actions\/upload-artifact@v4)/u)?.[0];
 assert.ok(step);
 assert.equal(step.split('\n').filter(s=>s.trim()==='npm run build').length,1);
 assert.ok(!step.includes('--lite'));
 assert.ok(step.includes('(cd dist && sha256sum 維修手冊_離線翻譯.html sop-contextual-session-v1.mjs > SHA256SUMS)'));
 assert.equal(step.split('\n').filter(s=>s.trim()==='node scripts/verify-dist.mjs --full-only').length,1);
 assert.ok(step.indexOf('npm run build')<step.indexOf('sha256sum')&&step.indexOf('sha256sum')<step.indexOf('node scripts/verify-dist.mjs --full-only')&&step.indexOf('node scripts/verify-dist.mjs --full-only')<step.indexOf('current-product-qa-package.mjs seal'));
 assert.ok(bootstrap.includes(`test "$(sha256sum scripts/verify-dist.mjs|cut -d' ' -f1)" = c6face505de91b055317fa32a67e5546c539f1d789c95a924a4b00dc8dc25623`));
 assert.ok(workflow.includes('name: current-product-qa-package')&&workflow.includes('path: harness/dist/')&&workflow.includes('PUBLIC_BATCH_PACKAGE_SHA: ${{ needs.package.outputs.package_sha }}')&&workflow.includes('shard: [0,1,2,3,4,5,6,7,8,9,10,11]'));
});
