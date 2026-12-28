import test from 'node:test';
import assert from 'node:assert/strict';
import {projectCurrentPreviewHistoryAssociation} from './current-product-qa-history-association.mjs';
test('exact current displayed body and readonly saved target join, alternate stale target held',()=>{
 const edition='a'.repeat(64),sourceSHA='b'.repeat(64),targetSHA='c'.repeat(64),pageSHA='d'.repeat(64),terminal={edition,historySaved:true},pages=[{edition,page:1,bodyPaired:true,observedPairIdentityComplete:true,rows:[{kind:'body',ordinal:1,sourceSHA,targetSHA}]}];
 const after={records:1,pages:[{edition,page:1,pageSHA,automaticStore:false,paintAuthority:false,rows:[{ordinal:0,sourceSHA,targetSHA,state:'existing-reviewed-context',storedTargetSHA:targetSHA}]}]};
 const v=projectCurrentPreviewHistoryAssociation({edition,terminal,after,pages});assert.equal(v.status,'current-history-readback');assert.deepEqual(v.stateCounts,{'existing-reviewed-context':1});assert.equal(v.independentContextApproval,false);
 const stale={...after,pages:[{...after.pages[0],rows:[{...after.pages[0].rows[0],storedTargetSHA:'e'.repeat(64)}]}]};assert.equal(projectCurrentPreviewHistoryAssociation({edition,terminal,after:stale,pages}).firstRefusal,'history-row-current');
 assert.equal(projectCurrentPreviewHistoryAssociation({edition,terminal,after:{records:1,pages:[]},pages}).status,'partial');
 assert.equal(projectCurrentPreviewHistoryAssociation({edition,terminal:{...terminal,historySaved:false},after:{records:0},pages}).status,'no-history');
});
