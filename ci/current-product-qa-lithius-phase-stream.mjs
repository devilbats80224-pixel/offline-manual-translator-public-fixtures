// Diagnostic only: independent Node host clock, no frame/Save authority.
import {createHash} from 'node:crypto';
import {readFile,writeFile,realpath,lstat} from 'node:fs/promises';
import {readFileSync} from 'node:fs';
import {fork,spawnSync} from 'node:child_process';
import {createServer} from 'node:http';
import {fileURLToPath} from 'node:url';
import path from 'node:path';
import {fixedPreviewRows} from './current-product-qa-shards.mjs';
import {PREVIEW_ADAPTIVE_TRACE_VOCABULARY} from './current-product-qa-preview.mjs';
const file=fileURLToPath(import.meta.url), H=x=>createHash('sha256').update(x).digest('hex'), need=(v)=>{if(!v)throw Error('closed-diagnostic-held');};
const hosts=new Set(['identity','browser','original-upload','start-action','selected-body-current','normal-preview-open','selected-page-option','selected-page-action','selected-page-observation','selected-page-first-useful','selected-page-frame','selected-page-full-upgrade','selected-page-proved','selected-page-full-ready','cleanup','synthetic-start','synthetic-complete','watchdog-stall']);
const stages=new Set(PREVIEW_ADAPTIVE_TRACE_VOCABULARY.filter(x=>typeof x==='string'&&!x.startsWith('asp-')));
const uiPhases=new Set(["ui-selected","ui-figure-start","ui-figure-end","ui-generation-start","ui-generation-end","ui-adaptive-cover-start","ui-adaptive-cover-end","ui-damaged-cover-start","ui-damaged-cover-end","ui-direct-request","ui-direct-queued","ui-direct-enter","ui-prior-retired","ui-background-drain-start","ui-background-drain-end","ui-active-drain-start","ui-active-drain-end","ui-direct-export-start","ui-direct-export-end","ui-layout-enter","ui-layout-host-admitted","ui-layout-legacy-start","ui-layout-legacy-end","ui-layout-admission-end","ui-layout-compose-start","ui-layout-original-ready","ui-layout-ordinary-start","ui-layout-ordinary-end","ui-layout-adaptive-filter-pending-enter","ui-layout-adaptive-filter-pending-return","ui-layout-adaptive-filter-cover-enter","ui-layout-adaptive-filter-cover-return","ui-layout-damaged-prepare-start","ui-layout-damaged-prepare-end","ui-layout-damaged-merge-start","ui-layout-damaged-merge-end","ui-layout-compose-end","ui-layout-damage-intent-start","ui-layout-damage-intent-end","ui-layout-damage-source-start","ui-layout-damage-source-end","ui-layout-damage-omission-start","ui-layout-damage-omission-end","ui-layout-damage-carrier-start","ui-layout-damage-carrier-end","ui-layout-damage-style","ui-layout-damage-fit","ui-layout-damage-flow-original","ui-layout-damage-flow-clean","ui-layout-damage-flow-plan","ui-layout-damage-flow-current","ui-layout-damage-visible","ui-layout-damage-layer","ui-layout-damage-layer-current","ui-direct-return","ui-fallback-queued","ui-fallback-export-start","ui-fallback-export-end","ui-frame-mount-start","ui-frame-mounted","ui-first-paint","ui-completion-audit-start","ui-completion-audit-end","ui-stale","ui-error","ui-finished"]);
// Finite static vocabulary is the total storage bound, not event count.
// Repeated phases update last receipt only; a late new phase cannot be lost.
const maxEvents=hosts.size+stages.size+uiPhases.size;
export function recordClosedPhase(map,message,elapsedMs){const v=closedPhaseMessage(message);if(!v||!Number.isSafeInteger(elapsedMs)||elapsedMs<0)return null;const key=v.kind+':'+v.phase,old=map.get(key);if(old){old.lastElapsedMs=elapsedMs;return null;}if(map.size>=maxEvents)return null;const e={...v,elapsedMs,lastElapsedMs:elapsedMs};map.set(key,e);return e;}
export function closedPhaseMessage(m){
 if(!m||Object.keys(m).length!==2||typeof m.phase!=='string')return null;
 if(m.kind==='host'&&hosts.has(m.phase)||m.kind==='adaptive'&&stages.has(m.phase)||m.kind==='ui'&&uiPhases.has(m.phase))return {kind:m.kind,phase:m.phase};
 return null;
}
export function traceObserver(send){
 let armed=false,tracePage=null,pending=null,seen=new Set(),lastTail=null,state={},selected=false;
 const emit=()=>{if(!armed||tracePage!=='2'||!pending)return;const tail=pending.at(-1),wasSeen=seen.has(tail);for(const s of pending)if(!seen.has(s)){seen.add(s);send({kind:'adaptive',phase:s});}if(tail&&wasSeen&&lastTail!==tail)send({kind:'adaptive',phase:tail});lastTail=tail??null;};
 const full=()=>selected&&tracePage==='2'&&state['data-page']==='2'&&state['data-ready']==='true'&&state['data-images-ready']==='true'&&state['data-updating']!=='true'&&state['data-native-body-only']!=='true'&&(seen.has('direct-other-committed')||seen.has('adaptive-owner-accepted'));
 return {arm(){armed=true;tracePage=null;pending=null;seen=new Set();lastTail=null;state={};selected=false;},confirmSelected(){selected=true;return full();},
  attribute(name,value){if(!armed)return false;
   if(name==='data-adaptive-preview-trace'){try{if(typeof value!=='string'||value.length>8192){pending=null;return false;}const a=JSON.parse(value);pending=Array.isArray(a)&&a.length<=48?a.filter(x=>typeof x==='string'&&stages.has(x)):null;}catch{pending=null;}emit();}
   else if(name==='data-adaptive-preview-trace-page'){tracePage=value==='2'?'2':null;if(!tracePage){lastTail=null;seen=new Set();}emit();}
   else if(['data-page','data-ready','data-images-ready','data-updating','data-native-body-only'].includes(name))state[name]=value;
   return full();
  }};
}
const phase=(name)=>process.send?.({kind:'host',phase:name});
export async function cdpObserver(ctx,page,send,onReady){
 const session=await ctx.newCDPSession(page);await session.send('DOM.enable');
 const {root}=await session.send('DOM.getDocument',{depth:0});
 const {nodeId}=await session.send('DOM.querySelector',{nodeId:root.nodeId,selector:'#pdf-compare-stage'});need(nodeId>0);
 const obs=traceObserver(send);
 session.on('DOM.attributeModified',m=>{if(m.nodeId===nodeId&&obs.attribute(m.name,m.value))onReady();});
 session.on('DOM.attributeRemoved',m=>{if(m.nodeId===nodeId&&obs.attribute(m.name,null))onReady();});
 return {arm:()=>obs.arm(),confirmSelected:()=>{if(obs.confirmSelected())onReady();}};
}

 // The product already dispatches this exact passive, current-ticket UI
 // phase event synchronously before slow work. Use a narrow browser binding
 // instead of waiting for DOM inspection messages to flush after a task.
export function installUiPhaseListener(phases){
 const allowed=new Set(phases),send=globalThis.__lithiusClosedUiPhase;if(typeof send!=='function')return;
 let ticket=0;
 document.addEventListener('paperflow-preview-ui-phase',ev=>{
  try{const d=ev.detail;if(ev.target!==document.getElementById('pdf-compare-stage')||d?.page!==2||!Number.isSafeInteger(d.ticket)||d.ticket<ticket||d.ticket<1||!allowed.has(d.phase))return;
   ticket=d.ticket;void send(d.phase).catch(()=>{});
  }catch{}
 },true);
}
export async function bindUiPhase(ctx,pageRef,send){
 await ctx.exposeBinding('__lithiusClosedUiPhase',(source,phase)=>{
  const page=pageRef();if(page&&source.page===page&&source.frame===page.mainFrame()&&uiPhases.has(phase))send({kind:'ui',phase});
 });
 await ctx.addInitScript(installUiPhaseListener,[...uiPhases]);
}

async function launch(){
 const {chromium}=await import('@playwright/test');
 return chromium.launch({headless:true,args:['--disable-background-networking'],timeout:20000});
}
async function synthetic(){
 phase('synthetic-start');const b=await launch();try{const c=await b.newContext({serviceWorkers:'block'});await c.route('**/*',r=>r.abort());let p,seenCdp=false,seenUi=false,finished=false;
 await bindUiPhase(c,()=>p,m=>{if(!finished){seenUi=true;process.send?.(m);}});p=await c.newPage();await p.goto('data:text/html,%3Cdiv%20id%3D%22pdf-compare-stage%22%3E%3C%2Fdiv%3E');
 const obs=await cdpObserver(c,p,m=>{if(m.phase==='adaptive-target-fit'&&!finished){seenCdp=true;process.send?.(m);}},()=>{});obs.arm();
 await p.evaluate(()=>{const s=document.getElementById('pdf-compare-stage');s.dataset.adaptivePreviewTrace=JSON.stringify(['adaptive-target-fit']);s.dataset.adaptivePreviewTracePage='2';s.dispatchEvent(new CustomEvent('paperflow-preview-ui-phase',{detail:{page:2,ticket:1,phase:'ui-direct-request'}}));const t=performance.now();while(performance.now()-t<1500){};});
 finished=true;need(seenUi);
 }finally{await b.close();}phase('synthetic-complete');
}
async function actual(){
 let server,browser,ctx,page;phase('identity');
 const root=process.env.PRIVATE_FIXTURE_ROOT,sha=process.env.PUBLIC_BATCH_PACKAGE_SHA;
 const edition='1e08aa896827a0c5a06e2613b4bb6e219e44bd714dcf86987429a4cc84d64122';
 need(process.env.PUBLIC_BATCH_PREVIEW_ONLY==='1'&&process.env.PUBLIC_BATCH_PREVIEW_TARGET==='reviewed-native-lithius-only'&&process.env.PUBLIC_BATCH_SHARD==='2'&&process.env.PUBLIC_BATCH_TEL_LITHIUS_P2_STREAM==='1'&&sha==='2d7efeff34d49b7b5913a5446e4db2b7b0f1c05701998cb834603811221eb3a5'&&path.isAbsolute(root));
 const manifest=await readFile(path.join(root,'manifest.json')),rows=fixedPreviewRows(JSON.parse(manifest),2,process.env.PUBLIC_BATCH_PREVIEW_TARGET),sourcePath=path.join(await realpath(path.join(root,'fixtures')),'tel-lithius-pm.pdf'),st=await lstat(sourcePath);
 need(H(manifest)==='18712042fed9d8f5d6cf903f365b2892f6be934f14910747b55de0e0e0e498a5'&&rows.length===1&&rows[0].id==='tel-lithius-pm'&&rows[0].sha256===edition&&st.isFile()&&!st.isSymbolicLink()&&await realpath(sourcePath)===sourcePath&&st.size===rows[0].bytes);
 const source=await readFile(sourcePath),html=await readFile('dist/維修手冊_離線翻譯.html');need(H(source)===edition&&H(html)===sha);
 try{
  server=createServer((q,r)=>{if(q.method==='GET'&&q.url==='/'){r.writeHead(200,{'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-store'});r.end(html);}else r.writeHead(404).end();});await new Promise(r=>server.listen(0,'127.0.0.1',r));const url='http://127.0.0.1:'+server.address().port+'/';
  phase('browser');browser=await launch();ctx=await browser.newContext({serviceWorkers:'block',viewport:{width:1120,height:780}});
  await ctx.route(/^https?:/u,r=>{if(r.request().url()===url&&r.request().method()==='GET')return r.continue();return r.abort();});await ctx.routeWebSocket('**/*',s=>s.close());
  await bindUiPhase(ctx,()=>page,m=>process.send?.(m));page=await ctx.newPage();phase('original-upload');await page.goto(url,{waitUntil:'load',timeout:45000});
  let ready;const full=new Promise(r=>ready=r),obs=await cdpObserver(ctx,page,m=>process.send?.(m),()=>ready());
  for(const id of ['public-auto','public-sentence-enable','auto-start','page-step'])if(await page.locator('#'+id).count())await page.locator('#'+id).evaluate(e=>{e.checked=false;e.dispatchEvent(new Event('change'));});
  await page.locator('#file').setInputFiles({name:'Public-publisher-fixture.pdf',mimeType:'application/pdf',buffer:source});
  phase('start-action');await page.locator('#go').click({timeout:30000});
  phase('selected-body-current');await page.locator('#results > section').filter({has:page.getByRole('heading',{name:'PDF 第 2 頁',exact:true})}).waitFor({state:'attached',timeout:120000});
  phase('normal-preview-open');obs.arm();if(!await page.locator('#pdf-compare').isVisible())await page.locator('#pdf-compare-open').click({timeout:15000});
  const select=page.locator('#pdf-compare-page');phase('selected-page-option');await select.locator('option[value="2"]:not([disabled])').waitFor({state:'attached',timeout:15000});
  phase('selected-page-action');if(await select.inputValue()!=='2')await select.selectOption('2',{timeout:15000});need(await select.inputValue()==='2');obs.confirmSelected();
  phase('selected-page-observation');await full;phase('selected-page-full-ready');
 }finally{phase('cleanup');await ctx?.close();await browser?.close();if(server)await new Promise(r=>server.close(r));}
}
// Hosted Linux only. Terminate only the fork plus its observed descendants;
// parent records trace before cleanup, independent of a blocked renderer.
function terminateOwned(child){
 const root=child.pid;if(!Number.isSafeInteger(root)||root<=1||child.exitCode!==null||child.signalCode!==null)return;
 const p=spawnSync('ps',['-eo','pid=,ppid='],{encoding:'utf8',timeout:1000,maxBuffer:262144});
 const all=(p.status===0?p.stdout:'').trim().split('\n').map(x=>x.trim().split(/\s+/).map(Number)).filter(x=>x.length===2&&x.every(Number.isSafeInteger));
 const owned=[root];for(let i=0;i<owned.length;i++)for(const [pid,ppid] of all)if(ppid===owned[i]&&pid>1&&!owned.includes(pid))owned.push(pid);
 const stamp=pid=>{try{const s=readFileSync('/proc/'+pid+'/stat','utf8'),v=s.slice(s.lastIndexOf(')')+2).split(' ');return v[19]||null;}catch{return null;}};
 const births=new Map(owned.map(pid=>[pid,stamp(pid)]));for(const pid of owned.reverse()){try{if(births.get(pid)&&stamp(pid)===births.get(pid))process.kill(pid,'SIGKILL');}catch{}}
}
export function observeChild(mode,ms,onEvent=()=>{}){
 return new Promise(resolve=>{const t=Date.now(),events=new Map(),material=mode==='material',child=fork(material?path.join(path.dirname(file),'current-product-qa-reviewed-native-targets.mjs'):file,material?[]:['--child',mode],{stdio:['ignore','ignore','ignore','ipc'],env:process.env});let settled=false;
  const done=(terminal)=>{if(settled)return;settled=true;clearTimeout(timer);resolve({terminal,events:[...events.values()],elapsedMs:Date.now()-t});};
  const timer=setTimeout(()=>{terminateOwned(child);done('watchdog-held');},ms);
  child.on('message',m=>{const e=recordClosedPhase(events,m,Date.now()-t);if(e)onEvent(e);});
  child.on('exit',code=>done(code===0?'child-ended':'child-held'));
  child.on('error',()=>done('child-held'));
 });
}
async function main(){
 const mode=process.argv[2];
 if(mode==='--synthetic'){
  const a=await observeChild('synthetic',35000),b=await observeChild('stall',500);
  const cdpBefore=a.events.some(e=>e.kind==='adaptive'&&e.phase==='adaptive-target-fit'),bindingBefore=a.events.some(e=>e.kind==='ui'&&e.phase==='ui-direct-request'),watchdog=b.terminal==='watchdog-held'&&b.events.some(e=>e.phase==='watchdog-stall');
  console.log(JSON.stringify({schema:'closed-host-phase-synthetic-v2',cdpBeforeBlockedTaskEnd:cdpBefore,bindingBeforeBlockedTaskEnd:bindingBefore,externalWatchdog:watchdog,syntheticChildEnded:a.terminal==='child-ended'}));
  need(a.terminal==='child-ended'&&bindingBefore&&a.events.some(e=>e.phase==='synthetic-complete')&&watchdog);return;
 }
 if(mode==='--material'){
  need(process.env.PUBLIC_BATCH_TEL_LITHIUS_P2_ONLY==='1'&&process.env.PUBLIC_BATCH_TEL_LITHIUS_P2_MATERIAL_STREAM==='1'&&process.env.PUBLIC_BATCH_PREVIEW_ONLY==='1'&&process.env.PUBLIC_BATCH_PREVIEW_TARGET==='reviewed-native-lithius-only'&&process.env.PUBLIC_BATCH_SHARD==='2'&&path.isAbsolute(process.env.REVIEWED_NATIVE_TARGET_PROOF_PATH??'')&&path.isAbsolute(process.env.REVIEWED_NATIVE_TARGET_PHASE_PATH??'')&&process.env.REVIEWED_NATIVE_TARGET_PROOF_PATH!==process.env.REVIEWED_NATIVE_TARGET_PHASE_PATH);
  const a=await observeChild('material',180000,e=>console.log(JSON.stringify(e)));
  const receipt={schema:'lithius-p2-bounded-material-phase-v1',page:2,diagnosticOnly:true,terminal:a.terminal,events:a.events,elapsedMs:a.elapsedMs,accepted:false,saveVerified:false,wholeDocumentSemanticAcceptance:false};
  await writeFile(process.env.REVIEWED_NATIVE_TARGET_PHASE_PATH,JSON.stringify(receipt),{flag:'wx',mode:0o600});console.log(JSON.stringify(receipt));
  // Only the unchanged actual frame child can pass. This phase receipt
  // never confers acceptance, and a killed child cannot pass.
  process.exitCode=a.terminal==='child-ended'?0:1;return;
 }
 need(mode==='--actual'&&process.env.PUBLIC_BATCH_TEL_LITHIUS_P2_STREAM==='1'&&path.isAbsolute(process.env.REVIEWED_NATIVE_TARGET_PROOF_PATH??''));
 const a=await observeChild('actual',180000,e=>console.log(JSON.stringify(e)));
 const result={schema:'lithius-p2-bounded-host-phase-v1',page:2,diagnosticOnly:true,terminal:a.terminal,events:a.events,elapsedMs:a.elapsedMs,accepted:false,saveVerified:false,wholeDocumentSemanticAcceptance:false};
 await writeFile(process.env.REVIEWED_NATIVE_TARGET_PROOF_PATH,JSON.stringify(result),{flag:'wx',mode:0o600});console.log(JSON.stringify(result));process.exitCode=1;
}
if(process.argv[1]&&path.resolve(process.argv[1])===file){
 try{if(process.argv[2]==='--child'){if(process.argv[3]==='synthetic')await synthetic();else if(process.argv[3]==='actual')await actual();else if(process.argv[3]==='stall'){phase('watchdog-stall');while(true){}}else throw Error('closed-child-held');}
 else await main();}catch{process.exitCode=1;}
}
