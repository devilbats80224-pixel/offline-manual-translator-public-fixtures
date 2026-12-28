import test from 'node:test';import assert from 'node:assert/strict';import {captureCurrentBaseFrame,decodeCurrentBasePreviewPair} from './current-product-qa-preview.mjs';
test('current visible base is exact snapshot but never a complete or Save generation',async()=>{
 const edition='a'.repeat(64),page=2,rgba=(v)=>new Uint8ClampedArray([v,v,v,255,v,v,v,255]);let source=rgba(255),target=rgba(200),live=true,drift=false,reads=0;
 const before={width:2,height:1,isConnected:true,getContext:()=>({getImageData:()=>({data:source})})},after={width:2,height:1,isConnected:true,getContext:()=>({getImageData:()=>({data:drift&&++reads>1?rgba(100):target})})},pane={hidden:false},select={value:'2'};
 const stage={isConnected:true,dataset:{page:'2',ready:'true',imagesReady:'true',nativeProofDeferred:'true',updating:'true',renderPath:'direct'},dispatchEvent(e){delete this.dataset.basePreviewFrameObservation;if(live)this.dataset.basePreviewFrameObservation=JSON.stringify({schema:'current-base-preview-frame-v1',edition,page,width:2,height:1,current:true,imagesReady:true,nativeProofDeferred:true,saveVerified:false});}};
 const old=globalThis.document;globalThis.document={getElementById:id=>({'pdf-compare-stage':stage,'pdf-compare-before':before,'pdf-compare-after':after,'pdf-compare':pane,'pdf-compare-page':select}[id])};
 try{
  const v=await captureCurrentBaseFrame({edition,page}),r=decodeCurrentBasePreviewPair(v,{edition,page});
  assert.equal(r?.schema,'actual-current-base-preview-canvas-v1');assert.equal(r.changedPixels,2);assert.equal(r.privateGenerationCurrentAtSnapshot,true);assert.equal(r.nativeProofDeferred,true);assert.equal(r.semanticApproved,false);assert.equal(r.saveVerified,false);assert.equal(Object.hasOwn(r,'original'),false);
  assert.equal(decodeCurrentBasePreviewPair({...v,nativeProofDeferred:false},{edition,page}),null);assert.equal(decodeCurrentBasePreviewPair({...v,originalSHA:'b'.repeat(64)},{edition,page}),null);
  live=false;assert.equal((await captureCurrentBaseFrame({edition,page})).held,'base-generation-held');live=true;select.value='1';assert.equal((await captureCurrentBaseFrame({edition,page})).held,'base-generation-held');select.value='2';
  drift=true;reads=0;assert.equal((await captureCurrentBaseFrame({edition,page})).held,'base-terminal-held');drift=false;delete stage.dataset.nativeProofDeferred;assert.equal((await captureCurrentBaseFrame({edition,page})).held,'base-generation-held');
 }finally{if(old===undefined)delete globalThis.document;else globalThis.document=old;}
});