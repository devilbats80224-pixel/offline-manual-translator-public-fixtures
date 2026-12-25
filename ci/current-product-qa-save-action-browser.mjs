// One controlled actual Chromium pointer action reproduces a synchronous Save
// handler that holds the renderer beyond the original Playwright 10s click
// completion limit. No synthetic Save click, forced click, or second attempt.
import assert from 'node:assert/strict';
import {chromium} from '@playwright/test';
import {ordinarySaveDownload} from './current-product-qa-save-action.mjs';
const edition='a'.repeat(64),terminal={edition,historySaved:true,state:'not-eligible',batch:null};
const browser=await chromium.launch({headless:true});
try{
 const page=await browser.newPage({acceptDownloads:true,viewport:{width:800,height:600}});
 await page.setContent(`<div id="progress"></div><div style="height:1200px"></div><button id="save">Save</button>`);
 await page.evaluate(terminal=>{const progress=document.getElementById('progress'),button=document.getElementById('save');progress.dataset.associationBatchTerminal=JSON.stringify(terminal);window.__actualSaveClicks=0;button.addEventListener('click',event=>{if(!event.isTrusted)throw Error('untrusted controlled click');window.__actualSaveClicks++;button.disabled=true;const end=performance.now()+11500;while(performance.now()<end){}const a=document.createElement('a');a.href=URL.createObjectURL(new Blob(['controlled fixture download']));a.download='controlled-save.txt';a.click();});},terminal);
 const logs=[];const download=await ordinarySaveDownload(page,x=>logs.push(x),null,{edition,terminal});
 try{const stream=await download.createReadStream();let text='';for await(const chunk of stream)text+=chunk.toString();assert.equal(text,'controlled fixture download');}finally{await download.delete();}
 assert.equal(await page.evaluate(()=>window.__actualSaveClicks),1);
 assert.ok(logs.some(x=>x.phase==='trusted-click-download-confirmed'&&x.trustedClickCount===1&&x.downloadReceived===true),'actual Chromium timeout-after-trusted-click path must execute');
 console.log(JSON.stringify({actualTrustedClicks:1,actualDownload:true,pointerCompletionTimeoutRecovered:true,repeatedAction:false}));
}finally{await browser.close();}
