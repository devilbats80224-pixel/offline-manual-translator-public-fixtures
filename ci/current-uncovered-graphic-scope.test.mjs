import test from 'node:test';import assert from 'node:assert/strict';import {createHash} from 'node:crypto';
import {planSourceGraphics,observeGraphicRegions,observeGraphicGroupContextFields} from './current-product-qa-graphics.mjs';
import {currentUncoveredSelection,selectCurrentUncoveredGraphicScope} from './current-uncovered-graphic-scope.mjs';
const H=x=>createHash('sha256').update(x).digest('hex');
function fixture(){
 const ops={paintImageXObjectRepeat:4};
 const list={fnArray:[4,4],argsArray:[['tiny',4,6,Array.from({length:22},(_,i)=>[10+4*i,20]).flat()],['large',20,20,[200,80,250,80]]]};
 const p=planSourceGraphics(list,ops,{width:300,height:100,convertToViewportPoint:(x,y)=>[x,100-y]},0),frame={width:300,height:100,pixels:Buffer.alloc(90000,77)};
 const edition=H('edition'),packageSha=H('package'),run='99',attempt='1';
 const g={...p,regions:observeGraphicRegions(p,frame,null,()=>[],()=>({rows:[]})),...observeGraphicGroupContextFields(p,frame),sourceCoverageAcceptance:'unknown'};
 const receipt={schema:4,run,attempt,shard:1,manifestSha:H('manifest'),packageSha,publicCommit:'a'.repeat(40),fixtureCheckoutSHA:'b'.repeat(40),prHeadSHA:'c'.repeat(40),prBaseSHA:'d'.repeat(40),receipts:[{id:'synthetic',sourceSha:edition,packageSha,pages:1,successful:true,stage:'observed',pagesObserved:[{schema:'actual-current-page-qa-projection-v1',document:'synthetic',page:1,edition,packageSHA:packageSha,sourceNativeSHA:H('native'),sourceGeometrySHA:H('geometry'),sourceGraphicObservation:g,rows:[]}]}]};
 const scope=currentUncoveredSelection(receipt),bytes=Buffer.from(JSON.stringify(receipt));
 const plan={schema:'graphic-uncovered-current-scope-v1',acceptance:false,run,attempt,manifestSHA:receipt.manifestSha,packageSHA:packageSha,publicCommit:receipt.publicCommit,publicTree:'e'.repeat(40),fixtureCheckoutSHA:receipt.fixtureCheckoutSHA,prHeadSHA:receipt.prHeadSHA,prBaseSHA:receipt.prBaseSHA,shards:[{shard:1,receiptSHA:H(bytes),selectedCount:scope.selected.length,selectionSHA:scope.selectionSHA,pages:1}]};
 return {receipt,scope,bytes,plan,g};
}
test('current selector never targets previously completed or group-context sampled physical owner, exact receipt and route pins required',()=>{
 const x=fixture();assert.equal(x.g.sourceGroupContexts.completedMemberContexts,22);assert.equal(x.scope.selected.length,2);assert.ok(x.scope.selected.every(r=>r[6]===1));
 assert.deepEqual(selectCurrentUncoveredGraphicScope(x.plan,x.bytes,1),x.scope);
 for(const mutate of [p=>p.shards[0].receiptSHA=H('other'),p=>p.shards[0].selectionSHA=H('other'),p=>p.shards[0].selectedCount++,p=>p.prHeadSHA='f'.repeat(40)]){const p=structuredClone(x.plan);mutate(p);assert.throws(()=>selectCurrentUncoveredGraphicScope(p,x.bytes,1));}
 const q=fixture();q.g.sourceGroupContexts.groups[0].members[0].pixelBox[0]++;assert.throws(()=>currentUncoveredSelection(q.receipt));
 const absent=fixture();delete absent.g.sourceGroupContexts;assert.throws(()=>currentUncoveredSelection(absent.receipt));
});

test('diagnostic workflow binds only exact four current shard artifacts and verified five-page scope, never package, browser, model or deploy',async()=>{
 const {readFile}=await import('node:fs/promises'),bytes=await readFile(new URL('./current-uncovered-graphic-plan.json',import.meta.url)),p=JSON.parse(bytes);
 const w=await readFile(new URL('../.github/workflows/current-uncovered-graphic-source.yml',import.meta.url),'utf8');
 assert.deepEqual(p.shards.map(x=>[x.shard,x.selectedCount,x.pages]),[[1,28,1],[5,2,1],[6,7,1],[10,7,2]]);
 assert.equal(p.shards.reduce((n,x)=>n+x.selectedCount,0),44);assert.equal(p.shards.reduce((n,x)=>n+x.pages,0),5);
 assert.match(w,/shard: \[1,5,6,10\]/u);assert.ok(w.includes('UNCOVERED_PLAN_SHA: '+H(bytes)));assert.match(w,/\.workflow_run.id==\$rid and \.name==\$name and \.expired==false/u);
 assert.match(w,/python3 -B ci\/graphic-negative-artifact.py/u);assert.match(w,/git -C harness checkout --detach FETCH_HEAD/u);
 for(const name of ['current-product-qa-graphics.mjs','graphic-followup-grouping.mjs','graphic-negative-pass.mjs','private-fixture-output-observation.mjs','graphic-negative-artifact.py','current-uncovered-graphic-scope.mjs','current-uncovered-graphic-run.mjs']){
  const file=await readFile(new URL('./'+name,import.meta.url));assert.ok(w.includes('sha256sum ci/'+name)&&w.includes(H(file)));
 }
 assert.match(w,/node test\/current-uncovered-graphic-run.mjs/u);assert.match(w,/path: \$\{\{ env.UNCOVERED_OUTPUT \}\}/u);
 assert.doesNotMatch(w,/download-artifact|playwright install|npm run build|deploy:|permissions:\s*write|workflow_dispatch/u);
});
