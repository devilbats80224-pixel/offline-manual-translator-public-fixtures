import test from 'node:test';
import assert from 'node:assert/strict';
import {buildPreviewRepin} from '../scripts/repin-manual-preview-product.mjs';
const old={schema:'manual-preview-product-pin-v1',commit:'a'.repeat(40),parent:'b'.repeat(40),tree:'c'.repeat(40),lockSHA:'1'.repeat(64),assetManifestSHA:'2'.repeat(64),fetchModelSHA:'3'.repeat(64),fetchOcrSHA:'4'.repeat(64),verifyDistSHA:'5'.repeat(64)};
const pinText=JSON.stringify(old,null,2)+'\n';
const workflow=[['PUBLIC_COMMIT',old.commit],['PUBLIC_BRANCH_HEAD',old.commit],['PUBLIC_BASE_COMMIT',old.parent],['PUBLIC_TREE',old.tree]].map(([k,v])=>'  '+k+": ${{ inputs.preview_only && '"+v+"' || 'unchanged-default-official' }}").join('\n')+'\n';
const candidate={...old,commit:'d'.repeat(40),tree:'e'.repeat(40),parents:[old.parent],author:'review@users.noreply.github.com',committer:'review@users.noreply.github.com'};
test('repin only exact safe manual Preview source, no official default changes or asset drift',()=>{
 const p=buildPreviewRepin({workflow,pinText,candidate});assert.equal(p.pin.commit,candidate.commit);assert.equal(p.pin.tree,candidate.tree);assert.equal(p.pin.parent,old.parent);assert.match(p.patch,/diff --git a\/ci\/current-product-qa-preview-product-pin.json/u);
 assert.equal((p.patch.match(/unchanged-default-official/g)??[]).length,8);
 assert.equal(buildPreviewRepin({workflow,pinText,candidate:{...candidate,commit:old.commit,tree:old.tree}}).patch,'');
 for(const x of [{parents:['f'.repeat(40)]},{parents:[old.parent,old.parent]},{assetManifestSHA:'f'.repeat(64)},{author:'personal@example.test'}])assert.throws(()=>buildPreviewRepin({workflow,pinText,candidate:{...candidate,...x}}));
 assert.throws(()=>buildPreviewRepin({workflow:workflow+workflow,pinText,candidate}));
});
