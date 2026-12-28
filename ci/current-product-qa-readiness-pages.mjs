// Private observation scheduling only: never grants painting or Save.
import {validatePreviewRefusal} from './current-product-qa-preview.mjs';
export const readinessPageSnapshot=(w,p)=>w?.body?.[p]?{body:{[p]:w.body[p]},ocr:w.ocr?.[p]?{[p]:w.ocr[p]}:{}}:null;
export const sameReadinessPage=(first,last,p)=>!!first?.body?.[p]&&!!last?.body?.[p]&&JSON.stringify([first.body[p],first.ocr?.[p]??null])===JSON.stringify([last.body[p],last.ocr?.[p]??null]);
export const readinessPassPages=(pages,completed,attempted,pass)=>(Array.isArray(pages)?pages:Array.from({length:pages},(_,i)=>i+1)).filter(p=>!completed.has(p)&&(pass===1?!attempted.has(p):attempted.has(p)));
const stageNames=new Set(['not-observed','body-current','body-only-current','full-current','full-frame-held','body-current-held','body-projection-changed','page-selection-held','page-first-useful-held','page-full-upgrade-held','independent-visual-held','body-pair-held','observation-budget-held']);
const knownRefusal=r=>typeof r==='string'&&(['frame-observer-timeout','frame-observer-rejected'].includes(r)||validatePreviewRefusal({frame:{stage:r},independentVisualRefusal:null})||validatePreviewRefusal({frame:{schema:'actual-current-preview-canvas-v1'},independentVisualRefusal:r}));
export function projectReadinessPage({page,frame,bodyPaired,identityComplete,visualObserved,early,attempt,outward=0}){
 const current=frame?.schema==='actual-current-preview-canvas-v1'&&frame.privateGenerationCurrent===true;
 const full=outward===0&&current&&bodyPaired===true&&identityComplete===true&&visualObserved===true;
 return {page,earlyBodyCurrent:early===true,fullCurrentFrame:current,bodyPaired:bodyPaired===true,observedPairIdentityComplete:identityComplete===true,independentVisualObserved:visualObserved===true,fullyObserved:full,stage:outward!==0?'external-request-held':full?'full-current':current?bodyPaired!==true||identityComplete!==true?'body-pair-held':'independent-visual-held':stageNames.has(attempt?.stage)&&attempt.stage!=='full-current'?attempt.stage:'not-observed',firstRefusal:knownRefusal(attempt?.firstRefusal)?attempt.firstRefusal:null,attempts:Number.isSafeInteger(attempt?.count)&&attempt.count>=0&&attempt.count<=2?attempt.count:0,elapsedMs:Number.isSafeInteger(attempt?.elapsedMs)&&attempt.elapsedMs>=0?attempt.elapsedMs:null,saveVerified:false,semanticAcceptance:'unknown'};
}
