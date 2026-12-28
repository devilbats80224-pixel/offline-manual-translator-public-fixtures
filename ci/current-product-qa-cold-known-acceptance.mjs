// Independent acceptance observer only. No product edits, cache injection,
// renderer requests, approval promotion, or source/target text in receipts.
// Existing captureCurrentPreviewFrame/decodePreviewPair must independently
// read the actual full canvas; this clock never substitutes a UI flag for it.
import {performance} from 'node:perf_hooks';
import {createHash} from 'node:crypto';
const H=b=>createHash('sha256').update(b).digest('hex'),hex=x=>typeof x==='string'&&/^[a-f0-9]{64}$/u.test(x),ms=x=>Number.isSafeInteger(x)&&x>=0&&x<=3600000;
const schema='independent-cold-selected-preview-v1',limitMs=5000;
const png=(b)=>Buffer.isBuffer(b)&&b.length>24&&b.subarray(0,8).toString('hex')==='89504e470d0a1a0a'&&b.readUInt32BE(16)>0&&b.readUInt32BE(20)>0;
export async function installIndependentColdSelectionClock(page,{edition,bytes,pageNumber=1}={}){
 if(!hex(edition)||!Number.isSafeInteger(bytes)||bytes<1||!Number.isSafeInteger(pageNumber)||pageNumber<1)throw Error('Exact independent source identity required');
 await page.addInitScript(({bytes,pageNumber})=>{
  // Capture before any product input handler. Same genuine File input/change
  // pair is one selection; a second selection retires the observation.
  let file=null,input=null,selected=null,invalid=false,defaultMark=null,fullMark=null,armed=null,phaseTicket=null,paintTicket=null,paintSerial=0,phaseSerial=0;
  const select=e=>{
   const x=e.target;if(x?.id!=='file'||x.type!=='file')return;
   const files=x.files;if(!files||files.length!==1||files[0].size!==bytes){invalid=true;return;}
   if(file){if(file!==files[0]||input!==x)invalid=true;return;}
   file=files[0];input=x;selected=performance.now();
  };
  document.addEventListener('input',select,true);document.addEventListener('change',select,true);
  document.addEventListener('paperflow-preview-ui-phase',e=>{
   const d=e.detail;if(e.target!==document.getElementById('pdf-compare-stage')||!d||Object.keys(d).sort().join('|')!=='at|page|phase|ticket'||d.page!==pageNumber||!Number.isSafeInteger(d.ticket)||d.ticket<1||!Number.isSafeInteger(d.at)||d.at<0)return;
   if(d.phase==='ui-selected'||d.phase==='ui-first-paint'){phaseSerial++;phaseTicket=d.ticket;if(d.phase==='ui-first-paint'){paintSerial++;paintTicket=d.ticket;}}
  },true);
  const current=()=>!invalid&&file&&input?.isConnected&&input.files?.length===1&&input.files[0]===file&&Number.isFinite(selected);
  const visible=(n)=>{if(!n?.isConnected)return false;const s=getComputedStyle(n),r=n.getBoundingClientRect();return s.display!=='none'&&s.visibility==='visible'&&Number(s.opacity)===1&&Math.min(r.right,innerWidth)>Math.max(r.left,0)&&Math.min(r.bottom,innerHeight)>Math.max(r.top,0);};
  const readStage=(full)=>{
   if(!current())return null;const stage=document.getElementById('pdf-compare-stage'),before=document.getElementById('pdf-compare-before'),after=document.getElementById('pdf-compare-after'),range=document.getElementById('pdf-compare-range'),selector=document.getElementById('pdf-compare-page');
   if(!stage||!before||!after||before===after||!range||!visible(stage)||!visible(after)||selector?.value!==String(pageNumber)||stage.dataset.page!==String(pageNumber)||stage.dataset.ready!=='true'||!before.width||before.width!==after.width||before.height!==after.height)return null;
   const all=stage.dataset.imagesReady==='true'&&stage.dataset.updating!=='true'&&stage.dataset.nativeBodyOnly!=='true'&&stage.dataset.nativeProofDeferred!=='true';
   const value=Number(range.value);
   if(!Number.isSafeInteger(value)||value<0||value>100)return null;
   if(full){
    const clip=getComputedStyle(after).clipPath,inside=/^inset\((.*)\)$/u.exec(clip),terms=inside?.[1]?.trim().split(/\s+/u)??[];
    if(!all||value!==0||stage.dataset.region==='true'||stage.dataset.regionMask==='true'||!terms.length||terms.length>4||terms.some(x=>!/^0(?:\.0+)?(?:px|%)?$/u.test(x)))return null;
   }
   return {selectedAt:selected,observedAt:performance.now(),page:pageNumber,width:before.width,height:before.height,slider:value,kind:all?'full':stage.dataset.nativeBodyOnly==='true'?'body-only':'provisional'};
  };
  const canvasSHA=async c=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',c.getContext('2d').getImageData(0,0,c.width,c.height).data)),x=>x.toString(16).padStart(2,'0')).join('');
  const actualWitness=(stage,edition)=>{
   stage.dispatchEvent(new Event('paperflow-preview-frame-observe')); // existing read-only product proof, no paint
   const raw=stage.dataset.previewFrameObservation,r=JSON.parse(raw??'null');
   return r?.schema==='current-preview-frame-v1'&&r.edition===edition&&r.page===pageNumber&&r.current===true?raw:null;
  };
  const refsCurrent=a=>current()&&a.stage===document.getElementById('pdf-compare-stage')&&a.before===document.getElementById('pdf-compare-before')&&a.after===document.getElementById('pdf-compare-after')&&a.before.isConnected&&a.after.isConnected&&phaseTicket===a.ticket&&paintTicket===a.ticket&&paintSerial===a.paintSerial&&phaseSerial===a.phaseSerial&&a.drift===false&&a.observer.takeRecords().length===0;
  const finishArm=()=>{armed?.observer.disconnect();armed=null;};
  Object.defineProperty(globalThis,'__independentColdSelectionClockV1',{configurable:false,writable:false,value:Object.freeze({
   markDefault:()=>{if(defaultMark)return null;const r=readStage(false);if(r)defaultMark=Object.freeze(r);return r;},
   armFull:async expected=>{
    if(armed||fullMark||!defaultMark||!readStage(true)||phaseTicket===null||paintTicket!==phaseTicket||paintSerial<1)return false;
    const stage=document.getElementById('pdf-compare-stage'),before=document.getElementById('pdf-compare-before'),after=document.getElementById('pdf-compare-after');
    if(!before||!after||before.width!==expected.width||before.height!==expected.height||before.width*before.height>1440000)return false;
    const a={stage,before,after,ticket:phaseTicket,paintSerial,phaseSerial,drift:false,expected,witness:null,observer:null};
    a.observer=new MutationObserver(records=>{if(records.length)a.drift=true;});
    a.observer.observe(stage,{childList:true,subtree:true,attributes:true,attributeFilter:['data-ready','data-page','data-images-ready','data-updating','data-native-body-only','data-native-proof-deferred','data-region','data-region-mask','style','width','height']});
    armed=a;
    try{a.witness=actualWitness(stage,expected.edition);if(!a.witness||!refsCurrent(a)||await canvasSHA(before)!==expected.originalSHA||!refsCurrent(a)||await canvasSHA(after)!==expected.targetSHA||!refsCurrent(a)||actualWitness(stage,expected.edition)!==a.witness||!refsCurrent(a)||!readStage(true)){finishArm();return false;}return true;}catch{finishArm();return false;}
   },
   markFull:async expected=>{
    const a=armed;try{
     if(!a||fullMark||JSON.stringify(a.expected)!==JSON.stringify(expected)||!refsCurrent(a)||!readStage(true)||actualWitness(a.stage,expected.edition)!==a.witness||!refsCurrent(a)||await canvasSHA(a.before)!==expected.originalSHA||!refsCurrent(a)||await canvasSHA(a.after)!==expected.targetSHA||!refsCurrent(a)||actualWitness(a.stage,expected.edition)!==a.witness||!refsCurrent(a))return null;
     const r=readStage(true);if(!r||!refsCurrent(a))return null;fullMark=Object.freeze(r);return r;
    }catch{return null;}finally{finishArm();}
   },
   cancel:()=>finishArm(),
   // Caller independently freezes actual complete whole-ledger / durable
   // association evidence before sampling this same-file monotonic clock.
   // This marker alone is not a whole-readiness or approval witness.
   markWholeClock:()=>current()?{selectedAt:selected,observedAt:performance.now()}:null,
   verifyFile:async()=>{if(!current()||!fullMark||!defaultMark)return null;const actual=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',await file.arrayBuffer())),x=>x.toString(16).padStart(2,'0')).join('');return current()?{actual,size:file.size,defaultMark,fullMark}:null;}
  })});
 },{bytes,pageNumber});
 let hostStart=null,defaultReceipt=null,fullReceipt=null,armedFrame=null,wholeReady=null,associationReady=null,closed=false;
 const exactFrame=f=>f?.schema==='actual-current-preview-canvas-v1'&&f.privateGenerationCurrent===true&&hex(f.originalSHA)&&hex(f.targetSHA)&&Number.isSafeInteger(f.width)&&Number.isSafeInteger(f.height);
 return Object.freeze({
  // Call immediately before the actual supported setInputFiles/chooser action,
  // not after it resolves. No product wait or prewarm is permitted.
  begin(){if(closed||hostStart!==null)throw Error('Cold selection already started');hostStart=performance.now();},
  async markDefault({screenshot}){if(closed||hostStart===null||defaultReceipt||!png(screenshot))return null;
   const q=await page.evaluate(()=>globalThis.__independentColdSelectionClockV1.markDefault());
   if(!q)return null;defaultReceipt=Object.freeze({browserMs:Math.ceil(q.observedAt-q.selectedAt),hostMs:Math.ceil(performance.now()-hostStart),kind:q.kind,slider:q.slider,screenshotSHA:H(screenshot)});return defaultReceipt;},
  // Call after existing independent frame readback, immediately before actual
  // screenshot. A passive browser lease rejects any current-stage/ref/ticket/
  // paint/geometry/pixel mutation until the after-screenshot marker.
  async armFull({frameBefore}){if(closed||hostStart===null||!defaultReceipt||fullReceipt||armedFrame||!exactFrame(frameBefore))return false;
   const expected=Object.freeze({edition,originalSHA:frameBefore.originalSHA,targetSHA:frameBefore.targetSHA,width:frameBefore.width,height:frameBefore.height});
   const ok=await page.evaluate(expected=>globalThis.__independentColdSelectionClockV1.armFull(expected),expected);if(ok!==true)return false;
   armedFrame=Object.freeze({...expected,route:frameBefore.route});return true;},
  async markFull({frameBefore,frameAfter,screenshot}){const frame=frameBefore,arm=armedFrame;armedFrame=null;
   // The screenshot must lie between two exact independent readbacks and one
   // sticky live browser lease, never dimensions-only or a later frame.
   if(closed||hostStart===null||!defaultReceipt||fullReceipt||!arm||!png(screenshot)||!exactFrame(frame)||!exactFrame(frameAfter)||['originalSHA','targetSHA','width','height','route'].some(k=>frame[k]!==frameAfter[k]||frame[k]!==arm[k])){await page.evaluate(()=>globalThis.__independentColdSelectionClockV1.cancel());return null;}
   const {route,...expected}=arm,q=await page.evaluate(expected=>globalThis.__independentColdSelectionClockV1.markFull(expected),expected);
   if(!q||q.kind!=='full'||q.slider!==0||q.width!==frame.width||q.height!==frame.height||q.page!==pageNumber)return null;
   fullReceipt=Object.freeze({browserMs:Math.ceil(q.observedAt-q.selectedAt),hostMs:Math.ceil(performance.now()-hostStart),page:q.page,width:q.width,height:q.height,originalSHA:frame.originalSHA,targetSHA:frame.targetSHA,screenshotSHA:H(screenshot),sameFrameBeforeAfterScreenshot:true,fullVisible:true,slider:0});return fullReceipt;},
  async markWholeReady({pageReceipts}){const wholeLedgerSHA=independentWholeLedgerDigest(pageReceipts);if(closed||hostStart===null||wholeReady||!hex(wholeLedgerSHA))return null;const q=await page.evaluate(()=>globalThis.__independentColdSelectionClockV1.markWholeClock());if(!q)return null;wholeReady=Object.freeze({wholeLedgerSHA,hostMs:Math.ceil(performance.now()-hostStart),browserMs:Math.ceil(q.observedAt-q.selectedAt)});return wholeReady;},
  async markAssociationReady({pageReceipts,associationSHA}){const wholeLedgerSHA=independentWholeLedgerDigest(pageReceipts);if(closed||hostStart===null||associationReady||!hex(wholeLedgerSHA)||!hex(associationSHA))return null;const q=await page.evaluate(()=>globalThis.__independentColdSelectionClockV1.markWholeClock());if(!q)return null;associationReady=Object.freeze({wholeLedgerSHA,associationSHA,hostMs:Math.ceil(performance.now()-hostStart),browserMs:Math.ceil(q.observedAt-q.selectedAt)});return associationReady;},
  async close(){if(closed)return null;closed=true;if(armedFrame){armedFrame=null;await page.evaluate(()=>globalThis.__independentColdSelectionClockV1.cancel());}if(!fullReceipt||!defaultReceipt)return null;const v=await page.evaluate(()=>globalThis.__independentColdSelectionClockV1.verifyFile());if(!v||v.actual!==edition||v.size!==bytes)return null;return Object.freeze({schema,edition,bytes,default:defaultReceipt,full:fullReceipt,sourceFileSHAExact:true,...(wholeReady?{wholeReady}:{}),...(associationReady?{associationReady}:{})});}
 });
}
const literalRoles=new Set(['printed-number','printed-unit','part-number','model-id','logo','publisher-name','printed-url','approved-literal']);
const sourceKinds=new Set(['native','graphic','literal']);
const exactRole=(r)=>r&&hex(r.ownerID)&&hex(r.sourceSHA)&&sourceKinds.has(r.kind)&&
 (r.kind==='literal'?literalRoles.has(r.literalRole)&&r.approvedTargetSHA===null:((r.approvedTargetSHA===null&&r.approvedContextSHA===null)||(hex(r.approvedTargetSHA)&&hex(r.approvedContextSHA))));
const held=(stage,flags={})=>Object.freeze({schema:'independent-selected-page-acceptance-v1',status:'held',firstRefusal:stage,timingPassed:false,semanticPassed:false,physicalPassed:false,knownReusePassed:false,...flags});
// Evidence from independent native/raster source enumeration and bilingual
// verification of the EXACT captured page, not product QA/status flags.
// This function combines already verified receipts; never creates authority.
export function decideIndependentColdKnownPage(input={}){return decideIndependentPage(input,false);}
export function decideIndependentDynamicPage(input={}){return decideIndependentPage(input,true);}
function decideIndependentPage({expected,fresh,clock,frame,review,model,execution,packageSHA,corpusSHA}={},dynamic){
 if(dynamic&&(execution?.generalDynamicPath!==true||execution?.prebuiltResultUsed!==false||execution?.atlasUsed!==false||execution?.manualPatchUsed!==false))return held('general-dynamic-route-held');
 const e=expected;
 if(!hex(packageSHA)||!hex(corpusSHA)||!hex(e?.edition)||!Number.isSafeInteger(e.page)||e.page<1||!Number.isSafeInteger(e.pages)||e.page>e.pages||!hex(e.sourceGeometrySHA)||!hex(e.sourceOwnerGraphSHA)||!hex(e.graphicsGraphSHA)||e.independentSourceComplete!==true||!Array.isArray(e.owners)||!e.owners.length||!e.owners.every(exactRole)||new Set(e.owners.map(r=>r.ownerID)).size!==e.owners.length)return held('independent-source-incomplete');
 if(fresh?.newProcess!==true||fresh.emptyStorageBeforeNavigation!==true||fresh.noWarmup!==true||fresh.noSeedWait!==true||fresh.noInjectedTranslation!==true||fresh.outwardRequests!==0||!ms(fresh.navigationToActionableMs))return held('cold-profile-or-egress-held');
 if(clock?.schema!==schema||clock.edition!==e.edition||clock.sourceFileSHAExact!==true||!Number.isSafeInteger(clock.bytes)||clock.bytes<1||!['full','body-only','provisional'].includes(clock.default?.kind)||!ms(clock.default?.browserMs)||!ms(clock.default?.hostMs)||!hex(clock.default?.screenshotSHA)||!ms(clock.full?.browserMs)||!ms(clock.full?.hostMs)||clock.full.page!==e.page||clock.full.fullVisible!==true||clock.full.sameFrameBeforeAfterScreenshot!==true||clock.full.slider!==0||clock.default.browserMs>clock.full.browserMs||clock.default.hostMs>clock.full.hostMs||clock.full.browserMs>clock.full.hostMs+1||!hex(clock.full.screenshotSHA)||!hex(clock.full.originalSHA)||!hex(clock.full.targetSHA))return held('selection-or-full-visible-frame-held');
 if(frame?.schema!=='actual-current-preview-canvas-v1'||frame.privateGenerationCurrent!==true||frame.originalSHA!==clock.full.originalSHA||frame.targetSHA!==clock.full.targetSHA||frame.width!==clock.full.width||frame.height!==clock.full.height||review?.frameSHA!==frame.targetSHA||review.originalFrameSHA!==frame.originalSHA||review.screenshotSHA!==clock.full.screenshotSHA||review.edition!==e.edition||review.page!==e.page||review.sourceGeometrySHA!==e.sourceGeometrySHA||review.sourceOwnerGraphSHA!==e.sourceOwnerGraphSHA||review.graphicsGraphSHA!==e.graphicsGraphSHA||review.independentCompositorVisible!==true)return held('actual-frame-identity-or-visible-proof-held');
 const timing=clock.full.hostMs<=limitMs&&clock.full.browserMs<=limitMs,base={schema:'independent-selected-page-acceptance-v1',edition:e.edition,page:e.page,pages:e.pages,packageSHA,corpusSHA,frameSHA:frame.targetSHA,sourceOwnerGraphSHA:e.sourceOwnerGraphSHA,graphicsGraphSHA:e.graphicsGraphSHA,defaultElapsedMs:clock.default.hostMs,defaultKind:clock.default.kind,fullElapsedMs:clock.full.hostMs,browserFullElapsedMs:clock.full.browserMs,timingPassed:timing,deadlineMs:limitMs};
 if(review.independentBilingualReview!==true||review.independentGraphicCoverage!==true||review.outsideProtectedRegionsUnchanged!==true||!Array.isArray(review.rows)||review.rows.length!==e.owners.length||new Set(review.rows.map(r=>r.ownerID)).size!==e.owners.length)return held('independent-whole-page-coverage-held',base);
 const by=new Map(review.rows.map(r=>[r.ownerID,r]));let semantic=true,physical=true,allApproved=true;
 for(const o of e.owners){const r=by.get(o.ownerID);
  if(!r||r.sourceSHA!==o.sourceSHA||!hex(r.targetSHA)||r.protectedTokensEqual!==true){semantic=false;physical=false;continue;}
  if(o.kind==='literal'){if(r.semantic!=='literal-preserved'||r.literalRole!==o.literalRole||r.targetSHA!==o.sourceSHA)semantic=false;if(r.placement!=='literal-unchanged')physical=false;}
  else{if(!['approved-exact-context','independent-reviewed-complete'].includes(r.semantic))semantic=false;if(r.placement!=='original-region')physical=false;
   if(!hex(o.approvedTargetSHA)||!hex(o.approvedContextSHA)){allApproved=false;if(r.semantic==='approved-exact-context')semantic=false;}
   else if(r.semantic!=='approved-exact-context'||r.targetSHA!==o.approvedTargetSHA||r.contextSHA!==o.approvedContextSHA){semantic=false;allApproved=false;}
  }
 }
 if(!semantic||!physical)return held(!semantic?'independent-semantic-held':'independent-original-position-held',{...base,semanticPassed:semantic,physicalPassed:physical});
 // Known source matching is not a file-name cache hit and not a model health
 // request. Every actual translation request must carry independent context
 // attribution; an unknown request cannot be dismissed as "other page".
 const approved=new Set(e.owners.filter(o=>o.kind!=='literal'&&hex(o.approvedContextSHA)).map(o=>JSON.stringify([o.sourceSHA,o.approvedContextSHA])));
 const modelComplete=model?.independentCompleteAttribution===true&&Array.isArray(model.requests)&&model.requests.every(r=>r?.kind==='health'||r?.kind==='translation'&&hex(r.sourceSHA)&&hex(r.contextSHA));
 const retried=modelComplete&&model.requests.some(r=>r.kind==='translation'&&approved.has(JSON.stringify([r.sourceSHA,r.contextSHA])));
 const known=allApproved&&modelComplete&&!retried;
 const result={...base,semanticPassed:true,physicalPassed:true,knownReusePassed:known};
 if(dynamic){
  if(!modelComplete)return held('actual-model-attribution-held',result);
  if(retried)return held('approved-context-retranslated',result);
  const novel=e.owners.filter(o=>o.kind!=='literal'&&!hex(o.approvedTargetSHA)),approvedCount=e.owners.length-novel.length-e.owners.filter(o=>o.kind==='literal').length;
  if(novel.some(o=>!hex(by.get(o.ownerID)?.contextSHA)))return held('new-context-binding-held',result);
  if(execution.unseenEdition===true&&(execution.independentSourceOutsideKnownRegistry!==true||novel.length===0||approvedCount===0))return held('unseen-general-reuse-and-new-coverage-held',result);
  return Object.freeze({...result,status:'accepted-dynamic-page',firstRefusal:null,newReviewedOwners:novel.length,approvedCurrentOwners:approvedCount});
 }
 if(!timing)return held('five-second-selection-to-full-frame-not-proven',result);
 if(!known)return held(!allApproved?'approved-context-coverage-incomplete':!modelComplete?'actual-model-attribution-held':'approved-context-retranslated',result);
 return Object.freeze({...result,status:'accepted-selected-page',firstRefusal:null});
}
// Private canonical ledger uses only exact own data from the actual accepted
// per-page receipts. No caller-supplied digest can substitute another frame.
export function independentWholeLedgerDigest(pageReceipts){
 if(!Array.isArray(pageReceipts)||pageReceipts.length<1)return null;
 const keys=['edition','page','pages','packageSHA','corpusSHA','frameSHA','sourceOwnerGraphSHA','graphicsGraphSHA','semanticPassed','physicalPassed'];
 const rows=[];
 for(const r of pageReceipts){
  if(!r||typeof r!=='object')return null;
  const d=Object.getOwnPropertyDescriptors(r),row=keys.map(k=>d[k]&&Object.hasOwn(d[k],'value')?d[k].value:undefined);
  if(![row[0],...row.slice(3,8)].every(hex)||!Number.isSafeInteger(row[1])||row[1]<1||row[2]!==pageReceipts.length||row[8]!==true||row[9]!==true)return null;
  rows.push(row);
 }
 rows.sort((a,b)=>a[1]-b[1]);
 if(rows.some((r,i)=>r[1]!==i+1||r[0]!==rows[0][0]||r[3]!==rows[0][3]||r[4]!==rows[0][4]))return null;
 return H(JSON.stringify(['independent-whole-page-ledger-v1',rows]));
}
// Whole-document acceptance is a different witness: all source pages and
// independently current whole association, not one fast selected page.
export function decideIndependentWholeDocument({edition,pages,packageSHA,corpusSHA,pageReceipts,association,wholeClock,saveRequested=false,saveProof}={}){
 if(!hex(edition)||!hex(packageSHA)||!hex(corpusSHA)||!Number.isSafeInteger(pages)||pages<1||!Array.isArray(pageReceipts)||pageReceipts.length!==pages||new Set(pageReceipts.map(r=>r.page)).size!==pages)return {accepted:false,firstRefusal:'whole-page-custody-held'};
 const actual=pageReceipts.slice().sort((a,b)=>a.page-b.page);
 if(actual.some((r,i)=>r.edition!==edition||r.page!==i+1||r.pages!==pages||r.packageSHA!==packageSHA||r.corpusSHA!==corpusSHA||r.semanticPassed!==true||r.physicalPassed!==true||!hex(r.frameSHA)||!hex(r.sourceOwnerGraphSHA)||!hex(r.graphicsGraphSHA)))return {accepted:false,firstRefusal:'whole-page-semantic-or-placement-held'};
 if(association?.edition!==edition||association.pages!==pages||association.corpusSHA!==corpusSHA||association.independentCompleteCurrentSourceContext!==true||association.durableReopenVerified!==true||association.unverifiedPromotionCount!==0)return {accepted:false,firstRefusal:'whole-association-held'};
 if(saveRequested&&(saveProof?.edition!==edition||saveProof.pages!==pages||saveProof.packageSHA!==packageSHA||saveProof.actualExport!==true||saveProof.independentReopenSameMeaningAndGeometry!==true||saveProof.allProtectedContentPreserved!==true))return {accepted:false,firstRefusal:'requested-save-reopen-held'};
 const ledgerSHA=independentWholeLedgerDigest(actual),whole=wholeClock?.wholeReady,assoc=wholeClock?.associationReady,clockExact=wholeClock?.schema===schema&&wholeClock.edition===edition&&wholeClock.sourceFileSHAExact===true&&hex(ledgerSHA)&&association.wholeLedgerSHA===ledgerSHA&&hex(association.associationSHA)&&whole?.wholeLedgerSHA===association.wholeLedgerSHA&&assoc?.wholeLedgerSHA===association.wholeLedgerSHA&&assoc?.associationSHA===association.associationSHA&&[whole?.hostMs,whole?.browserMs,assoc?.hostMs,assoc?.browserMs].every(ms)&&whole.browserMs<=whole.hostMs+1&&assoc.browserMs<=assoc.hostMs+1;
 return {accepted:true,firstRefusal:null,edition,pages,packageSHA,corpusSHA,saveVerified:saveRequested===true,wholeTimingStatus:clockExact?'observed':wholeClock?'held':'unknown',wholeWithinFiveSeconds:clockExact&&whole.hostMs<=limitMs&&whole.browserMs<=limitMs&&assoc.hostMs<=limitMs&&assoc.browserMs<=limitMs,...(clockExact?{wholeReadyElapsedMs:whole.hostMs,associationElapsedMs:assoc.hostMs}: {})};
}

// Public progress contains only typed status and elapsed time; exact derived
// source/owner/frame/corpus hashes stay within authorized private evidence.
const publicStatus=new Set(['held','accepted-selected-page']);
const publicRefusals=new Set(['independent-source-incomplete','cold-profile-or-egress-held','selection-or-full-visible-frame-held','actual-frame-identity-or-visible-proof-held','independent-whole-page-coverage-held','independent-semantic-held','independent-original-position-held','five-second-selection-to-full-frame-not-proven','approved-context-coverage-incomplete','actual-model-attribution-held','approved-context-retranslated','general-dynamic-route-held','new-context-binding-held','unseen-general-reuse-and-new-coverage-held']);
const own=(v,k)=>{try{const d=Object.getOwnPropertyDescriptor(v??{},k);return d&&Object.hasOwn(d,'value')?d.value:undefined;}catch{return undefined;}};
export function projectIndependentColdStatus(result){
 const requested=own(result,'status'),reason=own(result,'firstRefusal'),full=own(result,'fullElapsedMs'),def=own(result,'defaultElapsedMs'),flags=['timingPassed','semanticPassed','physicalPassed','knownReusePassed'];
 const accepted=requested==='accepted-selected-page'&&reason===null&&flags.every(k=>own(result,k)===true)&&ms(full)&&ms(def)&&def<=full&&full<=limitMs,heldKnown=requested==='held'&&publicRefusals.has(reason),known=publicStatus.has(requested)&&(accepted||heldKnown);
 const status=accepted?'accepted-selected-page':'held',firstRefusal=accepted?null:heldKnown?reason:'unsupported-status-held';
 return Object.freeze({schema:'independent-cold-acceptance-status-v1',status,firstRefusal,...Object.fromEntries(flags.map(k=>[k,known&&own(result,k)===true])),...(known&&ms(full)?{fullElapsedMs:full}:{}),...(known&&ms(def)?{defaultElapsedMs:def}:{})});
}

// General translation evidence is distinct from known cold-speed credit.
export function projectIndependentDynamicStatus(result){
 const requested=own(result,'status'),reason=own(result,'firstRefusal'),full=own(result,'fullElapsedMs'),def=own(result,'defaultElapsedMs'),browser=own(result,'browserFullElapsedMs'),newCount=own(result,'newReviewedOwners'),approved=own(result,'approvedCurrentOwners');
 const count=x=>Number.isSafeInteger(x)&&x>=0&&x<=100000;
 const accepted=requested==='accepted-dynamic-page'&&reason===null&&own(result,'semanticPassed')===true&&own(result,'physicalPassed')===true&&ms(full)&&ms(def)&&ms(browser)&&def<=full&&browser<=full+1&&count(newCount)&&count(approved),heldKnown=requested==='held'&&publicRefusals.has(reason);
 return Object.freeze({schema:'independent-general-dynamic-status-v1',status:accepted?'accepted-dynamic-page':'held',firstRefusal:accepted?null:heldKnown?reason:'unsupported-status-held',semanticPassed:accepted,physicalPassed:accepted,knownReusePassed:false,timingPassed:accepted&&own(result,'timingPassed')===true&&full<=limitMs&&browser<=limitMs,...(accepted?{fullElapsedMs:full,newReviewedOwners:newCount,approvedCurrentOwners:approved}: {})});
}
// Fixed corpus final acceptance is 51 exact original editions / 384 actual
// page acceptances, not a sum of mixed row counters. Only the predeclared
// speed and Save scopes are claimed; an unrun scope stays explicitly held.
export function decideIndependentFixedCorpus({manifest,manifestSHA,packageSHA,corpusSHA,documents,speedScope=[],wholeSpeedScope=[],saveScope=[]}={}){
 const rows=manifest?.rows;
 if(!hex(manifestSHA)||manifest?.manifestSHA!==manifestSHA||!hex(packageSHA)||!hex(corpusSHA)||!Array.isArray(rows)||rows.length!==51||new Set(rows.map(r=>r.id)).size!==51||new Set(rows.map(r=>r.sha256)).size!==51||rows.some(r=>typeof r.id!=='string'||!r.id||!hex(r.sha256)||!Number.isSafeInteger(r.pages)||r.pages<1)||rows.reduce((n,r)=>n+r.pages,0)!==384)return {accepted:false,firstRefusal:'fixed-51-manifest-held'};
 const ids=new Set(rows.map(r=>r.id));
 if(!Array.isArray(speedScope)||!Array.isArray(wholeSpeedScope)||!Array.isArray(saveScope)||new Set(speedScope).size!==speedScope.length||new Set(wholeSpeedScope).size!==wholeSpeedScope.length||new Set(saveScope).size!==saveScope.length||[...speedScope,...wholeSpeedScope,...saveScope].some(id=>!ids.has(id))||!Array.isArray(documents)||documents.length!==51||new Set(documents.map(d=>d.id)).size!==51)return {accepted:false,firstRefusal:'fixed-corpus-required-scope-held'};
 const by=new Map(documents.map(d=>[d.id,d]));
 for(const r of rows){const d=by.get(r.id),w=d?.whole,c=d?.coldSelected;
  if(w?.accepted!==true||w.edition!==r.sha256||w.pages!==r.pages||w.packageSHA!==packageSHA||w.corpusSHA!==corpusSHA)return {accepted:false,firstRefusal:'fixed-corpus-whole-document-held'};
  if(saveScope.includes(r.id)&&w.saveVerified!==true)return {accepted:false,firstRefusal:'fixed-corpus-requested-save-held'};
  if(wholeSpeedScope.includes(r.id)&&(w.wholeTimingStatus!=='observed'||w.wholeWithinFiveSeconds!==true||!ms(w.wholeReadyElapsedMs)||!ms(w.associationElapsedMs)||w.wholeReadyElapsedMs>limitMs||w.associationElapsedMs>limitMs))return {accepted:false,firstRefusal:'fixed-corpus-requested-whole-speed-held'};
  if(speedScope.includes(r.id)&&(c?.status!=='accepted-selected-page'||c.edition!==r.sha256||c.pages!==r.pages||c.packageSHA!==packageSHA||c.corpusSHA!==corpusSHA||c.timingPassed!==true||c.semanticPassed!==true||c.physicalPassed!==true||c.knownReusePassed!==true))return {accepted:false,firstRefusal:'fixed-corpus-requested-speed-held'};
 }
 return {accepted:true,firstRefusal:null,manuals:51,pages:384,selectedSpeedVerified:speedScope.length,wholeSpeedVerified:wholeSpeedScope.length,saveVerified:saveScope.length};
}
