import test from 'node:test';import assert from 'node:assert/strict';import {projectNovelContextualEvidence} from './current-product-qa-novel-contextual.mjs';
const H=x=>x.repeat(64),base={revision:1,memoryRows:[{key:H('a'),targetSHA:H('b')}]},after={revision:2,memoryRows:[...base.memoryRows,{key:H('c'),targetSHA:H('d')}]},row={kind:'body',sourceSHA:H('e'),targetSHA:H('d'),sourceAnchorSHA:H('f')};
const report={input:1,eligible:1,alreadyBound:0,duplicateOrHeld:0,reproofRejected:0,capacityHeld:0,newPairs:1,conflictBlocked:0,durableReadback:true,changed:true};
test('actual contextual counters distinct from durable key and exact current target join; never automatic semantic',()=>{
 const terminal={schema:'contextual-memory-observation-v1',base:null,incremental:report},pages=[{bodyPaired:true,observedPairIdentityComplete:true,rows:[row]}],args={terminal,current:terminal,before:base,after,pages};
 const q=projectNovelContextualEvidence(args);assert.equal(q.actualNewKeys,1);assert.equal(q.currentUniqueTargetJoins,1);assert.equal(q.exactCountAgreement,true);assert.equal(q.independentContextApproval,false);
 assert.equal(projectNovelContextualEvidence({...args,current:{...terminal,incremental:null}}),null);
 assert.equal(projectNovelContextualEvidence({...args,pages:[{...pages[0],rows:[row,row]}]}).currentUniqueTargetJoins,0);
 assert.equal(projectNovelContextualEvidence({...args,after:base}).exactCountAgreement,false);
});
