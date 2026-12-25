// Derive compact diagnostics from the same bytes that pass the original aggregate.
// No source download, rendering, model invocation, or new acceptance authority.
import {createHash} from 'node:crypto';
import {aggregateCurrentQA} from './current-product-qa-aggregate.mjs';
import {buildTypedDefectLedger} from './typed-defect-ledger.mjs';
import {buildTypedTMProvenance} from './typed-tm-provenance.mjs';
import {SHARDS} from './current-product-qa-shards.mjs';
const sha=x=>createHash('sha256').update(x).digest('hex');
const hex=x=>typeof x==='string'&&/^[a-f0-9]{64}$/.test(x);
const need=(x,s)=>{if(!x)throw Error(s);};
export function aggregateCurrentQAWithLedger({manifestBytes,receipts,expected}){
 need(Buffer.isBuffer(manifestBytes)&&sha(manifestBytes)===expected.manifestSha,'ledger manifest receipt digest');
 need(Array.isArray(receipts)&&receipts.length<=SHARDS,'ledger shard list');
 const seen=new Set();
 const shards=receipts.map(r=>{
  need(r&&Number.isSafeInteger(r.shard)&&r.shard>=0&&r.shard<SHARDS&&!seen.has(r.shard)&&Buffer.isBuffer(r.bytes)&&r.bytes.length<=32*1024*1024&&hex(r.receiptSHA)&&sha(r.bytes)===r.receiptSHA,'ledger shard digest or identity');
  seen.add(r.shard);const data=JSON.parse(r.bytes);need(data.shard===r.shard,'ledger shard path mismatch');return data;
 });
 // All preexisting strict checks run first and are never mutated by diagnostics.
 const result=aggregateCurrentQA(JSON.parse(manifestBytes),shards,expected);
 const inputReceiptSHAs=receipts.map(r=>({shard:r.shard,receiptSHA:r.receiptSHA})).sort((a,b)=>a.shard-b.shard);
 const common={schema:'typed-defect-ledger-summary-v1',inputReceiptSHAs,semanticAcceptance:'unknown',visualAcceptance:'unknown',automaticPromotion:false};
 if(!result.completeActualPairedOutput)return {...result,defectLedger:{...common,status:'not-derived-incomplete-aggregate',ledgerSHA:null,summary:null,completionReport:{schema:'translation-completion-report-v1',status:'held-incomplete-evidence',completeTranslationAcceptance:false,sourceCoverageAcceptance:'unknown',semanticAcceptance:'unknown',visualAcceptance:'unknown',graphicAcceptance:'unknown',automaticPromotion:false}}};
 try{
  const ordered=[...receipts].sort((a,b)=>a.shard-b.shard);
  const ledger=buildTypedDefectLedger({manifestBytes,receiptBytes:ordered.map(r=>r.bytes),expected:{...expected,documents:result.expectedDocuments,pages:result.expectedPages,shards:inputReceiptSHAs}});
  const s=ledger.summary,t=result.totals;
  need(s.rows===t.rows&&s.regions===t.rasterRegionsPlanned&&s.sourceNativeUnboundItems===t.nativeSourceUnboundItems&&s.omittedRows===t.omittedRows&&s.residualObservations===t.visibleResidualRows&&s.unknownPages===result.expectedPages&&s.graphicInventoryUnknownPages===t.graphicInventoryUnknownPages,'ledger census mismatch');
  for(const [k,v] of Object.entries(s.rowCategory))need(v===t.counts[k],'ledger row category mismatch');
  for(const [k,v] of Object.entries(t.placementFailureKinds))need(v===s.placementCause[k],'ledger placement cause mismatch');
  const ledgerSHA=sha(JSON.stringify(ledger));
  const tm={...buildTypedTMProvenance(ledger),ledgerSHA,inputReceiptSHAs};
  return {...result,defectLedger:{...common,status:'derived',ledgerSHA,summary:s,completionReport:ledger.completionReport,tmProvenance:{...tm,indexSHA:sha(JSON.stringify(tm))}}};
 }catch{
  // Do not print input values, parser text, stack traces, or caller strings.
  // Preserve the old aggregate diagnostic and fail the required job separately.
  return {...result,defectLedger:{...common,status:'refused-typed-ledger',ledgerSHA:null,summary:null,completionReport:{schema:'translation-completion-report-v1',status:'held-incomplete-evidence',completeTranslationAcceptance:false,sourceCoverageAcceptance:'unknown',semanticAcceptance:'unknown',visualAcceptance:'unknown',graphicAcceptance:'unknown',automaticPromotion:false}}};
 }
}
export const currentQARequiredSuccess=result=>result.completeActualPairedOutput===true&&result.telReadingRegression.complete===true&&result.defectLedger?.status==='derived';
