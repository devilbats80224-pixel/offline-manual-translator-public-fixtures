import test from 'node:test';import assert from 'node:assert/strict';import {selectPreviewGraphicSourcePlan} from './current-product-qa-graphics.mjs';
test('ordinary current Preview selects independently computed actual viewport not scale2 source plane',()=>{
 const preview={region:'actual source viewport'},source={region:'independent scale2'},page={fo11GraphicPlan:preview,fo11GraphicSize:[928,1200],graphicPlan:source,rasterSize:[1224,1584]};
 assert.equal(selectPreviewGraphicSourcePlan(page,{width:928,height:1200}).plan,preview);
 assert.equal(selectPreviewGraphicSourcePlan(page,{width:1224,height:1584}).plan,source);
 assert.equal(selectPreviewGraphicSourcePlan(page,{width:900,height:1200}),null);
 assert.equal(selectPreviewGraphicSourcePlan(page,{width:928.5,height:1200}),null);
});
