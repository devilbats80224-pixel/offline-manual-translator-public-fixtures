// Private observation scheduling only: never grants painting or Save.
export const sameReadinessPage=(first,last,p)=>!!first?.body?.[p]&&!!last?.body?.[p]&&JSON.stringify([first.body[p],first.ocr?.[p]??null])===JSON.stringify([last.body[p],last.ocr?.[p]??null]);
export const readinessPassPages=(pages,completed,attempted,pass)=>Array.from({length:pages},(_,i)=>i+1).filter(p=>!completed.has(p)&&(pass===1?!attempted.has(p):attempted.has(p)));
const stageNames=new Set(['not-observed','body-current','body-only-current','full-current','full-frame-held','body-current-held','body-projection-changed','page-selection-held','page-first-useful-held','page-full-upgrade-held','independent-visual-held','body-pair-held','observation-budget-held']);
export function projectReadinessPage({page,frame,bodyPaired,identityComplete,visualObserved,early,attempt}){
 const current=frame?.schema==='actual-current-preview-canvas-v1'&&frame.privateGenerationCurrent===true;
 const full=current&&bodyPaired===true&&identityComplete===true&&visualObserved===true;
 return {page,earlyBodyCurrent:early===true,fullCurrentFrame:current,bodyPaired:bodyPaired===true,observedPairIdentityComplete:identityComplete===true,independentVisualObserved:visualObserved===true,fullyObserved:full,stage:full?'full-current':current?bodyPaired!==true||identityComplete!==true?'body-pair-held':'independent-visual-held':stageNames.has(attempt?.stage)&&attempt.stage!=='full-current'?attempt.stage:'not-observed',attempts:Number.isSafeInteger(attempt?.count)&&attempt.count>=0&&attempt.count<=2?attempt.count:0,elapsedMs:Number.isSafeInteger(attempt?.elapsedMs)&&attempt.elapsedMs>=0?attempt.elapsedMs:null,saveVerified:false,semanticAcceptance:'unknown'};
}
