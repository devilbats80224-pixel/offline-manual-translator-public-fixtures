import {createHash} from 'node:crypto';
import {createReadStream} from 'node:fs';
import {readFile,readdir,writeFile,rename,stat} from 'node:fs/promises';
import path from 'node:path';
const need=(v,s)=>{if(!v)throw Error(s);};
const hex=x=>typeof x==='string'&&/^[a-f0-9]{64}$/.test(x);
const file='維修手冊_離線翻譯.html';
const shaFile=async p=>{const h=createHash('sha256');for await(const b of createReadStream(p))h.update(b);return h.digest('hex');};
const publicCommit=process.env.PUBLIC_COMMIT,publicTree=process.env.PUBLIC_TREE,run=process.env.GITHUB_RUN_ID,attempt=process.env.GITHUB_RUN_ATTEMPT;
need(publicCommit==='e0487f11ac9891452ddedda5f40aede42744e57e'&&publicTree==='f32306d93ac736f2013ab2f230184660751c7158'&&/^\d+$/.test(run)&&/^\d+$/.test(attempt),'package build identity mismatch');
const [mode,root]=process.argv.slice(2);need(['seal','verify'].includes(mode)&&path.isAbsolute(root??''),'package command scope');
const fixtureCheckoutSHA=process.env.FIXTURE_CHECKOUT_SHA,prHeadSHA=process.env.PR_HEAD_SHA??'',prBaseSHA=process.env.PR_BASE_SHA??'';
need(/^[a-f0-9]{40}$/.test(fixtureCheckoutSHA)&&[prHeadSHA,prBaseSHA].every(x=>x===''||/^[a-f0-9]{40}$/.test(x)),'fixture package checkout identity');
const expected={publicCommit,publicTree,run,attempt,fixtureCheckoutSHA,prHeadSHA,prBaseSHA,lockSHA:'ff490290ae63c89d868344efcebf11a326e71a68129b06986a203e2776bd6bb7',assetManifestSHA:'49dedf54b527c567b091d276985b165d87bb90ce6453a8c24a4e1d7b52731af8'};
if(mode==='seal'){
 const p=path.join('dist',file),bytes=(await stat(p)).size,packageSha=await shaFile(p);
 need(bytes>0&&bytes<=250000000,'product package size');
 await rename(p,path.join(root,file));
 await writeFile(path.join(root,'candidate.json'),JSON.stringify({...expected,packageSha,bytes,node:process.version,officialVerifyDist:true}),{flag:'wx'});
 console.log(packageSha);
}else{
 const names=await readdir(root);need(names.sort().join('|')===['candidate.json',file].sort().join('|'),'unexpected product artifact file');
 const r=JSON.parse(await readFile(path.join(root,'candidate.json'),'utf8'));
 need(Object.keys(r).sort().join('|')===[...Object.keys(expected),'packageSha','bytes','node','officialVerifyDist'].sort().join('|')&&Object.entries(expected).every(([k,v])=>r[k]===v)&&r.officialVerifyDist===true&&hex(r.packageSha)&&r.packageSha===process.env.PUBLIC_BATCH_PACKAGE_SHA&&typeof r.node==='string'&&/^v24\.\d+\.\d+$/.test(r.node)&&Number.isSafeInteger(r.bytes)&&r.bytes>0&&r.bytes<=250000000,'product receipt identity');
 const p=path.join(root,file);need((await stat(p)).size===r.bytes&&await shaFile(p)===r.packageSha,'product bytes mismatch');
}
