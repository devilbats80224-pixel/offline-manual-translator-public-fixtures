import assert from 'node:assert/strict';
import test from 'node:test';
import {createHash} from 'node:crypto';
import {domWitness,validateNativeBodyProjectionWitness} from './current-product-qa-dom-witness.mjs';
const sha=s=>createHash('sha256').update(s).digest('hex');
const source='Invented cleaning label', target='清潔標籤', edition='a'.repeat(64);
const members=[{page:1,ordinal:1}];
const marker={members,sourceSHA:sha(source),targetSHA:sha(target),singleMemberMainRole:'reviewed-typed-label-v1'};
const reading={members,status:'whole-reading-screened',source,target};
function withDom(g,fn){
 const txt=textContent=>({textContent});
 const node={dataset:{members:JSON.stringify(members),nativeParagraphObservation:'whole-reading-screened'},querySelector:s=>txt(s.includes('source')?source:target)};
 const translation={textContent:target,dataset:{nativeBodyResults:JSON.stringify([source]),nativeBodyProjectedResults:JSON.stringify([target]),nativeBodyGroups:JSON.stringify([g])}};
 const card={querySelector:s=>s==='h3'?txt('PDF 第 1 頁'):s.includes('translation')?translation:txt(source),querySelectorAll:s=>s.includes('data-native-paragraph-observation')?[node]:[]};
 const progress={dataset:{},dispatchEvent(){this.dataset.nativeSelectedMainObservation=JSON.stringify({schema:'current-selected-native-main-observation-v1',edition,page:1,paragraphs:[reading],cross:[],split:[]});}};
 const prior=globalThis.document;globalThis.document={querySelectorAll:s=>s==='#results > section'?[card]:[],getElementById:s=>s==='progress'?progress:null};
 try{return fn();}finally{if(prior===undefined)delete globalThis.document;else globalThis.document=prior;}
}
test('exact current typed label is observed once and still requires live matching hash and ownership',()=>{
 const observed=withDom(marker,()=>domWitness({edition,page:1}));
 assert.equal(validateNativeBodyProjectionWitness(observed),true);
 for(const mutate of [v=>v.body[1].projection.groups[0].targetSHA='b'.repeat(64),v=>v.body[1].projection.groups[0].members.push({page:1,ordinal:2}),v=>v.liveNativeParagraphs[0].target='外來標籤',v=>v.liveNativeParagraphs=[],v=>v.body[1].projection.groups[0].singleMemberMainRole='unknown-role',v=>v.body[1].projection.results[0]=source]){
  const v=structuredClone(observed);mutate(v);assert.equal(validateNativeBodyProjectionWitness(v),false);
 }
 assert.throws(()=>withDom({...marker,singleMemberMainRole:'unknown-role'},()=>domWitness({edition,page:1})),/invalid projected group/);
});
