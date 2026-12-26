import {test} from 'node:test';
import assert from 'node:assert/strict';
import {mkdtemp,mkdir,writeFile,rm,readFile} from 'node:fs/promises';
import {join} from 'node:path';
import {spawnSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {tmpdir} from 'node:os';
import {createHash} from 'node:crypto';
import {runPackageCustody} from './current-product-qa-package.mjs';
import {verifyProducerFiles,verifiedProducerManifest,officialProducer,officialProducerIdentity,full,ciFixture,sidecar} from './current-product-qa-producer.mjs';
const script=fileURLToPath(new URL('./current-product-qa-package.mjs',import.meta.url)),H=x=>createHash('sha256').update(x).digest('hex');
const source={...officialProducerIdentity,publicCommit:'ce50ecea22015b23496429ff1eeabc1d642536eb',publicTree:'0693f83479aaec5ec138ac77f5755f523611851b',publicBranchHead:'f03ad8f92268e9aa1f2d9861518b905212c048c4',publicBaseCommit:'58e5d4a32ffdad385015d7143e3fc9f6ec4f54c1',run:'1',attempt:'1',fixtureCheckoutSHA:'a'.repeat(40),prHeadSHA:'b'.repeat(40),prBaseSHA:'c'.repeat(40)};
const synthetic=async scratch=>{
 const dist=join(scratch,'dist'),product=join(scratch,'product');await mkdir(dist);await mkdir(product);
 const values={[ciFixture]:'synthetic non-published CI test fixture',[full]:'synthetic QA fixture only',[sidecar]:'synthetic sidecar'};
 for(const [name,bytes]of Object.entries(values))await writeFile(join(dist,name),bytes);
 const text=[ciFixture,full,sidecar].map(k=>H(values[k])+'  '+k+'\n').join('');await writeFile(join(dist,'SHA256SUMS'),text);
 const pinned={manifestSHA:H(text),manifestBytes:Buffer.byteLength(text),htmlSHA:H(values[full]),htmlBytes:Buffer.byteLength(values[full]),ciFixtureSHA:H(values[ciFixture])};
 return {dist,product,values,text,pinned};
};
// Same actual custody kernel with synthetic official-producer pins. Real
// CLI cannot use synthetic pins or an environment override.
test('product-only receipt exact SHA/run/source/producer and no unexpected file',async()=>{
 const scratch=await mkdtemp(join(process.env.RUNNER_TEMP??tmpdir(),'qa-product-synthetic-'));
 try{
  const {dist,product,pinned}=await synthetic(scratch);
  const producer=await verifyProducerFiles(dist,pinned);await writeFile(join(scratch,'official-producer.json'),JSON.stringify(producer));
  const env={...process.env,PUBLIC_COMMIT:source.publicCommit,PUBLIC_TREE:source.publicTree,PUBLIC_BRANCH_HEAD:source.publicBranchHead,PUBLIC_BASE_COMMIT:source.publicBaseCommit,GITHUB_RUN_ID:'1',GITHUB_RUN_ATTEMPT:'1',FIXTURE_CHECKOUT_SHA:source.fixtureCheckoutSHA,PR_HEAD_SHA:source.prHeadSHA,PR_BASE_SHA:source.prBaseSHA};
  const cli=spawnSync(process.execPath,[script,'seal',product],{cwd:scratch,env,encoding:'utf8'});assert.notEqual(cli.status,0,'real CLI must reject a forged synthetic producer receipt');
  const args={root:product,cwd:scratch,pinned,expected:source},packageShaEnv=await runPackageCustody({...args,mode:'seal'});assert.equal(packageShaEnv,pinned.htmlSHA);
  const verify=over=>runPackageCustody({...args,mode:'verify',packageShaEnv,...over});
  assert.equal(await verify({}),packageShaEnv);
  for(const [k,v] of Object.entries({officialProducerRun:'9',officialProducerArtifactId:'9',officialProducerArtifactSHA:'0'.repeat(64),officialProducerFontArtifactId:'9',attempt:'2',fixtureCheckoutSHA:'d'.repeat(40),prHeadSHA:'d'.repeat(40),publicBranchHead:'d'.repeat(40),publicCommit:'d'.repeat(40)}))await assert.rejects(verify({expected:{...source,[k]:v}}));
  await assert.rejects(verify({packageShaEnv:H('foreign bytes')}));
  const receiptPath=join(product,'candidate.json'),receipt=await readFile(receiptPath,'utf8');
  await writeFile(receiptPath,JSON.stringify({...JSON.parse(receipt),node:'v24.untrusted'}));await assert.rejects(verify({}),'malformed Node version is not a valid package receipt');
  await writeFile(receiptPath,receipt);assert.equal(await verify({}),packageShaEnv);
  await writeFile(join(product,'unexpected.txt'),'synthetic extra');await assert.rejects(verify({}));await rm(join(product,'unexpected.txt'));
  await writeFile(join(product,full),'changed synthetic bytes');await assert.rejects(verify({}));
 }finally{await rm(scratch,{recursive:true,force:true});}
});
test('exact official manifest binds all three files, wrong sidecar, manifest and extra fixture fail closed',async()=>{
 const scratch=await mkdtemp(join(process.env.RUNNER_TEMP??tmpdir(),'qa-producer-synthetic-'));
 try{
  const {dist,pinned,values,text}=await synthetic(scratch),receipt=await verifyProducerFiles(dist,pinned);assert.equal(receipt.sidecarSHA,H(values[sidecar]));
  assert.throws(()=>verifiedProducerManifest(text,officialProducer),'actual pinned manifest cannot be replaced');
  await writeFile(join(dist,sidecar),'different sidecar');await assert.rejects(verifyProducerFiles(dist,pinned));await writeFile(join(dist,sidecar),values[sidecar]);
  await writeFile(join(dist,'SHA256SUMS'),text.replace(H(values[sidecar]),H('wrong')));await assert.rejects(verifyProducerFiles(dist,pinned));await writeFile(join(dist,'SHA256SUMS'),text);
  await writeFile(join(dist,ciFixture),'wrong CI-only fixture');await assert.rejects(verifyProducerFiles(dist,pinned));await writeFile(join(dist,ciFixture),values[ciFixture]);
  await writeFile(join(dist,'extra.html'),'foreign');await assert.rejects(verifyProducerFiles(dist,pinned));await rm(join(dist,'extra.html'));
  const bad=text.replace(sidecar,full);assert.throws(()=>verifiedProducerManifest(bad,{...pinned,manifestSHA:H(bad),manifestBytes:Buffer.byteLength(bad)}));
 }finally{await rm(scratch,{recursive:true,force:true});}
});
test('fixed51 reproduces official three-member manifest then seals only verified full product',async()=>{
 const relative=script.includes('/harness/test/')?'../../':'../';
 const workflow=await readFile(new URL(relative+'.github/workflows/current-product-qa.yml',import.meta.url),'utf8');
 const bootstrap=await readFile(new URL(relative+'ci/current-product-qa-bootstrap.sh',import.meta.url),'utf8');
 const step=workflow.match(/- name: Existing exact public bundle builder and independent distribution verify\n[\s\S]*?(?=\n      - uses: actions\/upload-artifact@v4)/u)?.[0];assert.ok(step);
 assert.equal(step.split('\n').filter(s=>s.trim()==='npm run build').length,1);
 assert.equal(step.split('\n').filter(s=>s.trim()==='npm run build -- --ci-test-fixture').length,1);
 assert.ok(!step.includes('--lite'));
 const stages=['npm run build\n','npm run build -- --ci-test-fixture','sha256sum *.html sop-contextual-session-v1.mjs > SHA256SUMS','node test/current-product-qa-producer.mjs','sha256sum -c SHA256SUMS','node scripts/verify-dist.mjs\n','rm -- dist/ci-no-model-test-fixture.html','sha256sum 維修手冊_離線翻譯.html sop-contextual-session-v1.mjs > SHA256SUMS','node scripts/verify-dist.mjs --full-only','current-product-qa-package.mjs seal','test "$package_sha" = '+officialProducer.htmlSHA];
 assert.ok(stages.every(s=>step.includes(s))&&stages.slice(1).every((s,i)=>step.indexOf(stages[i])<step.indexOf(s)));
 assert.ok(bootstrap.includes('git -C harness cat-file -p HEAD')&&bootstrap.includes('$PUBLIC_BASE_COMMIT $PUBLIC_BRANCH_HEAD')&&bootstrap.includes('c6face505de91b055317fa32a67e5546c539f1d789c95a924a4b00dc8dc25623'));
 for(const k of ['publicCommit','publicTree','publicBranchHead','publicBaseCommit'])assert.ok(workflow.includes(source[k])&&bootstrap.includes(source[k]));
 assert.ok(workflow.includes('name: current-product-qa-package')&&workflow.includes('path: harness/dist/')&&workflow.includes('PUBLIC_BATCH_PACKAGE_SHA: ${{ needs.package.outputs.package_sha }}')&&workflow.includes('shard: [0,1,2,3,4,5,6,7,8,9,10,11]'));
});
