// Only the reviewed separate association diagnostic may use these pins.
// The formal producer and source identity modules remain byte-identical.
import {writeFile} from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {verifyProducerFiles} from './current-product-qa-producer.mjs';
import {runPackageCustody} from './current-product-qa-package.mjs';
export const diagnosticProducer=Object.freeze({manifestSHA:'d977bc27466c1533107f473d2b9d9b6f8a1e48dd01555caa8664cec526272b40',manifestBytes:289,htmlSHA:'6eecd67b3385628c02f4034a91d3c3c448bde2b0bbfb336b21880d356b6359d0',htmlBytes:132135599,ciFixtureSHA:'9abd7c431a9bebe926f362c98d750325d098d8aca93dd7a6cf559d848ccb164d'});
export const diagnosticIdentity=Object.freeze({diagnosticOnly:true,producerCommit:'cdd828788c75e2b3ba4eddfb314b4fe73626f1ad',producerRun:'51844117853',producerAttempt:'1',producerArtifactId:'17871227216',producerArtifactSHA:'c1cd07af1c48043cea93a292e1fb3f411e8a4e81e7cf4c1e934eac4405165715',producerReceiptSHA:'d88a559db07ab2baa180c89f3aa9d4310d3487e7a75fbe0efbc2c6090df2a98f',publicCommit:'037315483dbf63d41f8084f0c8a21d64dab94a0b',publicParent:'273d7ac13b494c629e908b372f6b56203cb64e85',publicTree:'effd8b9cbcc22fad5251765f0b1e8cab60164a43',sourceTree:'1953db89b7698f915f8541f4121ad11ec58a624d',lockSHA:'ff490290ae63c89d868344efcebf11a326e71a68129b06986a203e2776bd6bb7',assetManifestSHA:'49dedf54b527c567b091d276985b165d87bb90ce6453a8c24a4e1d7b52731af8'});
const need=(v,s)=>{if(!v)throw Error(s);};
export function diagnosticSourceIdentity(env){
 const run=env.GITHUB_RUN_ID,attempt=env.GITHUB_RUN_ATTEMPT,fixtureCheckoutSHA=env.FIXTURE_CHECKOUT_SHA;
 need(env.GITHUB_EVENT_NAME==='push'&&env.GITHUB_REF==='refs/heads/review/fixed51-association-0373154'&&env.GITHUB_REPOSITORY==='devilbats80224-pixel/offline-manual-translator-public-fixtures'&&env.GITHUB_REPOSITORY_ID==='1509056338'&&env.GITHUB_REPOSITORY_OWNER_ID==='260052141'&&env.FIXTURE_PRIVATE==='false','diagnostic repository or event scope');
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
