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
export const officialProducer=Object.freeze({manifestSHA:'acb4c83021a2d326caf6646e3068f42b1dd7586026b3735c19c58a6639b8e502',manifestBytes:289,htmlSHA:'6c1c3559544f7772f29b496c9ff686aaafa3a2feb5e442b9d798d8a9e517acff',htmlBytes:133060361,ciFixtureSHA:'2625bcb52e478b7f5f086cacdd7400ad8295a5ab23e0416c389c36886eb7b1fc'});
// Independently verified official GitHub artifact identity, not an archive fetched by this QA.
export const officialProducerIdentity=Object.freeze({officialProducerRun:'51959415579',officialProducerAttempt:'1',officialProducerArtifactId:'17916373154',officialProducerArtifactSHA:'171777d9c7fccfa379e7eaf59ff3684e802829c9e77c8fe779be656d61ec7c0d',officialProducerFontArtifactId:'17916104455',officialProducerFontArtifactSHA:'3f86cce9b4749a264a1d10e57d8984bbe6b8acf402528dc368254e71da6c89c8'});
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
