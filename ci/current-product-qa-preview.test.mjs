import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {captureCurrentPreviewFrame,decodePreviewPair,previewPpm,projectPreviewAssociation} from './current-product-qa-preview.mjs';
const sha=x=>createHash('sha256').update(x).digest('hex');
test('actual Preview-only receipt independently checks current opaque frame hashes, does not imply Save or Chinese identity',()=>{
 const a=Buffer.from([255,255,255,255,255,255,255,255]),b=Buffer.from([0,0,0,255,255,255,255,255]);
 const raw={w:2,h:1,route:'direct',originalSHA:sha(a),targetSHA:sha(b),original:a.toString('base64'),target:b.toString('base64')};
 const pair=decodePreviewPair(raw);assert.ok(pair);assert.equal(pair.receipt.changedPixels,1);assert.equal(pair.receipt.saveVerified,false);assert.equal(pair.receipt.privateGenerationCurrent,true);
 assert.equal(previewPpm(pair.source).length,17);assert.equal(decodePreviewPair({...raw,targetSHA:sha(a)}),null);
 const bad=Buffer.from(b);bad[3]=254;assert.equal(decodePreviewPair({...raw,target:bad.toString('base64'),targetSHA:sha(bad)}),null);
 assert.equal(decodePreviewPair({...raw,route:'foreign'}),null);
});
test('current product frame witness is required and cannot be synthesized by a missing or mismatched stage receipt',async()=>{
 const data=new Uint8ClampedArray([255,255,255,255]),canvas=()=>({width:1,height:1,isConnected:true,getContext:()=>({getImageData:()=>({data:data.slice()})})}),a=canvas(),b=canvas();
 const edition='a'.repeat(64),proof={schema:'current-preview-frame-v1',edition,page:1,width:1,height:1,current:true},stage={dataset:{renderPath:'direct'},dispatchEvent(){this.dataset.previewFrameObservation=JSON.stringify(proof);}};
 const original=globalThis.document;globalThis.document={getElementById:id=>({'pdf-compare-stage':stage,'pdf-compare-before':a,'pdf-compare-after':b}[id])};
 try{assert.ok(await captureCurrentPreviewFrame({edition,page:1}));proof.current=false;assert.equal(await captureCurrentPreviewFrame({edition,page:1}),null);proof.current=true;proof.page=2;assert.equal(await captureCurrentPreviewFrame({edition,page:1}),null);}finally{globalThis.document=original;}
});

test('418 exact verified static seed target hashes are actual baseline/readback, never new promotion; SOP stays isolated',()=>{
 const edition='b'.repeat(64),seeds=Array.from({length:418},(_,i)=>({key:sha(String(i)),translation:'核對'+i,targetSHA:sha('核對'+i)})),rows=seeds.map(({key,targetSHA})=>({key,targetSHA})),before={records:0,revision:2,memoryRows:rows},after={records:1,revision:3,memoryRows:[...rows,{key:sha('new'),targetSHA:sha('新譯文')}]},terminal={edition,historySaved:true};
 const result=projectPreviewAssociation({mode:'ordinary',edition,seeds,before,after,terminal});assert.equal(result.seedReadbackCount,418);assert.equal(result.newUnverifiedCount,1);assert.equal(result.automaticPromotion,false);
 assert.equal(projectPreviewAssociation({mode:'ordinary',edition,seeds,before,after:{...after,memoryRows:after.memoryRows.slice(1)},terminal}),null);
 assert.equal(projectPreviewAssociation({mode:'ordinary',edition,seeds,before:{...before,memoryRows:rows.map((r,i)=>i? r:{...r,targetSHA:sha('wrong')})},after,terminal}),null);
 const empty={records:0,revision:null,memoryRows:[]};assert.equal(projectPreviewAssociation({mode:'sop',edition,seeds:[],before:empty,after:empty,terminal:{edition,historySaved:false}}).seedReadbackCount,0);
 assert.equal(projectPreviewAssociation({mode:'sop',edition,seeds:[],before:empty,after,terminal:{edition,historySaved:false}}),null);
});
