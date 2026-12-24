import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {planSourceGraphics,observeGraphicRegions,projectGraphicObservation} from './current-product-qa-graphics.mjs';
import {selectGraphicNegatives,bindGraphicNegativePage,observeBoundGraphicNegatives,projectTsvSignals} from './graphic-negative-pass.mjs';
const h=b=>createHash('sha256').update(b).digest('hex'),edition='a'.repeat(64),packageSHA='b'.repeat(64),manifestSHA='c'.repeat(64),sourceNativeSHA='d'.repeat(64),sourceGeometrySHA='e'.repeat(64);
const ops={save:1,restore:2,transform:3,paintImageXObjectRepeat:4};
const view={width:60,height:60,convertToViewportPoint:(x,y)=>[x,60-y]};
const graph=planSourceGraphics({fnArray:[4],argsArray:[['x',10,10,[0,0,20,20,40,40]]]},ops,view,0);
const frame={width:60,height:60,pixels:Buffer.alloc(60*60*3,255)};
for(let y=30;y<40;y++)for(let x=20;x<30;x++)frame.pixels[(y*60+x)*3]=x;
function scopeFixture(){
 let count=0;const g=projectGraphicObservation({...graph,regions:observeGraphicRegions(graph,frame,null,()=>++count===3?[{text:'prior positive'}]:[],()=>({rows:[]}))});
 const p={schema:'actual-current-page-qa-projection-v1',document:'fake-doc',page:1,edition,packageSHA,sourceNativeSHA,sourceGeometrySHA,sourceRegionAcceptance:'unknown',sourceGraphicObservation:g,rows:[]};
 const receiptBytes=Buffer.from(JSON.stringify({schema:4,manifestSha:manifestSHA,packageSha:packageSHA,receipts:[{id:p.document,sourceSha:edition,packageSha:packageSHA,pages:1,pagesObserved:[p]}]}));
 const args={receiptBytes,receiptSHA:h(receiptBytes),manifestSHA,packageSHA,expectedNegativeCount:2};
 const scope=selectGraphicNegatives(args).pages[0],current={document:p.document,page:1,edition,sourceNativeSHA,sourceGeometrySHA,graphicPlan:graph,frame};
 return {scope,current,args,p};
}
const header='level\tpage_num\tblock_num\tpar_num\tline_num\tword_num\tleft\ttop\twidth\theight\tconf\ttext\n';
const word=(conf,text)=>'5\t1\t1\t1\t1\t1\t0\t0\t3\t3\t'+conf+'\t'+text+'\n';
test('exact prior negatives only, no current operator/geometry drift or omitted count',()=>{
 const {scope,current,args}=scopeFixture();assert.equal(scope.negativeRegions.length,2);assert(bindGraphicNegativePage(scope,current));
 for(const bad of [{...args,expectedNegativeCount:3},{...args,receiptSHA:'0'.repeat(64)},{...args,packageSHA:'0'.repeat(64)}])assert.throws(()=>selectGraphicNegatives(bad));
 for(const bad of [{...current,edition:'0'.repeat(64)},{...current,sourceGeometrySHA:'0'.repeat(64)},{...current,graphicPlan:{...graph,operatorSequenceSHA:'0'.repeat(64)}},{...current,graphicPlan:{...graph,regions:graph.regions.map((r,i)=>i===0?{...r,pixelBox:[0,0,1,1]}:r)}}])assert.throws(()=>bindGraphicNegativePage(scope,bad));
});
test('blank rendered crop only; alternate scale/PSM strong positive remains review, not acceptance',async()=>{
 const {scope,current}=scopeFixture(),seen=[];
 const result=await observeBoundGraphicNegatives(scope,current,{recognize:async(_b,input,opt)=>{seen.push([input.width,opt.psm]);return header+word(93,'Mark');}});
 assert.deepEqual(seen,[[20,6],[20,11]]);
 assert.equal(result.regionCount,2);assert.equal(result.calls,2);assert.equal(result.acceptance,false);
 assert.equal(result.results[0].state,'blank-rendered-crop-only');
 assert.equal(result.results[1].state,'positive-source-region-review');
 assert.equal(result.results[1].semanticAcceptance,'unknown');
 assert(!JSON.stringify(result).includes('Mark'));
});
test('weak/nonLatin evidence remains distinct, no text cannot prove nonuniform photo',async()=>{
 const {scope,current}=scopeFixture(),one=await observeBoundGraphicNegatives(scope,current,{recognize:async()=>header+word(30,'x')+word(90,'中文')});
 assert.equal(one.results[1].state,'weak-or-unreadable-region-review');
 const zero=await observeBoundGraphicNegatives(scope,current,{recognize:async()=>header});assert.equal(zero.results[1].state,'nonuniform-ocr-negative-unverified');
 const err=await observeBoundGraphicNegatives(scope,current,{recognize:async()=>{throw Error('private content must not print');}});assert.equal(err.results[1].state,'ocr-held');assert(!JSON.stringify(err).includes('private content'));
 assert.deepEqual(projectTsvSignals(header+word(10,'x'),{width:10,height:10}).strongEnglishLineSHA,[]);
 assert.deepEqual(projectTsvSignals(header+word(90,'Mark')+word(120,'malformed'),{width:10,height:10}).strongEnglishLineSHA,[]);
});
test('exact expected label evidence and unrecovered labels distinct, other region refused',async()=>{
 const {scope,current}=scopeFixture(),expectedLabels=[{operatorIndex:0,boundOrdinal:1,sourceSHA:h('Mark')}];
 const yes=await observeBoundGraphicNegatives(scope,current,{expectedLabels,recognize:async()=>header+word(90,'Mark')});assert.equal(yes.results[1].expectedRecovered,1);
 const no=await observeBoundGraphicNegatives(scope,current,{expectedLabels,recognize:async()=>header+word(90,'Other')});assert.equal(no.results[1].state,'expected-label-unrecovered');
 await assert.rejects(observeBoundGraphicNegatives(scope,current,{expectedLabels:[{...expectedLabels[0],boundOrdinal:2}],recognize:async()=>header}));
});
