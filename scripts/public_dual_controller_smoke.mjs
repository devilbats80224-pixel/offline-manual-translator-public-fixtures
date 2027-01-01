// Synthetic only. Never takes the private source, product package, credential,
// or caller-provided address. Validates independent browser/reopen mechanics,
// not real translator acceptance or permission to use private material.
import assert from 'node:assert/strict';
import {readFile,readdir,readlink,mkdtemp,rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import path from 'node:path';
import {createServer} from 'node:http';
import {once} from 'node:events';
import {networkInterfaces} from 'node:os';
import {spawnSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import {chromium} from '@playwright/test';
import {getDocument} from 'pdfjs-dist/legacy/build/pdf.mjs';

const channel=process.env.CUSTODY_BROWSER_CHANNEL;
assert.match(channel??'',/^[a-f0-9]{64}$/);
const side=JSON.parse(process.env.PUBLIC_SIDECAR_NAMESPACES??'null');
assert(side&&Object.keys(side).sort().join(',')==='mnt,net,pid');
for(const [key,value] of Object.entries(side))assert.match(value,new RegExp('^'+key+':\\[[0-9]+\\]$'));
assert.notEqual(await readlink('/proc/self/ns/pid'),side.pid);
assert.notEqual(await readlink('/proc/self/ns/mnt'),side.mnt);
assert.equal(await readlink('/proc/self/ns/net'),side.net);
const sha=b=>createHash('sha256').update(b).digest('hex');
const status=await readFile('/proc/self/status','utf8');
assert.match(status,/^NoNewPrivs:\s+1$/m);
assert.match(status,/^CapEff:\s+0+$/m);
assert.notEqual(process.getuid(),0);
assert.deepEqual(Object.keys(networkInterfaces()),['lo']);
for(const key of ['ACTIONS_ID_TOKEN_REQUEST_TOKEN','ACTIONS_ID_TOKEN_REQUEST_URL','PRIVATE_DRIVE_ACCESS_TOKEN','PRIVATE_DRIVE_FOLDER_ID','GOOGLE_APPLICATION_CREDENTIALS','GOOGLE_GHA_CREDS_PATH','GH_TOKEN'])assert(!process.env[key]);
const mounts=await readFile('/proc/self/mountinfo','utf8');
const root=mounts.split('\n').find(l=>l.split(' ')[4]==='/');
assert(root?.split(' ')[5].split(',').includes('ro'));
const route=await readFile('/proc/net/route','utf8');
assert(!route.split('\n').slice(1).some(l=>l.trim()&&l.split(/\s+/)[1]==='00000000'));
assert.deepEqual(await readdir('/input'),['source.pdf']);
const inputMount=mounts.split('\n').find(l=>l.split(' ')[4]==='/input/source.pdf');
assert(inputMount?.split(' ')[5].split(',').includes('ro'));
const bytes=await readFile('/input/source.pdf');
assert.equal(sha(bytes),'6d55ae3e43d698a74c0269c6852581e0bfa4db2f1a947e5e1ee61786d2cb2db4');
const html='<!doctype html><input id="file" type="file"><button id="save">Save</button><script>document.querySelector("#save").onclick=()=>{const f=document.querySelector("#file").files[0];const a=document.createElement("a");a.href=URL.createObjectURL(f);a.download="synthetic.pdf";a.click();}</script>';
const server=createServer((req,res)=>{if(req.url!=='/')return res.writeHead(404).end();res.writeHead(200,{'Content-Type':'text/html'}).end(html)});
server.listen(0,'127.0.0.1');await once(server,'listening');
let browser;
try{
 browser=await chromium.connect('ws://127.0.0.1:9223/'+channel);const context=await browser.newContext({acceptDownloads:true,serviceWorkers:'block'});
 const tab=await context.newPage();await tab.goto('http://127.0.0.1:'+server.address().port);
 await tab.locator('#file').setInputFiles({name:'synthetic.pdf',mimeType:'application/pdf',buffer:bytes});
 const [down]=await Promise.all([tab.waitForEvent('download'),tab.locator('#save').click()]);
 const downloadDir=await mkdtemp(path.join(tmpdir(),'synthetic-remote-'));
 let output;try{const target=path.join(downloadDir,'saved.pdf');await down.saveAs(target);output=await readFile(target);}finally{try{await down.delete();}finally{await rm(downloadDir,{recursive:true,force:true});}}
 assert.equal(sha(output),sha(bytes));
 const pdfjs=getDocument({data:new Uint8Array(output),isEvalSupported:false});
 try{const doc=await pdfjs.promise;assert.equal(doc.numPages,1);const pg=await doc.getPage(1);
 assert((await pg.getTextContent()).items.some(i=>i.str==='SYNTHETIC REOPEN CHECK'));}finally{await pdfjs.destroy();}
 const independent=spawnSync('pdftotext',['-','-'],{input:output,encoding:'utf8',timeout:10000});
 assert.equal(independent.status,0);assert(independent.stdout.includes('SYNTHETIC REOPEN CHECK'));
 await context.close();
 console.log(JSON.stringify({schema:'synthetic-dual-offline-runtime-receipt-v1',privateSource:false,isolatedOffline:true,readOnlyRoot:true,nonroot:true,noCapability:true,separatePID:true,separateMount:true,sameIsolatedLoopback:true,remoteBrowserDownload:true,pdfjsReopen:true,popplerReopen:true,productAcceptance:false}));
}finally{await browser?.close();await new Promise(r=>server.close(r));}
