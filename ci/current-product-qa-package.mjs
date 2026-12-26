import {createHash} from 'node:crypto';
import {createReadStream} from 'node:fs';
import {readFile,readdir,writeFile,rename,lstat} from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {full,sidecar,officialProducer,officialProducerIdentity,verifyProducerReceipt} from './current-product-qa-producer.mjs';
const need=(v,s)=>{if(!v)throw Error(s);};
const hex=x=>typeof x==='string'&&/^[a-f0-9]{64}$/.test(x);
const shaFile=async p=>{const h=createHash('sha256');for await(const b of createReadStream(p))h.update(b);return h.digest('hex');};
const regular=async p=>{const s=await lstat(p);need(s.isFile()&&!s.isSymbolicLink(),'regular product file required');return s;};
function sourceIdentity(env){
 const publicCommit=env.PUBLIC_COMMIT,publicTree=env.PUBLIC_TREE,publicBranchHead=env.PUBLIC_BRANCH_HEAD,publicBaseCommit=env.PUBLIC_BASE_COMMIT,run=env.GITHUB_RUN_ID,attempt=env.GITHUB_RUN_ATTEMPT;
 need(publicCommit==='c88278204b312711c685efb8b04c2441d2cb413f'&&publicTree==='366af00ca9148a6fcd3d5dc25a426efc0f1f65a0'&&publicBranchHead==='fc0284d85fb5e999ca16cd945aa1015ae1f57617'&&publicBaseCommit==='58e5d4a32ffdad385015d7143e3fc9f6ec4f54c1'&&/^\d+$/.test(run)&&/^\d+$/.test(attempt),'exact official product checkout, branch/base and run identity mismatch');
 const fixtureCheckoutSHA=env.FIXTURE_CHECKOUT_SHA,prHeadSHA=env.PR_HEAD_SHA??'',prBaseSHA=env.PR_BASE_SHA??'';
 need(/^[a-f0-9]{40}$/.test(fixtureCheckoutSHA)&&[prHeadSHA,prBaseSHA].every(x=>x===''||/^[a-f0-9]{40}$/.test(x)),'fixture package checkout identity');
 return {...officialProducerIdentity,publicCommit,publicTree,publicBranchHead,publicBaseCommit,run,attempt,fixtureCheckoutSHA,prHeadSHA,prBaseSHA,lockSHA:'ff490290ae63c89d868344efcebf11a326e71a68129b06986a203e2776bd6bb7',assetManifestSHA:'49dedf54b527c567b091d276985b165d87bb90ce6453a8c24a4e1d7b52731af8'};
}
// Synthetic test calls this pure custody kernel with its own invented
// producer manifest. CLI always closes over exact independently pinned
// officialProducer; there is no environment/test override for real QA.
export async function runPackageCustody({mode,root,cwd,expected,pinned,packageShaEnv}){
 need(['seal','verify'].includes(mode)&&path.isAbsolute(root??'')&&path.isAbsolute(cwd??''),'package command scope');
 if(mode==='seal'){
  const producerMeta=path.join(cwd,'official-producer.json');await regular(producerMeta);
  const producer=verifyProducerReceipt(JSON.parse(await readFile(producerMeta,'utf8')),pinned);
  const p=path.join(cwd,'dist',full),bytes=(await regular(p)).size,packageSha=await shaFile(p);
  need(bytes===producer.htmlBytes&&bytes>0&&bytes<=250000000&&packageSha===producer.htmlSHA,'official full HTML bytes mismatch before seal');
  const companion=path.join(cwd,'dist',sidecar);await regular(companion);need(await shaFile(companion)===producer.sidecarSHA,'official sidecar bytes mismatch before seal');
  await rename(p,path.join(root,full));
  await writeFile(path.join(root,'candidate.json'),JSON.stringify({...expected,producer,packageSha,bytes,node:process.version,officialVerifyDist:true}),{flag:'wx'});
  return packageSha;
 }
 const names=await readdir(root);need(names.sort().join('|')===['candidate.json',full].sort().join('|'),'unexpected product artifact file');
 const meta=path.join(root,'candidate.json');await regular(meta);const r=JSON.parse(await readFile(meta,'utf8'));
 need(Object.keys(r).sort().join('|')===[...Object.keys(expected),'producer','packageSha','bytes','node','officialVerifyDist'].sort().join('|')&&Object.entries(expected).every(([k,v])=>r[k]===v)&&r.officialVerifyDist===true&&hex(r.packageSha)&&r.packageSha===packageShaEnv&&typeof r.node==='string'&&/^v24\.\d+\.\d+$/.test(r.node),'product package receipt identity');
 const producer=verifyProducerReceipt(r.producer,pinned);
 need(r.packageSha===producer.htmlSHA&&r.bytes===producer.htmlBytes,'receipt differs from authenticated official producer');
 const p=path.join(root,full);need((await regular(p)).size===r.bytes&&await shaFile(p)===r.packageSha,'product bytes mismatch');
 return r.packageSha;
}
if(process.argv[1]&&path.resolve(process.argv[1])===fileURLToPath(import.meta.url)){
 const [mode,root]=process.argv.slice(2);
 const result=await runPackageCustody({mode,root,cwd:process.cwd(),expected:sourceIdentity(process.env),pinned:officialProducer,packageShaEnv:process.env.PUBLIC_BATCH_PACKAGE_SHA});
 if(mode==='seal')console.log(result);
}
