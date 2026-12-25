import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {ordinarySaveDownload} from './current-product-qa-save-action.mjs';
const timeout=message=>Object.assign(new Error(message),{name:'TimeoutError'});
function mockPage(click,download){const calls=[];return {calls,page:{waitForEvent(name,options){calls.push(['download',name,options]);return download();},locator(selector){assert.equal(selector,'#save');return {click(options){calls.push(['click',selector,options]);return click();}}}}};}
test('one actual Save pointer action and download waiter preserve both original bounds',async()=>{
 const f={path:()=>null};const {page,calls}=mockPage(async()=>{},async()=>f);const logs=[];
 assert.equal(await ordinarySaveDownload(page,x=>logs.push(x)),f);
 assert.deepEqual(calls,[['download','download',{timeout:60000}],['click','#save',{timeout:10000}]]);assert.deepEqual(logs,[]);
 const harness=readFileSync(new URL('./current-product-qa-run.mjs',import.meta.url),'utf8');
 assert.match(harness,/stage='ordinary-save';const download=await ordinarySaveDownload\(page,/u);
 assert.match(harness,/await readFile\(await download.path\(\)\)/u);
});
test('real click timeout produces bounded actionability classification without raw DOM/error disclosure',async()=>{
 for(const [message,reason] of [['element is not stable','not-stable'],['element is not visible','not-visible'],['element is not enabled','not-enabled'],['private DOM sample intercepts pointer events','pointer-intercepted'],['element was detached','detached'],['element is outside of the viewport','outside-viewport'],['unknown private message','click-timeout-unclassified']]){
  const failure=timeout(message),logs=[];const {page,calls}=mockPage(async()=>{throw failure;},()=>new Promise(()=>{}));
  await assert.rejects(ordinarySaveDownload(page,x=>logs.push(x)),e=>e===failure);
  assert.deepEqual(logs,[{phase:'button-click',reason,clicked:false,downloadReceived:false}]);assert.equal(calls.length,2);
  assert.equal(JSON.stringify(logs).includes('private'),false);
 }
});
test('successful click but absent download is distinct; no fallback and observer failure preserves original error',async()=>{
 const failure=timeout('raw private event data'),logs=[];const {page,calls}=mockPage(async()=>{},()=>new Promise((_resolve,reject)=>setTimeout(()=>reject(failure),0)));
 await assert.rejects(ordinarySaveDownload(page,x=>{logs.push(x);throw Error('observer failed');}),e=>e===failure);
 assert.deepEqual(logs,[{phase:'download-event',reason:'download-event-timeout',clicked:true,downloadReceived:false}]);assert.equal(calls.length,2);
});

test('malformed error diagnostics cannot replace the actual failed action',async()=>{
 const failure=Object.defineProperty(new Error('held'),'message',{get(){throw Error('getter');}}),logs=[];failure.name='TimeoutError';
 const {page}=mockPage(async()=>{throw failure;},()=>new Promise(()=>{}));
 try{await ordinarySaveDownload(page,x=>logs.push(x));assert.fail('expected failure');}catch(error){assert.equal(error,failure);}
 assert.deepEqual(logs,[{phase:'button-click',reason:'action-refused',clicked:false,downloadReceived:false}]);
});
