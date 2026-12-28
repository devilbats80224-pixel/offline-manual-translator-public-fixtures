import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {pathToFileURL} from 'node:url';
import {resolve} from 'node:path';
import {chromium} from '@playwright/test';
import {verifyCurrentUtilityGuideViewport} from './test/current-utility-guide-viewport.mjs';
const manifest=JSON.parse(await readFile('illustrated-sop/current-ui-capture.json','utf8'));
const pin=manifest.capture.sourceCommit,split=pin.slice(0,20)+'<br>'+pin.slice(20);
const before=await readFile('illustrated-sop/current-ui-before.html','utf8'),after=await readFile('illustrated-sop/current-ui.html','utf8');
assert.equal(before.split(pin).length,2);assert.equal(after,before.replace(pin,split),'only exact source provenance line-wrap changes guide content');
const browser=await chromium.launch();
try{
 const page=await browser.newPage({viewport:{width:320,height:844},deviceScaleFactor:1,isMobile:true,hasTouch:true});
 let outward=0;await page.route(/^https?:\/\//u,route=>{outward++;return route.abort();});
 await page.goto(pathToFileURL(resolve('illustrated-sop/current-ui-before.html')).href);
 const old=await page.evaluate(pin=>{
  const walker=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);let t,found;
  while(t=walker.nextNode())if(t.data.includes(pin)){if(found)throw Error('duplicate exact pin');found=t;}
  if(!found)throw Error('missing exact pin');
  const range=document.createRange(),i=found.data.indexOf(pin);range.setStart(found,i);range.setEnd(found,i+pin.length);
  const q=range.getBoundingClientRect();
  return {innerWidth,clientWidth:document.documentElement.clientWidth,width:document.documentElement.scrollWidth,pinRight:q.right,pinWidth:q.width};
 },pin);
 assert.ok(old.width>320&&old.pinRight>320,'old actual provenance reaches past the page');
 const now=await verifyCurrentUtilityGuideViewport(page,320);assert.equal(now.overflow,0);assert.equal(outward,0);
 console.log(JSON.stringify({old,now,sourcePinReconstructed:true,outward}));
 await page.close();
}finally{await browser.close();}
