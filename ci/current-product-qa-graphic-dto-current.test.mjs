import test from 'node:test';import assert from 'node:assert/strict';import {projectCurrentGraphicDraftPhysical} from './current-product-qa-preview.mjs';
test('actual placed sourceMask evidence is a closed current DTO, not new physical approval',()=>{
 const coverage={imageReasonRows:[{ordinal:1,placement:'preview-draft-candidate',previewReason:'draft-candidate'}]};
 const row={ordinal:1,reason:'placed',backdrop:null,outer:'committed',conflictingStamp:false,sourceMask:{kind:'raster',mode:'tight',pixels:5039}};
 const actual={ordinals:[1],binding:'bound',lease:'current',attempts:[row],observationalOnly:true};
 assert.deepEqual(projectCurrentGraphicDraftPhysical(actual,coverage)?.attempts[0].sourceMask,row.sourceMask);
 assert.equal(projectCurrentGraphicDraftPhysical({...actual,attempts:[{...row,reason:'flat-tight-source-held'}]},coverage),null);
 assert.equal(projectCurrentGraphicDraftPhysical({...actual,attempts:[{...row,sourceMask:{...row.sourceMask,pixels:350001}}]},coverage),null);
 assert.equal(projectCurrentGraphicDraftPhysical({...actual,attempts:[{...row,sourceMask:{...row.sourceMask,foreign:true}}]},coverage),null);
 assert.equal(projectCurrentGraphicDraftPhysical({...actual,lease:'not-current'},coverage),null);
});
