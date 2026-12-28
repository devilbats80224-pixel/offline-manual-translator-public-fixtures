import assert from 'node:assert/strict';
import {readFile,mkdir,writeFile} from 'node:fs/promises';
import {createServer} from 'node:http';
import {createHash} from 'node:crypto';
import {build} from 'esbuild';
import {chromium,webkit} from '@playwright/test';

const sha=x=>createHash('sha256').update(x).digest('hex');
const sourceCommit=process.env.PUBLIC_COMMIT,sourceTree=process.env.PUBLIC_TREE;
assert.match(sourceCommit,/^[0-9a-f]{40}$/);assert.match(sourceTree,/^[0-9a-f]{40}$/);
const shell=await readFile('src/shell.html','utf8');
const app=(await build({entryPoints:['src/app.mjs'],bundle:true,write:false,minify:true,format:'iife',platform:'browser',loader:{'.wasm':'binary'},define:{__LITE__:'false',__NATIVE_PDF_WORKER_VERSION__:JSON.stringify('guide-ui-no-worker'),__NATIVE_PDF_OPAQUE_REVIEW__:JSON.stringify('guide-ui-no-worker'),__ANCHOR_ENGINE__:JSON.stringify('guide-ui-no-engine'),'import.meta.url':'location.href'},target:'chrome138',legalComments:'inline'})).outputFiles[0].text;
// Real production app and shell, deliberately without packed model, worker or original.
// No loaded document or simulated translation result is ever created.
const html=shell.replace('@@APP@@',()=>app.replace(/<\/script/gi,'<\\/script')).replaceAll('@@ASSETS@@','').replaceAll('@@TITLE_SURPRISE@@','');
const server=createServer((req,res)=>{if(req.url!=='/'){res.writeHead(404);res.end();return;}res.writeHead(200,{'content-type':'text/html; charset=utf-8'});res.end(html);});
await new Promise((resolve,reject)=>{server.once('error',reject);server.listen(0,'127.0.0.1',resolve);});
const origin='http://127.0.0.1:'+server.address().port;
const output='guide-current-ui';await mkdir(output,{recursive:false});
const captures=[],actual=[];
const profiles=[['desktop',chromium,{width:1280,height:960},2],['mobile',webkit,{width:390,height:844},3]];
try {
 for(const [mode,engine,viewport,dpr] of profiles){
  const browser=await engine.launch({headless:true}),page=await browser.newPage({viewport,deviceScaleFactor:dpr});let outbound=0;const errors=[];
  try{
   page.on('pageerror',e=>errors.push(e.name));await page.route('**/*',route=>{if(new URL(route.request().url()).origin===origin)return route.continue();outbound++;return route.abort();});
   await page.goto(origin);
   await page.waitForFunction(()=>document.querySelector('#storage-summary')?.textContent.includes('LocalStorage'),{},{timeout:20000});
   async function capture(scene,scroll,selectors){
    await page.locator(scroll).scrollIntoViewIfNeeded();
    await page.evaluate(({selectors})=>{const boxes=selectors.map(id=>document.querySelector(id).getBoundingClientRect());const top=Math.min(...boxes.map(b=>b.top)),bottom=Math.max(...boxes.map(b=>b.bottom));if(bottom-top>innerHeight-12)throw Error('guide target set cannot fit viewport');window.scrollBy(0,(top+bottom-innerHeight)/2);},{selectors});
    const geometry=await page.evaluate(({selectors,viewport})=>selectors.map(id=>{
       const node=document.querySelector(id),box=node?.getBoundingClientRect();
       if(!node||!box||box.width<=0||box.height<=0||box.left<0||box.top<0||box.right>viewport.width+.5||box.bottom>viewport.height+.5)throw Error('guide current control outside viewport '+id);
       const hit=document.elementFromPoint(box.left+box.width/2,box.top+box.height/2);
       if(!hit||!(node===hit||node.contains(hit)||hit.contains(node)))throw Error('guide current control obscured '+id);
       node.style.outline='3px solid #e31b23';node.style.outlineOffset='2px';
       return {id,x:box.x,y:box.y,width:box.width,height:box.height,actualHit:true};
    }),{selectors,viewport});
    const png=await page.screenshot({animations:'disabled'});const name='current-'+scene+'-'+mode+'.png';
    assert.equal(png.readUInt32BE(16),viewport.width*dpr);assert.equal(png.readUInt32BE(20),viewport.height*dpr);
    await writeFile(output+'/'+name,png);
    await page.evaluate(selectors=>selectors.forEach(id=>{const n=document.querySelector(id);n.style.outline='';n.style.outlineOffset='';}),selectors);
    assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth+1),false);
    captures.push({name,scene,mode,viewport,dpr,dimensions:[viewport.width*dpr,viewport.height*dpr],bytes:png.length,sha256:sha(png),geometry});
   }
   assert.equal(await page.locator('#utility-panel').isVisible(),false);
   assert.equal(await page.locator('#finished-pair').isVisible(),false);
   assert.equal(await page.locator('#engine-recovery').isVisible(),false);
   assert.equal(await page.locator('#save').isDisabled(),true);
   assert.equal(await page.locator('#pdf-compare-open').isDisabled(),true);
   await capture('entry','#drop',['#drop','#storage-open','#relation-open','#settings-open','#tools-open']);
   assert.equal(await page.locator('#pdf-compare-open').isVisible(),false); // Production hides PDF controls until an actual document exists.
   await capture('reading-entry','#save',['#save','#view-translation','#view-source']);
   await page.locator('#storage-open').click();
   assert.equal(await page.locator('input[name="storage-category"]').count(),3);assert.equal(await page.locator('input[value="cache"]').isChecked(),true);
   await page.waitForFunction(()=>document.querySelector('#storage-summary')?.textContent.trim().length>0);
   await capture('storage','#storage-clear-selected',['.storage-choices','#storage-clear-selected']);
   await page.locator('#relation-open').click();
   await page.locator('#relation-search').fill('Wafer');
   await page.waitForFunction(()=>document.querySelector('.relation-row'));
   const result=page.locator('.relation-row').filter({hasText:'晶圓'}).first();assert.equal(await result.isVisible(),true);await result.click();
   assert.match(await page.locator('#relation-detail').textContent(),/Wafer.*晶圓/is);
   await capture('relations','#relation-search',['#relation-search','#relation-type']);
   await capture('relation-detail','#relation-detail',['#relation-detail']);
   await page.locator('#settings-open').click();
   assert.equal(await page.locator('#saved-results-enabled').isVisible(),true);assert.equal(await page.locator('#history-enabled').isVisible(),false);assert.equal(await page.locator('#repeat-enabled').isVisible(),false);
   await capture('settings','#saved-results-enabled',['#auto-start','#saved-results-enabled','#online-lookup-mirror']);
   assert.equal(outbound,0);assert.deepEqual(errors,[]);
   actual.push({mode,sourceOnly:true,originalLoaded:false,modelLoaded:false,translationClaimed:false,storageCategories:3,actualBuiltinRelation:true,entryControls:true,readingDisabledBeforeUpload:true,pdfPreviewHiddenBeforeUpload:true,outbound,errors:errors.length});
  }finally{await browser.close();}
 }
 const receipt={schema:'translator-current-utility-guide-source-v1',sourceCommit,sourceTree,shellSHA:sha(shell),appSHA:sha(await readFile('src/app.mjs')),actual,captures};
 await writeFile(output+'/receipt.json',JSON.stringify(receipt,null,2)+'\n');console.log(JSON.stringify({captures:captures.length,sourceCommit,shellSHA:receipt.shellSHA,actual}));
}finally{await new Promise(resolve=>server.close(resolve));}
