// Exact on-disk tracked product source, not merely Git HEAD/tree metadata.
// The prepared harness contains copied QA-only files under test/, but every
// imported product source byte under src/ must still match the fixed tree.
import {createHash} from 'node:crypto';
import {lstat,realpath,readdir,readFile} from 'node:fs/promises';
import {spawnSync} from 'node:child_process';
import path from 'node:path';
const need=(ok,reason)=>{if(!ok)throw Error(reason);};
const SHA=/^[a-f0-9]{40}$/u,pathPattern=/^src\/(?:[A-Za-z0-9_.-]+\/)*[A-Za-z0-9_.-]+$/u;
const git=(cwd,args)=>{
 const r=spawnSync('git',args,{cwd,encoding:'utf8',timeout:10000,maxBuffer:262144,env:{...process.env,GIT_TERMINAL_PROMPT:'0',GIT_NO_REPLACE_OBJECTS:'1',GIT_CONFIG_GLOBAL:'/dev/null'}});
 need(r.status===0,'exact product source tree unavailable');return r.stdout;
};
const blobSHA=b=>createHash('sha1').update('blob '+b.length+'\0').update(b).digest('hex');
export async function verifyTrackedProductSource(harness,pin){
 need(path.isAbsolute(harness)&&await realpath(harness)===harness&&SHA.test(pin?.sourceTreeSHA??'')&&Number.isSafeInteger(pin.sourceFiles)&&pin.sourceFiles>0&&pin.sourceFiles<=512&&Number.isSafeInteger(pin.sourceBytes)&&pin.sourceBytes>0&&pin.sourceBytes<=12*1024*1024,'bounded product source custody');
 need(git(harness,['rev-parse','HEAD:src']).trim()===pin.sourceTreeSHA,'product source subtree identity');
 const raw=git(harness,['ls-tree','-r','-z','--full-tree','HEAD','--','src']);
 need(raw.endsWith('\0'),'exact Git source listing');const records=raw.slice(0,-1).split('\0'),tracked=new Map();
 for(const record of records){const m=record.match(/^(100644|100755) blob ([a-f0-9]{40})\t([^\n]+)$/u);need(m&&pathPattern.test(m[3])&&!m[3].split('/').some(s=>s==='.'||s==='..')&&!tracked.has(m[3]),'regular tracked product source only');tracked.set(m[3],m[2]);}
 need(tracked.size===pin.sourceFiles,'exact product source census');
 const expectedDirs=new Set(['src']);for(const name of tracked.keys()){const parts=name.split('/');for(let i=2;i<parts.length;i++)expectedDirs.add(parts.slice(0,i).join('/'));}
 const seen=new Set();let bytes=0,directories=0;
 async function walk(rel,depth=0){
  need(expectedDirs.has(rel)&&++directories<=512&&depth<=16,'bounded tracked product source directories');
  const directory=path.join(harness,rel),st=await lstat(directory);need(st.isDirectory()&&!st.isSymbolicLink()&&await realpath(directory)===directory,'no substituted product source directory');
  for(const entry of await readdir(directory,{withFileTypes:true})){
   need(/^[A-Za-z0-9_.-]+$/u.test(entry.name)&&entry.name!=='.'&&entry.name!=='..'&&!entry.isSymbolicLink(),'regular product source path');
   const sub=rel+'/'+entry.name;if(entry.isDirectory()){await walk(sub,depth+1);continue;}
   need(entry.isFile()&&tracked.has(sub)&&!seen.has(sub),'untracked or substituted product source');
   const file=path.join(harness,sub),before=await lstat(file);need(before.isFile()&&!before.isSymbolicLink()&&before.size<=2*1024*1024&&await realpath(file)===file,'regular contained product source');
   const data=await readFile(file),after=await lstat(file);need(data.length===before.size&&after.isFile()&&!after.isSymbolicLink()&&before.ino===after.ino&&before.dev===after.dev&&before.size===after.size&&before.mtimeMs===after.mtimeMs&&before.ctimeMs===after.ctimeMs&&await realpath(file)===file,'stable source byte custody');
   bytes+=data.length;need(bytes<=pin.sourceBytes&&blobSHA(data)===tracked.get(sub),'dirty product source bytes');seen.add(sub);
  }
 }
 await walk('src');need(seen.size===tracked.size&&bytes===pin.sourceBytes&&directories===expectedDirs.size,'complete exact source bytes');
 return Object.freeze({sourceTreeSHA:pin.sourceTreeSHA,files:seen.size,bytes});
}
