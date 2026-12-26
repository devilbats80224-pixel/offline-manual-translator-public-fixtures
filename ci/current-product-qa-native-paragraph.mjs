// Independent original-source group observation, separate from physical rows.
// No word or target text enters the receipt.
import {createHash} from 'node:crypto';
import {readNativeReadingGroups,validNativeReadingGroup} from './current-product-qa-native-reading-groups.mjs';
const sha=x=>createHash('sha256').update(x).digest('hex'),hash=x=>sha(JSON.stringify(x));
const hex=x=>typeof x==='string'&&/^[a-f0-9]{64}$/u.test(x);
const eq=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const statuses=['whole-reading-screened','whole-reading-held','whole-reading-stale','whole-reading-absent','whole-reading-unbound'];
export function projectNativeParagraphs({edition,sourcePages,body,observed,saved,live,savedLive,doc,groupsForPage,screen,maintenance=false}){
 const rows=[];
 const current=Array.isArray(live)&&eq(live,savedLive)&&eq(observed,saved);
 for(let i=0;i<sourcePages.length;i++){
  const p=sourcePages[i],page=i+1,pair=body[page];
  const sourceGroups=groupsForPage(doc,i).filter(g=>g.role==='native-continued-paragraph');
  const exact=readNativeReadingGroups(p.readingGroups,{edition,page,native:p.items,geometry:p.geometry,source:pair?.source});
  const o=observed?.[page],local=o?.groups;
  const rendered=Array.isArray(local)?local.filter(g=>g?.status==='whole-reading-screened'):null;
  const memberKeys=sourceGroups.map(g=>JSON.stringify(g.members.map(m=>({page:m.page,ordinal:m.ordinal+1}))));
  const visible=rendered&&local.every(x=>x&&memberKeys.includes(JSON.stringify(x.members)))&&new Set(local.map(x=>JSON.stringify(x.members))).size===local.length&&(!rendered.length?o.visible===null:!!o.visible&&o.visible.source===rendered.map(g=>g.source).join('\n')&&o.visible.target===rendered.map(g=>g.target).join('\n'));
  for(const g of sourceGroups){
   const members=g.members.map(m=>({page:m.page,ordinal:m.ordinal+1}));
   const memberSources=members.map(m=>exact?.groups.find(x=>x.ordinal===m.ordinal));
   const independentlyBound=!!exact&&Array.isArray(pair?.source)&&members.every((m,k)=>m.page===page&&typeof pair.source[m.ordinal-1]==='string'&&memberSources[k]?.sourceSHA===sha(pair.source[m.ordinal-1]))&&g.source===members.map(m=>pair.source[m.ordinal-1]).join(' ');
   const matched=Array.isArray(local)?local.filter(x=>eq(x?.members,members)):[];
   const now=Array.isArray(live)?live.filter(x=>eq(x?.members,members)):[];
   let status='whole-reading-unbound',targetSHA=null;
   if(independentlyBound&&current&&visible){
    if(!matched.length&&!now.length)status='whole-reading-absent';
    else if(matched.length===1&&now.length===1&&eq(matched[0],now[0])&&matched[0].source===g.source){
     const x=matched[0];
     if(['whole-reading-held','whole-reading-stale'].includes(x.status)&&x.target===null)status=x.status;
     if(x.status==='whole-reading-screened'&&typeof x.target==='string'&&screen(g,doc,{text:x.target},{maintenance})?.reading==='whole-reading-screened'){
      status='whole-reading-screened';targetSHA=sha(x.target);
     }
    }
   }
   const memberRows=members.map((m,k)=>({page:m.page,ordinal:m.ordinal,sourceSHA:memberSources[k]?.sourceSHA??null,proof:memberSources[k]??null}));
   rows.push({page,members:memberRows,sourceSHA:sha(g.source),targetSHA,status,physicalMemberState:independentlyBound&&members.every(m=>pair.target?.[m.ordinal-1]===pair.source[m.ordinal-1])?'all-original':'not-all-original-or-unknown',semanticAcceptance:'unknown',placementAcceptance:'unknown',automaticPromotion:false});
  }
 }
 return {schema:'native-paragraph-observation-v1',edition,rows,indexSHA:hash(rows)};
}
export function validateNativeParagraphProjection(v,d){
 try{
 if(v?.schema!=='native-paragraph-observation-v1'||v.edition!==d.sourceSha||!Array.isArray(v.rows)||v.rows.length>2000||v.indexSHA!==hash(v.rows)||Object.keys(v).length!==4)return false;
 const seen=new Set();
 return v.rows.every(r=>Object.keys(r).length===9&&Number.isSafeInteger(r.page)&&r.page>=1&&r.page<=d.pages&&hex(r.sourceSHA)&&statuses.includes(r.status)&&
  (r.status==='whole-reading-screened'?hex(r.targetSHA):r.targetSHA===null)&&['all-original','not-all-original-or-unknown'].includes(r.physicalMemberState)&&r.semanticAcceptance==='unknown'&&r.placementAcceptance==='unknown'&&r.automaticPromotion===false&&
  Array.isArray(r.members)&&r.members.length>=2&&r.members.length<=4&&r.members.every((m,i)=>{
   if(Object.keys(m).length!==4||m.page!==r.page||!Number.isSafeInteger(m.ordinal)||m.ordinal<1||i&&m.ordinal!==r.members[i-1].ordinal+1||seen.has(m.page+':'+m.ordinal))return false;
   seen.add(m.page+':'+m.ordinal);const p=d.pagesObserved[m.page-1],row=p?.rows?.find(x=>x.kind==='body'&&x.ordinal===m.ordinal);
   if(r.status==='whole-reading-unbound')return (m.sourceSHA===null||hex(m.sourceSHA))&&(m.proof===null||validNativeReadingGroup(m.proof,p,{ordinal:m.ordinal,sourceSHA:m.sourceSHA}));
   return hex(m.sourceSHA)&&validNativeReadingGroup(m.proof,p,row)&&row?.sourceSHA===m.sourceSHA&&(r.physicalMemberState!=='all-original'||row.targetSHA===row.sourceSHA);
  }));
 }catch{return false;}
}
