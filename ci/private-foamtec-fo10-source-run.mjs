// Shared actual-original source proof. No canvas, page paints, provider or model.
import {extractNativePdfPageText} from '../src/native-page-text.mjs';
import {readApprovedDomainRelation,refreshApprovedDomainReading} from '../src/approved-domain-relations.mjs';
import {renderText,verifySavedProcedure} from '../src/core.mjs';
const edition='e0d1ddd1ce70631d6b9eec37859238098472c962a8028444de849a10c5d07acf';
const sources=["Old Procedure: 2+ hours using Scotch-Brite™*, DI water, 100+ wipes","Recovery time: 4 to 6 Hours","New Procedure: 45 minutes using Foamtec International’s products with DI water","Recovery time: 1 to 2 Hours"];
const targets=["舊程序：耗時 2+ hours，使用 Scotch-Brite™* 清潔用品、去離子水及 100+ 片擦拭布。","復機時間：4 至 6 Hours。","新程序：耗時 45 minutes，使用 Foamtec International 產品及去離子水。","復機時間：1 至 2 Hours。"];
const stale='2+ hours Recovery',old='復機需 2 小時以上';
const need=(v,s)=>{if(!v)throw Error(s);},digest=async b=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',b)),x=>x.toString(16).padStart(2,'0')).join('');
const digits=s=>(s.match(/\d+/g)??[]).join('|');
export async function prove({source,open,OPS,red=false}){
 need(await digest(source)===edition,'exact-original');const task=open(source);let calls=0;const model=()=>{calls++;throw Error('model-disabled');};
 try{
  const doc=await task.promise,pg=await doc.getPage(1),raw=await pg.getTextContent(),v=await extractNativePdfPageText({pg,raw,view:pg.getViewport({scale:1}),p:1,OPS,documentDigest:edition});
  const units=v.section.units,lines=units.map(u=>u.text),ctx={documentDigest:edition,sourcePage:1,nativePageLines:lines};
  if(red){need(units.length===94&&lines.includes(stale)&&!sources.every(s=>lines.includes(s)),'baseline-original-mixed-source');need(readApprovedDomainRelation(stale,lines,ctx)===old,'baseline-wrong-approved-recovery');return {baselineRed:true,sourceUnits:units.length,modelCalls:calls,visualAccepted:0};}
  need(units.length===74&&!lines.includes(stale),'four-source-groups-recover-original');
  for(let i=0;i<sources.length;i++){const found=units.filter(u=>u.text===sources[i]);need(found.length===1&&found[0].boxes.length&&found[0].boxes.every(b=>b.noOverlay&&b.recoveredComparisonTable),'four-source-groups-no-overlay');
   const a=await renderText(sources[i],new Map(),model,ctx);need(a.text===targets[i]&&a.verifiedProcedure===true&&!a.review&&!a.untranslated&&digits(a.text)===digits(sources[i]),'exact-reviewed-semantic');
   need(await verifySavedProcedure(sources[i],targets[i],new Map(),ctx),'saved-candidate-semantic');}
  const oldContext={...ctx,nativePageLines:['Residue:','ents:',stale,'45 minute DI water','Recovery']};
  need(readApprovedDomainRelation(stale,oldContext.nativePageLines,oldContext)===null&&refreshApprovedDomainReading(stale,old,oldContext.nativePageLines,oldContext)===stale,'stale-cached-relation-invalidated');
  const a=await renderText(stale,new Map(),model,oldContext);need(a.untranslated===true&&a.verifiedProcedure===false&&!(await verifySavedProcedure(stale,old,new Map(),oldContext)),'stale-fresh-saved-invalidated');
  need(calls===0,'no-model');pg.cleanup();return {sourceUnits:units.length,exactSourceRows:4,verifiedSemantic:4,savedSemantic:4,noOverlay:4,staleRejected:true,modelCalls:calls,visualAccepted:0};
 }finally{await task.destroy();}
}
