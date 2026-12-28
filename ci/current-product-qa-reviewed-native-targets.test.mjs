import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {selectedNativeTargets,projectSelectedNativeOwners,boundedPassiveRotatedStage,singleKlaNativeTarget,projectKlaDiagnosticResult,projectKlaDiagnosticStage} from './current-product-qa-reviewed-native-targets.mjs';
import {captureCurrentPreviewFrame,decodePreviewPair,projectRotatedNativeFrame,readRotatedNativeFrame} from './current-product-qa-preview.mjs';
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

test('Fo04 native rotated current observation independently checks exact selected pixel union and redacts artifact',()=>{
 const target=selectedNativeTargets[6],selected=target.selected[0],row=selected.owners[0],w=4,h=4,a=Buffer.alloc(w*h*4,255),b=Buffer.from(a);
 b.fill(0,(w+1)*4,(w+1)*4+3);
 const observation={schema:'rotated-native-direct-preview-v1',edition:target.edition,page:3,width:w,height:h,rotation:90,rows:[{ordinal:3,sourceSha:row.sourceSHA,targetSha:row.targetSHA,rect:[1,1,3,3],changedPixels:1}],previewVerified:true,saveVerified:false};
 const raw={w,h,route:'direct',originalSHA:H(a),targetSHA:H(b),original:a.toString('base64'),target:b.toString('base64'),rotated:observation,adaptiveTrace:['rotated-direct-enter','rotated-direct-current-frame']};
 const pair=decodePreviewPair(raw);assert.ok(pair);assert.equal(readRotatedNativeFrame(pair.receipt.rotated,{edition:target.edition,page:3}).exteriorPreserved,true);
 assert.equal(readRotatedNativeFrame({...pair.receipt.rotated},{edition:target.edition,page:3}),null);
 const foreign=Buffer.from(b);foreign.fill(0,0,3);assert.equal(decodePreviewPair({...raw,targetSHA:H(foreign),target:foreign.toString('base64')}),null);
 assert.equal(decodePreviewPair({...raw,rotated:{...observation,rows:[{...observation.rows[0],changedPixels:2}]}}),null);
 assert.equal(decodePreviewPair({...raw,rotated:{...observation,rows:[observation.rows[0],{...observation.rows[0],ordinal:4}]}}),null);
 const dom={body:{3:{source:['','','','synthetic source'],target:['','','','示意譯文']}}};
 const report=projectSelectedNativeOwners({target,selected,dom,pair});
 assert.equal(report.physicalAcceptance,'held');assert.equal(report.owners[0].physical,false);
 assert.equal(report.exteriorPreserved,true);assert.equal(Object.hasOwn(report,'changedPixels'),false);assert.equal(report.owners[0].changedPixels,0);assert.deepEqual(report.adaptiveTrace,['rotated-direct-enter','rotated-direct-current-frame']);
 assert.equal(/"rect":|"geometrySha":|"anchorSha":|RegionSha":|FrameSHA":|"originalSHA":|"width":|"height":|synthetic source|示意譯文/u.test(JSON.stringify(report)),false);
});

test('late or absent rotated passive stage never masks the actual selected result',async()=>{
 assert.deepEqual(await boundedPassiveRotatedStage(()=>['rotated-direct-enter']),['rotated-direct-enter']);
 assert.equal(await boundedPassiveRotatedStage(async()=>{throw Error('closed browser');}),null);
 let finish;const neverUntilReleased=new Promise(resolve=>{finish=resolve;});
 const result=Object.freeze({physicalAcceptance:'held'}),observed=await boundedPassiveRotatedStage(()=>neverUntilReleased);
 assert.equal(observed,null);finish(['rotated-direct-current-frame']);
 assert.equal(result.physicalAcceptance,'held');
});
test('shared vector target exports only selected KLA identity and closed stage/current/count, not derived or other owner data',()=>{
 const selected=singleKlaNativeTarget.selected[0];assert.deepEqual(selected.owners.map(o=>o.ordinal),[4]);
 const expected=selected.owners[0],other=selectedNativeTargets[5].selected[0].owners[1],r={page:6,edition:singleKlaNativeTarget.edition,bodyOnly:false,owners:[{...expected,body:true,physical:true,changedPixels:5,beforeRegionSha:H('derived'),graphicGraphSHA:H('graph')}],physicalAcceptance:'verified-selected-owners',changedPixels:999,width:10,height:10,originalSHA:H('original'),adaptiveTrace:{stages:['adaptive-raster-label-omission-held','not-closed']}};
 const result=projectKlaDiagnosticResult(r);assert.equal(result.physicalAcceptance,'verified-selected-owners');assert.equal(result.owners[0].changedPixels,5);assert.deepEqual(result.adaptiveTrace.stages,['adaptive-raster-label-omission-held']);
 assert.equal(/RegionSha|graphicGraphSHA|originalSHA|width|height|999|not-closed/u.test(JSON.stringify(result)),false);
 assert.equal(projectKlaDiagnosticResult({...r,owners:[...r.owners,other]}),null);
});
test('selected KLA current page does not imply its passive trace belongs to this generation',()=>{
 const last={page:6,committedPage:6,ready:true,imagesReady:true,updating:false,adaptiveTrace:{stages:['adaptive-raster-label-omission-held']}};
 assert.deepEqual(projectKlaDiagnosticStage(last,5).adaptiveTrace.stages,[]);
 assert.deepEqual(projectKlaDiagnosticStage(last,null).adaptiveTrace.stages,[]);
 assert.deepEqual(projectKlaDiagnosticStage(last,6).adaptiveTrace.stages,['adaptive-raster-label-omission-held']);
 assert.equal(projectKlaDiagnosticStage(last,6).current,true);
});

test('selected KLA terminal refusal emits only one closed selected reason, not other owner/stale/duplicate',()=>{const last={page:6,committedPage:6,ready:true,imagesReady:true,updating:false,adaptiveTrace:{stages:['native-raster-label-owner-5-host-compose-held','native-raster-label-owner-4-backdrop-held','native-raster-label-owner-4-unknown-held']}};const good=projectKlaDiagnosticStage(last,6);assert.deepEqual(good.selectedCarrierRefusal,{reason:'backdrop-held',count:1});assert.deepEqual(good.adaptiveTrace.stages,[]);assert.equal(/owner-5|unknown-held|owner-4/u.test(JSON.stringify(good)),false);assert.deepEqual(projectKlaDiagnosticStage(last,5).selectedCarrierRefusal,{reason:null,count:0});assert.deepEqual(projectKlaDiagnosticStage({...last,ready:false},6).selectedCarrierRefusal,{reason:null,count:0});last.adaptiveTrace.stages.push('native-raster-label-owner-4-backdrop-held');assert.deepEqual(projectKlaDiagnosticStage(last,6).selectedCarrierRefusal,{reason:null,count:0});});

import {projectActualLocalModelCount} from './current-product-qa-reviewed-native-targets.mjs';
test('current actual model count is not absent publisher witness fallback',()=>{assert.equal(projectActualLocalModelCount(null),null);assert.equal(projectActualLocalModelCount([]),null);assert.equal(projectActualLocalModelCount([0,0,null]),null);assert.equal(projectActualLocalModelCount([0,0,0]),0);assert.equal(projectActualLocalModelCount([2,3,1]),6);});
