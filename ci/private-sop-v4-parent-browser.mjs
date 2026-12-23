// Actual private candidate parent Pages + compiled translator child, synthetic only.
import assert from 'node:assert/strict';import {createServer} from 'node:http';import {once} from 'node:events';import {readFile} from 'node:fs/promises';import {createHash} from 'node:crypto';import {resolve,join} from 'node:path';import {chromium} from '@playwright/test';
import {localSopBundle,localFullSopBundle} from '../scripts/stage-pages.mjs';
import {bytes,edition,examples,semanticPack} from './contextual-pack-synthetic-fixture.mjs';
import {contextualReviewPack,admitContextualReviewPack} from '../src/private-contextual-reviewed-batch.mjs';
import {createDependencyGroup} from '../src/private-contextual-dependency-group.mjs';
const H=b=>createHash('sha256').update(b).digest('hex');let browser,server,stage='identity',oldPeer=false,diagnostic={};
try{
 assert.equal(process.env.GITHUB_REPOSITORY,'devilbats80224-pixel/offline-manual-translator-public-fixtures');assert.equal(process.env.PRIVATE_REPO,'true');assert.equal(process.env.PRIVATE_REPO_ID,'1509056338');
 const output=resolve(process.env.SOP_V4_PRIVATE_OUTPUT??''),manifest=JSON.parse(await readFile(join(output,'build.json'))),peer=manifest.dependency_peer;
 assert.equal(peer.kind,'owner-private-source-candidate-not-release');assert.equal(peer.sopSourceParent,'887628762ea0cb159f5ef12528ac32d6f1dd0f33');assert.equal(peer.parentPatchSHA,'37761c39ce47b9d85a0e96b1b518ec1a9a2c1467fd0ee9fbd5113b2ce6726134');assert.equal(peer.sha256,'635fe73397e4aa15c5ea103ac5ec62bd197d166d06c8e5592fe290e639ab4634');
 const assets=new Map();for(const [name,pin] of Object.entries(manifest.sha256)){const data=await readFile(join(output,name));assert.equal(H(data),pin);assets.set('/sop-browser/'+name,[data,name.endsWith('.html')?'text/html':name.endsWith('.css')?'text/css':name.endsWith('.txt')?'text/plain':'text/javascript']);}
 assets.set('/sop-browser/',assets.get('/sop-browser/index.html'));
 const html=await readFile('dist/維修手冊_離線翻譯.html','utf8'),shared=await readFile('dist/sop-dependency-group-session-v4.mjs');assert.equal(H(shared),peer.sha256);
 assets.set('/offline-manual-translator/sop-pdf.html',[localSopBundle(html),'text/html']);assets.set('/offline-manual-translator/sop-full.html',[localFullSopBundle(html,{verifiedHostPreview:true}),'text/html']);
 const old="<!doctype html><script>parent.postMessage({type:'sop:pdf-contextual-ready:v1',nonce:'aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa',ownerContextual:'session-document-pack-v1'},location.origin);window.addEventListener('message',e=>{if(e.source===parent&&e.origin===location.origin){document.documentElement.dataset.transferred='1';void window.ownerV4Observation({kind:'legacyTransfer'});}});</script>";
 // Synthetic initial original pack, not historic owner-pack re-admission.
 const original=await contextualReviewPack([semanticPack.entries[0]]);assert(original);
 const prior=await admitContextualReviewPack({raw:JSON.stringify(original),existing:[],confirm:()=>true});assert.equal(prior.length,1);const q=prior[0].association;
 const {openLayout}=await import('../src/layout.mjs');const doc=await openLayout(new File([bytes],'synthetic.pdf'),undefined,{identify:true});let group;
 try{const section=doc.sections[0],indices=examples.map(([source])=>section.units.findIndex(u=>u.text===source));assert(indices[0]>=0&&indices[1]>indices[0]+1);
 const ref={approvalSha:q.approvalSha,batchSha:q.batchSha,reviewSha:q.reviewSha,sourceReviewSha:q.sourceReviewSha};
 group=await createDependencyGroup({doc,section,scope:'fab:document-'+edition,selection:[{role:'prior',rowIndex:indices[0],target:examples[0][1],prior:ref},{role:'new',rowIndex:indices[1],target:examples[1][1]}],existing:prior,verifyPriorApproval:x=>x.approvalSha===q.approvalSha&&x.batchSha===q.batchSha&&x.reviewSha===q.reviewSha&&x.sourceReviewSha===q.sourceReviewSha&&x.rowIndex===indices[0]});assert(group);
 }finally{await doc.closeComparison();}
 server=createServer((req,res)=>{const path=new URL(req.url,'http://127.0.0.1').pathname,asset=assets.get(path);if(req.method!=='GET'||!asset){res.writeHead(404);res.end();return;}
 res.writeHead(200,{'Content-Type':asset[1]+'; charset=utf-8','Cache-Control':'no-store'});res.end(oldPeer&&path==='/offline-manual-translator/sop-pdf.html'?old:asset[0]);});
 server.listen(0,'127.0.0.1');await once(server,'listening');const origin='http://127.0.0.1:'+server.address().port;
 browser=await chromium.launch();const context=await browser.newContext({serviceWorkers:'block',viewport:{width:1280,height:900}}),messages=[],outside=[];let dialogs=0;
 await context.exposeBinding('ownerV4Observation',(_source,event)=>{messages.push(event);});
 await context.addInitScript(()=>{
  if(location.pathname.startsWith('/sop-browser/')){
   addEventListener('message',e=>{const frame=document.querySelector('iframe[title="離線 PDF 翻譯引擎"]'),d=e.data;if(e.origin===location.origin&&frame?.contentWindow===e.source&&d?.type==='sop:pdf-contextual-ready:v1'&&d.ownerContextual==='session-document-pack-v1'&&d.nonce==='aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa')void window.ownerV4Observation({kind:'legacyReady'});});return;
  }
  if(!location.pathname.startsWith('/offline-manual-translator/'))return;
  const send=MessagePort.prototype.postMessage;
  Object.defineProperty(MessagePort.prototype,'postMessage',{configurable:true,value:function(data,...rest){
   if(data?.phase==='preview'||data?.type==='sop:preview:v1'){const p=data.contextualProof;void window.ownerV4Observation({kind:'reply',mode:new URLSearchParams(location.search).has('sopPageFocus')?'focus':'inline',page:data.page,expected:p?.expected??null,verified:p?.verified??null});}return send.call(this,data,...rest);
  }});
  addEventListener('message',e=>{
   if(e.source!==parent||e.origin!==location.origin)return;const d=e.data,c=d?.contextualConsent;if(d?.type!=='sop:open-pdf:v1'&&d?.type!=='sop:full-open:v1')return;if(!c)return;
   void window.ownerV4Observation({kind:'request',mode:c.mode,page:c.page,version:c.version,edition:c.edition,count:c.count});
   void d.ownerContextualFile.text().then(raw=>{const wire=JSON.parse(raw);void window.ownerV4Observation({kind:'prior',approvalSha:wire.prior[0]?.association.approvalSha,batchSha:wire.prior[0]?.association.batchSha,priorCount:wire.prior.length});});
  });
 });
 await context.route(/^https?:/u,route=>{const u=new URL(route.request().url());if(u.origin===origin&&assets.has(u.pathname))return route.continue();outside.push(true);return route.abort();});
 await context.routeWebSocket('**/*',async socket=>{outside.push(true);await socket.close();});
 const page=await context.newPage();page.on('dialog',async d=>{dialogs++;await d.accept();});
 const wait=selector=>page.locator(selector).waitFor({timeout:45000});
 const approve=async()=>{
  const prefix=stage;
  stage=prefix+'-load-parent';await page.goto(origin+'/sop-browser/');await wait('#sop-dependency');
  stage=prefix+'-open-owner-panel';await page.locator('#sop-dependency > summary').click();assert.equal(await page.locator('#dependency-groups').isDisabled(),true);
  const snapshot=()=>page.evaluate(()=>{const t=document.getElementById('dependency-status')?.textContent??'';return {status:t.includes('未被核准')?'prior-refused':t.includes('缺少原始')?'group-refused':t.includes('尚未載入')?'module-unavailable':t.includes('本次已保留')?'prior-ready':t.includes('完整群組可用')?'groups-ready':t.includes('正在')?'pending':t.includes('尚未選擇')?'initial':'other',groupDisabled:document.getElementById('dependency-groups')?.disabled===true,clearDisabled:document.getElementById('dependency-clear')?.disabled===true,cardCount:document.querySelectorAll('.card').length,canvasCount:document.querySelectorAll('.pdf-paper canvas').length};});
  stage=prefix+'-select-original';await page.locator('#dependency-original-file').setInputFiles({name:'synthetic-prior.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(original))});
  stage=prefix+'-original-confirmed';try{await page.waitForFunction(()=>!document.querySelector('#dependency-groups').disabled,{},{timeout:30000});}catch(e){diagnostic={...await snapshot(),dialogs};throw e;}
  stage=prefix+'-select-group';await page.locator('#dependency-group-files').setInputFiles({name:'synthetic-group.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(group))});
  stage=prefix+'-group-confirmed';try{await page.waitForFunction(()=>document.querySelector('#dependency-status').textContent.includes('1 個完整群組可用'),{},{timeout:30000});}catch(e){diagnostic={...await snapshot(),dialogs};throw e;}
  stage=prefix+'-select-source';await page.locator('#single-files').setInputFiles({name:'synthetic.pdf',mimeType:'application/pdf',buffer:bytes});
  stage=prefix+'-open-source-card';try{const exactCard=page.locator('.card[data-card="pdf-'+edition+'"]');await exactCard.getByRole('button',{name:'預覽 synthetic',exact:true}).click();}catch(e){diagnostic={...await snapshot(),dialogs};throw e;}
  stage=prefix+'-source-native-canvas';try{await wait('.pdf-paper[data-page="1"] canvas:not([hidden])');}catch(e){diagnostic={...await snapshot(),dialogs};throw e;}
 };
 const button=async name=>{const b=page.getByRole('button',{name,exact:true});if(!await b.isVisible())await page.locator('#reader-overflow > summary').click();return b;};
 async function waitObservation(predicate){const deadline=Date.now()+45000;while(Date.now()<deadline){const v=messages.find(predicate);if(v)return v;await new Promise(r=>setTimeout(r,100));}throw Error('Missing authenticated child observation');}
 stage='real-parent-owner-input';await approve();assert.equal(dialogs,3);
 const paper=page.locator('.pdf-paper[data-page="1"]'),canvas=paper.locator('canvas:not([hidden])'),before=await canvas.evaluate(el=>el.toDataURL());
 stage='actual-inline-open';await (await button('翻成中文')).click();
 const inline=page.frameLocator('iframe[title="離線 PDF 翻譯引擎"]');
 // SOP's actual inline iframe is deliberately hidden. Verify its attached
 // semantic text (not visual visibility), then the genuine receiver reply.
 stage='actual-inline-exact-targets';let exactTargets=0;
 try{for(const [,target] of examples){const item=inline.locator('#results pre[data-side="translation"]').filter({hasText:target});await item.waitFor({state:'attached',timeout:45000});assert.equal(await item.count(),1);assert((await item.textContent()).includes(target));exactTargets++;}}catch(e){diagnostic={exactTargets,requests:messages.filter(x=>x.kind==='request').length,replies:messages.filter(x=>x.kind==='reply').length};throw e;}
 stage='actual-inline-authenticated-request';const ir=await waitObservation(x=>x.kind==='request'&&x.mode==='full');assert.equal(ir.version,4);assert.equal(ir.edition,edition);assert.equal(ir.count,1);
 stage='actual-inline-native-proof';const ip=await waitObservation(x=>x.kind==='reply'&&x.mode==='inline');assert.deepEqual([ip.expected,ip.verified],[2,0]);
 stage='actual-parent-visible-preview';const visible=page.locator('.pdf-viewer[data-translated-page="1"] .pdf-paper[data-page="1"] .pdf-page-translation-image');await visible.waitFor({state:'visible',timeout:45000});assert(await visible.evaluate(async img=>{await img.decode();return img.src.startsWith('blob:')&&img.naturalWidth>0&&img.naturalHeight>0;}));assert.equal(await canvas.evaluate(el=>el.toDataURL()),before);
 stage='actual-inline-readonly-prior';const receipt=await waitObservation(x=>x.kind==='prior');assert.deepEqual([receipt.priorCount,receipt.approvalSha,receipt.batchSha],[1,q.approvalSha,q.batchSha]);
 const drag=async()=>{const rect=await paper.boundingBox();await page.mouse.move(rect.x+20,rect.y+30);await page.mouse.down();await page.mouse.move(rect.x+96,rect.y+82,{steps:4});await paper.locator('.sop-region-rubberband').waitFor();await page.mouse.up();};
 // The actual product intentionally reuses a completed full-page draft. Test
 // this warm route first, then close only the preview (not owner authority)
 // and reopen the exact source card to exercise the true cold focus route.
 stage='actual-focus-warm-open';const warmRequests=messages.filter(x=>x.kind==='request').length;await (await button('看原文')).click();await (await button('框選翻譯')).click();await wait('#reader-region[data-same-paper]');
 stage='actual-focus-warm-selection';await drag();const tile=paper.locator('.pdf-existing-translation-mask');await tile.waitFor({state:'visible',timeout:45000});assert(await tile.evaluate(async img=>{await img.decode();return img.src.startsWith('blob:')&&img.naturalWidth>0&&img.style.clipPath.startsWith('inset(');}));
 assert.equal(messages.filter(x=>x.kind==='request').length,warmRequests);assert.equal(await canvas.evaluate(el=>el.toDataURL()),before);
 stage='actual-focus-reopen-cold-source';await page.locator('#region-back').click();await page.locator('#close').click();assert.equal(await page.locator('iframe[title="離線 PDF 翻譯引擎"],iframe[title="離線框選翻譯"]').count(),0);
 const exactCard=page.locator('.card[data-card="pdf-'+edition+'"]');await exactCard.getByRole('button',{name:'預覽 synthetic',exact:true}).click();await canvas.waitFor({state:'visible',timeout:45000});assert.equal(await page.locator('.pdf-page-translation-image').count(),0);const coldBefore=await canvas.evaluate(el=>el.toDataURL());assert.equal(dialogs,3);
 stage='actual-focus-cold-open';await (await button('框選翻譯')).click();await wait('#reader-region[data-same-paper]');
 stage='actual-focus-cold-selection';await drag();
 stage='actual-focus-authenticated-request';const fr=await waitObservation(x=>x.kind==='request'&&x.mode==='page-focus');assert.equal(fr.version,4);assert.equal(fr.edition,edition);assert.equal(fr.page,1);
 stage='actual-focus-native-proof';const fp=await waitObservation(x=>x.kind==='reply'&&x.mode==='focus');assert.deepEqual([fp.expected,fp.verified],[2,0]);
 stage='actual-focus-visible-mask';await tile.waitFor({state:'visible',timeout:45000});assert(await tile.evaluate(async img=>{await img.decode();return img.src.startsWith('blob:')&&img.naturalWidth>0&&img.style.clipPath.startsWith('inset(');}));assert.equal(await canvas.evaluate(el=>el.toDataURL()),coldBefore);assert.equal(dialogs,3);
 stage='explicit-clear';if(await page.locator('#region-back').isVisible())await page.locator('#region-back').click();await page.locator('#minimize').click();await page.locator('#dependency-clear').click();await page.waitForFunction(()=>document.querySelector('#dependency-clear').disabled);assert.equal(await page.locator('iframe[title="離線 PDF 翻譯引擎"],iframe[title="離線框選翻譯"]').count(),0);
 stage='old-child-no-transfer';const transferBefore=messages.filter(x=>x.kind==='request').length;oldPeer=true;await approve();await (await button('翻成中文')).click();
 await waitObservation(x=>x.kind==='legacyReady');await page.getByText(/此版本的翻譯工具尚未接受已核對譯文/).waitFor({timeout:55000});assert.equal(await page.locator('iframe[title="離線 PDF 翻譯引擎"]').count(),0);assert.equal(messages.filter(x=>x.kind==='legacyTransfer').length,0);assert.equal(messages.filter(x=>x.kind==='request').length,transferBefore);await page.locator('#minimize').click();await page.locator('#dependency-clear').click();
 assert.deepEqual(outside,[]);console.log(JSON.stringify({stage:'actual-SOP-parent-V4-candidate',inline:1,focus:1,warmFocusReuse:1,priorReceipts:1,expectedSemanticRows:2,nativeVerified:0,oldPeerTransfer:0,network:0,dialogConfirmations:dialogs,productionRelease:false}));
}catch{console.error(JSON.stringify({stage,expected:'actual packaged SOP parent UI and authenticated same-origin V4 child; no provider/visual',actual:'stage-held',diagnostic}));process.exitCode=1;}
finally{await browser?.close();if(server){server.closeAllConnections();await new Promise(r=>server.close(r));}}
