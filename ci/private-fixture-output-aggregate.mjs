import {readFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {validateHeldSelection} from './private-fixture-selection.mjs';
const sha=b=>createHash('sha256').update(b).digest('hex'),need=x=>{if(!x)throw Error('private fixture output aggregate guard');};
const root=process.env.PRIVATE_FIXTURE_ROOT,packageSha=process.env.PUBLIC_BATCH_PACKAGE_SHA;
const manifestBytes=await readFile(root+'/manifest.json'),manifest=JSON.parse(manifestBytes);need(sha(manifestBytes)==='18712042fed9d8f5d6cf903f365b2892f6be934f14910747b55de0e0e0e498a5');
const source=JSON.parse(await readFile(new URL('./public-51-source-pins.json',import.meta.url))).rows;
const selection=JSON.parse(await readFile(root+'/ci/output-selection.json','utf8')),prior=JSON.parse(await readFile(root+'/ci/prior-served-output-proof.json','utf8'));
const scope=validateHeldSelection(source,selection,prior,packageSha),previousObserved=scope.previousObserved+14,previousObservedPages=scope.previousObservedPages+93;
const retry=JSON.parse(await readFile(root+'/ci/private-output-retry-pins.json','utf8'));
const selected=scope.selected.filter(x=>x.id===retry.pendingId);need(selected.length===1&&selected[0].id==='tel-lithius-pm'&&selected[0].pages===17&&previousObserved===50&&previousObservedPages===367);
const proofSha=process.env.PRIVATE_RETRY_PROOF_SHA;need(/^[a-f0-9]{64}$/u.test(proofSha??''));
const all=[],missing=[],hex=x=>/^[a-f0-9]{64}$/u.test(x??''),int=x=>Number.isSafeInteger(x)&&x>=0;
const categories=new Set(['approvedLiteral','definiteTextUntranslated','unboundIdenticalEnglish','partialEnglishLeft','noChineseBound','emptyBound','qualityFlag','chineseScreenClear','unboundSource','other','duplicateRecognizedSource']);
const placements=new Set(['actualUnplacedReport','originalNativeStillSearchable','nativeTargetAtAnchor','placementUnknown']);
const flaggedCategories=new Set(['definiteTextUntranslated','unboundIdenticalEnglish','partialEnglishLeft','noChineseBound','emptyBound','qualityFlag']);
const len=x=>typeof x==='string'?[...x].length:Infinity;
function validatePage(p,i){
 need(p.page===i+1&&Array.isArray(p.rows)&&p.rows.length<=2500&&int(p.omittedRows)&&p.sourceNativeItems===p.sourceNativeBoundItems+p.sourceNativeUnboundItems&&p.visible&&Array.isArray(p.visible.rows)&&p.visible.rows.length<=1200);
 for(const r of p.rows){
  need(['body','ocr'].includes(r.kind)&&Number.isSafeInteger(r.ordinal)&&r.ordinal>0&&hex(r.sourceSha)&&hex(r.targetSha)&&categories.has(r.category)&&placements.has(r.placement)&&typeof r.procedureRelation==='boolean');
  const flag=flaggedCategories.has(r.category)||r.placement==='actualUnplacedReport';
  if(flag){need(len(r.sourceSnippet)<=200&&len(r.targetSnippet)<=200&&int(r.sourceChars)&&int(r.targetChars)&&Array.isArray(r.near)&&r.near.length<=2&&r.near.every(x=>len(x)<=80));if(r.sourceChars<=200)need(sha(r.sourceSnippet)===r.sourceSha);if(r.targetChars<=200)need(sha(r.targetSnippet)===r.targetSha);}
  else need(!Object.hasOwn(r,'sourceSnippet')&&!Object.hasOwn(r,'targetSnippet')&&!Object.hasOwn(r,'near'));
 }
 for(const r of p.visible.rows)need(r.kind==='independent-visible-unchanged-english'&&hex(r.sourceSha)&&hex(r.targetSha)&&len(r.sourceSnippet)<=200&&len(r.targetSnippet)<=200&&sha(r.sourceSnippet)===r.sourceSha&&sha(r.targetSnippet)===r.targetSha&&Array.isArray(r.near)&&r.near.length<=2&&r.near.every(x=>len(x)<=80));
}
for(let shard=0;shard<1;shard++){
 let d;try{const p=root+'/proof-shards/private-output-'+shard,raw=await readFile(p+'/receipt.json'),marker=(await readFile(p+'/receipt.sha256','utf8')).trim();need(sha(raw)===marker);d=JSON.parse(raw);}catch{missing.push(shard);continue;}
 need(d.schema===3&&d.retryProofSha===proofSha&&d.previousPrivateRun===retry.run&&d.run===process.env.GITHUB_RUN_ID&&d.attempt===process.env.GITHUB_RUN_ATTEMPT&&d.shard===shard&&d.packageSha===packageSha&&d.manifestSha===sha(manifestBytes)&&Array.isArray(d.receipts));
 const expected=selected.filter((_,i)=>i%8===shard);need(expected.length===d.receipts.length);
 for(const [i,r] of d.receipts.entries()){
  const e=expected[i];need(r.id===e.id&&r.sourceSha===e.sha256&&r.pages===e.pages&&r.packageSha===packageSha&&typeof r.successful==='boolean'&&Array.isArray(r.pagesObserved)&&[0,r.pages].includes(r.pagesObserved.length));
  r.pagesObserved.forEach(validatePage);
  if(r.outputSha&&r.pagesObserved.length)need(r.resultSha===sha(JSON.stringify([r.sourceSha,packageSha,r.outputSha,r.pagesObserved])));
  if(r.successful)need(r.stage==='observed'&&r.outward===0&&r.pagesObserved.length===r.pages&&r.pagesObserved.every(p=>p.bodyPaired));
  all.push(r);
 }
}
const sum={},docs=[];
for(const r of all){
 const c={};let visibleResiduals=0,visualPages=0;
 for(const p of r.pagesObserved){for(const [k,n] of Object.entries(p.counts)){need(int(n));c[k]=(c[k]??0)+n;sum[k]=(sum[k]??0)+n;}visibleResiduals+=p.visible.rows.length;if(p.visible.status==='independent-ocr-and-raster-observed')visualPages++;}
 docs.push({id:r.id,stage:r.stage,ordinaryOutputObserved:r.successful,pages:r.pages,pagesObserved:r.pagesObserved.length,visualPages,visibleResiduals,...c});
}
console.log(JSON.stringify({packageSha,previousObserved,previousObservedPages,selected:1,selectedPages:17,additionalObserved:all.filter(r=>r.successful).length,observedPages:all.reduce((n,r)=>n+r.pagesObserved.length,0),missing,counts:sum,docs,releaseAccepted:false,scope:'private fixed source output diagnostics; no raw PDF or full output artefact, only bounded flagged snippets in private shard receipts'}));
if(missing.length||all.some(r=>!r.successful)||docs.some(r=>r.visualPages!==r.pages))process.exitCode=1;
