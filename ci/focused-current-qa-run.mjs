// Separate opt-in adapter. No download, build, credentials, WIF, or workflow
// dispatch. It consumes an existing exact official producer distribution and
// an independently pinned actual QA harness. The existing full runner is
// invoked unchanged, at most once for the requested fixture's existing shard.
import {readFile,lstat,realpath,mkdtemp,rm,writeFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {spawnSync} from 'node:child_process';
import {fileURLToPath,pathToFileURL} from 'node:url';
import path from 'node:path';
import {selectFocusedQA,projectFocusedQA,projectFocusedSaveDiagnostic,fixedManifestSHA} from './focused-current-qa-contract.mjs';
import {verifyTrackedProductSource} from './focused-current-qa-source-closure.mjs';
const H=x=>createHash('sha256').update(x).digest('hex'),need=(v,s)=>{if(!v)throw Error(s);},hex=x=>typeof x==='string'&&/^[a-f0-9]{64}$/u.test(x),sha40=x=>typeof x==='string'&&/^[a-f0-9]{40}$/u.test(x);
const root=path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const harnessPinSHA='5234e53d1ba957d5dbc2444918f0a3265082ab3e341668c80a1a7b38fe8ddce9';
const exact=(o,keys)=>o&&Object.getPrototypeOf(o)===Object.prototype&&Object.keys(o).sort().join('|')===[...keys].sort().join('|');
async function regular(file,limit){const s=await lstat(file);need(s.isFile()&&!s.isSymbolicLink()&&s.size>0&&s.size<=limit&&await realpath(file)===file,'regular local file proof');return readFile(file);}
function git(cwd,...args){const r=spawnSync('git',args,{cwd,encoding:'utf8',timeout:10000,maxBuffer:65536,env:{...process.env,GIT_TERMINAL_PROMPT:'0'}});need(r.status===0,'exact local checkout required');return r.stdout.trim();}
const pinBytes=await regular(path.join(root,'ci/focused-current-qa-harness-pin.json'),65536);need(H(pinBytes)===harnessPinSHA,'exact focused QA source pin');const sourcePin=JSON.parse(pinBytes);
need(sourcePin.schema==='focused-actual-qa-harness-pin-v1'&&sourcePin.manifestSHA===fixedManifestSHA&&Object.keys(sourcePin.files).length===18,'closed source pin');
const receiptKeys=['schema','sourcePinSHA','checkoutCommit','branchHead','baseCommit','tree','artifactId','producerRun','producerJob','artifactSHA','artifactBytes','manifestSHA','manifestBytes','htmlSHA','htmlBytes','ciFixtureSHA'];
// The expected SHA comes from reviewed producer evidence in trusted workflow
// configuration, not the selector or case receipt. No production pin is
// guessed while producer verification is pending.
export function verifyFocusedProducerEvidence(bytes,expectedSHA){
 need(hex(expectedSHA)&&H(bytes)===expectedSHA,'authenticated producer evidence SHA required');
 const r=JSON.parse(bytes);
 need(exact(r,receiptKeys)&&r.schema==='focused-official-producer-receipt-v1'&&r.sourcePinSHA===harnessPinSHA&&r.checkoutCommit===sourcePin.productCheckout&&r.branchHead===sourcePin.productHead&&r.baseCommit===sourcePin.productBase&&r.tree===sourcePin.productTree,'producer/source relation mismatch');
 need([r.artifactId,r.producerRun,r.producerJob].every(x=>typeof x==='string'&&/^[1-9][0-9]{0,20}$/u.test(x))&&[r.artifactSHA,r.manifestSHA,r.htmlSHA,r.ciFixtureSHA].every(hex)&&[r.artifactBytes,r.manifestBytes,r.htmlBytes].every(x=>Number.isSafeInteger(x)&&x>0&&x<=250000000),'bounded official producer identity');return Object.freeze(r);
}
async function run(selector,harnessArg,receiptArg){
 need(path.isAbsolute(harnessArg??'')&&path.isAbsolute(receiptArg??'')&&path.isAbsolute(process.env.RUNNER_TEMP??''),'explicit prepared local harness and producer receipt required');
 const harness=await realpath(harnessArg);need(harness===harnessArg,'no harness symlink');
 const manifestBytes=await regular(path.join(root,'manifest.json'),1000000),selection=selectFocusedQA(manifestBytes,selector);
 need(git(harness,'rev-parse','HEAD')===sourcePin.productCheckout&&git(harness,'rev-parse','HEAD^{tree}')===sourcePin.productTree,'prepared product source identity mismatch');
 const parents=git(harness,'cat-file','-p','HEAD').split('\n\n')[0].split('\n').filter(l=>l.startsWith('parent '));need(parents.join('|')===['parent '+sourcePin.productBase,'parent '+sourcePin.productHead].join('|'),'prepared product parent relation mismatch');
 for(const [name,digest]of Object.entries(sourcePin.files)){const b=await regular(path.join(harness,name),5000000);need(H(b)===digest,'exact existing QA source closure mismatch');}
 const sourceClosure=await verifyTrackedProductSource(harness,sourcePin);
 const evidenceBytes=await regular(receiptArg,65536),producer=verifyFocusedProducerEvidence(evidenceBytes,process.env.FOCUSED_PRODUCER_RECEIPT_SHA);
 const {verifyProducerFiles}=await import(pathToFileURL(path.join(harness,'test/current-product-qa-producer.mjs')).href);
 const actual=await verifyProducerFiles(path.join(harness,'dist'),{manifestSHA:producer.manifestSHA,manifestBytes:producer.manifestBytes,htmlSHA:producer.htmlSHA,htmlBytes:producer.htmlBytes,ciFixtureSHA:producer.ciFixtureSHA});
 need(actual.htmlSHA===producer.htmlSHA&&actual.htmlBytes===producer.htmlBytes,'exact official product bytes required');
 const expected={packageSha:producer.htmlSHA,manifestSha:fixedManifestSHA,publicCommit:producer.checkoutCommit,fixtureCheckoutSHA:process.env.FIXTURE_CHECKOUT_SHA,prHeadSHA:process.env.PR_HEAD_SHA??'',prBaseSHA:process.env.PR_BASE_SHA??'',run:process.env.GITHUB_RUN_ID,attempt:process.env.GITHUB_RUN_ATTEMPT};
 need(sha40(expected.fixtureCheckoutSHA)&&git(root,'rev-parse','HEAD')===expected.fixtureCheckoutSHA&&[expected.prHeadSHA,expected.prBaseSHA].every(x=>x===''||sha40(x))&&/^\d+$/u.test(expected.run??'')&&/^\d+$/u.test(expected.attempt??''),'actual observer identity required');
 const fixtureParents=git(root,'cat-file','-p','HEAD').split('\n\n')[0].split('\n').filter(l=>l.startsWith('parent '));need(fixtureParents.length===1&&fixtureParents[0]==='parent '+sourcePin.fixtureBase,'focused branch must be based on reviewed fixture main');
 const temp=await realpath(process.env.RUNNER_TEMP),scratch=await mkdtemp(path.join(temp,'focused-current-qa-'));
 try{
  const githubOutput=path.join(scratch,'private-runner-output');await writeFile(githubOutput,'',{flag:'wx',mode:0o600});
  // No original acquisition or build. The shipped runner uses the same
  // immutable fixture root and independently verified embedded full HTML.
  await verifyTrackedProductSource(harness,sourcePin);
  const real=spawnSync(process.execPath,[path.join(harness,'test/current-product-qa-run.mjs')],{cwd:harness,encoding:'utf8',maxBuffer:2*1024*1024,timeout:60*60*1000,env:{...process.env,PRIVATE_FIXTURE_ROOT:root,PUBLIC_BATCH_SHARD:String(selection.shard),PUBLIC_BATCH_PACKAGE_SHA:producer.htmlSHA,PUBLIC_COMMIT:producer.checkoutCommit,RUNNER_TEMP:scratch,GITHUB_OUTPUT:githubOutput}});
  need(!real.error&&[0,1].includes(real.status),'bounded actual focused shard runner held');
  const directory=path.join(scratch,'served-51-'+expected.run+'-'+expected.attempt+'-'+selection.shard),raw=await regular(path.join(directory,'receipt.json'),32*1024*1024),check=await regular(path.join(directory,'receipt.sha256'),128);
  need(check.toString('utf8')===H(raw)+'\n','exact actual shard receipt bytes');
  await verifyTrackedProductSource(harness,sourcePin);
  const {aggregateCurrentQA}=await import(pathToFileURL(path.join(harness,'test/current-product-qa-aggregate.mjs')).href);
  const diagnostics=real.stdout.split('\n').map(line=>projectFocusedSaveDiagnostic(line,selection)).filter(Boolean);
  const report=projectFocusedQA(selection,aggregateCurrentQA,JSON.parse(raw),expected,{runnerExit:real.status,sourceReceiptSHA:H(raw),diagnostics});
  // Only summary/closed diagnostic; never publish schema4 source receipts,
  // runner stdout, PDFs, private source/target strings, or full corpus pass.
  console.log(JSON.stringify({...report,sourceClosure,officialProducerReceiptSHA:H(evidenceBytes),producerRun:producer.producerRun,producerJob:producer.producerJob,artifactId:producer.artifactId,artifactSHA:producer.artifactSHA,officialManifestSHA:producer.manifestSHA}));
  return report.focusedSuccessful?0:1;
 }finally{await rm(scratch,{recursive:true,force:true});}
}
if(process.argv[1]&&path.resolve(process.argv[1])===fileURLToPath(import.meta.url)){
 try{need(process.argv.length===5,'selector harness producer receipt arguments');process.exitCode=await run(process.argv[2],process.argv[3],process.argv[4]);}
 catch{console.log(JSON.stringify({schema:'focused-current-product-qa-v1',status:'held-incomplete-evidence',focusedSuccessful:false,wholeCorpusAcceptance:false,semanticAcceptance:'unknown',visualAcceptance:'unknown',automaticPromotion:false}));process.exitCode=1;}
}
