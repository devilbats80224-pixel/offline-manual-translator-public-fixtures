// Private observation scheduling only: never grants painting or Save.
import {validatePreviewRefusal} from './current-product-qa-preview.mjs';
export const readinessPageSnapshot=(w,p)=>w?.body?.[p]?{body:{[p]:w.body[p]},ocr:w.ocr?.[p]?{[p]:w.ocr[p]}:{}}:null;
export const sameReadinessBody=(first,last,p)=>!!first?.body?.[p]&&!!last?.body?.[p]&&JSON.stringify(first.body[p])===JSON.stringify(last.body[p]);
export const sameReadinessPage=(first,last,p)=>sameReadinessBody(first,last,p)&&JSON.stringify(first.ocr?.[p]??null)===JSON.stringify(last.ocr?.[p]??null);
// A no-raster ledger can be published after a genuine full frame. Never
// infer equivalent pixels from its text alone: require the selected actual
// independently current pair again, exact same original/target/owner data.
// A concrete observed transition cannot be undone by a later restored
// DOM or pixels. Only missing asynchronous observation stays unconfirmed.
export function retireReadinessFrame(frames,page,entry,reason){
 if(!['body-projection-changed','figure-projection-changed','same-paint-reobserve-held'].includes(reason))return false;
 frames.delete(page);entry.stage=reason;entry.sameFrameReobserved=false;return true;
}
export function readinessPageDrift(first,last,p){
 if(!sameReadinessBody(first,last,p))return 'body-projection-changed';
 if(sameReadinessPage(first,last,p))return null;
 return 'figure-projection-changed';
}
export function observedNoRasterLedgerOnly(first,last,p,timing){
 try{return readinessPageDrift(first,last,p)==='figure-projection-changed'&&first.ocr?.[p]==null&&
 JSON.stringify(last.ocr?.[p])===JSON.stringify({source:['本頁無可確認的圖中文字。'],target:['本頁無可辨識的點陣圖片。']})&&timing?.page===p&&timing.scanPasses===0&&timing.recognizeCalls===0&&timing.dedupedLabelCount===0&&timing.dedupedWordCount===0&&timing.dedupedCharacterCount===0&&Number.isSafeInteger(timing.commitAt)&&timing.commitAt>=0;}catch{return false;}
}
// A passive read may itself settle at the deadline. Never begin the
// next observation or credit an already expired selected proof.
export async function reobserveBeforeReadinessDeadline({deadline,readBefore,readFrame,readAfter,clock=Date.now}){
 try{if(!Number.isSafeInteger(deadline)||clock()>=deadline)return null;const before=await readBefore();if(!before||clock()>=deadline)return null;
 const frame=await readFrame();if(!frame||clock()>=deadline)return null;const after=await readAfter();return after&&clock()<deadline?{before,frame,after}:null;}catch{return null;}
}
export function exactSameCurrentPreviewPixels(first,last){
 try{const fields=['route','width','height','originalSHA','targetSHA','changedPixels','adaptive','adaptiveGroups','damagedGroups'];
 return first?.schema==='actual-current-preview-canvas-v1'&&last?.schema===first.schema&&first.privateGenerationCurrent===true&&last.privateGenerationCurrent===true&&
 [first.originalSHA,first.targetSHA].every(x=>typeof x==='string'&&/^[a-f0-9]{64}$/u.test(x))&&fields.every(k=>JSON.stringify(first[k])===JSON.stringify(last[k]));}catch{return false;}
}
export const readinessPassPages=(pages,completed,attempted,pass)=>(Array.isArray(pages)?pages:Array.from({length:pages},(_,i)=>i+1)).filter(p=>!completed.has(p)&&(pass===1?!attempted.has(p):attempted.has(p)));
const stageNames=new Set(['not-observed','body-current','body-only-current','full-current','full-frame-held','body-current-held','body-projection-changed','figure-projection-changed','same-paint-reobserve-held','page-selection-held','page-first-useful-held','page-full-upgrade-held','independent-visual-held','body-pair-held','observation-budget-held']);
const sameFrameStages=new Set(['no-raster-commit-event-held','no-raster-ledger-identity-held','no-raster-frame-current-held','no-raster-frame-pixels-held','no-raster-body-drift-held','same-current-frame-reobserved']);
const knownRefusal=r=>typeof r==='string'&&(['frame-observer-timeout','frame-observer-rejected','page-first-paint-event-timeout','page-painted-current-stage-held','page-selected-live-body-held','page-selected-observer-rejected','page-selected-body-drift-held'].includes(r)||validatePreviewRefusal({frame:{stage:r},independentVisualRefusal:null})||validatePreviewRefusal({frame:{schema:'actual-current-preview-canvas-v1'},independentVisualRefusal:r}));
export function projectReadinessPage({page,frame,bodyPaired,identityComplete,visualObserved,nativeSourceVisual=false,early,attempt,outward=0,pageErrors=0}){
 const current=frame?.schema==='actual-current-preview-canvas-v1'&&frame.privateGenerationCurrent===true;
 const full=outward===0&&pageErrors===0&&current&&bodyPaired===true&&identityComplete===true&&visualObserved===true;
 return {page,earlyBodyCurrent:early===true,fullCurrentFrame:current,bodyPaired:bodyPaired===true,observedPairIdentityComplete:identityComplete===true,independentVisualObserved:visualObserved===true,...(full&&nativeSourceVisual===true?{independentVisualMethod:'native-source-and-ocr-target-raster'}:{}),fullyObserved:full,stage:outward!==0?'external-request-held':pageErrors!==0?'app-error-held':full?'full-current':current?bodyPaired!==true||identityComplete!==true?'body-pair-held':'independent-visual-held':stageNames.has(attempt?.stage)&&attempt.stage!=='full-current'?attempt.stage:'not-observed',firstRefusal:knownRefusal(attempt?.firstRefusal)?attempt.firstRefusal:null,attempts:Number.isSafeInteger(attempt?.count)&&attempt.count>=0&&attempt.count<=2?attempt.count:0,...(attempt?.sameFrameReobserved===true?{terminalSameFrameReobserved:true}:{}),...(sameFrameStages.has(attempt?.terminalSameFrameStage)?{terminalSameFrameStage:attempt.terminalSameFrameStage}:{}),elapsedMs:Number.isSafeInteger(attempt?.elapsedMs)&&attempt.elapsedMs>=0?attempt.elapsedMs:null,saveVerified:false,semanticAcceptance:'unknown'};
}
