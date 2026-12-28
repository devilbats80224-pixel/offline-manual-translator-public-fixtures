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
 assert.equal((workflow.match(/name: current-product-preview-package\b/gu)??[]).length,3,'one opt-in producer and two exact disjoint targeted package readers');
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
 const start=workflow.indexOf('  preview-replay:');assert.ok(start>0);const replay=workflow.slice(start,workflow.indexOf('  tel-normal-replay:'));
 assert.match(replay,/if: inputs.preview_target == 'foamtec-10-p5-proof-observe'/u);
 assert.match(replay,/permissions:\s+contents: read\s+actions: read/u);
 assert.equal((replay.match(/actions: read/gu)??[]).length,1);
 const readJobs=[...workflow.matchAll(/^  ([a-z][a-z0-9-]+):\n([\s\S]*?)(?=^  [a-z][a-z0-9-]+:\n|(?![\s\S]))/gmu)].filter(m=>/actions: read/u.test(m[2]));
 assert.deepEqual(readJobs.map(m=>m[1]),['native-authored-prose-code','novel-wsu-cee200-current','cornell-current-page1-replay','cornell-held-five-replay','readiness-held25-replay','decode-held17-replay','fo15-decode-replay','remaining70-replay','mit-decode-replay','preview-replay','tel-normal-replay','tel-direct-setup-replay']);
 assert.equal((workflow.match(/actions: read/gu)??[]).length,12);for(const m of readJobs){assert.equal((m[2].match(/actions: read/gu)??[]).length,1);assert.match(m[2],/permissions:\s+contents: read\s+actions: read/u);}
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

test('closed TEL direct page2 specimen reuses only the exact TEL source and skips full OCR/Preview/Save',()=>{
 assert.match(workflow,/options: \[fixed51,[^\n]+tel-current-page2-direct, tel-current-page2-direct-save, tel-current-page2-normal-ui, tel-current-page2-direct-save-replay, tel-current-reviewed-six-pages-with-selected-save, tel-current-reviewed-held-five-with-selected-save(?:, [^\n]*)?\]/u);
 assert.match(workflow,/\(inputs\.preview_target == 'tel-current-main-reviewed' \|\| \(inputs\.preview_target == 'tel-current-page2-direct' \|\| inputs\.preview_target == 'tel-current-page2-direct-save' \|\| inputs\.preview_target == 'tel-current-page2-normal-ui' \|\| inputs\.preview_target == 'tel-current-page2-direct-save-replay' \|\| inputs\.preview_target == 'tel-current-reviewed-six-pages-with-selected-save' \|\| inputs\.preview_target == 'tel-current-reviewed-held-five-with-selected-save' \|\| inputs\.preview_target == 'tel-current-reviewed-page5-and-normal-ui' \|\| inputs\.preview_target == 'tel-current-normal-ui-fresh'\)\) && 'tel-current-main-reviewed'/u);
 assert.match(workflow,/Actual fixed originals Preview only \(independent observation\)[\s\S]*?inputs\.preview_target != 'tel-current-page2-direct'/u);
 assert.match(workflow,/Actual exact TEL page2 direct Canvas selected owners[\s\S]*?matrix\.shard == 5[\s\S]*?node test\/native-reviewed-damaged-direct-browser\.mjs/u);
 assert.match(workflow,/name: current-product-tel-direct-page2-proof/u);
 assert.match(workflow,/TEL_DIRECT_PROOF_PATH="\$RUNNER_TEMP\/tel-direct-page2-proof\.json"/u);
 assert.match(workflow,/cornell-stepper-reviewed\|cornell-tel-reviewed\|tel-current-main-reviewed\|tel-current-page2-direct\|tel-current-page2-direct-save\|tel-current-reviewed-six-pages-with-selected-save\|tel-current-reviewed-held-five-with-selected-save\|tel-current-reviewed-page5-and-normal-ui\|tel-current-normal-ui-fresh\) test/u);
});

test('isolated same-layout Save specimen is explicit, exact TEL shard only, default Preview stays no Save',()=>{
 assert.match(workflow,/options: \[fixed51,[^\n]+tel-current-page2-direct-save, tel-current-page2-normal-ui, tel-current-page2-direct-save-replay, tel-current-reviewed-six-pages-with-selected-save, tel-current-reviewed-held-five-with-selected-save(?:, [^\n]*)?\]/u);
 assert.match(workflow,/inputs\.preview_target != 'tel-current-page2-direct' && inputs\.preview_target != 'tel-current-page2-direct-save'/u);
 assert.match(workflow,/if test "\$\{\{ inputs\.preview_target \}\}" = tel-current-page2-direct-save; then export TEL_DIRECT_SAVE_PROOF=1; fi/u);
 assert.match(workflow,/inputs\.preview_target == 'tel-current-page2-direct-save' && matrix\.shard == 5 && steps\.tel_direct\.outputs\.ready == 'true'\s+with:\s+name: current-product-tel-direct-page2-save-proof/u);
 assert.doesNotMatch(workflow,/TEL_DIRECT_SAVE_PROOF:[^\n]+true/u);
});

test('TEL ordinary selected normal UI reuses exact prior package, excludes all producer/shard work and requires same source',()=>{
 assert.match(workflow,/package:\s+if: inputs.preview_target != 'foamtec-10-p5-proof-observe' && inputs.preview_target != 'tel-current-page2-normal-ui'/u);
 const normal=workflow.slice(workflow.indexOf('  tel-normal-replay:'),workflow.indexOf('  tel-direct-setup-replay:'));assert.match(normal,/PUBLIC_BATCH_SHARD: '5'/u);assert.match(normal,/\/fixtures\/tel-oxs-appnote.pdf/u);assert.match(normal,/node test\/current-product-qa-preview-replay.mjs/u);assert.match(normal,/node test\/current-product-qa-tel-normal-page2.mjs/u);assert.doesNotMatch(normal,/npm run build|id-token: write|full51/u);
});

test('exact prior synthetic setup correction is separate closed no-build p2 actual Save replay',()=>{
 const replay=workflow.slice(workflow.indexOf('  tel-direct-setup-replay:'),workflow.indexOf('  tel-body-first-normal:'));assert.match(replay,/if: inputs.preview_target == 'tel-current-page2-direct-save-replay'/u);assert.match(replay,/PUBLIC_BATCH_SHARD: '5'/u);assert.match(replay,/permissions:\s+contents: read\s+actions: read/u);assert.match(replay,/node test\/current-product-qa-tel-direct-setup-replay.mjs/u);assert.match(replay,/TEL_DIRECT_SAVE_PROOF=1 TEL_DIRECT_PROOF_PATH=/u);assert.doesNotMatch(replay,/npm run build|id-token: write/u);
});

test('one exact same package serves six direct reviewed pages and independent normal body-first job, selected p2 Save only',()=>{
 assert.match(workflow,/if: inputs.preview_only == true && inputs.preview_target == 'tel-current-reviewed-six-pages-with-selected-save' && matrix.shard == 5/u);assert.match(workflow,/TEL_DIRECT_MULTI_PREVIEW=1 TEL_DIRECT_SAVE_PROOF=1 TEL_DIRECT_MULTI_SELECTED_SAVE=1/u);
 const normal=workflow.slice(workflow.indexOf('  tel-body-first-normal:'),workflow.indexOf('  reviewed-original-resource-ir-code:'));assert.match(normal,/needs: package/u);assert.match(normal,/PUBLIC_BATCH_PACKAGE_SHA: \$\{\{ needs.package.outputs.package_sha \}\}/u);assert.match(normal,/name: current-product-preview-package/u);assert.match(normal,/node test\/current-product-qa-tel-normal-page2.mjs/u);assert.doesNotMatch(normal,/npm run build|TEL_DIRECT_SAVE_PROOF|id-token: write/u);
});
test('held-five exact direct scope uses distinct receipt and same normal UI package without changing existing six target',()=>{
 const target='tel-current-reviewed-held-five-with-selected-save';
 assert.match(workflow,/options: \[[^\n]*tel-current-reviewed-held-five-with-selected-save(?:, [^\n]*)?\]/u);
 assert.ok(workflow.includes("inputs.preview_target == '"+target+"' && matrix.shard == 5"));
 const start=workflow.indexOf('      - name: Actual five still-held TEL pages'),end=workflow.indexOf('      - name: Exact current TEL owner source-only followup',start),held=workflow.slice(start,end);
 assert.match(held,/TEL_DIRECT_HELD_FIVE=1 TEL_DIRECT_MULTI_PREVIEW=1 TEL_DIRECT_SAVE_PROOF=1 TEL_DIRECT_MULTI_SELECTED_SAVE=1/u);
 assert.match(held,/name: current-product-tel-reviewed-held-five-proof/u);
 assert.match(workflow,/name: current-product-tel-reviewed-six-pages-proof/u);
 const normal=workflow.slice(workflow.indexOf('  tel-body-first-normal:'),workflow.indexOf('  reviewed-original-resource-ir-code:'));
 assert.ok(normal.includes(target));assert.match(normal,/needs: package/u);assert.match(normal,/name: current-product-preview-package/u);
});

test('new exact page5-only Preview and normal UI share one producer; no previous direct pages or Save',()=>{
 const target='tel-current-reviewed-page5-and-normal-ui';
 assert.ok(workflow.includes('tel-current-reviewed-page5-and-normal-ui, tel-current-normal-ui-fresh]'));
 assert.ok(workflow.includes("inputs.preview_target == '"+target+"' && matrix.shard == 5"));
 const start=workflow.indexOf('      - name: Actual still-held TEL page 5 only'),end=workflow.indexOf('      - name: Exact current TEL owner source-only followup',start),block=workflow.slice(start,end);
 assert.match(block,/TEL_DIRECT_PAGE5_ONLY=1 TEL_DIRECT_MULTI_PREVIEW=1 TEL_DIRECT_SAVE_PROOF=0/u);
 assert.doesNotMatch(block,/TEL_DIRECT_HELD_FIVE|TEL_DIRECT_MULTI_SELECTED_SAVE|TEL_DIRECT_SAVE_PROOF=1/u);
 assert.match(block,/name: current-product-tel-reviewed-page5-only-proof/u);
 assert.match(workflow,/inputs.preview_target != 'tel-current-reviewed-page5-and-normal-ui'/u);
 const normal=workflow.slice(workflow.indexOf('  tel-body-first-normal:'),workflow.indexOf('  reviewed-original-resource-ir-code:'));assert.ok(normal.includes(target));
 assert.match(normal,/needs: package/u);assert.match(normal,/name: current-product-preview-package/u);
});

test('fresh normal-only current package invokes no direct shard or Save',()=>{
 const target='tel-current-normal-ui-fresh';
 assert.ok(workflow.includes('tel-current-normal-ui-fresh]'));
 const producer=workflow.slice(workflow.indexOf('  package:'),workflow.indexOf('  output:'));
 const output=workflow.slice(workflow.indexOf('  output:'),workflow.indexOf('    name:',workflow.indexOf('  output:')));
 const normal=workflow.slice(workflow.indexOf('  tel-body-first-normal:'),workflow.indexOf('  reviewed-original-resource-ir-code:'));
 assert.ok(producer.includes(target));assert.ok(output.includes("inputs.preview_target != '"+target+"'"));
 assert.ok(normal.includes("inputs.preview_target == '"+target+"'"));assert.match(normal,/needs: package/u);assert.match(normal,/current-product-preview-package/u);assert.doesNotMatch(normal,/TEL_DIRECT_SAVE_PROOF|npm run build/u);
});

test('closed missed71 source list and sole MIT diagnostic no build or pure full51',()=>{
 const m=JSON.parse(readFileSync(new URL('../manifest.json',import.meta.url),'utf8')),miss='fixed51-missed71',diag='mit-lam-page1-decode-diagnostic';
 const selected=[4,5,7].flatMap(s=>fixedPreviewRows(m,s,miss));assert.equal(selected.length,10);assert.equal(selected.reduce((n,r)=>n+r.pages,0),71);
 assert.deepEqual(fixedPreviewRows(m,7,diag).map(r=>r.id),['mit-lam-rainbow']);
 for(let s=0;s<SHARDS;s++){if(![4,5,7].includes(s))assert.throws(()=>fixedPreviewRows(m,s,miss));if(s!==7)assert.throws(()=>fixedPreviewRows(m,s,diag));}
 assert.throws(()=>fixedPreviewRows({...m,rows:m.rows.map(r=>r.id==='mit-lam-rainbow'?{...r,sha256:'a'.repeat(64)}:r)},7,diag));
 const block=workflow.slice(workflow.indexOf('  mit-decode-replay:'),workflow.indexOf('  preview-replay:'));assert.match(block,/PUBLIC_BATCH_SHARD: '7'/u);assert.match(block,/fixtures\/mit-lam-rainbow.pdf/u);assert.match(block,/PREVIEW_MODE" = ordinary/u);assert.match(block,/node test\/current-product-qa-preview-replay.mjs/u);assert.match(block,/node test\/current-product-qa-run.mjs/u);assert.doesNotMatch(block,/npm run build|fetch-model|TEL_DIRECT_SAVE/u);
 for(const key of ['  package:','  output:'])assert.match(workflow.slice(workflow.indexOf(key),workflow.indexOf(key)+500),/preview_target != 'mit-lam-page1-decode-diagnostic'/u);
});

test('remaining70 replay closes actual three shards, exact ten source editions, excludes previously seen MIT p1',async()=>{
 const {fixedRemainingPreviewPages,FIXED_REMAINING_TARGET}=await import('./current-product-qa-shards.mjs'),m=JSON.parse(readFileSync(new URL('../manifest.json',import.meta.url),'utf8'));
 let total=0;for(const shard of [4,5,7])for(const row of fixedPreviewRows(m,shard,FIXED_REMAINING_TARGET)){const pages=fixedRemainingPreviewPages(m,shard,row);total+=pages.length;if(row.id==='mit-lam-rainbow')assert.deepEqual(pages,[2]);else assert.deepEqual(pages,Array.from({length:row.pages},(_,i)=>i+1));assert.throws(()=>fixedRemainingPreviewPages(m,shard,{...row}));}assert.equal(total,70);
 const b=workflow.slice(workflow.indexOf('  remaining70-replay:'),workflow.indexOf('  mit-decode-replay:'));assert.match(b,/shard: \[4,5,7\]/u);assert.match(b,/PREVIEW_MODE" = ordinary/u);assert.match(b,/node test\/current-product-qa-preview-replay.mjs/u);assert.match(b,/node test\/current-product-qa-run.mjs/u);assert.doesNotMatch(b,/npm run build|fetch-model|TEL_DIRECT_SAVE/u);
 for(const key of ['  package:','  output:'])assert.match(workflow.slice(workflow.indexOf(key),workflow.indexOf(key)+600),/preview_target != 'fixed51-remaining70'/u);
});

test('remaining retry never samples an automatically mounted nonrequested first page',()=>{
 const runner=readFileSync(new URL('./current-product-qa-run.mjs',import.meta.url),'utf8');
 assert.match(runner,/const passiveRequested=decodeDiagnostic\?progressiveStage\?\.page===1:decodeHeldRetry\?fixedDecodeHeldPreviewPages\(manifest,shard,row,decodeDoc\).includes\(progressiveStage\?\.page\):!remainingRetry\|\|fixedRemainingPreviewPages\(manifest,shard,row\).includes\(progressiveStage\?\.page\)/u);
 for(const suffix of ['provisionalEligible','bodyOnlyEligible','eligible'])assert.ok(new RegExp('if\\(passiveRequested&&(?:!ready&&)?progressiveStage\\?\\.'+suffix).test(runner));
});

test('Fo15 one page decoder diagnostic uses only original failed shard4 same package, no full run',()=>{
 const m=JSON.parse(readFileSync(new URL('../manifest.json',import.meta.url),'utf8')),diag='foamtec-15-page1-decode-diagnostic';assert.deepEqual(fixedPreviewRows(m,4,diag).map(r=>r.id),['foamtec-15']);for(let shard=0;shard<SHARDS;shard++)if(shard!==4)assert.throws(()=>fixedPreviewRows(m,shard,diag));
 const block=workflow.slice(workflow.indexOf('  fo15-decode-replay:'),workflow.indexOf('  remaining70-replay:'));assert.match(block,/PUBLIC_BATCH_SHARD: '4'/u);assert.match(block,/fixtures\/foamtec-15.pdf/u);assert.match(block,/PREVIEW_MODE" = ordinary/u);assert.match(block,/node test\/current-product-qa-preview-replay.mjs/u);assert.doesNotMatch(block,/npm run build|fetch-model|TEL_DIRECT_SAVE/u);
 for(const k of ['  package:','  output:'])assert.match(workflow.slice(workflow.indexOf(k),workflow.indexOf(k)+700),/preview_target != 'foamtec-15-page1-decode-diagnostic'/u);
});

test('both one-page diagnostics reject passive sampling of any other mounted page',()=>{
 const runner=readFileSync(new URL('./current-product-qa-run.mjs',import.meta.url),'utf8'),line=runner.match(/const passiveRequested=(.*);/u)[1];
 const allowed=new Function('decodeDiagnostic','remainingRetry','fixedRemainingPreviewPages','manifest','shard','row','progressiveStage','return '+line);
 for(const p of [undefined,2,3,4])assert.equal(allowed(true,false,()=>{throw Error('wrong scope');},null,4,null,p===undefined?null:{page:p}),false);
 assert.equal(allowed(true,false,()=>{throw Error('wrong scope');},null,4,null,{page:1}),true);
});

test('fresh exact decode-held workers select 17 pages only, prior Fo15p1 never sampled',async()=>{
 const {DECODE_HELD_DOCS,DECODE_HELD_TARGET,fixedDecodeHeldPreviewPages}=await import('./current-product-qa-shards.mjs'),m=JSON.parse(readFileSync(new URL('../manifest.json',import.meta.url),'utf8'));let n=0;
 assert.deepEqual(DECODE_HELD_DOCS,['yale-kla-p7','foamtec-06','foamtec-15']);for(const doc of DECODE_HELD_DOCS){const rows=fixedPreviewRows(m,4,DECODE_HELD_TARGET,doc);assert.equal(rows.length,1);const pages=fixedDecodeHeldPreviewPages(m,4,rows[0],doc);n+=pages.length;if(doc==='foamtec-15')assert.deepEqual(pages,[2,3,4]);assert.throws(()=>fixedPreviewRows(m,7,DECODE_HELD_TARGET,doc));}
 assert.equal(n,17);assert.throws(()=>fixedPreviewRows(m,4,DECODE_HELD_TARGET,'asml-cornell-stepper-training'));assert.throws(()=>fixedPreviewRows(m,4,DECODE_HELD_TARGET));
 const runner=readFileSync(new URL('./current-product-qa-run.mjs',import.meta.url),'utf8'),line=runner.match(/const passiveRequested=(.*);/u)[1],allowed=new Function('decodeDiagnostic','remainingRetry','decodeHeldRetry','fixedDecodeHeldPreviewPages','fixedRemainingPreviewPages','manifest','shard','row','decodeDoc','progressiveStage','return '+line),row=fixedPreviewRows(m,4,DECODE_HELD_TARGET,'foamtec-15')[0];assert.equal(allowed(false,false,true,fixedDecodeHeldPreviewPages,null,m,4,row,row.id,{page:1}),false);assert.equal(allowed(false,false,true,fixedDecodeHeldPreviewPages,null,m,4,row,row.id,{page:2}),true);
 const block=workflow.slice(workflow.indexOf('  decode-held17-replay:'),workflow.indexOf('  fo15-decode-replay:'));assert.match(block,/doc: \[yale-kla-p7, foamtec-06, foamtec-15\]/u);assert.match(block,/PUBLIC_BATCH_DECODE_DOC: \$\{\{ matrix.doc \}\}/u);assert.match(block,/PREVIEW_MODE" = ordinary/u);assert.match(block,/node test\/current-product-qa-preview-replay.mjs/u);assert.doesNotMatch(block,/npm run build|fetch-model|TEL_DIRECT_SAVE/u);
 for(const k of ['  package:','  output:'])assert.match(workflow.slice(workflow.indexOf(k),workflow.indexOf(k)+900),/preview_target != 'fixed51-decode-held17'/u);
});

test('remaining readiness route isolates exact Cornell and RIT originals, no product build or Save',()=>{
 const m=JSON.parse(readFileSync(new URL('../manifest.json',import.meta.url),'utf8')),target='fixed51-readiness-held25';
 assert.deepEqual(fixedPreviewRows(m,4,target).map(x=>[x.id,x.pages]),[['asml-cornell-stepper-training',14]]);
 assert.deepEqual(fixedPreviewRows(m,7,target).map(x=>[x.id,x.pages]),[['rit-asml',11]]);
 for(let i=0;i<SHARDS;i++)if(i!==4&&i!==7)assert.throws(()=>fixedPreviewRows(m,i,target));
 const block=workflow.slice(workflow.indexOf('  readiness-held25-replay:'),workflow.indexOf('  decode-held17-replay:'));
 assert.match(block,/shard: \[4, 7\]/u);assert.match(block,/max-parallel: 2/u);assert.match(block,/PUBLIC_BATCH_READINESS_HELD_REPLAY: '1'/u);
 assert.doesNotMatch(block,/npm run build|id-token: write|full51.*Save/u);
 for(const k of ['  package:','  output:'])assert.match(workflow.slice(workflow.indexOf(k),workflow.indexOf(k)+1000),/preview_target != 'fixed51-readiness-held25'/u);
 const runner=readFileSync(new URL('../ci/current-product-qa-run.mjs',import.meta.url),'utf8'),branch=runner.slice(runner.indexOf('   if(readinessRetry){'),runner.indexOf("   stage='reading-ready';"));
 assert.match(branch,/sameReadinessPage\(currentBefore,after,p\)/u);assert.match(branch,/readinessPassPages\(readinessPages,completed,attempted,1\)/u);assert.match(branch,/readinessPassPages\(readinessPages,completed,attempted,2\)/u);assert.match(branch,/stage='preview-observed'/u);
});

test('Cornell actual missing five only, previous full p3–11 are not selected or independently inspected',async()=>{
 const {CORNELL_HELD_FIVE_TARGET,fixedReadinessPreviewPages}=await import('./current-product-qa-shards.mjs'),m=JSON.parse(readFileSync(new URL('../manifest.json',import.meta.url),'utf8'));
 const rows=fixedPreviewRows(m,4,CORNELL_HELD_FIVE_TARGET);assert.deepEqual(rows.map(x=>[x.id,x.pages]),[['asml-cornell-stepper-training',14]]);
 assert.deepEqual(fixedReadinessPreviewPages(m,4,rows[0],CORNELL_HELD_FIVE_TARGET),[13,14,12,1,2]);
 for(let i=0;i<SHARDS;i++)if(i!==4)assert.throws(()=>fixedPreviewRows(m,i,CORNELL_HELD_FIVE_TARGET));
 const block=workflow.slice(workflow.indexOf('  cornell-held-five-replay:'),workflow.indexOf('  readiness-held25-replay:'));assert.match(block,/PUBLIC_BATCH_SHARD: '4'/u);assert.doesNotMatch(block,/matrix:|npm run build|id-token: write/u);
 const runner=readFileSync(new URL('./current-product-qa-run.mjs',import.meta.url),'utf8');assert.match(runner,/if\(onlyPages&&!onlyPages.includes\(p\)\)\{pages.push\(null\);continue;\}/u);assert.match(runner,/if\(\(readinessFive\|\|readinessP1\)&&!readinessPages.includes\(i\+1\)\)continue;/u);
 assert.match(runner,/observationsComplete:!readinessFive&&!readinessP1&&requestedObservationsComplete/u);
});

test('latest Cornell only p1 existing newer product package no producer or other page selection',async()=>{
 const {CORNELL_CURRENT_P1_TARGET,fixedReadinessPreviewPages}=await import('./current-product-qa-shards.mjs'),m=JSON.parse(readFileSync(new URL('../manifest.json',import.meta.url),'utf8'));
 const rows=fixedPreviewRows(m,4,CORNELL_CURRENT_P1_TARGET);assert.deepEqual(rows.map(r=>r.id),['asml-cornell-stepper-training']);assert.deepEqual(fixedReadinessPreviewPages(m,4,rows[0],CORNELL_CURRENT_P1_TARGET),[1]);
 for(let i=0;i<SHARDS;i++)if(i!==4)assert.throws(()=>fixedPreviewRows(m,i,CORNELL_CURRENT_P1_TARGET));
 const block=workflow.slice(workflow.indexOf('  cornell-current-page1-replay:'),workflow.indexOf('  cornell-held-five-replay:'));assert.match(block,/PUBLIC_BATCH_SHARD: '4'/u);assert.match(block,/PUBLIC_BATCH_CORNELL_CURRENT_P1_REPLAY: '1'/u);assert.doesNotMatch(block,/matrix:|npm run build|id-token: write/u);
 for(const k of ['  package:','  output:'])assert.match(workflow.slice(workflow.indexOf(k),workflow.indexOf(k)+1200),/preview_target != 'cornell-current-page1-only'/u);
 const runner=readFileSync(new URL('./current-product-qa-run.mjs',import.meta.url),'utf8');assert.match(runner,/if\(!readinessP1\)for\(const p of readinessPassPages\(readinessPages,completed,attempted,2\)\)/u);
});

test('fresh material Cornell p1 actual ordinary only and one shard, prior no-build replay unchanged',()=>{
 const w=readFileSync(new URL('../.github/workflows/current-product-qa.yml',import.meta.url),'utf8');
 assert.match(w,/\(inputs.preview_target == 'cornell-current-page1-only' \|\| inputs.preview_target == 'cornell-current-page1-material'\) && 'cornell-current-page1-only'/u);
 const guards=w.split('\n').filter(x=>x.includes("&& (inputs.preview_target != 'cornell-current-page1-material'"));
 assert.match(w,/cornell-current-page1-material\) test "\$\{\{ inputs.preview_observe_terminal \}\}" = false/u);assert.equal(guards.length,2);for(const l of guards)assert.match(l,/github.event_name == 'workflow_dispatch' && inputs.preview_only == true && inputs.preview_mode == 'ordinary' && inputs.preview_observe_terminal != true/u);
 const m=w.match(/preview_target == 'cornell-current-page1-material' && '(\[[^']+\])'/u);assert.ok(m);assert.deepEqual(JSON.parse(m[1]).map(x=>x.shard),[0,1,2,3,5,6,7,8,9,10,11]);
 assert.match(w,/cornell-current-page1-replay:\n[^\n]*\n    if: inputs.preview_target == 'cornell-current-page1-only'/u);
});


test('current Cornell material package requires exact affected decoration and no-redraw regressions before its one bundle',async()=>{
 const {readFile}=await import('node:fs/promises'),workflow=await readFile(new URL('../.github/workflows/current-product-qa.yml',import.meta.url),'utf8');
 const start=workflow.indexOf('      - name: Exact native decoration and current visual generation regressions'),end=workflow.indexOf('      - name: Existing exact public bundle builder',start);
 assert.ok(start>0&&end>start);const block=workflow.slice(start,end);
 assert.ok(block.includes("if: inputs.preview_only == true && inputs.preview_target == 'cornell-current-page1-material'"));
 assert.ok(block.includes('node --test test/source-graphic-inventory.test.mjs test/pdf-preview-scope.test.mjs'));
});

test('material-only terminal wait after selected frame does not select or render another page',()=>{
 const runner=readFileSync(new URL('./current-product-qa-run.mjs',import.meta.url),'utf8');
 assert.match(workflow,/PUBLIC_BATCH_CORNELL_WAIT_NATURAL_TERMINAL: \$\{\{ inputs.preview_target == 'cornell-current-page1-material' && '1' \|\| '0' \}\}/u);
 const early=runner.indexOf("if(readinessP1&&process.env.PUBLIC_BATCH_CORNELL_WAIT_NATURAL_TERMINAL==='1'"),i=runner.indexOf("if(readinessP1&&process.env.PUBLIC_BATCH_CORNELL_WAIT_NATURAL_TERMINAL==='1'",early+1),end=runner.indexOf('observation=await witness(true)',i);
 const commit=runner.slice(early,i);assert.ok(early>0&&i>early);assert.match(commit,/waitForFigureCommit/u);assert.equal((commit.match(/captureCurrentPreviewFrame/gu)??[]).length,1);assert.doesNotMatch(commit,/selectOption|attemptPage|renderComparison/);
 assert.ok(i>runner.indexOf('await attemptPage(p,1)')&&end>i);
 const b=runner.slice(i,end);assert.match(b,/completed.has\(1\)/u);assert.match(b,/Date.now\(\)<deadline/u);assert.match(b,/page.evaluate\(waitNaturalAssociationTerminal/u);assert.doesNotMatch(b,/selectOption|attemptPage|captureCurrentPreviewFrame|renderComparison/);
 assert.match(workflow,/node --test test\/source-graphic-inventory.test.mjs test\/pdf-preview-scope.test.mjs test\/native-adaptive-authored-font.test.mjs/u);
});

test('ordinary Direct Preview material path requires real locked browser synthetic parity before its sole actual p1',()=>{
 const i=workflow.indexOf('      - name: Actual pinned synthetic ordinary direct glyph and full PDF parity'),j=workflow.indexOf('      - name: Actual fixed originals Preview only (independent observation)',i);assert.ok(i>=0&&j>i);
 assert.match(workflow.slice(i,j),/inputs.preview_only == true && inputs.preview_target == 'cornell-current-page1-material' && matrix.shard == 4/u);assert.match(workflow.slice(i,j),/node test\/native-ordinary-direct-glyph-browser.mjs/u);
});

test('authored original IR source-only regression cannot enter source/package/output paths',()=>{
 const packageJob=workflow.slice(workflow.indexOf('  package:'),workflow.indexOf('  output:')),output=workflow.slice(workflow.indexOf('  output:'),workflow.indexOf('  aggregate:')),code=workflow.slice(workflow.indexOf('  reviewed-original-resource-ir-code:'),workflow.indexOf('  fo11-complete-current:'));
 assert.match(packageJob,/inputs.preview_target != 'reviewed-original-resource-ir-code'/u);assert.match(output,/inputs.preview_target != 'reviewed-original-resource-ir-code'/u);
 assert.match(code,/if: inputs.preview_target == 'reviewed-original-resource-ir-code'/u);assert.match(code,/test "\$GITHUB_EVENT_NAME" = workflow_dispatch/u);assert.match(code,/test ! -d fixtures/u);
 assert.doesNotMatch(code,/\/fixtures\/|npm run build|upload-artifact|actions: write|contents: write/u);assert.match(code,/node --test test\/native-adaptive-authored-font.test.mjs/u);
 assert.match(code,/p.rows.length!==0/u);assert.doesNotMatch(code,/\n\s+\/ci\/\s*\n/u);assert.match(code,/node --test ci\/current-product-qa-preview-dispatch.test.mjs ci\/current-product-qa-preview-repin.test.mjs/u);assert.match(code,/node --test test\/adaptive-preview-source-session.test.mjs test\/pdf-preview-session.test.mjs test\/native-ordinary-primary-adaptive-source.test.mjs test\/pdf-adaptive-disjoint-source-cohort.test.mjs test\/private-contextual-reviewed-batch.test.mjs test\/reviewed-pair-index.test.mjs test\/reviewed-pair-app-bridge.test.mjs test\/local-model-request-observation.test.mjs test\/upload-coverage.test.mjs/u);
});

test('Fo11 full one-page target only exact shard8, existing immutable original, no Save',()=>{
 const m=JSON.parse(readFileSync(new URL('../manifest.json',import.meta.url),'utf8'));
 assert.deepEqual(fixedPreviewRows(m,8,'fo11-complete-current').map(r=>[r.id,r.pages,r.bytes]),[['foamtec-11',1,260725]]);
 for(let s=0;s<SHARDS;s++)if(s!==8)assert.throws(()=>fixedPreviewRows(m,s,'fo11-complete-current'));
 const job=workflow.slice(workflow.indexOf('  fo11-complete-current:'));
 assert.match(job,/test ! -d fixtures/u);assert.match(job,/decideIndependentDynamicPage/u);assert.match(job,/055856c92056b76851d49f2ca0d54e52104967bdfb3f41f4062098bb4cd91e39/u);
 assert.doesNotMatch(job,/PUBLIC_BATCH_PREVIEW_ONLY.?=.?0|ordinarySaveDownload|current-product-qa-save-action-browser/u);
});

 test('Fo11 corrected native source and whole context tests run before sole original',()=>{const job=workflow.slice(workflow.indexOf('  fo11-complete-current:'));const a=job.indexOf('Mandatory complete native source groups and context association regression'),b=job.indexOf('Read exactly one existing authorized immutable original');assert.ok(a>=0&&b>a);for(const name of ['native-run-in-celsius-source','contextual-whole-source-policy','figure-numeric-draft-policy','verified-contextual-memory','reviewed-native-ocr-reading'])assert.ok(job.slice(a,b).includes('test/'+name+'.test.mjs'));const runner=readFileSync(new URL('./current-product-qa-run.mjs',import.meta.url),'utf8');assert.match(runner,/fo11GraphicPlan=planSourceGraphics\(list,OPS,actual,annotations.length\)/u);assert.match(runner,/fo11GraphicStage/);});

test("actual browser trace gate admits complete current frozen vocabulary but rejects foreign and oversized stages",()=>{
 const preview=readFileSync(new URL("./current-product-qa-preview.mjs",import.meta.url),"utf8");
 const start=preview.indexOf("const traceStages=new Set("),end=preview.indexOf("export function projectCurrentGraphicCoverage",start);
 assert.ok(start>=0&&end>start);
 const vocabulary=new Function(preview.slice(start,end).replaceAll("export const ","const ")+"return PREVIEW_ADAPTIVE_TRACE_VOCABULARY;")();
 assert.equal(vocabulary.length,605);assert.equal(new Set(vocabulary).size,605);assert.ok(["direct-cache-hit","direct-export-enter","direct-adaptive-cover-rebound","direct-adaptive-cover-current-held","direct-adaptive-cover-delivered"].every(x=>vocabulary.includes(x)));
 const r=preview.indexOf("const readTrace=()=>{"),last=preview.indexOf("const projectOwners=",r);assert.ok(r>0&&last>r);
 const stages=["cover-selected","direct-other-committed","foreign-trace-not-in-vocabulary"],stage={dataset:{adaptivePreviewTrace:JSON.stringify(stages)}};
 const read=new Function("stage","traceVocabulary",preview.slice(r,last)+"return readTrace();");
 assert.deepEqual(read(stage,vocabulary),stages.slice(0,2));
 assert.equal(read(stage,[...vocabulary,"extra-foreign"]),null);
 stage.dataset.adaptivePreviewTrace=JSON.stringify(Array(49).fill(stages[0]));assert.equal(read(stage,vocabulary),null);
});

test("Fo11 graphic current coverage projection is closed count-only and refuses foreign stage or mismatched totals",()=>{
 const preview=readFileSync(new URL("./current-product-qa-preview.mjs",import.meta.url),"utf8"),start=preview.indexOf("export function projectCurrentGraphicCoverage"),end=preview.indexOf("export function projectPreviewAdaptiveTrace",start);assert.ok(start>0&&end>start);
 const project=new Function(preview.slice(start,end).replace("export function","function")+"return projectCurrentGraphicCoverage;")();
 const a={imageObserved:2,imageOwnerBound:1,imageSourceUnknown:0,imageUncertain:1,imageUntranslated:0,imageUnplaced:1,graphicSourceUnknown:1,imagePlacementCounts:{candidate:1,"reading-only":1},imageCounts:{"reading-screen-clear":1,"unresolved-target":1},imagePlacementReasonCounts:{"trusted-candidate":1,"non-label-reading":1},imagePreviewReasonCounts:{"not-attempted":1,"draft-role-held":1},imageReasonRows:[{ordinal:1,ownerBound:true,state:"reading-screen-clear",placement:"candidate",placementReason:"trusted-candidate",previewReason:"not-attempted"},{ordinal:2,ownerBound:false,state:"unresolved-target",placement:"reading-only",placementReason:"non-label-reading",previewReason:"draft-role-held"}]};
 assert.deepEqual(project(a),a);assert.match(preview,/allowGraphicCoverage===true&&value\.bodyOnly!==true\?projectCurrentGraphicCoverage/u);assert.match(preview,/passiveGraphicCoverage:\{\.\.\.graphicCoverage,observationalOnly:true\}/u);assert.equal(project({...a,raw:"foreign"}),null);assert.equal(project({...a,imageOwnerBound:3}),null);assert.equal(project({...a,imagePlacementCounts:{candidate:1}}),null);assert.equal(project({...a,imagePlacementCounts:{candidate:1,foreign:1}}),null);assert.equal(project({...a,imagePlacementReasonCounts:{foreign:2}}),null);assert.equal(project({...a,imagePreviewReasonCounts:{"draft-current-held":1}}),null);assert.equal(project({...a,imageReasonRows:[{...a.imageReasonRows[1],ordinal:1},{...a.imageReasonRows[0],ordinal:2,raw:"forbidden"}]}),null);assert.equal(project({...a,imageReasonRows:a.imageReasonRows.map(r=>({...r,ownerBound:true}))}),null);
});

test("Fo11 passive actual graphic draft physical blocker joins only exact current OCR candidates",()=>{
 const preview=readFileSync(new URL("./current-product-qa-preview.mjs",import.meta.url),"utf8"),start=preview.indexOf("export function projectCurrentGraphicDraftPhysical"),end=preview.indexOf("// Transport the already independently re-proved main reading relations",start);
 const project=new Function(preview.slice(start,end).replace("export function","function")+"return projectCurrentGraphicDraftPhysical;")();
 const coverage={imageReasonRows:[{ordinal:1,placement:"reading-only",previewReason:"not-attempted"},{ordinal:2,placement:"preview-draft-candidate",previewReason:"draft-candidate"}]},value={ordinals:[2],binding:"bound",lease:"current",attempts:[{ordinal:2,reason:"flat-backdrop",backdrop:"edge",outer:"held",conflictingStamp:false}],observationalOnly:true};
 assert.deepEqual(project(value,coverage),value);const tight={...value,attempts:[{...value.attempts[0],reason:"flat-tight-source-held",backdrop:"connected-foreign"}]};assert.deepEqual(project(tight,coverage),tight);assert.equal(project({...value,lease:"not-current"},coverage),null);assert.equal(project({...value,ordinals:[1]},coverage),null);assert.equal(project({...value,attempts:[{...value.attempts[0],reason:"private source"}]},coverage),null);assert.equal(project({...value,attempts:[{...value.attempts[0],raw:"forbidden"}]},coverage),null);assert.match(preview,/physicalCurrent=coverageCurrent&&physicalBefore!==null/u);
});

test('unfamiliar exact ordinary four-page observation builds one reusable source-free package before sole original and never Save',()=>{
 const job=workflow.slice(workflow.indexOf('  novel-three-roll-current:'),workflow.indexOf('  package:'));
 assert.match(job,/inputs.preview_only == true && inputs.preview_target == 'novel-three-roll-current'/u);
 assert.match(job,/test ! -d fixtures/u);
 assert.match(job,/1fa2461475b7ccfb717927efbf18e569fd69b7421f57b7339f24a192d568775b/u);
 const packageAt=job.indexOf('name: current-product-novel-common-package'),sourceAt=job.indexOf('Transient same previously authorized exact held-out original');
 assert.ok(packageAt>=0&&sourceAt>packageAt);assert.equal((job.match(/curl --fail/gu)??[]).length,1);assert.doesNotMatch(job,/ordinarySaveDownload|id-token: write/u);
});

test('actual WSU latest integrated Mozilla reuses exact retained assets, seals same source, never Save',()=>{
 const job=workflow.slice(workflow.indexOf('  novel-wsu-cee200-current:'),workflow.indexOf('  novel-three-roll-current:'));
 assert.match(job,/inputs.preview_only == true && inputs.preview_target == 'novel-wsu-cee200-current'/u);
 assert.match(job,/run-id: 52337044759[\s\S]*?artifact-ids: 18067711628/u);
 assert.match(job,/7f701a89e0bdc6437d7c8d2cb611617e29e464637147e96e981870753cbce2ef/u);
 assert.match(job,/4b69aafa7bae92949ae6ab48f7a0a6f2969a030a/u);assert.match(job,/2f0afd2cf6ce461e65a3beac6694e60651e934a5/u);
 assert.match(job,/PUBLIC_TREE=/u);assert.match(job,/test\/verified-contextual-memory\.test\.mjs/u);
 const order=['Verify exact existing Mozilla product artifact','Exact latest integrated ordinary candidate source','Recover exact retained model and OCR bytes','Build one latest integrated Mozilla product','name: current-product-integrated-mozilla-candidate-package','Actual Taiwan verified technical label mounted preview','One exact previously observed official WSU source','Actual two-page general dynamic translation'];
 assert.ok(order.every((x,i)=>job.includes(x)&&(!i||job.indexOf(x)>job.indexOf(order[i-1]))));
 assert.match(job,/MOZILLA_RETAINED_ASSETS_ONLY: '1'/u);assert.match(job,/node scripts\/recover-mozilla-candidate-assets\.mjs/u);assert.match(job,/node build\.mjs --mozilla-candidate/u);
 assert.match(job,/33394eb525789f904f3a31a84da64577f03bd0775cf01f4b080026a3ca3efe0a/u);
 assert.match(job,/node test\/current-synthetic-raster-preview.mjs/u);assert.match(job,/node test\/local-backup-packaged-browser.mjs/u);
 assert.equal((job.match(/curl --fail/gu)??[]).length,1);assert.doesNotMatch(job,/npm run build|fetch-model|ordinarySaveDownload|id-token: write|upload-artifact[\s\S]*?wsu-retained-mozilla-package/u);
});

test('isolated Mozilla candidate reuses exact OCR only, builds distinct package and real browsers, no originals',()=>{
 const job=workflow.slice(workflow.indexOf('  native-authored-prose-code:'),workflow.indexOf('  novel-wsu-cee200-current:'));
 assert.match(job,/inputs.preview_only == true && inputs.preview_target == 'native-authored-prose-code'/u);
 assert.match(job,/run-id: 52300932159[\s\S]*?artifact-ids: 18051978338/u);
 assert.match(job,/6f65863cc3af5c7a90d940f4740b46dbb4b7bc25/u);assert.match(job,/c0bd06818f53c155b0226516196ae8ce74748b78/u);
 const ordered=['Verify exact existing common product artifact for OCR only','Verify exact candidate source','Exact source role and literal correction regression','Reuse verified existing OCR','Build once isolated actual Mozilla product','Actual candidate Chromium','Actual candidate WebKit'];assert.ok(ordered.every((x,i)=>job.includes(x)&&(!i||job.indexOf(x)>job.indexOf(ordered[i-1]))));
 assert.match(job,/node scripts\/recover-mozilla-candidate-ocr\.mjs/u);assert.match(job,/node scripts\/fetch-mozilla-candidate\.mjs/u);assert.match(job,/node build\.mjs --mozilla-candidate/u);
 assert.equal((job.match(/node test\/mozilla-candidate-browser\.mjs/gu)??[]).length,2);assert.match(job,/MOZILLA_BROWSER: webkit/u);
 assert.match(job,/name: mozilla-candidate-package/u);assert.match(job,/harness\/dist\/mozilla-candidate\/維修手冊_離線翻譯\.html/u);
 assert.match(job,/name: mozilla-candidate-official-assets-retry/u);assert.match(job,/steps\.mozilla_assets\.outcome == 'success' && steps\.mozilla_package\.outcome == 'failure'/u);
 assert.doesNotMatch(job,/curl --fail|npm run build|fetch-model|ordinarySaveDownload|id-token: write|\/fixtures\//u);
});

test('new ordinary draft owner receipt mirrors actual frame pixel bounds and closed probe identifiers only',()=>{
 const text=readFileSync(new URL('./current-product-qa-preview.mjs',import.meta.url),'utf8');
 const start=text.indexOf('export function projectAdaptiveOwnerFrame('),end=text.indexOf('export function validateAdaptivePreviewPlacement(',start);
 assert.ok(start>=0&&end>start);
 const fn=new Function('exactKeys','hex',text.slice(start,end).replace('export function','function')+'return projectAdaptiveOwnerFrame;')((o,ks)=>o&&Object.keys(o).length===ks.length&&ks.every(k=>Object.hasOwn(o,k)),x=>typeof x==='string'&&/^[a-f0-9]{64}$/u.test(x));
 const H=c=>c.repeat(64),row=i=>({ordinal:i,sourceSha:H('a'),targetSha:H('b'),anchorSha:H('c'),geometrySha:H('d'),beforeRegionSha:H('e'),afterRegionSha:H('f'),changedPixels:100,sourceLines:33,targetLines:29,kind:'adaptive-owner-region',draftOnly:true,semanticApproved:false,previewOnly:true,saveVerified:false});
 const v={schema:'adaptive-owner-preview-placement-v1',edition:H('1'),page:2,rows:Array.from({length:5},(_,i)=>row(i))};
 assert.ok(fn(v,{w:100,h:100,edition:v.edition,page:2}));
 assert.equal(fn({...v,rows:[...v.rows,{...row(4)}]},{w:100,h:100}),null);
 assert.equal(fn({...v,rows:[{...row(0),semanticApproved:true}]},{w:100,h:100}),null);
 assert.equal(fn({...v,rows:[{...row(0),changedPixels:10001}]},{w:100,h:100}),null);
 const rawStart=text.indexOf('function rawSlotProbeCode('),rawEnd=text.indexOf('function measuredSupportCode(',rawStart),probe=new Function(text.slice(rawStart,rawEnd)+'return rawSlotProbeCode;')();
 assert.equal(probe('asp-owner-5-'+H('1')),true);assert.equal(probe('asp-probe-run-style-12'),true);assert.equal(probe('asp-probe-mode-count'),true);
 assert.equal(probe('asp-owner-6001-'+H('1')),false);assert.equal(probe('asp-probe-raw-secret'),false);
});
