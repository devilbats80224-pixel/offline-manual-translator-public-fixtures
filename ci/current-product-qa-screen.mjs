// Exact source-target QA screen, ported from reviewed local candidate. No approval.
import {translationIssues} from '../src/translation-quality.mjs';
import {isStandalonePrintedNotation} from '../src/operation-bindings.mjs';
const han=/\p{Script=Han}/u;
const words=s=>s.match(/[A-Za-z]+/gu)??[];
const numeric=s=>s.normalize('NFKC').match(/[-+−]?\d+(?:[.,]\d+)*/gu)?.map(x=>x.replace('−','-'))??[];
const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
export function screenPair(source,target,category){
 const flags=[];
 const unchanged=source.trim()===target.trim();
 const standalone=isStandalonePrintedNotation(source);
 let classification;
 if(!target.trim())classification='recognized-source-no-target';
 else if(unchanged&&standalone)classification='allowed-immutable-rule-candidate';
 else if(unchanged&&category==='untranslated-literal-candidate')classification='unchanged-literal-unresolved';
 else if(unchanged&&!han.test(source)&&words(source).length>=2&&(/^(?:\d+[.)]\s*)?(?:remove|clean|wipe|scrub|rinse|install|place|apply|ensure|inspect|check|do not|never|use|load|unload|close|open|allow|repeat|turn|press|click|select|move)\b/iu.test(source.trim())||words(source).length>=5&&/\b(?:the|must|should|before|after|until|will|shall)\b/iu.test(source)))classification='definite-unchanged-procedure-text';
 else if(unchanged&&!han.test(source)&&words(source).length>=2)classification='unchanged-phrase-review';
 else if(unchanged)classification='unchanged-ambiguous';
 else if(!han.test(target))classification='recognized-source-no-chinese-target';
 else classification='target-present-semantic-unreviewed';
 if(!unchanged&&target.trim()){
  flags.push(...translationIssues(source,target,true));
  if(!same(numeric(source),numeric(target)))flags.push('printed-numeric-order-screen');
  // Ordinal in this maintenance metric means first recovery pass, not simply
  // one recovery. This is a review trigger, not a translation rewrite.
  if(/\b(?:1st|first)[ -]+pass[ -]+recovery[ -]+rates?\b/iu.test(source)&&/一次\s*復機成功率/u.test(target)&&!/(?:首次|第一次|首輪)\s*復機/u.test(target))flags.push('first-pass-recovery-ordinal-review');
  // Flag unrelated word sense, not an explicit institution/location or towing instruction.
  if(/牽引工具/u.test(target)&&!/\b(?:tow|towing|traction)\b/iu.test(source))flags.push('unrelated-traction-tool-sense');
  if(/大學/u.test(target)&&!/\b(?:university|college|institute)\b/iu.test(source))flags.push('unrelated-university-sense');
 }
 return {classification,flags:[...new Set(flags)].sort(),currentSemanticAcceptance:'unknown',currentVisualAcceptance:'unknown'};
}
