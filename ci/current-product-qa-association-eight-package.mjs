// Only the reviewed separate association diagnostic may use these pins.
// The formal producer and source identity modules remain byte-identical.
import {writeFile} from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {verifyProducerFiles} from './current-product-qa-producer.mjs';
import {runPackageCustody} from './current-product-qa-package.mjs';
export const diagnosticProducer=Object.freeze({manifestSHA:'353ff77b75b82a68783b9812d8d901b011e9cb9fb8fead76e7d63bd5625954b6',manifestBytes:289,htmlSHA:'098f28c512f43b602c10c10049b9092e59c0cdb50010b759e0f38523c47586ca',htmlBytes:132146417,ciFixtureSHA:'9a0145d1d8fc2b017ef951721ddedefe65dfbe3ceb77e99a17d42557d55b2f57'});
export const diagnosticIdentity=Object.freeze({diagnosticOnly:true,producerCommit:'f1578622861db958d7c3b62116b6470b79c11d1c',producerRun:'51850703817',producerAttempt:'1',producerArtifactId:'17874275111',producerArtifactSHA:'1eb32d2302eedc8a69f02066dfd1ee4f9f953eded7a89d2e29f107014533edcc',producerReceiptSHA:'4bb166364d0ee749ccb713b1a6c72a97d166dc5311bfb2b25e257fa0fbd1ad93',publicCommit:'f1578622861db958d7c3b62116b6470b79c11d1c',publicParent:'85a505ea989f825a23a5261657f980eea3a1c186',publicTree:'dafdf717da63d1aeaf18b80596088b8b02380aa8',sourceTree:'f47716199e8d06204610f7abf93c15655d83d75b',lockSHA:'ff490290ae63c89d868344efcebf11a326e71a68129b06986a203e2776bd6bb7',assetManifestSHA:'49dedf54b527c567b091d276985b165d87bb90ce6453a8c24a4e1d7b52731af8'});
const need=(v,s)=>{if(!v)throw Error(s);};
export function diagnosticSourceIdentity(env){
 const run=env.GITHUB_RUN_ID,attempt=env.GITHUB_RUN_ATTEMPT,fixtureCheckoutSHA=env.FIXTURE_CHECKOUT_SHA;
 need(env.GITHUB_EVENT_NAME==='push'&&env.GITHUB_REF==='refs/heads/review/fixed8-native-association-c8aac8'&&env.GITHUB_REPOSITORY==='devilbats80224-pixel/offline-manual-translator-public-fixtures'&&env.GITHUB_REPOSITORY_ID==='1509056338'&&env.GITHUB_REPOSITORY_OWNER_ID==='260052141'&&env.FIXTURE_PRIVATE==='false','diagnostic repository or event scope');
 need(env.PUBLIC_COMMIT===diagnosticIdentity.publicCommit&&env.PUBLIC_TREE===diagnosticIdentity.publicTree&&/^[1-9][0-9]*$/u.test(run??'')&&/^[1-9][0-9]*$/u.test(attempt??'')&&/^[0-9a-f]{40}$/u.test(fixtureCheckoutSHA??'')&&env.GITHUB_SHA===fixtureCheckoutSHA&&!env.PR_HEAD_SHA&&!env.PR_BASE_SHA,'diagnostic product/fixture/run identity');
 return {...diagnosticIdentity,run,attempt,fixtureCheckoutSHA,prHeadSHA:'',prBaseSHA:''};
}
if(process.argv[1]&&path.resolve(process.argv[1])===fileURLToPath(import.meta.url)){
 const [mode,root]=process.argv.slice(2),expected=diagnosticSourceIdentity(process.env);
 if(mode==='producer'){
  const receipt=await verifyProducerFiles('dist',diagnosticProducer);
  await writeFile('official-producer.json',JSON.stringify(receipt),{flag:'wx'});
  console.log('Exact independent public diagnostic manifest and three members reproduced.');
 }else{
  const result=await runPackageCustody({mode,root,cwd:process.cwd(),expected,pinned:diagnosticProducer,packageShaEnv:process.env.PUBLIC_BATCH_PACKAGE_SHA});
  if(mode==='seal')console.log(result);
 }
}
