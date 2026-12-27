import test from 'node:test';
import assert from 'node:assert/strict';
import {fixedPreviewRows,SHARDS,CORNELL_TEL_PREVIEW_TARGET,TEL_PREVIEW_TARGET} from './current-product-qa-shards.mjs';
import {readFileSync} from 'node:fs';
const workflow=readFileSync(new URL('../.github/workflows/current-product-qa.yml',import.meta.url),'utf8');
test('manual Preview dispatch cannot skip mandatory ordinary PR Save/reopen or reuse its aggregate',()=>{
 assert.match(workflow,/workflow_dispatch:\s+inputs:\s+preview_only:[\s\S]*?type: boolean\s+default: false/u);
 assert.match(workflow,/Actual fixed originals and independent output observation\s+if: inputs.preview_only != true/u);
 assert.match(workflow,/Controlled actual one-use Save pointer completion regression\s+if: matrix.shard == 0 && inputs.preview_only != true/u);
 assert.match(workflow,/Strict all51 source\/target\/output QA completeness[\s\S]*?if: always\(\) && inputs.preview_only != true && needs.package.result == 'success'/u);
 assert.match(workflow,/preview-observation:[\s\S]*?if: always\(\) && inputs.preview_only == true/u);
 assert.match(workflow,/sparse-checkout:\s+\|\s+\/ci\/\s+\/manifest\.json\s+\/\.github\/workflows\/current-product-qa\.yml/u);
 assert.match(workflow,/permissions:\s+contents: read/u);assert.doesNotMatch(workflow,/id-token: write/u);
});
test('same single package and exact source partition for both independent modes, separately named receipts',()=>{
 assert.equal((workflow.match(/name: current-product-qa-package\b/gu)??[]).length,2,'literal default one upload and download');
 assert.equal((workflow.match(/name: current-product-preview-package\b/gu)??[]).length,2,'literal opt-in one upload and download');
 assert.match(workflow,/if: inputs.preview_only != true\s+with:\s+name: current-product-qa-package/u);
 assert.match(workflow,/if: inputs.preview_only == true\s+with:\s+name: current-product-preview-package/u);
 assert.match(workflow,/max-parallel: 6/u);
 assert.match(workflow,/shard: \[0,1,2,3,4,5,6,7,8,9,10,11\]/u);
 const prefix="exclude: ${{ fromJSON(inputs.preview_only && inputs.preview_target == 'foamtec-10-p5' && '";assert.ok(workflow.includes(prefix));const exclude=workflow.split(prefix)[1].split("' || inputs.preview_only")[0];
 assert.deepEqual(JSON.parse(exclude).map(r=>r.shard),[0,2,3,4,5,6,7,8,9,10,11]);
 assert.match(workflow,/both\) modes="ordinary sop";;/u);
 assert.match(workflow,/PUBLIC_BATCH_PREVIEW_ONLY=1 PUBLIC_BATCH_PREVIEW_MODE="\$mode"/u);
 assert.match(workflow,/name: current-product-preview-ordinary-/u);assert.match(workflow,/name: current-product-preview-sop-/u);
 assert.match(workflow,/for\(const row of selected\)console\.log\("\/fixtures\/"\+row\.id\+"\.pdf"\)/u);
 assert.match(workflow,/if\(JSON.stringify\(want\)!==JSON.stringify\(got\)\)throw Error\("preview shard source partition"\)/u);
});

test('opt-in producer checks only the exact existing 13 mandatory source PDFs, targeted output remains one original',()=>{
 const producer=workflow.slice(workflow.indexOf('  package:'),workflow.indexOf('  output:'));
 const selected=[...producer.matchAll(/^\s+\/fixtures\/([a-z0-9-]+\.pdf)$/gmu)].map(m=>m[1]);
 assert.deepEqual(selected,["amat-p5000-rit-teos.pdf","foamtec-03.pdf","foamtec-22.pdf","foamtec-23.pdf","foamtec-26.pdf","foamtec-27.pdf","foamtec-28.pdf","foamtec-29.pdf","foamtec-31.pdf","foamtec-32.pdf","foamtec-34.pdf","foamtec-35.pdf","tel-rie-pc.pdf"]);
 assert.match(producer,/mandatory source fixture partition/u);assert.match(workflow,/fixedPreviewRows\(m,n,process.env.PUBLIC_BATCH_PREVIEW_TARGET\)/u);
});

test('manual prior artifact replay has one scoped read job, no rebuild/default gate bypass',()=>{
 const start=workflow.indexOf('  preview-replay:');assert.ok(start>0);const replay=workflow.slice(start);
 assert.match(replay,/if: inputs.preview_target == 'foamtec-10-p5-proof-observe'/u);
 assert.match(replay,/permissions:\s+contents: read\s+actions: read/u);
 assert.equal((workflow.match(/actions: read/gu)??[]).length,1);
 assert.doesNotMatch(replay,/npm run build|fetch-model|node test\/current-product-qa-run\.mjs/u);
 assert.match(replay,/\/fixtures\/foamtec-10\.pdf/u);
 assert.match(replay,/node test\/current-product-qa-preview-replay\.mjs/u);assert.match(replay,/PUBLIC_BATCH_PREVIEW_OBSERVE_ONLY: '1'/u);
 assert.match(replay,/node test\/current-product-qa-preview-target\.mjs/u);
 assert.match(workflow,/package:\s+if: inputs.preview_target != 'foamtec-10-p5-proof-observe'/u);
});

test('new-build extended host specimen and terminal observation are explicit and cannot count as ordinary strict target',()=>{
 assert.match(workflow,/preview_observe_terminal:[\s\S]*?type: boolean\s+default: false/u);
 assert.match(workflow,/Actual pinned PDF\.js default versus alpha-backed source context specimen[\s\S]*?if: inputs.preview_only == true && inputs.preview_target == 'foamtec-10-p5' && inputs.preview_observe_terminal == true/u);
 assert.match(workflow,/PUBLIC_BATCH_PREVIEW_BUILD_OBSERVE_ONLY: \$/u);
 assert.match(workflow,/inputs.preview_observe_terminal != true && steps.targeted.outputs.targeted_receipt_ready/u);
 assert.match(workflow,/name: current-product-preview-build-observe-foamtec-10-p5/u);assert.match(workflow,/Actual pinned PDF\.js default versus alpha-backed source context specimen[\s\S]*?continue-on-error: true/u);
});

test('Cornell target exact existing shard/source, distinct artifact, no full census',()=>{
 const m=JSON.parse(readFileSync(new URL('../manifest.json',import.meta.url),'utf8')),target='cornell-stepper-reviewed';
 assert.deepEqual(fixedPreviewRows(m,4,target).map(x=>[x.id,x.pages]),[['asml-cornell-stepper-training',14]]);
 for(let s=0;s<SHARDS;s++)if(s!==4)assert.throws(()=>fixedPreviewRows(m,s,target));
 assert.throws(()=>fixedPreviewRows({...m,rows:m.rows.map(r=>r.id==='asml-cornell-stepper-training'?{...r,sha256:'a'.repeat(64)}:r)},4,target));
 assert.match(workflow,/name: current-product-preview-target-cornell-stepper-reviewed/u);
 const preview=workflow.slice(workflow.indexOf('  preview-observation:'),workflow.indexOf('  preview-replay:'));
 assert.match(preview,/inputs.preview_target == 'fixed51'/u);
});

test('combined Cornell/TEL target admits only exact separately pinned originals in shards4 and5',()=>{
 const m=JSON.parse(readFileSync(new URL('../manifest.json',import.meta.url),'utf8')),t=CORNELL_TEL_PREVIEW_TARGET;
 assert.deepEqual(fixedPreviewRows(m,4,t).map(x=>[x.id,x.pages]),[['asml-cornell-stepper-training',14]]);
 assert.deepEqual(fixedPreviewRows(m,5,t).map(x=>[x.id,x.pages]),[['tel-oxs-appnote',7]]);
 for(let s=0;s<SHARDS;s++)if(s!==4&&s!==5)assert.throws(()=>fixedPreviewRows(m,s,t));
 assert.throws(()=>fixedPreviewRows({...m,rows:m.rows.map(r=>r.id==='tel-oxs-appnote'?{...r,sha256:'b'.repeat(64)}:r)},5,t));
 assert.match(workflow,/name: current-product-preview-target-cornell-tel-reviewed-/u);
});

test('TEL-only exact original target uses shard5 and preserves ordinary-only opt-in, no Cornell copy',()=>{
 const m=JSON.parse(readFileSync(new URL('../manifest.json',import.meta.url),'utf8'));
 assert.deepEqual(fixedPreviewRows(m,5,TEL_PREVIEW_TARGET).map(x=>[x.id,x.pages]),[['tel-oxs-appnote',7]]);
 for(let s=0;s<SHARDS;s++)if(s!==5)assert.throws(()=>fixedPreviewRows(m,s,TEL_PREVIEW_TARGET));
 assert.throws(()=>fixedPreviewRows({...m,rows:m.rows.map(r=>r.id==='tel-oxs-appnote'?{...r,sha256:'a'.repeat(64)}:r)},5,TEL_PREVIEW_TARGET));
 assert.match(workflow,/cornell-stepper-reviewed\|cornell-tel-reviewed\|tel-current-main-reviewed/);
 assert.match(workflow,/name: current-product-preview-target-tel-current-main-reviewed/);
 assert.match(workflow,/name: Exact current TEL owner source-only followup/);
});
test('Fo28 source-only selector preserves default package and output; no Preview, Save, or general source admission',()=>{
 const source=workflow.slice(workflow.indexOf('  fo28-joined-source:'));
 assert.match(source,/if: inputs.preview_target == 'foamtec-28-joined-source'/u);
 assert.equal((workflow.match(/if: inputs.preview_target != 'foamtec-10-p5-proof-observe' && inputs.preview_target != 'foamtec-28-joined-source'/gu)??[]).length,2);
 assert.match(source,/test "\$PUBLIC_BATCH_PREVIEW_ONLY" = 1/u);
 assert.match(source,/test "\$PUBLIC_BATCH_PREVIEW_TARGET" = foamtec-28-joined-source/u);
 assert.match(source,/test "\$MODE" = ordinary/u);
 assert.match(source,/test "\$OBSERVE_TERMINAL" = false/u);
 assert.match(source,/bash ci\/current-product-qa-bootstrap\.sh/u);
 assert.match(source,/npm ci --ignore-scripts --no-audit --no-fund/u);
 assert.deepEqual(source.match(/\/fixtures\/[^\n]+/gu),['/fixtures/foamtec-28.pdf']);
 assert.doesNotMatch(source,/npm run build|playwright|download-artifact|Save pointer|id-token: write/u);
});
