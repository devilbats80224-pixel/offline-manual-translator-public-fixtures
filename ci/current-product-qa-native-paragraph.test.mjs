import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {captureNativeReadingGroups} from './current-product-qa-native-reading-groups.mjs';
import {projectNativeParagraphs,validateNativeParagraphProjection,nativeParagraphFailureReport} from './current-product-qa-native-paragraph.mjs';
const H=x=>createHash('sha256').update(x).digest('hex'),hash=x=>H(JSON.stringify(x));
function fixture(){
 const edition=H('edition'),page=1,geometry='[view,0]';
 const item=(str,x)=>({str,dir:'ltr',transform:[10,0,0,10,x,20],width:5,height:10,hasEOL:false,fontName:'f'});
 const raw={items:[item('A',0),item('B',20)]};
 const project=r=>({text:r.map(x=>x.str).join(''),orig:r.map(x=>x.str).join(''),x:r[0].transform[4],y:20,w:r.length*5,h:10});
 const boxes=raw.items.map(r=>({...project([r]),noOverlay:false}));
 const section={p:1,units:boxes.map(b=>({text:b.text,orig:b.orig,boxes:[b]}))};
 const items=raw.items.map(x=>({text:x.str,x:x.transform[4],y:20,w:5,h:10}));
 const lineBytes=b=>JSON.stringify(['text','orig','x','y','w','h','noOverlay'].map(k=>b[k]));
 const rows=boxes.map((b,i)=>({ordinal:i,sourceSHA:H(b.text),geometrySHA:hash([lineBytes(b)]),indices:[i],lineItemSHAs:[hash([[raw.items[i].str,'ltr',raw.items[i].transform,5,10,false,'f']])],role:'native-extraction-source-items-only'}));
 const owned={itemCount:2,rows};
 const readingGroups=captureNativeReadingGroups({raw,section,native:items,geometry,edition,page,ownershipForPage:()=>owned,lineProjection:project});
 const group={role:'native-continued-paragraph',members:[{page:1,ordinal:0},{page:1,ordinal:1}],source:'A B'};
 const members=[{page:1,ordinal:1},{page:1,ordinal:2}],reading={members,status:'whole-reading-screened',source:'A B',target:'中文'};
 const observed={1:{groups:[reading],visible:{source:'A B',target:'中文'}}},live=[reading];
 const args={edition,sourcePages:[{items,geometry,readingGroups}],body:{1:{source:['A','B'],target:['A','B']}},observed,saved:structuredClone(observed),live,savedLive:structuredClone(live),doc:{},groupsForPage:()=>[group],screen:(_g,_d,x)=>x.text==='中文'?{reading:'whole-reading-screened'}:null};
 const d={sourceSha:edition,pages:1,pagesObserved:[{page,edition,sourceNativeItems:2,sourceNativeSHA:hash(items),sourceGeometrySHA:H(geometry),rows:['A','B'].map((x,i)=>({kind:'body',ordinal:i+1,sourceSHA:H(x),targetSHA:H(x)}))}]};
 return {args,d};
}
test('whole group observed before/after Save independently, physical members still original, no target text or approval in receipt',()=>{
 const {args,d}=fixture(),r=projectNativeParagraphs(args);assert.equal(r.rows[0].status,'whole-reading-screened');assert.equal(r.rows[0].physicalMemberState,'all-original');assert.equal(r.rows[0].semanticAcceptance,'unknown');assert.equal(r.rows[0].placementAcceptance,'unknown');assert.equal(r.rows[0].automaticPromotion,false);assert.equal(r.rows[0].targetSHA,H('中文'));assert.equal(validateNativeParagraphProjection(r,d),true);assert.equal(JSON.stringify(r).includes('中文'),false);
 const bad=structuredClone(r);bad.rows[0].members[1].proof.groupSHA=H('fake');bad.indexSHA=hash(bad.rows);assert.equal(validateNativeParagraphProjection(bad,d),false);
});
test('held and absent separate from stale, wrong target, duplicate, forged, mismatched visible or source',()=>{
 for(const status of ['whole-reading-held','whole-reading-absent']){
  const {args}=fixture(),o=args.observed[1];if(status==='whole-reading-held'){o.groups[0].status=status;o.groups[0].target=null;}else o.groups=[];
  o.visible=null;args.live=structuredClone(o.groups);args.savedLive=structuredClone(args.live);args.saved=structuredClone(args.observed);
  assert.equal(projectNativeParagraphs(args).rows[0].status,status);
 }
 for(const change of [a=>a.savedLive=[],a=>a.saved[1].groups=[],a=>a.observed[1].visible.target='foreign',a=>{a.observed[1].groups.push(a.observed[1].groups[0]);a.saved=structuredClone(a.observed);},a=>{a.body[1].source[0]='forged';},a=>{a.live[0].target='wrong';a.savedLive=structuredClone(a.live);a.observed[1].visible.target='wrong';a.saved=structuredClone(a.observed);}]){
  const {args}=fixture();change(args);assert.equal(projectNativeParagraphs(args).rows[0].status,'whole-reading-unbound');
 }
});

test('attempted screened then stale redraw before/after Save stays stale, never absent or accepted',()=>{
 const {args,d}=fixture();
 assert.equal(projectNativeParagraphs(args).rows[0].status,'whole-reading-screened');
 const original=args.observed[1].groups[0];
 const stale={...original,status:'whole-reading-stale',target:null};
 args.observed={1:{groups:[stale],visible:null}};args.saved=structuredClone(args.observed);args.live=[stale];args.savedLive=structuredClone(args.live);
 const receipt=projectNativeParagraphs(args);
 assert.equal(receipt.rows[0].status,'whole-reading-stale');
 assert.equal(receipt.rows[0].targetSHA,null);
 assert.equal(receipt.rows[0].physicalMemberState,'all-original');
 assert.equal(validateNativeParagraphProjection(receipt,d),true);
 // A stale marker without exact source binding or with a target is unknown.
 for(const x of [{...stale,source:null},{...stale,target:'foreign'},{...stale,status:'whole-reading-unbound',source:null}]){
  args.observed={1:{groups:[x],visible:null}};args.saved=structuredClone(args.observed);args.live=[x];args.savedLive=structuredClone(args.live);
  assert.equal(projectNativeParagraphs(args).rows[0].status,'whole-reading-unbound');
 }
});

test('live held group failure is a closed stage only, independently bound before and after Save',()=>{
 const {args,d}=fixture(),held={...args.observed[1].groups[0],status:'whole-reading-held',target:null,failure:{stage:'local-renderer',issue:'protected-anchor-unmatched'}};
 const apply=x=>{args.observed={1:{groups:[x],visible:null}};args.saved=structuredClone(args.observed);args.live=[x];args.savedLive=structuredClone(args.live);};
 apply(held);
 let r=projectNativeParagraphs(args);assert.equal(r.rows[0].status,'whole-reading-held');assert.deepEqual(r.rows[0].failure,held.failure);assert.equal(r.rows[0].targetSHA,null);assert.equal(validateNativeParagraphProjection(r,d),true);
 const xdoc={...d,id:'synthetic',nativeParagraphs:r};assert.deepEqual(nativeParagraphFailureReport([xdoc]),{rows:[{document:'synthetic',edition:d.sourceSha,page:1,ordinals:[1,2],sourceSHA:H('A B'),stage:'local-renderer',issue:'protected-anchor-unmatched'}],sourceOnly:true,semanticAcceptance:'unknown',paintAuthority:false,automaticPromotion:false});
 for(const x of [{...held,failure:{stage:'local-renderer',issue:'foreign raw text'}},{...held,failure:{...held.failure,extra:'forbidden'}},{...held,status:'whole-reading-stale'}]){
  apply(x);r=projectNativeParagraphs(args);assert.equal(r.rows[0].status,'whole-reading-unbound');assert.equal(Object.hasOwn(r.rows[0],'failure'),false);
 }
 apply(held);args.savedLive[0].failure.issue='draft-empty';r=projectNativeParagraphs(args);assert.equal(r.rows[0].status,'whole-reading-unbound');assert.equal(Object.hasOwn(r.rows[0],'failure'),false);
 apply(held);r=projectNativeParagraphs(args);r.rows[0].failure.issue='foreign raw text';r.indexSHA=hash(r.rows);assert.equal(validateNativeParagraphProjection(r,d),false);
});

test('main reviewed group projection retains exact raw physical owner targets and validates current hash/observation',async()=>{
 const {domWitness,validateNativeBodyProjectionWitness}=await import('./current-product-qa-dom-witness.mjs');
 const source=['A','B','C'],raw=source.slice(),projected=['完整譯文','','C'],members=[{page:1,ordinal:1},{page:1,ordinal:2}],g={members,sourceSHA:H('A B'),targetSHA:H('完整譯文')};
 const reading={members,status:'whole-reading-screened',source:'A B',target:'完整譯文'};
 const group={dataset:{members:JSON.stringify(members),nativeParagraphObservation:reading.status},querySelector:k=>({textContent:k.includes('source')?reading.source:reading.target})};
 const tr={textContent:raw.join('\n'),dataset:{}},progress={dataset:{nativeParagraphObservation:JSON.stringify([reading])},dispatchEvent(){}};
 const card={querySelector:k=>k==='h3'?{textContent:'PDF 第 1 頁'}:k.includes('source')?{textContent:source.join('\n')}:tr,querySelectorAll:k=>k.includes('native-paragraph-observation')?[group]:[]};
 const previous=globalThis.document;
 try{
  globalThis.document={querySelectorAll:k=>k==='#results > section'?[card]:[],querySelector:()=>null,getElementById:k=>k==='progress'?progress:null};
  const old=domWitness();assert.deepEqual(old.body[1],{source,target:raw});
  assert.equal(validateNativeBodyProjectionWitness(old),true);
  const set=()=>{tr.textContent=projected.join('\n');tr.dataset={nativeBodyResults:JSON.stringify(raw),nativeBodyProjectedResults:JSON.stringify(projected),nativeBodyGroups:JSON.stringify([g])};};
  set();const actual=domWitness();assert.deepEqual(actual.body[1].target,raw);assert.deepEqual(actual.body[1].projection,{results:projected,groups:[g]});assert.equal(actual.nativeParagraphs[1].visible.target,'完整譯文');assert.equal(validateNativeBodyProjectionWitness(actual),true);
  for(const mutate of [
   w=>w.body[1].projection.groups[0].targetSHA=H('foreign'),
   w=>w.body[1].projection.groups[0].sourceSHA=H('foreign'),
   w=>w.body[1].projection.results[0]='另一個譯文',
   w=>w.body[1].projection.results[1]='not blank',
   w=>w.body[1].target[0]='完整譯文',
   w=>w.liveNativeParagraphs=[],
   w=>w.nativeParagraphs[1].groups[0].status='whole-reading-stale'
  ]){const forged=structuredClone(actual);mutate(forged);assert.equal(validateNativeBodyProjectionWitness(forged),false);}
  for(const mutate of [
   ()=>delete tr.dataset.nativeBodyGroups,
   ()=>tr.dataset.nativeBodyResults=JSON.stringify(['A','', 'C']),
   ()=>tr.dataset.nativeBodyProjectedResults=JSON.stringify(['完整譯文','','foreign']),
   ()=>tr.textContent='foreign',
   ()=>tr.dataset.nativeBodyGroups=JSON.stringify([{...g,members:[members[0],members[0]]}])
  ]){set();mutate();assert.throws(()=>domWitness());}
 }finally{globalThis.document=previous;}
});
test('reviewed main whole group requires independent exact source and does not reclassify physical owner rows',()=>{
 const {args,d}=fixture();
 const approved={role:'native-reviewed-complete-reading',members:[{page:1,ordinal:0},{page:1,ordinal:1}],source:'A B'};
 args.approvedGroupsForPage=()=>[approved];
 const r=projectNativeParagraphs(args);assert.equal(r.rows.length,1);assert.equal(r.rows[0].status,'whole-reading-screened');assert.equal(r.rows[0].physicalMemberState,'all-original');assert.equal(validateNativeParagraphProjection(r,d),true);
 args.body[1].target=['中文',''];const physical=projectNativeParagraphs(args);assert.equal(physical.rows[0].physicalMemberState,'not-all-original-or-unknown');
 args.body[1].source[0]='foreign';assert.equal(projectNativeParagraphs(args).rows[0].status,'whole-reading-unbound');
});

test('cross-page main projection requires paired live markers without granting physical row translation',async()=>{
 const {domWitness,validateNativeBodyProjectionWitness,collectNativeCrossMainWitness}=await import('./current-product-qa-dom-witness.mjs');
 const members=[{page:1,ordinal:2},{page:2,ordinal:1}],source=['A','B'],next=['C','D'],target='完整跨頁譯文',g={members,sourceSHA:H('B C'),targetSHA:H(target)};
 const mk=(p,raw,rows,side)=>{const tr={textContent:rows.join('\n'),dataset:{nativeBodyResults:JSON.stringify(raw),nativeBodyProjectedResults:JSON.stringify(rows),nativeBodyGroups:'[]',nativeCrossPageGroups:JSON.stringify([{...g,side}])}};
  const card={querySelector:k=>k==='h3'?{textContent:'PDF 第 '+p+' 頁'}:k.includes('source')?{textContent:raw.join('\n')}:tr,querySelectorAll:()=>[]};return {tr,card};};
 const l=mk(1,source,['A',target],'first'),r=mk(2,next,['','D'],'continuation'),progress={dataset:{nativeParagraphObservation:'[]',nativeCrossMainObservation:JSON.stringify([g])},dispatchEvent(){}};
 const previous=globalThis.document;
 try{globalThis.document={querySelectorAll:k=>k==='#results > section'?[l.card,r.card]:[],querySelector:()=>null,getElementById:k=>k==='progress'?progress:null};
  const actual=domWitness();assert.deepEqual(actual.body[1].target,source);assert.deepEqual(actual.body[2].target,next);assert.equal(actual.nativeParagraphs[1].visible,null);assert.equal(validateNativeBodyProjectionWitness(actual),true);assert.deepEqual(collectNativeCrossMainWitness(actual),[g]);
  for(const mutate of [
   w=>delete w.body[2],w=>delete w.body[2].projection.cross,w=>w.body[1].projection.cross[0].side='continuation',
   w=>w.body[1].projection.cross[0].targetSHA=H('foreign'),w=>w.body[2].projection.cross[0].sourceSHA=H('foreign'),
   w=>w.body[2].projection.results[0]='偽造譯文',w=>w.body[1].target[1]='獨立譯文',
   w=>w.liveNativeCrossMain=[],w=>w.liveNativeCrossMain=[{...g,targetSHA:H('foreign')}],w=>w.liveNativeCrossMain=[g,g]
  ]){const forged=structuredClone(actual);mutate(forged);assert.equal(validateNativeBodyProjectionWitness(forged),false);}
  progress.dataset.nativeCrossMainObservation='[]';assert.equal(validateNativeBodyProjectionWitness(domWitness()),false);
  progress.dataset.nativeCrossMainObservation=JSON.stringify([g]);delete r.tr.dataset.nativeCrossPageGroups;assert.throws(()=>domWitness());
 }finally{if(previous===undefined)delete globalThis.document;else globalThis.document=previous;}
});

test('reviewed damaged logical main marker is exact source-only and requires passive live relation',async()=>{
 const {domWitness,validateNativeBodyProjectionWitness,collectNativeSplitMainWitness}=await import('./current-product-qa-dom-witness.mjs');
 const raw=['deposi�on','is removed','foreign'],target='沉積物已移除',corrected=['deposition','is removed'],members=[0,1].map(i=>({page:1,ordinal:i+1,originalSourceSHA:H(raw[i]),logicalSourceSHA:H(corrected[i])})),g={kind:'reviewed-damaged-logical-reading',members,sourceSHA:H(corrected.join(' ')),targetSHA:H(target)};
 const tr={textContent:[target,'',raw[2]].join('\n'),dataset:{nativeBodyResults:JSON.stringify(raw),nativeBodyProjectedResults:JSON.stringify([target,'',raw[2]]),nativeBodyGroups:'[]',nativeBodySplitGroups:JSON.stringify([g])}},progress={dataset:{nativeParagraphObservation:'[]',nativeCrossMainObservation:'[]',nativeSplitMainObservation:JSON.stringify([g])},dispatchEvent(){}};
 const card={querySelector:k=>k==='h3'?{textContent:'PDF 第 1 頁'}:k.includes('source')?{textContent:raw.join('\n')}:tr,querySelectorAll:()=>[]};
 const previous=globalThis.document;
 try{globalThis.document={querySelectorAll:k=>k==='#results > section'?[card]:[],querySelector:()=>null,getElementById:k=>k==='progress'?progress:null};
  const actual=domWitness();assert.deepEqual(actual.body[1].target,raw);assert.equal(actual.nativeParagraphs[1].visible,null);assert.equal(validateNativeBodyProjectionWitness(actual),true);assert.deepEqual(collectNativeSplitMainWitness(actual),[g]);
  for(const mutate of [
   w=>delete w.body[1].projection.split,w=>w.body[1].projection.split[0].kind='foreign',w=>w.body[1].projection.split[0].members[0].originalSourceSHA=H('fake'),
   w=>w.body[1].projection.split[0].members[1].ordinal=3,w=>w.body[1].projection.split[0].members[0].page=2,w=>w.body[1].projection.results[1]='偽造',
   w=>w.body[1].projection.results[0]='假譯文',w=>w.body[1].target[0]='覆蓋正文',w=>w.liveNativeSplitMain=[],w=>w.liveNativeSplitMain=[g,g],
   w=>w.body[1].projection.split[0].sourceSHA=H('wrong corrected logical')
  ]){const forged=structuredClone(actual);mutate(forged);assert.equal(validateNativeBodyProjectionWitness(forged),false);}
  progress.dataset.nativeSplitMainObservation='[]';assert.equal(validateNativeBodyProjectionWitness(domWitness()),false);
  progress.dataset.nativeSplitMainObservation=JSON.stringify([g]);delete tr.dataset.nativeBodySplitGroups;assert.throws(()=>domWitness());
 }finally{if(previous===undefined)delete globalThis.document;else globalThis.document=previous;}
});

test('closed fragment role cannot promote a generic five-member or wrong exact group',async()=>{
 const {domWitness,validateNativeBodyProjectionWitness}=await import('./current-product-qa-dom-witness.mjs');
 const raw=Array.from({length:14},(_,i)=>'source '+i),first=10,members=Array.from({length:5},(_,i)=>({page:1,ordinal:first+i})),target='完整五段譯文',projected=raw.slice();projected[first-1]=target;for(const m of members.slice(1))projected[m.ordinal-1]='';
 const group={members,sourceSHA:H(raw.slice(first-1).join(' ')),targetSHA:H(target)},reading={members,status:'whole-reading-screened',source:raw.slice(first-1).join(' '),target};
 const row={dataset:{members:JSON.stringify(members),nativeParagraphObservation:reading.status},querySelector:k=>({textContent:k.includes('source')?reading.source:reading.target})};
 const tr={textContent:projected.join('\n'),dataset:{nativeBodyResults:JSON.stringify(raw),nativeBodyProjectedResults:JSON.stringify(projected),nativeBodyGroups:JSON.stringify([group])}},progress={dataset:{nativeParagraphObservation:JSON.stringify([reading])},dispatchEvent(){}};
 const card={querySelector:k=>k==='h3'?{textContent:'PDF 第 1 頁'}:k.includes('source')?{textContent:raw.join('\n')}:tr,querySelectorAll:k=>k.includes('native-paragraph-observation')?[row]:[]};
 const saved=globalThis.document;try{globalThis.document={querySelectorAll:k=>k==='#results > section'?[card]:[],querySelector:()=>null,getElementById:k=>k==='progress'?progress:null};
  assert.throws(()=>domWitness());tr.dataset.nativeBodyGroups=JSON.stringify([{...group,closedFragmentRole:'raised-degree-procedure-v1'}]);assert.throws(()=>domWitness());
  tr.dataset.nativeBodyGroups=JSON.stringify([{...group,closedFragmentRole:'duration-label-v1'}]);assert.throws(()=>domWitness());
 }finally{if(saved===undefined)delete globalThis.document;else globalThis.document=saved;}
 const {args}=fixture(),g={role:'native-reviewed-complete-reading',members:members.map(m=>({page:m.page,ordinal:m.ordinal-1})),source:reading.source};
 assert.throws(()=>projectNativeParagraphs({...args,approvedGroupsForPage:()=>[g],closedRoleForGroup:()=>null}));
 assert.throws(()=>projectNativeParagraphs({...args,approvedGroupsForPage:()=>[g],closedRoleForGroup:()=>'raised-degree-procedure-v1'}));
});

test('exact raised-degree source-only group never substitutes missing physical member receipts',()=>{
 const edition='055856c92056b76851d49f2ca0d54e52104967bdfb3f41f4062098bb4cd91e39',roles=['912a2c95fa2368e4a7d37786eff8aed2cdbe5c1eb679c9aae794494c17c202c9','face3176375387ae38947ea9b982533a6132d8429d2e1a702431665704aa4da7','65c74c15a686187bb6bbf9958f494fc6b80068034a659a9ad44991b08c58f2d2','39d9f40b96edc23c863e999a482f71a7269b18a00734f83262471ce40426b8ec','33ca1e3f8660bab00a2989bd836e79a9b599bca1a7a00957bbe5bf107f7586ad'];
 const members=roles.map((sourceSHA,i)=>({page:1,ordinal:10+i,sourceSHA,proof:null})),r={page:1,members,sourceSHA:'22623f38ad925d8f019cd76221c054e1f577ed335683721c3be3b1c3bb5a814b',targetSHA:'8cfb5ce7b339e04d83531b854769a2551215631c45c28cc13b23a489c079f592',status:'whole-reading-screened',closedFragmentRole:'raised-degree-procedure-v1',physicalMemberState:'not-all-original-or-unknown',semanticAcceptance:'unknown',placementAcceptance:'unknown',automaticPromotion:false},v={schema:'native-paragraph-observation-v1',edition,rows:[r],indexSHA:hash([r])},d={sourceSha:edition,pages:1,pagesObserved:[{rows:members.map(m=>({kind:'body',ordinal:m.ordinal,sourceSHA:m.sourceSHA,targetSHA:m.sourceSHA}))}]};
 assert.equal(validateNativeParagraphProjection(v,d),true);
 for(const mutate of [x=>x.rows[0].physicalMemberState='all-original',x=>delete x.rows[0].closedFragmentRole,x=>x.rows[0].members[2].sourceSHA=H('forged'),x=>x.rows[0].targetSHA=H('forged'),x=>x.rows[0].semanticAcceptance='complete']){
  const x=structuredClone(v);mutate(x);x.indexSHA=hash(x.rows);assert.equal(validateNativeParagraphProjection(x,d),false);
 }
 const drift=structuredClone(d);drift.pagesObserved[0].rows[2].targetSHA=H('foreign');assert.equal(validateNativeParagraphProjection(v,drift),false);
});

test('typed singleton and independently reviewed prior paragraph main markers cannot grant generic owner coverage',async()=>{
 const {domWitness,validateNativeBodyProjectionWitness}=await import('./current-product-qa-dom-witness.mjs');
 const source=['A','B'],raw=source.slice(),target='完整譯文',members=[{page:1,ordinal:1}],reading={members,status:'whole-reading-screened',source:'A',target},marker={members,sourceSHA:H('A'),targetSHA:H(target),singleMemberMainRole:'reviewed-native-singleton-v1'};
 const tr={textContent:[target,'B'].join('\n'),dataset:{nativeBodyResults:JSON.stringify(raw),nativeBodyProjectedResults:JSON.stringify([target,'B']),nativeBodyGroups:JSON.stringify([marker])}},
  obs={dataset:{members:JSON.stringify(members),nativeParagraphObservation:reading.status},querySelector:k=>({textContent:k.includes('source')?reading.source:reading.target})},
  side={querySelector:k=>({textContent:k.includes('source')?reading.source:reading.target})},progress={dataset:{nativeParagraphObservation:JSON.stringify([reading])},dispatchEvent(){}};
 let duplicate=false;const card={querySelector:k=>k==='h3'?{textContent:'PDF 第 1 頁'}:k.includes('source')?{textContent:source.join('\n')}:tr,querySelectorAll:k=>k.includes('native-paragraph-observation')?[obs]:k.includes('reviewed-native-singleton-reading')&&duplicate?[side]:[]};
 const prev=globalThis.document;try{globalThis.document={querySelectorAll:k=>k==='#results > section'?[card]:[],querySelector:()=>null,getElementById:k=>k==='progress'?progress:null};
  const witness=domWitness();assert.equal(validateNativeBodyProjectionWitness(witness),true);assert.deepEqual(witness.body[1].target,raw);
  for(const mutate of [g=>delete g.singleMemberMainRole,g=>g.singleMemberMainRole='unknown',g=>g.priorReviewedParagraphRole='reviewed-native-paragraph-v1',g=>g.members.push({page:1,ordinal:2})]){const bad=structuredClone(marker);mutate(bad);tr.dataset.nativeBodyGroups=JSON.stringify([bad]);assert.throws(()=>domWitness());}
  tr.dataset.nativeBodyGroups=JSON.stringify([marker]);duplicate=true;assert.throws(()=>domWitness(),/duplicate or unbound singleton side reading/u);duplicate=false;
 }finally{if(prev===undefined)delete globalThis.document;else globalThis.document=prev;}
 const {args,d}=fixture(),group={role:'native-reviewed-singleton',members:[{page:1,ordinal:0}],source:'A'},r={...reading,target:'中文'};
 args.groupsForPage=()=>[];args.approvedGroupsForPage=()=>[group];args.observed={1:{groups:[r],visible:{source:'A',target:'中文'}}};args.saved=structuredClone(args.observed);args.live=[r];args.savedLive=structuredClone(args.live);
 assert.throws(()=>projectNativeParagraphs(args));args.singleRoleForGroup=()=>marker.singleMemberMainRole;
 const view=projectNativeParagraphs(args);assert.equal(view.rows[0].singleMemberMainRole,marker.singleMemberMainRole);assert.equal(view.rows[0].status,'whole-reading-screened');assert.equal(view.rows[0].semanticAcceptance,'unknown');assert.equal(view.rows[0].physicalMemberState,'all-original');assert.equal(validateNativeParagraphProjection(view,d),true);
 const forged=structuredClone(view);delete forged.rows[0].singleMemberMainRole;forged.indexSHA=hash(forged.rows);assert.equal(validateNativeParagraphProjection(forged,d),false);
 args.singleRoleForGroup=()=> 'closed-paragraph-v1';assert.throws(()=>projectNativeParagraphs(args));
 const p=fixture(),prior={role:'native-continued-paragraph',members:[{page:1,ordinal:0},{page:1,ordinal:1}],source:'A B'};
 p.args.approvedGroupsForPage=()=>[prior];assert.throws(()=>projectNativeParagraphs(p.args));p.args.priorRoleForGroup=()=> 'reviewed-native-paragraph-v1';
 const oldPin=projectNativeParagraphs(p.args);assert.equal(oldPin.rows[0].priorReviewedParagraphRole,'reviewed-native-paragraph-v1');assert.equal(oldPin.rows[0].semanticAcceptance,'unknown');assert.equal(validateNativeParagraphProjection(oldPin,p.d),true);
});

test('raised Celsius exact reviewed native members remain source-only, not physical proof',()=>{
 const pins={"2":{"edition":"5b3e3c74885d505247a36a98916158e555458e61ebc71aae0d40313e8023fbe7","first":8,"count":3,"sourceSHA":"e80cb169631ad815f19898bce54dcee39c46a4dd334ef503032b63597e96cbc9","targetSHA":"548d4f60647554dc09930e92d96dd4c8bf7e15c3d1194d3841fa40ecbd7c70c1","memberSHAs":["b8b05d46aa16b023c43b6b9bb231d12d8f92e8796afe29e6a76e5404b0d30a5a","65c74c15a686187bb6bbf9958f494fc6b80068034a659a9ad44991b08c58f2d2","a8db011957739db6e4e80655856b4598dba8310ad702d7bbead60c95ce9c453b"]},"5":{"edition":"5b3e3c74885d505247a36a98916158e555458e61ebc71aae0d40313e8023fbe7","first":15,"count":4,"sourceSHA":"af515f0b4db8d1e906a13cdb1ab895135f4cccf42c2433d1f061c4cec3b24e8d","targetSHA":"6e3dded45458c89b5f4275d810931547ff2c5424600ed25ef7cd6a2121cda547","memberSHAs":["b6cf710fcd8ce50fae92c61fc9fe5e60a185aaee9128a2869ed45dfbaa25aa5e","65c74c15a686187bb6bbf9958f494fc6b80068034a659a9ad44991b08c58f2d2","266c5d16bd2f3189c33feda85dcb266daa7aba37a16f794b23edf3e6db31be7d","82572ba304d24123a6f392fbfdd7a31c8b9329aa0a75b71932c6e9f851a0bf87"]}};
 for(const [pageText,p] of Object.entries(pins)){
  const page=Number(pageText),members=p.memberSHAs.map((sourceSHA,i)=>({page,ordinal:p.first+i,sourceSHA,proof:null})),row={page,members,sourceSHA:p.sourceSHA,targetSHA:p.targetSHA,status:'whole-reading-screened',closedFragmentRole:'raised-celsius-native-v1',physicalMemberState:'not-all-original-or-unknown',semanticAcceptance:'unknown',placementAcceptance:'unknown',automaticPromotion:false};
  const observed=Array.from({length:5},()=>({rows:[]}));observed[page-1].rows=members.map(m=>({kind:'body',ordinal:m.ordinal,sourceSHA:m.sourceSHA,targetSHA:m.sourceSHA}));
  const doc={sourceSha:p.edition,pages:5,pagesObserved:observed},wrap=x=>({schema:'native-paragraph-observation-v1',edition:p.edition,rows:[x],indexSHA:H(JSON.stringify([x]))});
  assert.equal(validateNativeParagraphProjection(wrap(row),doc),true);
  for(const change of [x=>x.physicalMemberState='all-original',x=>x.targetSHA=H('foreign'),x=>x.members[1].sourceSHA=H('foreign'),x=>x.page=page===2?5:2,x=>x.closedFragmentRole='raised-degree-procedure-v1']){
   const x=structuredClone(row);change(x);assert.equal(validateNativeParagraphProjection(wrap(x),doc),false);
  }
 }
});

test('independently reviewed whole source can be screened despite two physically ambiguous source rows, never grants placement',async()=>{
 const {reproveReviewedMainMarker}=await import('./current-product-qa-main-reviewed-roles.mjs');
 const edition=H('edition'),page=1,geometry='[view,0]',source=['A','B','C'],target='完整中文';
 const raw={items:source.map((str,i)=>({str,dir:'ltr',transform:[10,0,0,10,[0,20,22][i],20],width:5,height:10,hasEOL:false,fontName:'f'}))};
 const project=r=>({text:r.map(x=>x.str).join(''),orig:r.map(x=>x.str).join(''),x:r[0].transform[4],y:20,w:r.length*5,h:10});
 const boxes=raw.items.map(r=>({...project([r]),noOverlay:false})),section={p:page,units:boxes.map(b=>({text:b.text,orig:b.orig,boxes:[b]}))};
 const items=raw.items.map(x=>({text:x.str,x:x.transform[4],y:20,w:5,h:10}));
 const lineBytes=b=>JSON.stringify(['text','orig','x','y','w','h','noOverlay'].map(k=>b[k]));
 const owner={itemCount:3,rows:boxes.map((b,i)=>({ordinal:i,sourceSHA:H(b.text),geometrySHA:hash([lineBytes(b)]),indices:[i],lineItemSHAs:[hash([[raw.items[i].str,'ltr',raw.items[i].transform,5,10,false,'f']])],role:'native-extraction-source-items-only'}))};
 const ownershipForPage=s=>s===section?owner:null,readingGroups=captureNativeReadingGroups({raw,section,native:items,geometry,edition,page,ownershipForPage,lineProjection:project});
 const doc={fileDigest:edition,sections:[section]},group={role:'native-reviewed-complete-reading',members:source.map((_,ordinal)=>({page,ordinal})),source:source.join(' ')};
 const members=source.map((_,i)=>({page,ordinal:i+1})),marker={members,sourceSHA:H(group.source),targetSHA:H(target)},reading={members,status:'whole-reading-screened',source:group.source,target};
 let live=true;const proof=await reproveReviewedMainMarker({doc,page,marker,completeGroups:[group],profile:'fab',scope:null,terms:new Map(),current:()=>live,blocked:()=>false,context:{},readers:{nativeSemanticGroupCurrent:(g,d)=>g===group&&d===doc&&live,reviewedNativeCompleteGroupTarget:()=>({text:target,current:()=>live})}});
 assert.ok(proof?.current());
 const observed={1:{groups:[reading],visible:{source:group.source,target}}},args={edition,sourcePages:[{items,geometry,readingGroups,sourceRaw:raw,sourceSection:section}],body:{1:{source:source.slice(),target:source.slice()}},observed,saved:structuredClone(observed),live:[reading],savedLive:structuredClone([reading]),doc,groupsForPage:()=>[],approvedGroupsForPage:()=>[group],approvedProofForGroup:()=>proof,ownershipForPage,screen:(_g,_d,x)=>x.text===target?{reading:'whole-reading-screened'}:null};
 const d={sourceSha:edition,pages:1,pagesObserved:[{page,edition,sourceNativeItems:3,sourceNativeSHA:hash(items),sourceGeometrySHA:H(geometry),rows:source.map((s,i)=>({kind:'body',ordinal:i+1,sourceSHA:H(s),targetSHA:H(s)}))}]};
 const r=projectNativeParagraphs(args);assert.equal(r.rows[0].status,'whole-reading-screened');assert.deepEqual(r.rows[0].members.map(m=>!!m.proof),[true,false,false]);assert.equal(r.rows[0].physicalMemberState,'not-all-original-or-unknown');assert.equal(r.rows[0].placementAcceptance,'unknown');assert.equal(r.rows[0].automaticPromotion,false);assert.ok(r.rows[0].reviewedWholeSourceEvidence);assert.equal(validateNativeParagraphProjection(r,d),true);
 const denied=a=>assert.equal(projectNativeParagraphs(a).rows[0].status,'whole-reading-unbound');
 denied({...args,approvedProofForGroup:()=>({...proof})});denied({...args,approvedProofForGroup:()=>null});denied({...args,doc:{...doc}});denied({...args,body:{1:{source:source.slice(),target:['A','異動','C']}}});denied({...args,savedLive:[]});
 owner.rows[1].indices=[0];denied(args);owner.rows[1].indices=[1];
 const original=reading.target;reading.target='其他中文';args.observed[1].visible.target=reading.target;args.saved=structuredClone(args.observed);args.savedLive=structuredClone(args.live);denied(args);reading.target=original;
 const changed=structuredClone(r);changed.rows[0].physicalMemberState='all-original';changed.indexSHA=hash(changed.rows);assert.equal(validateNativeParagraphProjection(changed,d),false);
 live=false;denied(args);
});
