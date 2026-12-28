// A distinct manual Preview-only source/build custody. Never accepts or
// describes this candidate as an official prior PR merge/artifact.
import {createHash} from 'node:crypto';
import {createReadStream} from 'node:fs';
import {readFile,writeFile,readdir,lstat,rename} from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {execFileSync} from 'node:child_process';
import {full,ciFixture,sidecar,verifiedProducerManifest,verifyProducerFiles,verifyProducerReceipt} from './current-product-qa-producer.mjs';
import pin from './current-product-qa-preview-product-pin.json' with {type:'json'};
const need=(x,s)=>{if(!x)throw Error(s);};
const sha=x=>createHash('sha256').update(x).digest('hex'),hex=x=>typeof x==='string'&&/^[a-f0-9]{64}$/u.test(x),commit=x=>typeof x==='string'&&/^[a-f0-9]{40}$/u.test(x);
const hashFile=async p=>{const h=createHash('sha256');for await(const x of createReadStream(p))h.update(x);return h.digest('hex');};
const regular=async p=>{const s=await lstat(p);need(s.isFile()&&!s.isSymbolicLink()&&s.size>0,'preview regular file');return s;};
export function previewSourceIdentity(env,source=pin){
 need(env.PUBLIC_BATCH_PREVIEW_ONLY==='1'&&env.GITHUB_EVENT_NAME==='workflow_dispatch'&&env.GITHUB_REPOSITORY==='devilbats80224-pixel/offline-manual-translator-public-fixtures'&&env.FIXTURE_PRIVATE==='false'&&env.FIXTURE_REPO_ID==='1509056338'&&env.FIXTURE_OWNER_ID==='260052141'&&!env.PR_HEAD_SHA&&!env.PR_BASE_SHA&&!env.PR_HEAD_REPO_ID,'explicit exact fixture Preview dispatch');
 need(source.schema==='manual-preview-product-pin-v1'&&[source.commit,source.parent,source.tree].every(commit)&&[source.lockSHA,source.assetManifestSHA,source.fetchModelSHA,source.fetchOcrSHA,source.verifyDistSHA].every(hex)&&env.PUBLIC_COMMIT===source.commit&&env.PUBLIC_BRANCH_HEAD===source.commit&&env.PUBLIC_BASE_COMMIT===source.parent&&env.PUBLIC_TREE===source.tree,'manual Preview source pin');
 need(commit(env.FIXTURE_CHECKOUT_SHA)&&env.GITHUB_SHA===env.FIXTURE_CHECKOUT_SHA&&/^\d+$/u.test(env.GITHUB_RUN_ID??'')&&/^\d+$/u.test(env.GITHUB_RUN_ATTEMPT??''),'manual Preview run identity');
 return {schema:'manual-preview-package-v1',publicCommit:source.commit,publicParent:source.parent,publicTree:source.tree,lockSHA:source.lockSHA,assetManifestSHA:source.assetManifestSHA,fetchModelSHA:source.fetchModelSHA,fetchOcrSHA:source.fetchOcrSHA,verifyDistSHA:source.verifyDistSHA,fixtureCheckoutSHA:env.FIXTURE_CHECKOUT_SHA,run:env.GITHUB_RUN_ID,attempt:env.GITHUB_RUN_ATTEMPT,officialProducer:false,saveVerified:false,releaseAcceptance:false};
}
// Exact prior producer, not a replacement for the actual current consumer
// identity. The action pins the single run/artifact; normal source+asset
// custody and package bytes verification remain the same.
export function novelPriorPackageIdentity(env,source=pin){
 const current=previewSourceIdentity(env,source);
 need(env.NOVEL_THREE_ROLL_CURRENT==='1'&&env.PUBLIC_BATCH_PREVIEW_TARGET==='novel-three-roll-current'&&env.PUBLIC_BATCH_PREVIEW_MODE==='ordinary'&&env.PUBLIC_BATCH_SHARD==='8'&&current.publicCommit==='7c95358b79d101e427129f44ca4919468ad8e8b7'&&current.publicTree==='c4ebc72986d6f5e73d2f7d02b56dfcedc8a7de2e'&&current.fixtureCheckoutSHA!=='7cc7feca30871630463a37473fd0cb7680d065e5'&&current.run!=='52237341244','exact novel consumer dispatch');
 return Object.freeze({...current,fixtureCheckoutSHA:'7cc7feca30871630463a37473fd0cb7680d065e5',run:'52237341244',attempt:'1'});
}
// Raw parent headers remain authoritative at a depth=1 checkout boundary;
 // pretty-log %P deliberately hides shallow parents.
export function rawPreviewCommitParents(raw){
 if(typeof raw!=='string')return null;const end=raw.indexOf('\n\n');if(end<0)return null;
 const parents=raw.slice(0,end).split('\n').filter(x=>x.startsWith('parent ')).map(x=>x.slice(7));
 return parents.every(commit)?parents:null;
}
export function verifyPreviewSourceCheckout({head,tree,raw,expected}={}){
 const parents=rawPreviewCommitParents(raw);
 return head===expected?.publicCommit&&tree===expected?.publicTree&&Array.isArray(parents)&&parents.length===1&&parents[0]===expected?.publicParent;
}
const exact=(o,k)=>o&&Object.getPrototypeOf(o)===Object.prototype&&Object.keys(o).sort().join('|')===k.slice().sort().join('|');
const producerFields=['manifestSHA','manifestBytes','htmlSHA','htmlBytes','ciFixtureSHA'];
function pinsFor(meta){
 const p=Object.fromEntries(producerFields.map(k=>[k,meta?.[k]]));
 need([p.manifestSHA,p.htmlSHA,p.ciFixtureSHA].every(hex)&&Number.isSafeInteger(p.manifestBytes)&&p.manifestBytes>0&&p.manifestBytes<=2048&&Number.isSafeInteger(p.htmlBytes)&&p.htmlBytes>0&&p.htmlBytes<=250000000,'manual Preview manifest shape');
 return p;
}
export async function producePreviewManifest(dir){
 const text=await readFile(path.join(dir,'SHA256SUMS'),'utf8'),size=(await regular(path.join(dir,full))).size;
 // Derive actual current manifest pins from independent byte hashes, not an
 // old official producer receipt. Existing exact three-member verifier then
 // reopens and independently verifies all actual generated files.
 const p=pinsFor({manifestSHA:sha(text),manifestBytes:Buffer.byteLength(text),htmlSHA:await hashFile(path.join(dir,full)),htmlBytes:size,ciFixtureSHA:await hashFile(path.join(dir,ciFixture))});
 const verified=await verifyProducerFiles(dir,p);return {pinned:p,manifest:verified};
}
export async function previewPackageCustody({mode,root,cwd,expected,packageShaEnv}){
 need(['seal','verify'].includes(mode)&&path.isAbsolute(root)&&path.isAbsolute(cwd),'manual Preview package command scope');
 if(mode==='seal'){
  const m=JSON.parse(await readFile(path.join(cwd,'manual-preview-producer.json'),'utf8'));need(exact(m,['pinned','manifest'])&&exact(m.pinned,producerFields),'manual Preview manifest seal shape');
  const p=pinsFor(m.pinned),manifest=verifyProducerReceipt(m.manifest,p);need(Object.entries(p).every(([k,v])=>m.pinned[k]===v),'manual Preview manifest seal pin');
  const html=path.join(cwd,'dist',full),companion=path.join(cwd,'dist',sidecar),bytes=(await regular(html)).size;
  need(bytes===manifest.htmlBytes&&await hashFile(html)===manifest.htmlSHA&&await hashFile(companion)===manifest.sidecarSHA,'manual Preview full distribution bytes');
  await rename(html,path.join(root,full));await writeFile(path.join(root,'preview-candidate.json'),JSON.stringify({...expected,manifest,packageSha:manifest.htmlSHA,bytes,node:process.version,distributionVerified:true}),{flag:'wx'});return manifest.htmlSHA;
 }
 need((await readdir(root)).sort().join('|')===['preview-candidate.json',full].sort().join('|'),'manual Preview artifact scope');
 const meta=path.join(root,'preview-candidate.json');await regular(meta);const r=JSON.parse(await readFile(meta,'utf8'));need(exact(r,[...Object.keys(expected),'manifest','packageSha','bytes','node','distributionVerified'])&&Object.entries(expected).every(([k,v])=>r[k]===v)&&r.distributionVerified===true&&/^v24\.\d+\.\d+$/u.test(r.node),'manual Preview package identity');
 const manifest=verifyProducerReceipt(r.manifest,pinsFor(r.manifest));need(hex(packageShaEnv)&&r.packageSha===packageShaEnv&&r.packageSha===manifest.htmlSHA&&r.bytes===manifest.htmlBytes&&(await regular(path.join(root,full))).size===r.bytes&&await hashFile(path.join(root,full))===r.packageSha,'manual Preview artifact bytes');return r.packageSha;
}
if(process.argv[1]&&path.resolve(process.argv[1])===fileURLToPath(import.meta.url)){
 const [mode,root]=process.argv.slice(2),expected=previewSourceIdentity(process.env);
 if(mode==='pin')console.log('exact non-release manual Preview source pin');
 else{
  // The same source checkout is verified once more immediately before
  // producing or verifying the exact package in its assembled harness.
  const git=(...a)=>execFileSync('git',a,{encoding:'utf8'}).trim();
  need(verifyPreviewSourceCheckout({head:git('rev-parse','HEAD'),tree:git('rev-parse','HEAD^{tree}'),raw:git('cat-file','-p','HEAD'),expected}),'manual Preview assembled source checkout');
  for(const [f,h] of [['package-lock.json',expected.lockSHA],['assets.sha256.json',expected.assetManifestSHA],['scripts/fetch-model.sh',expected.fetchModelSHA],['scripts/fetch-ocr.sh',expected.fetchOcrSHA],['scripts/verify-dist.mjs',expected.verifyDistSHA]])need(await hashFile(f)===h,'manual Preview locked build input');
  if(mode==='produce'){const m=await producePreviewManifest('dist');await writeFile('manual-preview-producer.json',JSON.stringify(m),{flag:'wx'});console.log('manual Preview candidate manifest and 3 members verified; no release acceptance');}
  else{const prior=mode==='verify-novel-prior';const result=await previewPackageCustody({mode:prior?'verify':mode,root,cwd:process.cwd(),expected:prior?novelPriorPackageIdentity(process.env):expected,packageShaEnv:process.env.PUBLIC_BATCH_PACKAGE_SHA});if(mode==='seal')console.log(result);}
 }
}
