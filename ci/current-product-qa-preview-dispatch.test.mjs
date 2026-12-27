import test from 'node:test';
import assert from 'node:assert/strict';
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
 assert.equal((workflow.match(/'current-product-preview-package' \|\| 'current-product-qa-package'/g)??[]).length,2,'one mode-specific upload and shared download');
 assert.match(workflow,/max-parallel: 6/u);
 assert.ok(workflow.includes("fromJSON(inputs.preview_only && inputs.preview_target == 'foamtec-10-p5' && '[1]' || '[0,1,2,3,4,5,6,7,8,9,10,11]')"));
 assert.match(workflow,/both\) modes="ordinary sop";;/u);
 assert.match(workflow,/PUBLIC_BATCH_PREVIEW_ONLY=1 PUBLIC_BATCH_PREVIEW_MODE="\$mode"/u);
 assert.match(workflow,/name: current-product-preview-ordinary-/u);assert.match(workflow,/name: current-product-preview-sop-/u);
 assert.match(workflow,/for\(const row of selected\)console\.log\("\/fixtures\/"\+row\.id\+"\.pdf"\)/u);
 assert.match(workflow,/if\(JSON.stringify\(want\)!==JSON.stringify\(got\)\)throw Error\("preview shard source partition"\)/u);
});
