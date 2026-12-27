// Narrow local helper: stdout is a Git patch for exactly two pin files;
// no worktree writes, external requests, producer build, WIF or dispatch.
import {execFileSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
const need=(v,s)=>{if(!v)throw Error(s);};
const hex=(v,n)=>typeof v==='string'&&new RegExp('^[a-f0-9]{'+n+'}$','u').test(v);
const safeEmail=v=>typeof v==='string'&&/^[a-zA-Z0-9_.+-]+@users\.noreply\.github\.com$/u.test(v);
const files=Object.freeze({'package-lock.json':'lockSHA','assets.sha256.json':'assetManifestSHA','scripts/fetch-model.sh':'fetchModelSHA','scripts/fetch-ocr.sh':'fetchOcrSHA','scripts/verify-dist.mjs':'verifyDistSHA'});
const fixtureFiles={workflow:'.github/workflows/current-product-qa.yml',pin:'ci/current-product-qa-preview-product-pin.json'};
const oldKeys=['schema','commit','parent','tree',...Object.values(files)];
const own=(o,k)=>o&&Object.hasOwn(o,k);
function replaceExactlyOnce(s,old,newValue){
 need(s.split(old).length===2,'ambiguous manual Preview workflow pin');
 return s.replace(old,newValue);
}
function hunk(file,old,newValue){
 if(old===newValue)return '';
 const a=old.split('\n'),b=newValue.split('\n');need(a.at(-1)===''&&b.at(-1)==='', 'pin file newline required');a.pop();b.pop();
 let first=0,last=0;while(first<a.length&&first<b.length&&a[first]===b[first])first++;while(last<a.length-first&&last<b.length-first&&a[a.length-1-last]===b[b.length-1-last])last++;
 const start=Math.max(0,first-3),endA=Math.min(a.length,a.length-last+3),endB=Math.min(b.length,b.length-last+3),context=Math.min(3,last),lines=[];
 for(let i=start;i<first;i++)lines.push(' '+a[i]);
 for(let i=first;i<a.length-last;i++)lines.push('-'+a[i]);for(let i=first;i<b.length-last;i++)lines.push('+'+b[i]);
 for(let i=0;i<context;i++)lines.push(' '+a[a.length-last+i]);
 return 'diff --git a/'+file+' b/'+file+'\n--- a/'+file+'\n+++ b/'+file+'\n@@ -'+(start+1)+','+(endA-start)+' +'+(start+1)+','+(endB-start)+' @@\n'+lines.join('\n')+'\n';
}
export function buildPreviewRepin({workflow,pinText,candidate}){
 const old=JSON.parse(pinText);
 need(Object.keys(old).length===oldKeys.length&&oldKeys.every(k=>own(old,k))&&old.schema==='manual-preview-product-pin-v1'&&[old.commit,old.parent,old.tree].every(v=>hex(v,40))&&Object.values(files).every(k=>hex(old[k],64)),'existing manual Preview pin shape');
 need(candidate&&hex(candidate.commit,40)&&hex(candidate.tree,40)&&Array.isArray(candidate.parents)&&candidate.parents.length===1&&candidate.parents[0]===old.parent&&safeEmail(candidate.author)&&safeEmail(candidate.committer),'exact single-parent safe candidate anchored to existing official predecessor');
 need(Object.values(files).every(k=>candidate[k]===old[k]),'immutable five product asset/source pins changed');
 const next={...old,commit:candidate.commit,tree:candidate.tree};
 let w=workflow;
 const conditional=(name,value)=>name+": ${{ inputs.preview_only && '"+value+"' || ";
 for(const [name,prior,value] of [['PUBLIC_COMMIT',old.commit,next.commit],['PUBLIC_BRANCH_HEAD',old.commit,next.commit],['PUBLIC_BASE_COMMIT',old.parent,next.parent],['PUBLIC_TREE',old.tree,next.tree]])
  w=replaceExactlyOnce(w,conditional(name,prior),conditional(name,value));
 const nextPin=JSON.stringify(next,null,2)+'\n';
 need(pinText===JSON.stringify(old,null,2)+'\n','existing exact JSON pin formatting');
 return {patch:hunk(fixtureFiles.workflow,workflow,w)+hunk(fixtureFiles.pin,pinText,nextPin),pin:next};
}
if(process.argv[1]&&path.resolve(process.argv[1])===fileURLToPath(import.meta.url)){
 try{
  const [fixtureCommit,productRepo,productCommit]=process.argv.slice(2);
  need(hex(fixtureCommit,40)&&hex(productCommit,40)&&path.isAbsolute(productRepo??''),'usage: repin-manual-preview-product.mjs <exact fixture commit> <absolute existing product repo> <exact safe product commit>');
  const prod=(...a)=>execFileSync('git',['-C',productRepo,...a],{encoding:'utf8',stdio:['ignore','pipe','pipe']}).trim();
  const fixture=(...a)=>execFileSync('git',a,{encoding:'utf8',stdio:['ignore','pipe','pipe']});
  need(['https://github.com/devilbats80224-pixel/offline-manual-translator.git','git@github.com:devilbats80224-pixel/offline-manual-translator.git','https://github.com/devilbats80224-pixel/offline-manual-translator'].includes(prod('remote','get-url','origin')),'existing exact product origin');
  need(prod('cat-file','-t',productCommit)==='commit'&&fixture('cat-file','-t',fixtureCommit).trim()==='commit','exact commit identities');
  const [commit,parents,tree,author,committer]=prod('show','-s','--format=%H%n%P%n%T%n%ae%n%ce',productCommit).split('\n');
  const candidate={commit,parents:parents.split(' '),tree,author,committer};
  for(const [file,key] of Object.entries(files))candidate[key]=createHash('sha256').update(execFileSync('git',['-C',productRepo,'show',productCommit+':'+file],{stdio:['ignore','pipe','pipe']})).digest('hex');
  need(commit===productCommit,'candidate exact SHA mismatch');
  const {patch}=buildPreviewRepin({workflow:fixture('show',fixtureCommit+':'+fixtureFiles.workflow),pinText:fixture('show',fixtureCommit+':'+fixtureFiles.pin),candidate});
  process.stdout.write(patch);
 }catch(e){console.error('manual Preview repin refused: '+e.message);process.exitCode=1;}
}
