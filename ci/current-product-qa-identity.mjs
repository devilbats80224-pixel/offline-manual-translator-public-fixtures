import {execFileSync} from 'node:child_process';
import {pathToFileURL} from 'node:url';
const commit=x=>typeof x==='string'&&/^[a-f0-9]{40}$/.test(x);
const need=(v,s)=>{if(!v)throw Error(s);};
export function checkFixtureIdentity(env,observed){
 const {GITHUB_REPOSITORY,FIXTURE_PRIVATE,FIXTURE_REPO_ID,FIXTURE_OWNER_ID,GITHUB_EVENT_NAME,PR_HEAD_REPO_ID,GITHUB_SHA,FIXTURE_CHECKOUT_SHA,PR_HEAD_SHA='',PR_BASE_SHA=''}=env;
 need(GITHUB_REPOSITORY==='devilbats80224-pixel/offline-manual-translator-public-fixtures'&&FIXTURE_PRIVATE==='false'&&FIXTURE_REPO_ID==='1509056338'&&FIXTURE_OWNER_ID==='260052141','fixture repo/owner mismatch');
 need(commit(GITHUB_SHA)&&GITHUB_SHA===FIXTURE_CHECKOUT_SHA&&observed.head===FIXTURE_CHECKOUT_SHA&&Array.isArray(observed.parents)&&observed.parents.every(commit),'fixture actual checkout mismatch');
 if(GITHUB_EVENT_NAME==='pull_request'){
  need(PR_HEAD_REPO_ID==='1509056338'&&commit(PR_HEAD_SHA)&&commit(PR_BASE_SHA),'foreign or missing PR identity');
  // Default Actions pull_request checkout is the merge commit. Bind the
  // actual reviewed PR head and exact base parent, not an old merge result.
  need(observed.parents.length===2&&observed.parents[0]===PR_BASE_SHA&&observed.parents[1]===PR_HEAD_SHA,'fixture PR merge parents mismatch');
 }else if(GITHUB_EVENT_NAME==='workflow_dispatch'){
  need(!PR_HEAD_REPO_ID&&!PR_HEAD_SHA&&!PR_BASE_SHA,'unexpected dispatch PR metadata');
 }else throw Error('fixture event refused');
 return {fixtureCheckoutSHA:FIXTURE_CHECKOUT_SHA,prHeadSHA:PR_HEAD_SHA,prBaseSHA:PR_BASE_SHA};
}
if(import.meta.url===pathToFileURL(process.argv[1]??'').href){
 const git=(...args)=>execFileSync('git',args,{encoding:'utf8'}).trim();
 try{checkFixtureIdentity(process.env,{head:git('rev-parse','HEAD'),parents:git('cat-file','-p','HEAD').split('\n\n',1)[0].split('\n').filter(x=>x.startsWith('parent ')).map(x=>x.slice(7))});}
 catch(e){console.error('Fixture checkout identity refused: '+e.message);process.exitCode=1;}
}
