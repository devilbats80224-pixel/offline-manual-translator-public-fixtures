// Prepare only the reviewed source observer in an isolated hosted checkout.
// No credentials, original acquisition, artifact upload or browser execution.
import {readFile,writeFile,lstat,realpath} from 'node:fs/promises';
import {execFileSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {verifyTrackedProductSource} from './focused-current-qa-source-closure.mjs';
import {verifyFocusedProducerEvidence} from './focused-current-qa-run.mjs';
const need=(v,s)=>{if(!v)throw Error(s);};
const H=x=>createHash('sha256').update(x).digest('hex');
const root=path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const git=(cwd,...args)=>execFileSync('git',args,{cwd,encoding:'utf8',env:{...process.env,GIT_CONFIG_GLOBAL:'/dev/null',GIT_NO_REPLACE_OBJECTS:'1',GIT_TERMINAL_PROMPT:'0'}}).trim();
export function requireFocusedHostedIdentity(env,head,parents){
 need(env.GITHUB_ACTIONS==='true'&&env.GITHUB_EVENT_NAME==='push'&&env.GITHUB_REPOSITORY==='devilbats80224-pixel/offline-manual-translator-public-fixtures'&&env.FIXTURE_PRIVATE==='false'&&env.FIXTURE_REPO_ID==='1509056338'&&env.FIXTURE_OWNER_ID==='260052141','focused owner hosted identity');
 need(env.GITHUB_REF==='refs/heads/review/focused-qa-ccb74e'&&env.GITHUB_WORKFLOW_REF===env.GITHUB_REPOSITORY+'/.github/workflows/focused-current-qa-ccb74e.yml@'+env.GITHUB_REF&&env.GITHUB_SHA===head&&env.GITHUB_WORKFLOW_SHA===head&&/^[a-f0-9]{40}$/u.test(head)&&parents.length===1&&parents[0]==='0ba6b4ec6d49ea3bcdce2225ccb190b61cb2615d','exact dedicated focused branch checkout');
}
async function bytes(p,h){const s=await lstat(p);need(s.isFile()&&!s.isSymbolicLink()&&await realpath(p)===p&&s.size<=5000000,'regular exact harness file');const b=await readFile(p);need(H(b)===h,'exact harness file digest');return b;}
export async function prepareHosted(){
 requireFocusedHostedIdentity(process.env,git(root,'rev-parse','HEAD'),git(root,'cat-file','-p','HEAD').split('\n\n')[0].split('\n').filter(x=>x.startsWith('parent ')).map(x=>x.slice(7)));
 const harness=path.join(root,'harness');need(await realpath(harness)===harness,'isolated product checkout');
 const pin=JSON.parse(await readFile(path.join(root,'ci/focused-current-qa-harness-pin.json')));
 const r=verifyFocusedProducerEvidence(await readFile(path.join(root,'ci/focused-current-qa-producer-receipt.json')),process.env.FOCUSED_PRODUCER_RECEIPT_SHA);
 need(git(harness,'rev-parse','HEAD')===r.checkoutCommit&&git(harness,'rev-parse','HEAD^{tree}')===r.tree&&git(harness,'cat-file','-p','HEAD').split('\n\n')[0].split('\n').filter(x=>x.startsWith('parent ')).join('|')==='parent '+r.baseCommit+'|parent '+r.branchHead,'exact producer checkout');
 await verifyTrackedProductSource(harness,pin);
 const dir=path.join(harness,'test');need(await realpath(dir)===dir,'exact harness observer directory');
 const copied=['current-product-qa-aggregate.mjs','current-product-qa-dom-witness.mjs','current-product-qa-graphics.mjs','current-product-qa-placement.mjs','current-product-qa-producer.mjs','current-product-qa-project.mjs','current-product-qa-run.mjs','current-product-qa-save-action.mjs'];
 const shared=['current-product-qa-screen.mjs','current-product-qa-shards.mjs','private-fixture-output-observation.mjs'];
 const staged=[];
 for(const [name,digest]of Object.entries(pin.files)){
  const file=path.basename(name);
  if(copied.includes(file)||shared.includes(file)){
   const from=path.join(root,'ci',...(copied.includes(file)?['focused-current-qa-harness']:[]),file);
   staged.push([path.join(harness,name),await bytes(from,digest)]);
  }else await bytes(path.join(harness,name),digest);
 }
 need(staged.length===11,'exact observer closure');
 for(const [p,b]of staged)await writeFile(p,b,{flag:'wx',mode:0o600});
 console.log('Exact focused observer and product source closure prepared');
}
if(process.argv[1]&&path.resolve(process.argv[1])===fileURLToPath(import.meta.url))try{await prepareHosted();}catch{console.error('Focused QA preparation held: exact source/observer custody refused');process.exitCode=1;}
