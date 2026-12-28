// Actual hosted targeted Preview: one pre-existing original, product's same
// real mobile UI harness, no Save. Child output is private scratch memory;
// project only closed fields, never raw DOM/progress/exception messages.
import {spawnSync} from 'node:child_process';
import {readFile,lstat,mkdir,writeFile,appendFile,realpath} from 'node:fs/promises';
import {createReadStream} from 'node:fs';
import {createHash} from 'node:crypto';
import {fileURLToPath} from 'node:url';
import path from 'node:path';
import {prior} from './current-product-qa-preview-replay.mjs';
import {previewSourceIdentity,previewPackageCustody} from './current-product-qa-preview-package.mjs';
export const target=Object.freeze({id:'foamtec-10',edition:'e0d1ddd1ce70631d6b9eec37859238098472c962a8028444de849a10c5d07acf',page:5,ordinal:4,sourceSHA:'b9ca42d0d48d396d82ea045f3d6eedf300684ecdb3d21c364987b9895b9b3154',targetSHA:'76907a1ac23764bfefce11a1ec022662d44df7d2461e97482fd73cdfd326db2b',pages:7,bytes:2793081,shard:1});
const sha=b=>createHash('sha256').update(b).digest('hex'),hex=x=>typeof x==='string'&&/^[0-9a-f]{64}$/u.test(x),need=(v,s)=>{if(!v)throw Error(s);};
const fileSHA=async p=>{const h=createHash('sha256');for await(const b of createReadStream(p))h.update(b);return h.digest('hex');};
const heldStages=new Set(['held-launch','held-load','held-upload','held-whole-translation','held-target-preview-open','held-target-preview-select','held-target-preview-ready','held-target-preview-readback','actual-adaptive-preview-held','browser-page-crash','browser-disconnected']);
const details=new Set(['target-closed','timeout','assertion-held','other-held']);
const terminalStages=new Set([...heldStages].filter(s=>s!=='browser-page-crash'&&s!=='browser-disconnected'));
const browserStages=new Set(['browser-page-crash','browser-disconnected']);
// Product stage values are a finite diagnostic vocabulary. Never serialize
// an arbitrary DOM dataset, raw child line, or unrecognized trace string.
const traceStages=new Set((
 'cover-selected cover-not-selected direct-adaptive-committed direct-other-committed direct-unavailable direct-error-typeerror direct-error-referenceerror direct-error-rangeerror direct-error-other '+
 'adaptive-hook-enter adaptive-hook-carrier-enter adaptive-hook-carrier-held adaptive-hook-current-held adaptive-hook-exception-other adaptive-hook-exception-referenceerror adaptive-hook-exception-typeerror adaptive-hook-precondition-held adaptive-hook-source-enter adaptive-hook-source-held adaptive-hook-unit-held '+
 'adaptive-owner-accepted adaptive-owner-already-placed adaptive-owner-competing-or-nondirect-held adaptive-owner-compose-current adaptive-owner-compose-held adaptive-owner-loop-enter adaptive-owner-prepare-current adaptive-owner-prepare-held '+
 'ordinary-primary-authored-font-boundary ordinary-primary-combined-omission ordinary-primary-current-target ordinary-primary-isolated-omission ordinary-primary-source-font-membership-held ordinary-primary-source-font-role-held ordinary-primary-source-line-membership-held ordinary-primary-source-line-show-ambiguous ordinary-primary-source-line-show-missing ordinary-primary-source-paint-operators-held ordinary-primary-source-protected-inventory-held ordinary-primary-source-protected-overlap-held ordinary-primary-source-rebind-held ordinary-primary-source-selected-items-held ordinary-primary-source-style ordinary-primary-source-style-semantic-held ordinary-primary-source-transcript-held ordinary-primary-omission-hash ordinary-primary-resource-graph-authored-ref-count-held ordinary-primary-resource-graph-candidate-binding-held ordinary-primary-resource-graph-chunked ordinary-primary-resource-graph-current ordinary-primary-resource-graph-current-held ordinary-primary-resource-graph-direct ordinary-primary-resource-graph-held '+
 'ordinary-primary-source-seal ordinary-primary-native-transcript ordinary-primary-raw-slot-probe ordinary-primary-numeric-omission ordinary-primary-numeric-omission-exact-advance ordinary-primary-native-omission-proved ordinary-primary-native-readback-drift ordinary-primary-native-transcript-unavailable ordinary-primary-raw-native-slot-count ordinary-primary-raw-slot-budget ordinary-primary-raw-slot-probe-unbound ordinary-primary-source-resource ordinary-primary-source-resource-scope ordinary-primary-source-style-held ordinary-primary-source-neighbor-in-scope ordinary-primary-adaptive-original-ref-count '+
 'adaptive-preview-isolated-source adaptive-preview-isolated-target adaptive-preview-optical-graph adaptive-preview-optical-graph-current adaptive-preview-optical-image-copy adaptive-preview-optical-image-copy-current adaptive-preview-physical adaptive-preview-prior-frame-drift adaptive-preview-reopen adaptive-preview-resource-current adaptive-preview-rollback adaptive-preview-source-clip adaptive-preview-source-clip-current adaptive-preview-source-paint-support-current adaptive-preview-source-paint-support-held adaptive-preview-source-paint-measured-current adaptive-preview-source-paint-measured-protected-delta-held adaptive-preview-source-paint-measured-ambiguous-delta-held adaptive-preview-source-paint-measured-empty-delta-held adaptive-preview-source-paint-measured-protected-geometry-held adaptive-preview-source-paint-measured-geometry-held ordinary-primary-heading-optical-plan-current ordinary-primary-heading-optical-plan-held ordinary-primary-heading-optical-native-plan-current ordinary-primary-heading-optical-native-plan-none-current ordinary-primary-heading-optical-native-plan-held ordinary-primary-heading-optical-vector-plan-current ordinary-primary-heading-optical-vector-plan-held adaptive-preview-retained-heading-optical-proof adaptive-preview-retained-heading-optical-current adaptive-preview-retained-heading-optical-held adaptive-preview-retained-heading-native-proof-current adaptive-preview-retained-heading-native-proof-held adaptive-preview-retained-heading-vector-proof-current adaptive-preview-retained-heading-vector-proof-held adaptive-preview-retained-heading-vector-refusal-entry-held adaptive-preview-retained-heading-vector-refusal-frame-held adaptive-preview-retained-heading-vector-refusal-hash-current-held adaptive-preview-retained-heading-vector-refusal-original-readback-held adaptive-preview-retained-heading-vector-refusal-original-baseline-held adaptive-preview-retained-heading-vector-refusal-original-path-held adaptive-preview-retained-heading-vector-refusal-original-path-entry-held adaptive-preview-retained-heading-vector-refusal-original-path-state-held adaptive-preview-retained-heading-vector-refusal-original-path-unique-held adaptive-preview-retained-heading-vector-refusal-original-path-current-held adaptive-preview-retained-heading-vector-refusal-original-path-exception-held adaptive-preview-retained-heading-vector-refusal-original-filter-held adaptive-preview-retained-heading-vector-refusal-original-filter-list-held adaptive-preview-retained-heading-vector-refusal-clean-readback-held adaptive-preview-retained-heading-vector-refusal-clean-baseline-held adaptive-preview-retained-heading-vector-refusal-clean-path-held adaptive-preview-retained-heading-vector-refusal-clean-path-entry-held adaptive-preview-retained-heading-vector-refusal-clean-path-state-held adaptive-preview-retained-heading-vector-refusal-clean-path-unique-held adaptive-preview-retained-heading-vector-refusal-clean-path-current-held adaptive-preview-retained-heading-vector-refusal-clean-path-exception-held adaptive-preview-retained-heading-vector-refusal-clean-filter-held adaptive-preview-retained-heading-vector-refusal-clean-filter-list-held adaptive-preview-retained-heading-vector-refusal-support-custody-held adaptive-preview-retained-heading-vector-refusal-support-current-held adaptive-preview-retained-heading-vector-refusal-support-opacity-held adaptive-preview-retained-heading-vector-refusal-support-exterior-held adaptive-preview-retained-heading-vector-refusal-support-protected-delta-held adaptive-preview-retained-heading-vector-refusal-support-exception-held adaptive-read-clean adaptive-read-original adaptive-source-filter-exterior-retained adaptive-source-readback adaptive-target-fit adaptive-target-fit-current adaptive-target-fit-heading-nominal-upward-current adaptive-target-fit-heading-occupancy-held adaptive-target-fit-exact-occupancy-current adaptive-target-fit-held adaptive-target-line-contract-held adaptive-target-visible adaptive-preview-optical-graph-input-held adaptive-preview-optical-graph-input-deadline adaptive-preview-optical-graph-source-digest-held adaptive-preview-optical-graph-source-digest-deadline adaptive-preview-optical-graph-document-load-held adaptive-preview-optical-graph-document-load-deadline adaptive-preview-optical-graph-inventory-held adaptive-preview-optical-graph-inventory-deadline adaptive-preview-optical-graph-content-closure-held adaptive-preview-optical-graph-content-closure-deadline adaptive-preview-optical-graph-resource-closure-held adaptive-preview-optical-graph-resource-closure-deadline adaptive-preview-optical-graph-optical-closure-held adaptive-preview-optical-graph-optical-closure-deadline adaptive-preview-optical-graph-original-objects-held adaptive-preview-optical-graph-original-objects-deadline adaptive-preview-optical-graph-fresh-objects-held adaptive-preview-optical-graph-fresh-objects-deadline adaptive-preview-optical-graph-trailer-held adaptive-preview-optical-graph-trailer-deadline adaptive-preview-optical-graph-final-manifest-held adaptive-preview-optical-graph-final-manifest-deadline '+
 'adaptive-host-context-current adaptive-host-retained-frame-current adaptive-owner-host-context-held adaptive-host-input-held adaptive-host-current-held adaptive-host-context-held adaptive-host-scale-held adaptive-host-scratch-held adaptive-host-viewport-held adaptive-host-frame-geometry-held adaptive-host-frame-bytes-held adaptive-host-frame-current-held adaptive-host-original-sha-held adaptive-host-candidate-sha-held adaptive-host-frame-exception-held adaptive-host-frame-proof-held adaptive-host-clip-held adaptive-host-prior-delta-held adaptive-host-write-held adaptive-host-prior-protected-held adaptive-host-cleanup-held adaptive-host-scope-held adaptive-host-outside-owner-held adaptive-host-terminal-held adaptive-host-exception-held '+
 'adaptive-filtered-source-bound adaptive-filtered-source-crop-baseline adaptive-filtered-source-crop-context-held adaptive-filtered-source-crop-render-held adaptive-filtered-source-crop-mismatch-held adaptive-filtered-source-full-baseline adaptive-filtered-source-full-context-held adaptive-filtered-source-full-render-held adaptive-filtered-source-full-mismatch-held adaptive-filtered-source-full-current adaptive-filtered-source-retained-full-current adaptive-filtered-source-full-raw-exterior-held adaptive-filtered-source-crop-current adaptive-filtered-source-current adaptive-filtered-source-open adaptive-filtered-source-render adaptive-source-paint-operator-rebind adaptive-source-paint-recorded-bounds adaptive-target-filter-current adaptive-target-filter-full-baseline adaptive-target-filter-full-baseline-current adaptive-target-filter-image-bound adaptive-target-filter-open adaptive-target-filter-raw-exterior-held adaptive-target-filter-render adaptive-target-image-copies-current adaptive-target-image-current adaptive-target-image-operator-current adaptive-target-image-render adaptive-target-image-source-current'
).split(' '));
for(const t of ["adaptive-preview-retained-heading-vector-original-baseline-reused","adaptive-target-image-direct-render","adaptive-target-image-direct-current","adaptive-target-image-direct-fallback"])traceStages.add(t);
for(const t of 'damaged-preview-subset-selected damaged-preview-cover-selected damaged-preview-cover-held damaged-preview-host-current damaged-preview-ordinary-current damaged-preview-ordinary-held damaged-preview-prior-incomplete-retained damaged-preview-selected-already-placed damaged-preview-retained-owner-protected damaged-preview-source-style damaged-preview-target-fit damaged-preview-visible damaged-preview-graph-visible damaged-preview-authored-witness damaged-preview-carrier-current damaged-preview-carrier-held damaged-preview-composed-current damaged-preview-compose-held damaged-preview-region-witness-current damaged-preview-region-witness-held'.split(' '))traceStages.add(t);
// The product's graph refusal observer emits only finite phase/reason enums,
 // followed by bounded decimal compared-object and elapsed counts. Preserve
 // these exact codes without opening the closed trace to arbitrary strings.
const graphPrefix='ordinary-primary-resource-graph-';
const graphPhases=['input','source-digest','derivative-load','document-load','inventory','content-closure','manifest','original-objects','fresh-objects','trailer','final-manifest'];
const graphReasons=['input','original-witness','source-current','source-digest','deadline','inventory','content-closure','chunk-count','chunk-membership','original-object-changed','stream-marker-coverage','chunk-coverage','candidate-coverage','trailer','preservation-bound','missing-ref','stream-bound','stream-content-changed','stream-marker','unknown-object-type','direct-cycle','graph-exception'];
const graphCodes=new Map(graphPhases.flatMap(phase=>graphReasons.map(reason=>[graphPrefix+phase+'-'+reason,{phase,reason}])));
function graphCounts(s){
 const m=/^ordinary-primary-resource-graph-count-(0|[1-9][0-9]{0,3})-ms-(0|[1-9][0-9]{0,5})$/u.exec(s);
 if(!m)return null;const compared=Number(m[1]),elapsedMs=Number(m[2]);
 return compared<=1024&&elapsedMs<=300000?{compared,elapsedMs}:null;
}
function graphRefusal(trace){
 for(let i=0;i<trace.length;i++){const code=graphCodes.get(trace[i]);if(!code)continue;
  return {...code,...(graphCounts(trace[i+1]??'')??{compared:null,elapsedMs:null})};
 }return null;
}
const closedRoute=r=>['direct','pdf','reviewed-atlas','local-region-original'].includes(r)?r:null;
function parsedClosedTrace(raw){
 if(typeof raw!=='string'||raw.length>8192)return null;
 try{const parsed=JSON.parse(raw);return Array.isArray(parsed)&&parsed.length<=48&&parsed.every(x=>typeof x==='string')?parsed.filter(x=>traceStages.has(x)||graphCodes.has(x)||graphCounts(x)!==null):null;}catch{return null;}
}
function closedTrace(rows,end){
 let last=[];for(let i=0;i<=end;i++){const r=rows[i],raw=r.stage==='preview-live-route'?r.trace:r.stage==='actual-adaptive-preview-held'||r.stage==='actual-adaptive-preview-accepted'?r.dataset?.adaptivePreviewTrace:null;const parsed=parsedClosedTrace(raw);if(parsed)last=parsed;
 }return last;
}
// Observed via existing readiness polls only, not exact operation timing.
// The finite trace vocabulary and integer bounds are the only exposed
// fields. Repeated poll tails distinguish successive isolated rows without
// storing raw datasets; post-terminal teardown cannot add observations.
const elapsed=x=>Number.isSafeInteger(x)&&x>=0&&x<=300000?x:null;
function closedTiming(rows,end){
 let last=-1;const first=new Map(),observations=[];
 for(let i=0;i<end&&observations.length<128;i++){
  const r=rows[i],ms=elapsed(r.elapsedMs);
  if(r.stage!=='preview-live-route'||ms===null||ms<last)continue;
  const trace=parsedClosedTrace(r.trace);if(!trace?.length)continue;
  last=ms;for(const stage of trace)if(!first.has(stage)&&first.size<128)first.set(stage,ms);
  observations.push({stage:trace.at(-1),elapsedMs:ms});
 }
 const ready=elapsed(rows[end]?.readyElapsedMs);
 return {readyElapsedMs:ready!==null&&ready>=last?ready:null,stageFirstObserved:[...first].map(([stage,elapsedMs])=>({stage,elapsedMs})),observations};
}

export function projectTargetOutcome({stdout,status,packageSHA}={}){
 const base={schema:'targeted-actual-adaptive-preview-v1',...target,packageSHA,saveVerified:false,wholeDocumentSemanticAcceptance:false,accepted:false};
 if(!hex(packageSHA)||typeof stdout!=='string'||stdout.length>1024*1024)return {...base,stage:'target-harness-output-held'};
 let rows=[];for(const line of stdout.split(/\r?\n/u)){try{const r=JSON.parse(line);if(r&&typeof r==='object')rows.push(r);}catch{/* untrusted child logs never printed */}}
 const completed=rows.filter(r=>r.stage==='actual-adaptive-preview-accepted');
 const frame=x=>Array.isArray(x)&&x.length===3&&Number.isSafeInteger(x[0])&&Number.isSafeInteger(x[1])&&x[0]>1&&x[1]>1&&x[0]*x[1]<=1440000&&hex(x[2]);
 if(status===0&&completed.length===1){
  const r=completed[0],s=r.dataset;let trace=[];try{trace=JSON.parse(s?.adaptivePreviewTrace??'[]');}catch{}
  if(r.packageSHA===packageSHA&&r.edition===target.edition&&r.targetPage===target.page&&r.knownTarget===true&&r.outward===0&&Array.isArray(r.errors)&&r.errors.length===0&&s?.renderPath==='direct'&&s.page===String(target.page)&&s.ready==='true'&&s.imagesReady==='true'&&s.updating!=='true'&&Array.isArray(trace)&&trace.includes('adaptive-owner-accepted')&&trace.includes('direct-adaptive-committed')&&frame(r.before)&&frame(r.after)&&r.before[0]===r.after[0]&&r.before[1]===r.after[1]&&r.before[2]!==r.after[2])
   return {...base,stage:'actual-targeted-adaptive-preview-accepted',accepted:true,knownTarget:true,adaptiveOwnerAccepted:true,renderPath:'direct',width:r.before[0],height:r.before[1],originalCanvasSHA:r.before[2],translatedCanvasSHA:r.after[2],outward:0,errors:0,timing:closedTiming(rows,rows.indexOf(r))};
 }
 // Preserve the first explicit product terminal refusal. The product's
 // finally block normally closes Chromium and emits browser-disconnected;
 // that teardown cannot replace the earlier actionable terminal.
 const terminalIndex=rows.findIndex(r=>terminalStages.has(r.stage)),last=terminalIndex>=0?rows[terminalIndex]:null;
 const beforeTerminal=terminalIndex>=0?rows.slice(0,terminalIndex):rows,afterTerminal=terminalIndex>=0?rows.slice(terminalIndex+1):[];
 const trace=closedTrace(rows,terminalIndex>=0?terminalIndex:rows.length-1);
 const observedCrash=beforeTerminal.some(r=>r.stage==='browser-page-crash'),observedDisconnect=beforeTerminal.some(r=>r.stage==='browser-disconnected');
 return {...base,stage:last?.stage??'target-harness-held',detail:details.has(last?.detail)?last.detail:'unproved',outward:Number.isSafeInteger(last?.outward)&&last.outward>=0?last.outward:null,errors:Array.isArray(last?.errors)?Math.min(last.errors.length,100):null,
  terminalObserved:!!last,knownTarget:typeof last?.knownTarget==='boolean'?last.knownTarget:null,renderPath:closedRoute(last?.dataset?.renderPath),lastKnownTrace:trace,lastKnownStage:trace.at(-1)??null,firstGraphRefusal:graphRefusal(trace),timing:closedTiming(rows,terminalIndex>=0?terminalIndex:rows.length),
  browserEventBeforeTerminal:observedCrash?'page-crash':observedDisconnect?'disconnect':null,browserEventAfterTerminal:afterTerminal.some(r=>browserStages.has(r.stage))};

}
// This separate diagnostic is NEVER a passing gate. Its source is the
// exact prior packaged test harness, pinned independently before the
// in-memory timing-only transformation. The production source/HTML and
// regular 75-second Preview path are never modified.
const observationHarnessSHA='e9244fece79f7dd8e55bf138a014922553f13cba5c263215ed137d77098a6a80';
export function extendObservationHarness(source){
 const replace=(s,old,next)=>{need(s.split(old).length===2,'exact observational harness seam');return s.replace(old,next);};
 let s=replace(source,"let ready=false,last='',deadline=Date.now()+75000;", "let ready=false,last='',deadline=Date.now()+75000,observeDeadline=deadline+105000,latencyMissed=false;");
 s=replace(s,'while(Date.now()<deadline){','while(Date.now()<observeDeadline){');
 s=replace(s,'if(snap.ready){ready=true;readyElapsed=observedElapsed();break;}','if(Date.now()>=deadline&&!latencyMissed){latencyMissed=true;console.log(JSON.stringify({stage:"strict-preview-latency-held",elapsedMs:observedElapsed()}));}if(snap.ready){ready=true;readyElapsed=observedElapsed();break;}');
 return s;
}
export function projectProofObservation({stdout,status,packageSHA,buildObservation=false}={}){
 const r=projectTargetOutcome({stdout,status,packageSHA}),{accepted,...rest}=r;
 const elapsedMs=r.timing?.readyElapsedMs??null;
 return {...rest,schema:'targeted-actual-adaptive-preview-proof-observe-v1',stage:accepted?'extended-preview-correctness-observed':'extended-preview-correctness-held',observedStage:r.stage,actualCorrectnessVerified:accepted===true,accepted:false,saveVerified:false,wholeDocumentSemanticAcceptance:false,priorStrict75sHeld:true,priorStrictRun:prior.run,priorStrictTargetJob:prior.targetJob,priorStrictReadyElapsedMs:prior.strict75sReadyElapsedMs,priorStrictPublicCommit:prior.publicCommit,sameCandidatePriorStrict75sHeld:buildObservation!==true,observationMode:buildObservation===true?'current-build':'exact-prior-package',observationMaxMs:180000,observedLatency:elapsedMs===null?'unknown':elapsedMs>=75000?'beyond-strict-75s':accepted?'ready-before-75s-observed':'unknown',strict75sCurrentStatus:elapsedMs===null?'unproved':elapsedMs>=75000?'held-latency':accepted?'observed-correct-within-75s':'held-correctness'};
}

if(process.argv[1]&&path.resolve(process.argv[1])===fileURLToPath(import.meta.url)){
 const root=process.env.PRIVATE_FIXTURE_ROOT,packageSHA=process.env.PUBLIC_BATCH_PACKAGE_SHA,run=process.env.GITHUB_RUN_ID,attempt=process.env.GITHUB_RUN_ATTEMPT;
 need(process.env.PUBLIC_BATCH_PREVIEW_ONLY==='1'&&process.env.PUBLIC_BATCH_PREVIEW_TARGET==='foamtec-10-p5'&&process.env.PUBLIC_BATCH_SHARD==='1'&&process.env.GITHUB_EVENT_NAME==='workflow_dispatch'&&path.isAbsolute(root)&&hex(packageSHA)&&/^\d+$/u.test(run??'')&&/^\d+$/u.test(attempt??'')&&path.isAbsolute(process.env.RUNNER_TEMP??'')&&path.isAbsolute(process.env.GITHUB_OUTPUT??''),'targeted Preview identity');
 const manifest=await readFile(path.join(root,'manifest.json'));need(sha(manifest)==='18712042fed9d8f5d6cf903f365b2892f6be934f14910747b55de0e0e0e498a5','targeted source manifest');
 const rows=JSON.parse(manifest).rows.filter(r=>r.id===target.id);need(rows.length===1&&rows[0].sha256===target.edition&&rows[0].bytes===target.bytes&&rows[0].pages===target.pages,'targeted original edition');
 const source=path.join(await realpath(path.join(root,'fixtures')),target.id+'.pdf'),html=path.resolve('dist/維修手冊_離線翻譯.html'),st=await lstat(source);
 need(st.isFile()&&!st.isSymbolicLink()&&st.size===target.bytes&&await realpath(source)===source&&await fileSHA(source)===target.edition&&await fileSHA(html)===packageSHA,'targeted actual source/package bytes');
 const observeOnly=process.env.PUBLIC_BATCH_PREVIEW_OBSERVE_ONLY==='1',buildObserve=process.env.PUBLIC_BATCH_PREVIEW_BUILD_OBSERVE_ONLY==='1';need(!(observeOnly&&buildObserve),'distinct observation mode');
 const args=[source,target.edition,target.targetSHA,String(target.page),html];let child;
 if(observeOnly||buildObserve){
  if(observeOnly){
  const provenance=JSON.parse(await readFile(path.join(process.env.RUNNER_TEMP,'preview-replay-package-receipt.json'),'utf8'));
  need(packageSHA===prior.packageSHA&&process.env.PUBLIC_COMMIT===prior.publicCommit&&provenance.packageSHA===packageSHA&&provenance.publicCommit===prior.publicCommit&&provenance.publicTree===prior.publicTree&&provenance.run===prior.run&&provenance.artifactId===prior.artifactId&&provenance.priorTargetJob===prior.targetJob&&provenance.priorStrict75sHeld===true&&provenance.priorReadyElapsedMs===prior.strict75sReadyElapsedMs&&provenance.buildRepeated===false&&provenance.saveVerified===false,'exact nonpassing observation prior package/latency custody');
  }else{
   const expected=previewSourceIdentity(process.env);need(await previewPackageCustody({mode:'verify',root:path.resolve('dist'),cwd:process.cwd(),expected,packageShaEnv:packageSHA})===packageSHA,'exact current-build nonpassing observation custody');
  }
  const harness=await readFile('test/native-adaptive-live-preview.mjs','utf8');need(sha(harness)===observationHarnessSHA,'exact prior diagnostic harness bytes');
  child=spawnSync(process.execPath,['--input-type=module','-',...args],{input:extendObservationHarness(harness),encoding:'utf8',stdio:['pipe','pipe','pipe'],timeout:420000,maxBuffer:1024*1024});
 }else child=spawnSync(process.execPath,['test/native-adaptive-live-preview.mjs',...args],{encoding:'utf8',stdio:['ignore','pipe','pipe'],timeout:300000,maxBuffer:1024*1024});
 const projected=(observeOnly||buildObserve?projectProofObservation:projectTargetOutcome)({stdout:child.stdout,status:child.status,packageSHA,buildObservation:buildObserve});
 const result={...projected,run,attempt,fixtureCheckoutSHA:process.env.FIXTURE_CHECKOUT_SHA,publicCommit:process.env.PUBLIC_COMMIT};
 const dir=path.join(process.env.RUNNER_TEMP,'preview-target-'+run+'-'+attempt);await mkdir(dir,{mode:0o700});
 const text=JSON.stringify(result);await writeFile(path.join(dir,'target-preview-receipt.json'),text,{flag:'wx',mode:0o600});await writeFile(path.join(dir,'target-preview-receipt.sha256'),sha(text)+'\n',{flag:'wx',mode:0o600});
 if(buildObserve){
  // The specimen is independent diagnostics, never authority for this
  // nonpassing actual terminal observation. Preserve its held state.
  const fallback={schema:'exact-pdfjs-host-context-specimen-v1',edition:target.edition,page:target.page,stage:'held',firstStage:'missing-receipt',sourceOnly:true,saveVerified:false};
  let specimen=fallback;try{const q=JSON.parse(await readFile(path.join(process.env.RUNNER_TEMP,'preview-host-context-receipt.json'),'utf8'));
   if(q.schema===fallback.schema&&q.edition===target.edition&&q.page===target.page&&q.sourceOnly===true&&q.saveVerified===false){
    if(q.stage==='held'&&['identity','local-server','browser','actual-render','exact-context'].includes(q.firstStage))specimen={...fallback,firstStage:q.firstStage};
    else if(q.pdfjs==='6.5.438'&&q.defaultAlpha===false&&q.alpha===true&&q.alphaExactParity===true&&q.colorSpace==='srgb'&&hex(q.defaultRGBAhash)&&hex(q.alphaRGBAhash)&&Number.isFinite(q.scale)&&q.scale>0&&q.scale<=1.8&&Number.isSafeInteger(q.width)&&Number.isSafeInteger(q.height)&&q.width>0&&q.height>0&&q.width*q.height<=1440000&&q.outward===0&&q.errors===0)specimen={schema:q.schema,edition:q.edition,page:q.page,pdfjs:q.pdfjs,scale:q.scale,width:q.width,height:q.height,defaultAlpha:false,alpha:true,colorSpace:'srgb',alphaExactParity:true,defaultVsAlphaEqual:q.defaultRGBAhash===q.alphaRGBAhash,defaultRGBAhash:q.defaultRGBAhash,alphaRGBAhash:q.alphaRGBAhash,outward:0,errors:0,sourceOnly:true,saveVerified:false};
   }
  }catch{}
  await writeFile(path.join(dir,'preview-host-context-receipt.json'),JSON.stringify(specimen),{flag:'wx',mode:0o600});console.log(JSON.stringify(specimen));
 }
 await appendFile(process.env.GITHUB_OUTPUT,'targeted_receipt_ready=true\ntargeted_receipt_path='+dir+'\n');console.log(text);
 if(!result.accepted)process.exitCode=1;
}
