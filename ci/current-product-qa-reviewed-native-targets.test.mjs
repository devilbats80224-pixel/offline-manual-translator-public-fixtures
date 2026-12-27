import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {selectedNativeTargets,projectSelectedNativeOwners} from './current-product-qa-reviewed-native-targets.mjs';
import {captureCurrentPreviewFrame,decodePreviewPair} from './current-product-qa-preview.mjs';
const H=x=>createHash('sha256').update(x).digest('hex');
test('exact closed selection observes only TEL whole p2/p3 and KLA p6 three typed rows, not generic change',async()=>{
 const tel=selectedNativeTargets[2],kla=selectedNativeTargets[5],selected=kla.selected[0];
 assert.deepEqual(tel.selected.map(x=>[x.page,x.owners.map(o=>o.ordinal)]),[[2,[3]],[3,[3]]]);
 assert.deepEqual(selected.owners.map(x=>[x.ordinal,x.typedLabelRole]),[[4,'short-label'],[5,'navigation-control-label'],[10,'wafer-workpiece-noun']]);
 const source=[],target=[];for(const [i,s,t] of [[4,'Stylus XY','探針 XY'],[5,'Position','位置（Position）'],[10,'Wafer','晶圓（Wafer）']]){source[i]=s;target[i]=t;}
 const dom={body:{6:{source,target}}},rows=selected.owners.map((x,i)=>({ordinal:x.ordinal,sourceSha:x.sourceSHA,targetSha:x.targetSHA,role:'reviewed-native-raster-label-v1',typedLabelRole:x.typedLabelRole,displayTargetSha:x.displayTargetSha,graphicGraphSHA:H('graph'),anchorSha:H('anchor'+i),geometrySha:H('geometry'+i),beforeRegionSha:H('before'+i),afterRegionSha:H('after'+i),changedPixels:1,sourceLines:1,targetLines:1,kind:'adaptive-owner-region',previewOnly:true,saveVerified:false}));
 const a=Buffer.from([255,255,255,255,255,255,255,255,255,255,255,255]),b=Buffer.from([0,0,0,255,0,0,0,255,0,0,0,255]),adaptive={schema:'adaptive-owner-preview-placement-v1',edition:kla.edition,page:6,rows};
 const pair=decodePreviewPair({w:3,h:1,route:'direct',originalSHA:H(a),targetSHA:H(b),original:a.toString('base64'),target:b.toString('base64'),adaptive});assert.ok(pair);
 const good=()=>projectSelectedNativeOwners({target:kla,selected,dom,pair});assert.equal(good().physicalAcceptance,'verified-selected-owners');
 assert.equal(projectSelectedNativeOwners({target:{...kla},selected,dom,pair}),null);
 assert.equal(projectSelectedNativeOwners({target:kla,selected,dom,pair:{...pair,receipt:{...pair.receipt,adaptive:undefined}}}).physicalAcceptance,'held');
 const edited={...dom,body:{6:{source,target:target.map((v,i)=>i===10?'晶圓':v)}}};assert.equal(projectSelectedNativeOwners({target:kla,selected,dom:edited,pair}).physicalAcceptance,'held');
 const wrong={...pair,receipt:{...pair.receipt,adaptive:{...adaptive,rows:rows.map((r,i)=>i===2?{...r,displayTargetSha:r.targetSha}:r)}}};assert.equal(projectSelectedNativeOwners({target:kla,selected,dom,pair:wrong}).physicalAcceptance,'held');
});

test('KLA replay selects one existing exact p6 owner and cannot assert the other two',async()=>{
 const {singleKlaNativeTarget:t}=await import('./current-product-qa-reviewed-native-targets.mjs');
 assert.deepEqual(t.selected.map(x=>[x.page,x.owners.map(o=>o.ordinal)]),[[6,[4]]]);
 assert.deepEqual(t.selected[0].owners,[selectedNativeTargets[5].selected[0].owners[0]]);
 assert.equal(projectSelectedNativeOwners({target:t,selected:selectedNativeTargets[5].selected[0],dom:{},pair:{}}),null);
});
test('KLA diagnostic projects only existing selected identities, count/current and closed page trace',async()=>{
 const {singleKlaNativeTarget:t,projectKlaDiagnosticResult}=await import('./current-product-qa-reviewed-native-targets.mjs'),o=t.selected[0].owners[0],owner={...o,body:true,physical:true,changedPixels:17,geometrySha:H('secret'),graphicGraphSHA:H('secret')};
 const input={page:6,edition:t.edition,bodyOnly:false,owners:[owner],changedPixels:500,physicalAcceptance:'verified-selected-owners',width:42,originalSHA:H('secret'),targetFrameSHA:H('secret'),adaptiveTrace:{stages:['adaptive-raster-label-role-held','private other value'],traceSHA:H('secret')}};
 const result=projectKlaDiagnosticResult(input);assert.equal(result.physicalAcceptance,'verified-selected-owners');assert.equal(result.owners[0].changedPixels,17);assert.deepEqual(result.adaptiveTrace,{stages:['adaptive-raster-label-role-held'],scope:'page-only-not-owner-attributed'});assert.equal(JSON.stringify(result).includes(H('secret')),false);assert.equal(Object.hasOwn(result,'changedPixels'),false);assert.equal(Object.hasOwn(result,'width'),false);assert.equal(projectKlaDiagnosticResult({...input,owners:[owner,owner]}),null);
});
