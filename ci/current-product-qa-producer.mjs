// Exact independently authenticated producer manifest. Only hashes/bytes,
// never original manuals or a second user-facing product. The local CI-only
// fixture is used solely to prove reproduction of the official manifest.
import {createHash} from 'node:crypto';
import {createReadStream} from 'node:fs';
import {readFile,writeFile,lstat,readdir} from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
const need=(v,s)=>{if(!v)throw Error(s);};
const hex=x=>typeof x==='string'&&/^[a-f0-9]{64}$/u.test(x);
const sha=x=>createHash('sha256').update(x).digest('hex');
const hashFile=async p=>{const h=createHash('sha256');for await(const b of createReadStream(p))h.update(b);return h.digest('hex');};
export const full='維修手冊_離線翻譯.html',ciFixture='ci-no-model-test-fixture.html',sidecar='sop-contextual-session-v1.mjs';
export const officialProducer=Object.freeze({manifestSHA:'94c646c7d481db05b836b52c58f4d3732dfa16506bd0e3574e3ec6b1da675b30',manifestBytes:289,htmlSHA:'a3c9274830243840c5035eee72aa15dd85f7efc0f63bcaf3d34c8539d08e7bd2',htmlBytes:133059725,ciFixtureSHA:'1922413dc2c169a5724ab596a5288b450a8145eb2e0a7374eacf0be5bd8330a9'});
// Independently verified official GitHub artifact identity, not an archive fetched by this QA.
export const officialProducerIdentity=Object.freeze({officialProducerRun:'51953517185',officialProducerAttempt:'1',officialProducerArtifactId:'17913953772',officialProducerArtifactSHA:'8e484be062373e91498fd281713d9982e3bf96c6b6953776b23192a95cc7a786',officialProducerFontArtifactId:'17913493284',officialProducerFontArtifactSHA:'c9ac2e8376125bec9536338c5184e545778fca6b63ada95d7cbb456049cd93c7'});
const keys=['manifestSHA','manifestBytes','htmlSHA','htmlBytes','ciFixtureSHA','sidecarSHA','manifestText'];
export function verifiedProducerManifest(text,pinned=officialProducer){
 need(typeof text==='string'&&Buffer.byteLength(text)===pinned.manifestBytes&&sha(text)===pinned.manifestSHA&&text.endsWith('\n'),'official producer manifest byte identity');
 const lines=text.slice(0,-1).split('\n'),members=new Map();
 need(lines.length===3,'producer manifest must contain exactly three official files');
 for(const line of lines){const m=line.match(/^([a-f0-9]{64})  ([^/\\]+)$/u);need(m&&[full,ciFixture,sidecar].includes(m[2])&&!members.has(m[2]),'unexpected or duplicate producer manifest member');members.set(m[2],m[1]);}
 need(members.size===3&&members.get(full)===pinned.htmlSHA&&members.get(ciFixture)===pinned.ciFixtureSHA&&hex(members.get(sidecar)),'producer member hash identity');
 return Object.freeze({...pinned,sidecarSHA:members.get(sidecar),manifestText:text});
}
export function verifyProducerReceipt(receipt,pinned=officialProducer){
 need(receipt&&Object.getPrototypeOf(receipt)===Object.prototype&&Object.keys(receipt).sort().join('|')===keys.sort().join('|'),'producer receipt closed identity');
 const exact=verifiedProducerManifest(receipt.manifestText,pinned);
 need(Object.entries(exact).every(([k,v])=>receipt[k]===v),'producer receipt mismatch');return exact;
}
export async function verifyProducerFiles(dir,pinned=officialProducer){
 const names=await readdir(dir);
 need(names.sort().join('|')===[full,ciFixture,sidecar,'SHA256SUMS'].sort().join('|'),'unexpected producer distribution file');
 const m=path.join(dir,'SHA256SUMS'),ms=await lstat(m);need(ms.isFile()&&!ms.isSymbolicLink()&&ms.size===pinned.manifestBytes,'producer manifest file scope');
 const raw=await readFile(m,'utf8'),receipt=verifiedProducerManifest(raw,pinned);
 for(const [name,digest,bytes] of [[full,receipt.htmlSHA,receipt.htmlBytes],[ciFixture,receipt.ciFixtureSHA,null],[sidecar,receipt.sidecarSHA,null]]){
  const p=path.join(dir,name),s=await lstat(p);need(s.isFile()&&!s.isSymbolicLink()&&s.size>0&&(bytes===null||s.size===bytes)&&await hashFile(p)===digest,'official producer member bytes mismatch');
 }
 return receipt;
}
if(process.argv[1]&&path.resolve(process.argv[1])===fileURLToPath(import.meta.url)){
 const receipt=await verifyProducerFiles('dist');await writeFile('official-producer.json',JSON.stringify(receipt),{flag:'wx'});console.log('official producer manifest and three members reproduced exactly');
}
