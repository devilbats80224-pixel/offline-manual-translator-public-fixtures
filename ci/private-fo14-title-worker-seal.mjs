// Exact current Worker initial seal only, no full app/model/body/page render.
import {readFile} from 'node:fs/promises';import {createHash} from 'node:crypto';import {createServer} from 'node:http';import {once} from 'node:events';import {chromium} from '@playwright/test';
import {admitContextualReviewPack} from '../src/private-contextual-reviewed-batch.mjs';import {exactFo14TitleEntries,fo14TitleEdition,fo14TitleHighCoreCapacity} from '../src/native-fo14-title-serial-gate.mjs';
const sha=b=>createHash('sha256').update(b).digest('hex'),need=(v,s)=>{if(!v)throw Error(s);};
let server,browser,stage='exact owner identity';
try{
 need(process.env.GITHUB_REPOSITORY==='devilbats80224-pixel/offline-manual-translator-public-fixtures'&&process.env.PRIVATE_REPO==='true'&&process.env.PRIVATE_REPO_ID==='1509056338','exact private owner');
 const source=await readFile('../fixtures/foamtec-14.pdf'),raw=await readFile('../ci/owner-reviewed-fo14-title-pack-8.json');need(sha(source)===fo14TitleEdition&&source.length===14780934&&sha(raw)==='54629a27166564ddcd0ccb137017c08a54d4ff40354db5f981632adf3c3b9bf2','fixed source and pack8');
 const entries=exactFo14TitleEntries(await admitContextualReviewPack({raw:raw.toString('utf8'),existing:[],confirm:x=>x.count===8&&x.newCount===8}));need(entries?.length===8,'exact approved entries');
 stage='actual product native Worker bundle';const buildSource=await readFile('build.mjs','utf8'),start=buildSource.indexOf('const nativeWorkerFiles='),end=buildSource.indexOf('const out=await build(',start);need(start>=0&&end>start&&buildSource.slice(start,end).includes("entryPoints:['src/pdf-native-worker.mjs']"),'exact Worker build prelude');
 const code=`import {build} from '${import.meta.resolve('esbuild')}';import {readFile} from 'node:fs/promises';import {createHash} from 'node:crypto';const nativeWorkerBuild=true,nativeOpaqueReview=true;\n${buildSource.slice(start,end)}\nexport {nativeWorkerVersion,nativePdfWorker};`;
 const {nativeWorkerVersion:version,nativePdfWorker}=await import('data:text/javascript;base64,'+Buffer.from(code).toString('base64')),script=nativePdfWorker.outputFiles[0].text;
 need(script.length>100&&script.length<=8*1024*1024&&/^[a-f0-9]{64}$/u.test(version),'bounded actual Worker bundle');
 stage='real highcore browser source seal';server=createServer((q,r)=>{if(q.url!=='/')return r.writeHead(404).end();r.setHeader('Content-Type','text/html');r.end('<!doctype html><title>Exact private source seal</title>');});server.listen(0,'127.0.0.1');await once(server,'listening');const url='http://127.0.0.1:'+server.address().port+'/';
 browser=await chromium.launch();const context=await browser.newContext({serviceWorkers:'block',viewport:{width:1120,height:780}});let outbound=0;await context.route(/^https?:/u,r=>r.request().url()===url&&r.request().isNavigationRequest()?r.continue():(outbound++,r.abort()));await context.routeWebSocket('**/*',async s=>{outbound++;await s.close();});
 const page=await context.newPage();await page.goto(url);
 const caps=await page.evaluate(()=>({cores:navigator.hardwareConcurrency,memory:navigator.deviceMemory??null,fine:matchMedia('(pointer:fine)').matches,mobile:navigator.userAgentData?.mobile===true||/Android|iPad|iPhone|Mobile/iu.test(navigator.userAgent),heapUsed:performance.memory?.usedJSHeapSize??null,heapLimit:performance.memory?.jsHeapSizeLimit??null,secure:isSecureContext,worker:typeof Worker==='function',offscreen:typeof OffscreenCanvas==='function'}));
 need(caps.secure&&caps.worker&&caps.offscreen&&fo14TitleHighCoreCapacity(caps),'real highcore capacity not emulated');
 const result=await page.evaluate(async({source64,entries,version,script,edition})=>{
  const src=Uint8Array.from(atob(source64),c=>c.charCodeAt(0)),started=performance.now(),stages=[],n=Array.from(crypto.getRandomValues(new Uint8Array(16)),v=>v.toString(16).padStart(2,'0')).join('');
  const digest=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',src)),x=>x.toString(16).padStart(2,'0')).join('');if(digest!==edition)return {kind:'source-hash-held'};
  const url=URL.createObjectURL(new Blob([script],{type:'text/javascript'})),worker=new Worker(url),channel=new MessageChannel();
  return await new Promise(resolve=>{
   let done=false,timer;const finish=v=>{if(done)return;done=true;clearTimeout(timer);channel.port1.close();worker.terminate();URL.revokeObjectURL(url);resolve({elapsedMs:Math.round(performance.now()-started),stages,terminated:true,...v});};
   const typed=r=>typeof r?.stage==='string'&&/^[a-z-]{1,60}$/u.test(r.stage)&&Number.isInteger(r.page)&&r.page>=0&&r.page<=8&&Number.isInteger(r.elapsedMs)&&r.elapsedMs>=0&&r.elapsedMs<=81000;
   worker.onmessage=({data:r})=>{if(r?.kind==='fo14-title-stage'&&r.version===version&&r.nonce===n&&typed(r)&&stages.length<32)stages.push({stage:r.stage,page:r.page,elapsedMs:r.elapsedMs});};
   worker.onerror=()=>finish({kind:'worker-error'});worker.onmessageerror=()=>finish({kind:'worker-messageerror'});channel.port1.onmessageerror=()=>finish({kind:'port-messageerror'});
   channel.port1.onmessage=({data:r})=>{if(r?.version!==version||r.nonce!==n)return finish({kind:'unbound-reply'});
    if(r.kind==='fo14-title-ready'&&r.sourceSha===edition&&Object.keys(r).sort().join()==='kind,nonce,sourceSha,version')return finish({kind:r.kind});
    if(r.kind==='fo14-title-held'&&typed(r))return finish({kind:r.kind,held:{stage:r.stage,page:r.page,elapsedMs:r.elapsedMs}});
    return finish({kind:'unexpected-reply'});
   };
   timer=setTimeout(()=>finish({kind:'initial-seal-timeout'}),Math.max(0,9000-(performance.now()-started)));
   worker.postMessage({kind:'fo14-title-serial',version,nonce:n,sourceSha:edition,source:src,entries,replyPort:channel.port2},[src.buffer,channel.port2]);
  });
 },{source64:source.toString('base64'),entries,version,script,edition:fo14TitleEdition});
 need(outbound===0,'offline');console.log(JSON.stringify({stage:'actual exact title Worker seal diagnostic',sourceSha:fo14TitleEdition,version,workerBundleSHA:sha(script),caps,...result,outbound,ordinarySaveVerified:false,pagesAdvanced:0,modelCalls:0}));
 need(result.kind==='fo14-title-ready'&&result.elapsedMs<=9000&&result.terminated===true&&result.stages.some(r=>r.stage==='seal-ready'),'exact immutable source session ready within 9s');
}catch(e){console.error(JSON.stringify({stage,actual:'held',reason:e?.message?.match(/^[a-zA-Z0-9 /_-]{1,100}$/u)?.[0]??'typed-stage-held'}));process.exitCode=1;}finally{await browser?.close();server?.closeAllConnections();server?.close();}
