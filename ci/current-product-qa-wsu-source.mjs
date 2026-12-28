// One exact publicly published WSU SOP, never print text or upload the PDF.
import {readFile,appendFile,readdir,lstat} from 'node:fs/promises';
import {resolve,join} from 'node:path';
import {createHash} from 'node:crypto';
import {spawnSync} from 'node:child_process';
const need=(v,r)=>{if(!v)throw Error(r);},digest=x=>createHash('sha256').update(x).digest('hex');
async function all(dir){const out=[];for(const e of await readdir(dir,{withFileTypes:true})){const p=join(dir,e.name);if(e.isDirectory())out.push(...await all(p));else if(e.isFile())out.push(p);}return out;}
try{
 need((process.env.GITHUB_EVENT_NAME==='workflow_dispatch'||process.env.GITHUB_EVENT_NAME==='push'&&(['refs/heads/qa/mozilla-public-wsu-taiwan-retained-20261229','refs/heads/qa/whole-wsu-public-alternative-and-batch-20261229'].includes(process.env.GITHUB_REF))&&process.env.GITHUB_REPOSITORY==='devilbats80224-pixel/offline-manual-translator-public-fixtures'&&process.env.WSU_RETAINED_PUSH_ONLY==='1')&&process.env.PUBLIC_BATCH_PREVIEW_ONLY==='1'&&process.env.PUBLIC_BATCH_PREVIEW_TARGET==='novel-wsu-cee200-current'&&process.env.NOVEL_WSU_CURRENT==='1','exact-source-selector-held');
 const p=resolve(process.argv[2]),st=await lstat(p);need(st.isFile()&&!st.isSymbolicLink()&&st.size>0&&st.size<=8*1024*1024,'bounded-source-held');
 const b=await readFile(p);need(b.length===st.size&&b.subarray(0,5).toString()==='%PDF-','exact-pdf-held');const sha=digest(b);need(b.length===214944&&sha==='33394eb525789f904f3a31a84da64577f03bd0775cf01f4b080026a3ca3efe0a','exact-prior-wsu-source-held');
 const pdfinfo=spawnSync('pdfinfo',[p],{encoding:'utf8',timeout:10000,maxBuffer:65536}),text=spawnSync('pdftotext',['-f','1','-l','1',p,'-'],{encoding:'utf8',timeout:10000,maxBuffer:262144});
 need(pdfinfo.status===0&&/^Pages:\s+2\s*$/mu.test(pdfinfo.stdout),'exact-two-pages-held');
 const title=text.stdout?.replace(/\s+/gu,' ');need(text.status===0&&/Washington State University Vancouver Cleanroom/u.test(title)&&/Brewer Science CEE-200 Spin Coater/u.test(title)&&/Revision Number:\s*1(?:\s|$)/u.test(title)&&/8\/25\/2023/u.test(title),'exact-official-revision-held');
 const m=JSON.parse(await readFile('../manifest.json','utf8')),known=JSON.parse(await readFile('src/public-manual-source-manifest.json','utf8')),seeds=JSON.parse(await readFile('src/reviewed-public-contextual-seed.json','utf8')),backfill=JSON.parse(await readFile('src/verified-contextual-backfill.json','utf8'));
 need(m.rows.length===51&&known.rows.length===51&&!m.rows.some(r=>r.sha256===sha)&&!known.rows.some(r=>r.sha256===sha)&&!seeds.rows.some(r=>r.edition===sha)&&!backfill.rows.some(r=>r.edition===sha),'known-corpus-or-seed-held');
 // Check every current product source identity catalogue (not source PDFs).
 // A current explicit public-origin receipt grants only bounded online draft
 // eligibility; it is not a translation or seed. No other catalogue may
 // contain this digest, and that one exact metadata record is re-proved.
 for(const f of await all('src')){if(!/\.(?:json|mjs|js)$/u.test(f))continue;const body=await readFile(f,'utf8');if(!body.includes(sha))continue;
  if(f===join('src','public-ordinary-source-provenance.mjs')){const {explicitOrdinaryPublicSource}=await import('file://'+resolve(f));const o=explicitOrdinaryPublicSource(sha,b.length,2);need(o&&JSON.stringify(Object.keys(o).sort())===JSON.stringify(['bytes','pages','sha256','url'])&&o.sha256===sha&&o.bytes===b.length&&o.pages===2&&o.url==='https://kb.encs.vancouver.wsu.edu/wp-content/uploads/sites/7/2024/10/SOP-Spin-Coater-CEE-200-Rev-1.pdf'&&body.split(sha).length===2,'known-product-edition-held');continue;}
  need(false,'known-product-edition-held');
 }
 await appendFile(process.env.GITHUB_ENV,'NOVEL_WSU_SOURCE_SHA='+sha+'\nNOVEL_WSU_SOURCE_BYTES='+b.length+'\n');
 console.log(JSON.stringify({schema:'novel-official-source-identity-v1',source:'wsu-vancouver-cee200-rev1',pages:2,bytes:b.length,sourceSHA:sha,officialRevisionCurrent:true,known51Excluded:true,currentEditionCataloguesExcluded:true,publicOriginMetadataOnly:true,seedEditionExcluded:true,sourceOnly:true,semanticAcceptance:false,saveVerified:false}));
}catch(e){const allowed=new Set(['exact-source-selector-held','bounded-source-held','exact-pdf-held','exact-prior-wsu-source-held','exact-two-pages-held','exact-official-revision-held','known-corpus-or-seed-held','known-product-edition-held']);console.error(JSON.stringify({schema:'novel-official-source-held-v1',reason:allowed.has(e?.message)?e.message:'source-identity-unexpected-held',semanticAcceptance:false,saveVerified:false}));process.exitCode=1;}
