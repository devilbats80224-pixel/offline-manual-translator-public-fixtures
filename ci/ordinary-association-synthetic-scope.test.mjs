import test from 'node:test';import assert from 'node:assert/strict';import {readFile} from 'node:fs/promises';
test('ordinary association synthetic selector cannot run original fixture or fetch model',async()=>{
 const w=await readFile(new URL('../.github/workflows/current-product-qa.yml',import.meta.url),'utf8');
 const a=w.indexOf('  ordinary-association-synthetic-control:'),b=w.indexOf('  kla-typed-vector-control:',a);assert.ok(a>=0&&b>a);
 const job=w.slice(a,b);assert.match(job,/github.event_name == 'workflow_dispatch' && inputs.preview_target == 'ordinary-association-synthetic-control'/u);
 assert.match(job,/ref: 397ed82aa244f57b00b475c5bc286199a2938770/u);
 assert.match(job,/test ! -d fixtures/u);assert.doesNotMatch(job,/\/fixtures\/|fetch-model\.sh|fetch-ocr\.sh/u);
 assert.match(job,/18052266948\/zip/u);assert.match(job,/--first-and-reopen-only --external-writer-negative/u);
 assert.match(job,/node test\/parallel-inference-smoke\.mjs android-chromium/u);assert.match(job,/test\/pdf-preview-session\.test\.mjs test\/adaptive-preview-source-session\.test\.mjs/u);
 for(const name of ['package','output'])assert.match(w.slice(w.indexOf('  '+name+':'),w.indexOf('  '+name+':')+450),/inputs.preview_target != 'ordinary-association-synthetic-control'/u);
});
