import test from 'node:test';import assert from 'node:assert/strict';
import {NATIVE_UI_PREVIEW_PHASES,projectNativeUiPreviewPhase,projectNativeUiOmissionPhaseBatch} from './current-product-qa-cornell-ui-phase.mjs';
test('same exact existing Body finite UI phase schema, no arbitrary console text',()=>{
 const v={page:1,ticket:1,phase:'ui-first-paint',at:3};assert.equal(NATIVE_UI_PREVIEW_PHASES.length,new Set(NATIVE_UI_PREVIEW_PHASES).size);assert.deepEqual(projectNativeUiPreviewPhase(v,14),v);assert.equal(projectNativeUiPreviewPhase({...v,phase:'private source'},14),null);assert.equal(projectNativeUiPreviewPhase({...v,other:'private'},14),null);
 assert.deepEqual(projectNativeUiOmissionPhaseBatch({page:1,ticket:1,phases:[{phase:'ui-layout-damage-omission-input-current',at:1}]},14),[{page:1,ticket:1,phase:'ui-layout-damage-omission-input-current',at:1}]);
});
