import {readFile,writeFile,mkdir,appendFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import path from 'node:path';
import {aggregateCurrentQAWithLedger,currentQARequiredSuccess} from './current-product-qa-aggregate-ledger.mjs';
import {SHARDS} from './current-product-qa-shards.mjs';
const sha=b=>createHash('sha256').update(b).digest('hex');
const need=(v,s)=>{if(!v)throw Error(s);};
const root=process.env.GITHUB_WORKSPACE,dir=path.join(root,'qa-proof-shards');
const raw=await readFile(path.join(root,'manifest.json')),manifestSha=sha(raw);
need(manifestSha==='18712042fed9d8f5d6cf903f365b2892f6be934f14910747b55de0e0e0e498a5','fixed manifest mismatch');
const expected={packageSha:process.env.PUBLIC_BATCH_PACKAGE_SHA,manifestSha,publicCommit:process.env.PUBLIC_COMMIT,fixtureCheckoutSHA:process.env.FIXTURE_CHECKOUT_SHA,prHeadSHA:process.env.PR_HEAD_SHA??'',prBaseSHA:process.env.PR_BASE_SHA??'',run:process.env.GITHUB_RUN_ID,attempt:process.env.GITHUB_RUN_ATTEMPT};
const receipts=[];
for(let i=0;i<SHARDS;i++){
 const p=path.join(dir,'current-product-qa-'+i);
 let bytes,marker;
 try{bytes=await readFile(path.join(p,'receipt.json'));marker=(await readFile(path.join(p,'receipt.sha256'),'utf8')).trim();}
 catch(e){if(e?.code==='ENOENT')continue;throw Error('receipt read refused');}
 need(bytes.length<=32*1024*1024&&sha(bytes)===marker,'shard receipt digest/size mismatch');
 const r=JSON.parse(bytes);need(r.shard===i,'shard path mismatch');receipts.push({shard:i,bytes,receiptSHA:marker});
}
const result=aggregateCurrentQAWithLedger({manifestBytes:raw,receipts,expected});
const out=path.join(process.env.RUNNER_TEMP,'current-product-qa-aggregate');await mkdir(out,{mode:0o700});
const body=JSON.stringify(result);await writeFile(path.join(out,'receipt.json'),body,{flag:'wx',mode:0o600});
await writeFile(path.join(out,'receipt.sha256'),sha(body)+'\n',{flag:'wx',mode:0o600});
await appendFile(process.env.GITHUB_OUTPUT,'receipt_ready=true\nreceipt_path='+out+'\n');
const {tmProvenance,associationReport,completionWork,partialSourceAssociation,...defectLedger}=result.defectLedger;
const associationSummary=associationReport?{...associationReport,newContextReviewInputs:associationReport.newContextReviewInputs.length}:null;
const completionSummary=completionWork?{schema:completionWork.schema,planSHA:completionWork.planSHA,summary:completionWork.summary,completeTranslationAcceptance:false,automaticPromotion:false}:null;
const tmSummary=tmProvenance?{schema:tmProvenance.schema,indexSHA:tmProvenance.indexSHA,summary:tmProvenance.summary,automaticPromotion:false}:null;
console.log(JSON.stringify({expectedDocuments:51,expectedPages:384,observedDocuments:result.observedDocuments,missingShards:result.missingShards,completeActualPairedOutput:result.completeActualPairedOutput,totals:result.totals,telReadingRegression:result.telReadingRegression,defectLedger:{...defectLedger,tmProvenance:tmSummary,associationReport:associationSummary,completionWork:completionSummary,partialSourceAssociation:partialSourceAssociation?{schema:partialSourceAssociation.schema,summary:partialSourceAssociation.summary,complete:false,automaticPromotion:false}:null},heldDocuments:result.documents.filter(d=>!d.successful).map(d=>({id:d.id,stage:d.stage,expectedPages:d.expectedPages,observedPages:d.observedPages}))}));
if(!currentQARequiredSuccess(result)||associationReport?.complete!==true||completionWork?.summary.deterministicReproofDocuments!==result.expectedDocuments)process.exitCode=1;
