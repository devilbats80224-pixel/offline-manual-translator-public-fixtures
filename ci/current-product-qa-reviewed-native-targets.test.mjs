import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {selectedNativeTargets,projectSelectedNativeOwners,projectLithiusDiagnosticResult,projectLithiusDiagnosticStage} from './current-product-qa-reviewed-native-targets.mjs';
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

test('exact TEL diagnostic redacts all derived source/frame/region/geometry identifiers and keeps closed stage only',()=>{
 const target=selectedNativeTargets[2],selected=target.selected[0],expected=selected.owners[0],result={page:2,edition:target.edition,owners:[{...expected,body:true,physical:true,changedPixels:123,beforeRegionSha:'private',afterRegionSha:'private',geometrySha:'private',anchorSha:'private'}],bodyOnly:false,physicalAcceptance:'verified-selected-owners',originalSHA:'private',targetFrameSHA:'private',width:100,height:100,adaptiveTrace:{stages:['adaptive-primary-target-grammar-held','asp-'+'a'.repeat(64),'untrusted'],'sha':'private'}};
 const r=projectLithiusDiagnosticResult(result,selected);assert.deepEqual(r.owners,[{ordinal:expected.ordinal,sourceSHA:expected.sourceSHA,targetSHA:expected.targetSHA,body:true,physical:true,changedPixels:123}]);assert.deepEqual(r.adaptiveTrace.stages,['adaptive-primary-target-grammar-held']);
 assert.equal(r.physicalAcceptance,'verified-selected-owners');assert.equal(r.saveVerified,false);assert.equal(JSON.stringify(r).includes('private'),false);assert.equal(r.width,undefined);
 assert.equal(projectLithiusDiagnosticResult({...result,owners:[{...result.owners[0],targetSHA:'foreign'}]},selected),null);
 assert.equal(projectLithiusDiagnosticResult({...result,owners:[{...result.owners[0],changedPixels:1440001}]},selected).physicalAcceptance,'held');
 const stage=projectLithiusDiagnosticStage({page:2,committedPage:2,ready:true,imagesReady:true,updating:false,adaptiveTrace:result.adaptiveTrace,geometry:'private'},selected);assert.equal(stage.current,true);assert.equal(JSON.stringify(stage).includes('private'),false);assert.equal(projectLithiusDiagnosticStage({page:3},selected),null);
});

test('selected passive stage never borrows another page trace',async()=>{
 const {projectSelectedNativePassiveStage,selectedNativeTargets}=await import('./current-product-qa-reviewed-native-targets.mjs'),selected=selectedNativeTargets[2].selected[0],stage={page:2,committedPage:2,ready:true,imagesReady:true,updating:false,tracePage:2,trace:['ordinary-primary-authored-font-resource-face-held']};
 assert.deepEqual(projectSelectedNativePassiveStage(stage,selected,17)?.adaptiveTrace.stages,stage.trace);
 assert.deepEqual(projectSelectedNativePassiveStage({...stage,tracePage:3},selected,17)?.adaptiveTrace.stages,[]);
 assert.equal(projectSelectedNativePassiveStage({...stage,page:3},selected,17),null);
});
