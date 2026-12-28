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
 const readers=[...workflow.matchAll(/^  ([a-z0-9-]+):\s*\n([\s\S]*?)(?=^  [a-z0-9-]+:\s*$|$(?![\s\S]))/gmu)].filter(m=>/actions: read/u.test(m[2]));
 assert.deepEqual(readers.map(m=>m[1]),['preview-replay','tel-normal-replay','tel-direct-setup-replay','lithius-p2-replay']);
 assert.equal((workflow.match(/actions: read/gu)??[]).length,readers.length);
 for(const [,name,body] of readers){assert.match(body,/permissions:\s+contents: read\s+actions: read/u,name);assert.doesNotMatch(body,/id-token: write|actions: write|contents: write/u,name);assert.match(body,/node test\/current-product-qa-(?:preview-replay|tel-direct-setup-replay)\.mjs/u,name);}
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
 const normal=workflow.slice(workflow.indexOf('  tel-body-first-normal:'));assert.match(normal,/needs: package/u);assert.match(normal,/PUBLIC_BATCH_PACKAGE_SHA: \$\{\{ needs.package.outputs.package_sha \}\}/u);assert.match(normal,/name: current-product-preview-package/u);assert.match(normal,/node test\/current-product-qa-tel-normal-page2.mjs/u);assert.doesNotMatch(normal,/npm run build|TEL_DIRECT_SAVE_PROOF|id-token: write/u);
});
test('held-five exact direct scope uses distinct receipt and same normal UI package without changing existing six target',()=>{
 const target='tel-current-reviewed-held-five-with-selected-save';
 assert.match(workflow,/options: \[[^\n]*tel-current-reviewed-held-five-with-selected-save(?:, [^\n]*)?\]/u);
 assert.ok(workflow.includes("inputs.preview_target == '"+target+"' && matrix.shard == 5"));
 const start=workflow.indexOf('      - name: Actual five still-held TEL pages'),end=workflow.indexOf('      - name: Exact current TEL owner source-only followup',start),held=workflow.slice(start,end);
 assert.match(held,/TEL_DIRECT_HELD_FIVE=1 TEL_DIRECT_MULTI_PREVIEW=1 TEL_DIRECT_SAVE_PROOF=1 TEL_DIRECT_MULTI_SELECTED_SAVE=1/u);
 assert.match(held,/name: current-product-tel-reviewed-held-five-proof/u);
 assert.match(workflow,/name: current-product-tel-reviewed-six-pages-proof/u);
 const normal=workflow.slice(workflow.indexOf('  tel-body-first-normal:'));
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
 const normal=workflow.slice(workflow.indexOf('  tel-body-first-normal:'));assert.ok(normal.includes(target));
 assert.match(normal,/needs: package/u);assert.match(normal,/name: current-product-preview-package/u);
});

test('fresh normal-only current package invokes no direct shard or Save',()=>{
 const target='tel-current-normal-ui-fresh';
 assert.ok(workflow.includes('tel-current-normal-ui-fresh]'));
 const producer=workflow.slice(workflow.indexOf('  package:'),workflow.indexOf('  output:'));
 const output=workflow.slice(workflow.indexOf('  output:'),workflow.indexOf('    name:',workflow.indexOf('  output:')));
 const normal=workflow.slice(workflow.indexOf('  tel-body-first-normal:'));
 assert.ok(producer.includes(target));assert.ok(output.includes("inputs.preview_target != '"+target+"'"));
 assert.ok(normal.includes("inputs.preview_target == '"+target+"'"));assert.match(normal,/needs: package/u);assert.match(normal,/current-product-preview-package/u);assert.doesNotMatch(normal,/TEL_DIRECT_SAVE_PROOF|npm run build/u);
});

test('two-edition actual selected native preview permits only exact existing originals shards2 and5 with no Save or full census',()=>{
 const m=JSON.parse(readFileSync(new URL('../manifest.json',import.meta.url),'utf8')),t='reviewed-native-two-editions';
 assert.deepEqual(fixedPreviewRows(m,2,t).map(x=>[x.id,x.pages]),[['tel-lithius-pm',17]]);
 assert.deepEqual(fixedPreviewRows(m,5,t).map(x=>[x.id,x.pages]),[['kla-arizona-p15',8]]);
 for(let i=0;i<SHARDS;i++)if(i!==2&&i!==5)assert.throws(()=>fixedPreviewRows(m,i,t));
 assert.throws(()=>fixedPreviewRows({...m,rows:m.rows.map(r=>r.id==='kla-arizona-p15'?{...r,sha256:'a'.repeat(64)}:r)},5,t));
 assert.match(workflow,/inputs\.preview_target == 'reviewed-native-two-editions' && '\[\{"shard":0\},\{"shard":1\},\{"shard":3\},\{"shard":4\},\{"shard":6\},\{"shard":7\},\{"shard":8\},\{"shard":9\},\{"shard":10\},\{"shard":11\}\]'/u);
 assert.match(workflow,/Actual fixed originals Preview only \(independent observation\)[\s\S]*?inputs\.preview_target != 'reviewed-native-two-editions'/u);
 assert.match(workflow,/Actual selected native owners in two exact original editions[\s\S]*?inputs\.preview_only == true && inputs\.preview_target == 'reviewed-native-two-editions' && \(matrix\.shard == 2 \|\| matrix\.shard == 5\)[\s\S]*?current-product-qa-reviewed-native-targets\.mjs/u);
});

test('TEL Lithius-only selector cannot select KLA or fixed corpus or Save',()=>{
 const m=JSON.parse(readFileSync(new URL('../manifest.json',import.meta.url),'utf8')),t='reviewed-native-lithius-only';
 assert.deepEqual(fixedPreviewRows(m,2,t).map(x=>[x.id,x.pages]),[['tel-lithius-pm',17]]);
 for(let i=0;i<SHARDS;i++)if(i!==2)assert.throws(()=>fixedPreviewRows(m,i,t));
 assert.match(workflow,/Actual exact TEL Lithius selected whole native owners only\s+if: inputs.preview_only == true && \(inputs.preview_target == 'reviewed-native-lithius-only' \|\| inputs.preview_target == 'reviewed-native-lithius-p2-only'\) && matrix.shard == 2/u);
 assert.match(workflow,/Actual fixed originals Preview only \(independent observation\)[\s\S]*?inputs.preview_target != 'reviewed-native-lithius-only'/u);
});

test('TEL Lithius p2 replay is an explicit no-build one-page same-package observation only',()=>{
 const p=workflow.slice(workflow.indexOf('  lithius-p2-replay:'));
 assert.match(p,/if: inputs.preview_target == 'reviewed-native-lithius-p2-replay'/u);assert.match(p,/PUBLIC_BATCH_SHARD: '2'/u);assert.match(p,/PUBLIC_BATCH_TEL_LITHIUS_P2_REPLAY: '1'/u);
 assert.match(p,/permissions:\s+contents: read\s+actions: read/u);assert.match(p,/\/fixtures\/tel-lithius-pm.pdf/u);assert.match(p,/node test\/current-product-qa-preview-replay.mjs/u);assert.match(p,/node test\/current-product-qa-reviewed-native-targets.mjs/u);
 assert.doesNotMatch(p,/npm run build|id-token: write|TEL_DIRECT_SAVE_PROOF/u);
 assert.equal((workflow.match(/inputs\.preview_target != 'reviewed-native-lithius-p2-replay'/gu)??[]).length,2);
});

test('new material TEL Lithius p2 only one build and one selected page, no replay or Save',()=>{
 const target='reviewed-native-lithius-p2-only';
 const block=workflow.slice(workflow.indexOf('      - name: Actual exact TEL Lithius selected whole native owners only'),workflow.indexOf('      - name:',workflow.indexOf('      - name: Actual exact TEL Lithius selected whole native owners only')+5));
 assert.ok(workflow.includes("inputs.preview_target != '"+target+"'"));
 assert.ok(block.includes("inputs.preview_target == '"+target+"'"));assert.match(block,/PUBLIC_BATCH_TEL_LITHIUS_P2_ONLY: \$\{\{ inputs.preview_target == 'reviewed-native-lithius-p2-only' && '1' \|\| '0' \}\}/u);
 assert.match(block,/current-product-qa-reviewed-native-targets\.mjs/u);assert.doesNotMatch(block,/TEL_DIRECT_SAVE_PROOF|current-product-qa-preview-replay\.mjs/u);
 assert.match(workflow,/inputs.preview_only && \(inputs.preview_target == 'reviewed-native-lithius-only' \|\| inputs.preview_target == 'reviewed-native-lithius-p2-only'\) && '\[\{"shard":0\},\{"shard":1\},\{"shard":3\},/u);
});

test('actual fresh vs replay selected native runner cannot select p3 or an unrelated package',()=>{
 const source=readFileSync(new URL('./current-product-qa-reviewed-native-targets.mjs',import.meta.url),'utf8'),start=source.indexOf('  const p2Replay='),end=source.indexOf('  const manifest=',start);
 assert.ok(start>=0&&end>start);
 const select=new Function('process','shard','packageSHA','target','need','let selectedPages;'+source.slice(start,end)+'return selectedPages.map(x=>x.page)');
 const need=(v,s)=>{if(!v)throw Error(s)},target={selected:[{page:2},{page:3}]},prior='f92965d751284ba21073ff5494ba8f982796310a4835954e58fa6cbb209e11a5';
 const run=(env={},shard=2,sha='b'.repeat(64))=>select({env:{PUBLIC_BATCH_PREVIEW_TARGET:'reviewed-native-lithius-only',...env}},shard,sha,target,need);
 assert.deepEqual(run({PUBLIC_BATCH_TEL_LITHIUS_P2_ONLY:'1',PUBLIC_BATCH_TEL_LITHIUS_P2_MATERIAL_STREAM:'1'}),[2]);assert.throws(()=>run({PUBLIC_BATCH_TEL_LITHIUS_P2_MATERIAL_STREAM:'1'}));assert.throws(()=>run({PUBLIC_BATCH_TEL_LITHIUS_P2_ONLY:'1',PUBLIC_BATCH_TEL_LITHIUS_P2_MATERIAL_STREAM:'1'},5));
 assert.deepEqual(run(),[2,3]);const fresh={PUBLIC_BATCH_TEL_LITHIUS_P2_ONLY:'1'},replay={PUBLIC_BATCH_TEL_LITHIUS_P2_REPLAY:'1'};
 assert.deepEqual(run(fresh),[2]);assert.deepEqual(run(replay,2,prior),[2]);
 assert.throws(()=>run(replay));assert.throws(()=>run({...fresh,...replay},2,prior));assert.throws(()=>run(fresh,5));assert.throws(()=>run({...fresh,PUBLIC_BATCH_PREVIEW_TARGET:'reviewed-native-two-editions'}));
});

test('bounded Lithius stream uses same one exact read-only replay job and synthetic gate before actual only',()=>{
 const s=workflow.slice(workflow.indexOf('  lithius-p2-replay:'));assert.match(s,/if: inputs.preview_target == 'reviewed-native-lithius-p2-replay' \|\| inputs.preview_target == 'reviewed-native-lithius-p2-stream'/u);
 assert.equal((workflow.match(/inputs\.preview_target != 'reviewed-native-lithius-p2-stream'/gu)??[]).length,2);
 assert.match(s,/current-product-qa-lithius-phase-stream\.mjs --synthetic[\s\S]*?current-product-qa-lithius-phase-stream\.mjs --actual/u);
 assert.match(s,/PUBLIC_BATCH_TEL_LITHIUS_P2_STREAM:/u);assert.doesNotMatch(s,/actions: write|contents: write|id-token: write/u);
});

test('material selected p2 uses owned 180s observer only alongside unchanged actual owner frame child',()=>{
 const start=workflow.indexOf('      - name: Actual exact TEL Lithius selected whole native owners only'),end=workflow.indexOf('      - name:',start+5),block=workflow.slice(start,end);
 assert.match(block,/PUBLIC_BATCH_TEL_LITHIUS_P2_MATERIAL_STREAM: \$\{\{ inputs.preview_target == 'reviewed-native-lithius-p2-only'/u);
 assert.match(block,/--synthetic[\s\S]*--material/u);assert.match(block,/test ! -f "\$RUNNER_TEMP\/reviewed-native-lithius-proof.json"; then result=1/u);
 assert.doesNotMatch(block,/TEL_DIRECT_SAVE_PROOF|actions: write|id-token: write/u);
});
