import assert from 'node:assert/strict';import {test} from 'node:test';import {readFileSync} from 'node:fs';import {validateHeldSelection} from './private-fixture-selection.mjs';
const root=process.env.PRIVATE_FIXTURE_ROOT??new URL('../',import.meta.url).pathname;
const registry=JSON.parse(readFileSync(new URL('./public-51-source-pins.json',import.meta.url))).rows;
const selection=JSON.parse(readFileSync(root+'/ci/output-selection.json'));const proof=JSON.parse(readFileSync(root+'/ci/prior-served-output-proof.json'));
test('exact original eight receipt hashes and disjoint held-only selection no prior36 retranslation',()=>{
 const p=validateHeldSelection(registry,selection,proof,selection.packageSha);
 assert.equal(p.previousObserved,36);assert.equal(p.previousObservedPages,274);assert.equal(p.selected.length,15);assert.equal(p.selected.reduce((n,r)=>n+r.pages,0),110);
 assert.throws(()=>validateHeldSelection(registry,{...selection,ids:[...selection.ids,p.untouched[0]]},proof,selection.packageSha));
 const tampered=structuredClone(proof);tampered.receipts[0].rawReceipt+=' ';assert.throws(()=>validateHeldSelection(registry,selection,tampered,selection.packageSha));
});
