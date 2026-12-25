import {writeFile} from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {verifyProducerFiles} from './current-product-qa-producer.mjs';
import {runPackageCustody} from './current-product-qa-package.mjs';
import {diagnosticProducer,diagnosticIdentity} from './current-product-qa-association-diagnostic-package.mjs';
const need=(v,s)=>{if(!v)throw Error(s);};
export function telDiagnosticIdentity(env){
 const run=env.GITHUB_RUN_ID,attempt=env.GITHUB_RUN_ATTEMPT,fixtureCheckoutSHA=env.FIXTURE_CHECKOUT_SHA;
 need(env.GITHUB_EVENT_NAME==='push'&&env.GITHUB_REF==='refs/heads/review/tel-save-association-diagnostic-68df510'&&env.GITHUB_REPOSITORY==='devilbats80224-pixel/offline-manual-translator-public-fixtures'&&env.GITHUB_REPOSITORY_ID==='1509056338'&&env.GITHUB_REPOSITORY_OWNER_ID==='260052141'&&env.FIXTURE_PRIVATE==='false','TEL diagnostic exact repository/event');
 need(env.PUBLIC_COMMIT===diagnosticIdentity.publicCommit&&env.PUBLIC_TREE===diagnosticIdentity.publicTree&&/^[1-9][0-9]*$/u.test(run??'')&&/^[1-9][0-9]*$/u.test(attempt??'')&&/^[0-9a-f]{40}$/u.test(fixtureCheckoutSHA??'')&&env.GITHUB_SHA===fixtureCheckoutSHA&&!env.PR_HEAD_SHA&&!env.PR_BASE_SHA,'TEL diagnostic product/fixture/run identity');
 return {...diagnosticIdentity,telSaveDiagnosticOnly:true,previousAssociationRun:'51844785292',previousAssociationAttempt:'1',previousAssociationArtifactId:'17872130077',previousAssociationArtifactSHA:'77c5c8a76308dd5791ff47fc86438ede59bed7f2d9accc4c2b9e07a34cd54856',run,attempt,fixtureCheckoutSHA,prHeadSHA:'',prBaseSHA:''};
}
if(process.argv[1]&&path.resolve(process.argv[1])===fileURLToPath(import.meta.url)){
 const [mode,root]=process.argv.slice(2),expected=telDiagnosticIdentity(process.env);
 if(mode==='producer'){const receipt=await verifyProducerFiles('dist',diagnosticProducer);await writeFile('official-producer.json',JSON.stringify(receipt),{flag:'wx'});console.log('Exact independently pinned TEL diagnostic producer reproduced.');}
 else{const result=await runPackageCustody({mode,root,cwd:process.cwd(),expected,pinned:diagnosticProducer,packageShaEnv:process.env.PUBLIC_BATCH_PACKAGE_SHA});if(mode==='seal')console.log(result);}
}
