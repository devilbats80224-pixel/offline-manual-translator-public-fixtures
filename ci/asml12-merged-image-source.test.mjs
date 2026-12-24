import test from 'node:test';import {readFile} from 'node:fs/promises';import {createHash} from 'node:crypto';import {join} from 'node:path';import assert from 'node:assert/strict';
import {ASML_MERGED_SOURCE_GROUPS as groups} from '../src/reviewed-asml-merged-image-source.mjs';
import {recoverReviewedMissedImageSources,applyReviewedMissedImageRecovery,readBoundMissedImageSource,readReviewedAsml50AxisLiteral,reviewedMissedImageGroupSatisfied,mergeBoundMissedImageSourceSection,boundMissedImageSourceReceipt,reviewedImageOwnerClaims,exactObservedAsml31OcrVariant,captureAsml31LiveOcrState,exactObservedAsml61MergedVariant} from '../src/reviewed-missed-image-source.mjs';
import {readReceipt} from '../src/workspace.mjs';
const pages=[...new Set(groups.map(g=>g.page))];
test('actual known incorrect OCR 12 groups / 38 printed members in ten exact source pages, unrelated retained',async()=>{
 assert.equal(groups.length,12);assert.equal(pages.length,10);assert.equal(groups.reduce((a,g)=>a+g.rows.length,0),38);
 let count=0;
 for(const page of pages){const G=groups.filter(g=>g.page===page),g=G[0],expected=G.flatMap(q=>q.rows.map(r=>({...r,owner:q.rgbaSHA})));
  const P=[...new Map(G.map(q=>[q.operatorIndex,{anchor:q.anchor,operatorIndex:q.operatorIndex,width:q.width,height:q.height,rgbaSHA:q.rgbaSHA}])).values()];
  const bad=G.flatMap(q=>q.badCandidates.map(b=>({text:b.text,box:b.box,figure:q.anchor}))),foreign={text:'unrelated existing source',box:[1,2,3,4]},labels=[foreign,...bad];
  const base={edition:g.edition,page,rotation:0,placements:P,labels,toPdfBox:q=>q.box,toViewRect:([l,b,r,t])=>({x:l,y:b,w:r-l,h:t-b}),readPixels:async p=>({digest:p.rgbaSHA,width:p.width,height:p.height})};
  const rec=await recoverReviewedMissedImageSources(base),merged=applyReviewedMissedImageRecovery(labels,rec);assert.equal(merged.length,expected.length+1);assert.equal(merged[0],foreign);assert.equal(rec.length,expected.length);assert(reviewedMissedImageGroupSatisfied(g.edition,page,0,merged,rec));assert(!bad.some(b=>merged.includes(b)));
  for(const [i,x]of rec.entries()){assert.equal(x.text,expected[i].source);assert.equal(readBoundMissedImageSource(x),expected[i].target);assert.deepEqual(boundMissedImageSourceReceipt(x,i),{i,owner:expected[i].owner,box:expected[i].sourceReadingBox});assert(!x.box&&!x.figure&&x.readingOnly);}
  count+=rec.length;
  // Diagnostic is a bounded enum only; no source, geometry or owner leaves.
  for(const [change,expectedHeld] of [
   [{placements:P.map(x=>({...x,operatorIndex:x.operatorIndex+1}))},'owner-placement-held'],
   [{readPixels:async p=>({digest:'0'.repeat(64),width:p.width,height:p.height})},'owner-digest-held'],
   [{labels:[...labels,bad[0]]},'known-bad-duplicate-held']
  ]){
   const held=[];const denied=await recoverReviewedMissedImageSources({...base,...change,onHeld:v=>held.push(v)});
   assert.deepEqual(held,[expectedHeld]);assert.equal(denied.length,0);assert(!reviewedMissedImageGroupSatisfied(g.edition,page,0,labels,denied));
  }
  const observed=[];assert.equal((await recoverReviewedMissedImageSources({...base,onHeld:v=>observed.push(v)})).length,expected.length);assert.deepEqual(observed,[]);
  if(page===2){
   const candidate='invented conflicting reading',target=expected[0],conflict={text:candidate,box:target.sourceReadingBox,figure:g.anchor};
   const reports=[],denied=await recoverReviewedMissedImageSources({...base,labels:[...labels,conflict],onHeld:(reason,detail)=>reports.push([reason,detail])});
   const sha=v=>createHash('sha256').update(v).digest('hex');
   assert.equal(denied.length,0);assert.equal(reports.length,1);assert.equal(reports[0][0],'spatial-source-held');assert.deepEqual(reports[0][1],{candidateSHA:sha(candidate),expectedSHA:sha(target.source),boxSHA:sha(JSON.stringify(target.sourceReadingBox)),ownerExact:true,knownBadText:false,knownBadGeometry:g.badCandidates.some(b=>b.box.every((v,i)=>Math.abs(v-target.sourceReadingBox[i])<.000001)),memberOverlapPermille:1000,candidateOverlapPermille:1000,groupIndex:0,memberIndex:0});
   assert(!JSON.stringify(reports).includes(candidate));assert(!reviewedMissedImageGroupSatisfied(g.edition,page,0,labels,denied));
  }

  if(page===14){const illumination={text:'Illumination Mode : Default',box:[143.69331793933333, 449.2791256597468, 432.27330557161906, 458.68355026227846],figure:g.anchor},inputs=[...labels,illumination],ok=await recoverReviewedMissedImageSources({...base,labels:inputs});assert.equal(ok.length,4);assert(applyReviewedMissedImageRecovery(inputs,ok).includes(illumination));assert(expected.every(r=>r.sourceReadingBox[3]<illumination.box[1]));}

  for(const change of [{edition:'0'.repeat(64)},{rotation:90},{placements:P.map(x=>({...x,operatorIndex:x.operatorIndex+1}))},{readPixels:async p=>({digest:'0'.repeat(64),width:p.width,height:p.height})},{labels:[...labels,bad[0]]},{labels:[...labels,{text:'unrecognized new context',box:expected[0].sourceReadingBox}]}]){
   const no=await recoverReviewedMissedImageSources({...base,...change});assert.equal(no.length,0);assert(!reviewedMissedImageGroupSatisfied(g.edition,page,0,labels,no));
  }
  const foreignFigure={...bad[0],figure:[0,0,999,999]},foreignGood={text:expected[0].source,box:expected[0].sourceReadingBox,figure:[0,0,999,999]};
  for(const change of [{labels:[foreign,...bad.slice(1),foreignFigure]},{labels:[...labels,foreignGood]},{labels:[foreign,...bad.slice(1),{...bad[0],figure:undefined}],placements:[...P,{...P[0],anchor:[0,0,999,999],operatorIndex:999999}]}]){
   const no=await recoverReviewedMissedImageSources({...base,...change});assert.equal(no.length,0);assert.equal(applyReviewedMissedImageRecovery(change.labels,no),change.labels);
  }
  const unplaced=bad.map(x=>({...x,figure:undefined})),positive=await recoverReviewedMissedImageSources({...base,labels:[foreign,...unplaced]});assert.equal(positive.length,expected.length);
  const before={label:'PDF 第 '+page+' 頁 · 圖片辨識待校（'+labels.length+' 段）',lines:labels.map(x=>x.text),result:labels.map(()=> '既有草稿'),review:true,caution:false,imageReview:{images:P.length,labels:labels.length,uncertain:0,untranslated:0},labelBoxes:[{i:0,box:[1,2,3,4],figure:[0,0,5,5]},...bad.map((x,i)=>({i:i+1,box:x.box,figure:x.figure}))]};
  const reread=await recoverReviewedMissedImageSources({...base,labels:[]}),saved=mergeBoundMissedImageSourceSection(before,reread,g.edition,page,0);assert(saved);assert.equal(saved.lines.length,expected.length+1);assert.equal(saved.result[0],'既有草稿');assert.deepEqual(saved.labelBoxes,[before.labelBoxes[0]]);assert.equal(saved.imageReview.labels,expected.length+1);
  assert.equal(mergeBoundMissedImageSourceSection(saved,reread,g.edition,page,0),saved);const round=readReceipt([saved])[0];assert.deepEqual(round.imageSourceReadings,saved.imageSourceReadings);assert.equal(mergeBoundMissedImageSourceSection(round,reread,g.edition,page,0),round);
  assert.equal(mergeBoundMissedImageSourceSection({...before,labelBoxes:[before.labelBoxes[0]]},reread,g.edition,page,0),null);
  assert.equal(mergeBoundMissedImageSourceSection({...before,labelBoxes:before.labelBoxes.map(x=>({...x,figure:[0,0,5,5]}))},reread,g.edition,page,0),null);
  assert.equal(mergeBoundMissedImageSourceSection({...saved,imageSourceReadings:undefined},reread,g.edition,page,0),null);
  const unrelatedSame={...before,lines:[...before.lines,expected[0].source],result:[...before.result,'另一處原稿'],labelBoxes:[...before.labelBoxes,{i:before.lines.length,box:[1,2,3,4],figure:[0,0,5,5]}],imageReview:{...before.imageReview,labels:before.imageReview.labels+1}};
  const savedOther=mergeBoundMissedImageSourceSection(unrelatedSame,reread,g.edition,page,0);assert(savedOther);assert.equal(savedOther.result[1],'另一處原稿');assert.equal(savedOther.lines.filter(x=>x===expected[0].source).length,expected.filter(x=>x.source===expected[0].source).length+1);
  assert.equal(mergeBoundMissedImageSourceSection({...unrelatedSame,labelBoxes:before.labelBoxes},reread,g.edition,page,0),null);
  const [l,b,r,t]=expected[0].sourceReadingBox,smallOverlap=[r-(r-l)*.03,b,r+(r-l),t];
  const nearLegacy={...unrelatedSame,labelBoxes:[...before.labelBoxes,{i:before.lines.length,box:smallOverlap,figure:g.anchor}]};
  assert.equal(mergeBoundMissedImageSourceSection(nearLegacy,reread,g.edition,page,0),null);
 }
 assert.equal(count,38);
});

test('exact owner source plan has no unrelated group or source membership',async()=>{const b=await readFile(join(process.env.PRIVATE_FIXTURE_ROOT,'ci','asml12-merged-image-source-plan.json'));assert.equal(createHash('sha256').update(b).digest('hex'),'8131401e46108a30726d7fcf79419dae3b46fdc53ed4929c39c2b70f08210043');const plan=JSON.parse(b);assert.equal(plan.rows.length,12);const claims=reviewedImageOwnerClaims(plan.rows[0].edition);assert.equal(claims.length,10);assert.equal(new Set(claims.map(x=>x.page)).size,10);assert.equal(plan.rows.reduce((n,r)=>n+r.sourceMembers.length,0),38);for(const [i,g]of groups.entries()){const r=plan.rows[i];assert.equal(g.rgbaSHA,r.rgbaSHA);assert.equal(g.operatorIndex,r.imageOperator);assert.deepEqual(g.anchor,r.imageAnchor);assert.deepEqual(g.rows,r.sourceMembers.map(x=>({source:x.source,target:x.target,sourceReadingBox:x.sourceBoxApproxForReading})));assert.deepEqual(g.badCandidates,r.currentWrongOCRSpatial.map(x=>({text:x.text,box:x.box})));}});

// Genuine run 51513354796 page-2 typed refusal: exact source/box/owner proof.
// The fresh OCR candidate raw text was not retained; this verifies the pinned
// decision predicate only, while the real hosted fresh OCR must prove it.
test('only actual page2 asml31 typed OCR variant qualifies, not foreign source or owner',()=>{
 const g=groups.find(g=>g.id==='asml31');
 const detail={candidateSHA:'c6002d86949d05199f917d2d464ef0e3048b77a256c4539880c8c751c3da34f9',expectedSHA:'2a78025de6aae5e7ff88e5a951bb3a78ddd67388913529cf9e2dd9653e62b02d',boxSHA:'94c24b3eb71f46a578069fd2b888e9b2f0f65faf761d00996b02aa76a0cacf76',ownerExact:true,knownBadText:false,knownBadGeometry:true,memberOverlapPermille:506,candidateOverlapPermille:921,groupIndex:0,memberIndex:0};
 const sha=x=>createHash('sha256').update(x).digest('hex');
 assert.equal(detail.expectedSHA,sha(g.rows[0].source));
 assert.equal(detail.boxSHA,sha(JSON.stringify(g.badCandidates[0].box)));
 const scope={edition:g.edition,page:g.page,rotation:g.rotation,groupId:g.id,operatorIndex:g.operatorIndex,ownerSHA:g.rgbaSHA,detail};
 assert(exactObservedAsml31OcrVariant(scope));
 for(const [key,value] of Object.entries({edition:'0'.repeat(64),page:3,rotation:90,groupId:'asml32',operatorIndex:297,ownerSHA:'0'.repeat(64),detail:null}))assert(!exactObservedAsml31OcrVariant({...scope,[key]:value}));
 for(const [key,value] of Object.entries({candidateSHA:'0'.repeat(64),expectedSHA:'0'.repeat(64),boxSHA:'0'.repeat(64),ownerExact:false,knownBadText:true,knownBadGeometry:false,memberOverlapPermille:505,candidateOverlapPermille:920,groupIndex:1,memberIndex:1}))assert(!exactObservedAsml31OcrVariant({...scope,detail:{...detail,[key]:value}}));
});

// The actual observed candidate is hash-only. Exercise the same pure
// pre-await snapshot/check used inside the real variant path, not a fake
// OCR admission. All changes below must hold without partial replacement.
test('variant live custody denies deferred same-object source, box or owner drift',async()=>{
 const g=groups.find(x=>x.id==='asml31');
 const make=()=>({labels:[{text:'invented OCR label',kind:'label',readingOnly:false,box:g.badCandidates[0].box.slice(),figure:g.anchor.slice()},{text:'unrelated',box:[1,2,3,4],rect:{x:1,y:2,w:2,h:2}}],placements:[{anchor:g.anchor.slice(),operatorIndex:g.operatorIndex,width:g.width,height:g.height}]});
 const toPdfBox=r=>[r.x,r.y,r.x+r.w,r.y+r.h];
 for(const mutate of [
  x=>{x.labels[0].text+=' changed';},x=>{x.labels[0].box[0]+=.01;},x=>{delete x.labels[0].box[0];},
  x=>{x.labels[0].box=x.labels[0].box.slice();},x=>{x.labels[0].figure[0]+=.01;},x=>{x.labels[0].figure=x.labels[0].figure.slice();},
  x=>{x.labels[0]={...x.labels[0]};},x=>{x.labels.reverse();},x=>{x.labels.push({text:'new',box:[1,2,3,4]});},x=>{x.labels[1].text+=' changed';},
  x=>{x.placements[0].anchor[0]+=.01;},x=>{x.placements[0].anchor=x.placements[0].anchor.slice();},x=>{x.placements[0].operatorIndex++;},x=>{x.placements[0].width++;},x=>{x.placements[0]={...x.placements[0]};},x=>{x.placements.push({...x.placements[0]});}
 ]){
  const x=make(),current=captureAsml31LiveOcrState(x.labels,x.placements,toPdfBox);assert(current());
  await Promise.resolve().then(()=>mutate(x));assert(!current());
 }
 const x=make(),current=captureAsml31LiveOcrState(x.labels,x.placements,toPdfBox);await Promise.resolve();assert(current());
 for(const key of ['labels','placements']){
  const sparse=make(),row=sparse[key][0];delete sparse[key][0];
  const denied=captureAsml31LiveOcrState(sparse.labels,sparse.placements,toPdfBox);assert(!denied());
  await Promise.resolve().then(()=>{sparse[key][0]=row;});assert(!denied());
  const dense=make(),now=captureAsml31LiveOcrState(dense.labels,dense.placements,toPdfBox);assert(now());delete dense[key][0];assert(!now());
  const duplicate=make();duplicate[key].push(duplicate[key][0]);assert(!captureAsml31LiveOcrState(duplicate.labels,duplicate.placements,toPdfBox)());
  const live=make(),before=captureAsml31LiveOcrState(live.labels,live.placements,toPdfBox);assert(before());live[key].push(live[key][0]);assert(!before());
 }
});

test('actual p4 merged OCR text hash contains exactly four original reviewed members in order',async()=>{
 const g=groups.find(x=>x.id==='asml61');
 const candidateText='Mark Prev) Next ) Select : 1 - PM',sha=x=>createHash('sha256').update(x).digest('hex');
 const candidateSHA=sha(candidateText);assert.equal(candidateSHA,'df3897fc4845295212f5765e8ed1c69248dd9478093056ceb99bb5f2c28c6c5e');
 // Actual box digest is retained from the genuine failed browser. All four
 // live overlaps are still required in the hosted source route; no invented box.
 const memberSources=g.rows.map(r=>r.source),scope={edition:g.edition,page:g.page,rotation:g.rotation,groupId:g.id,operatorIndex:g.operatorIndex,ownerSHA:g.rgbaSHA,candidateText,candidateSHA,boxSHA:'8f358f5aa9ae886c1b2cac6aab30882072dafbd36590e21fa33fe66c336f6c61',ownerExact:true,memberSources,memberNear:[true,true,true,true]};
 assert(exactObservedAsml61MergedVariant(scope));
 for(const change of [{candidateText:candidateText+' extra'},{candidateText:'Mark Prev Next'},{candidateSHA:'0'.repeat(64)},{boxSHA:'0'.repeat(64)},{ownerExact:false},{edition:'0'.repeat(64)},{page:2},{rotation:90},{groupId:'asml31'},{operatorIndex:546},{ownerSHA:'0'.repeat(64)},{memberSources:[...memberSources,'extra']},{memberSources:memberSources.slice(0,3)},{memberSources:memberSources.slice().reverse()},{memberNear:[true,true,true,false]},{memberNear:[true,true,true]},{memberNear:[true,true,,true]}])assert(!exactObservedAsml61MergedVariant({...scope,...change}));
 // Real recovery must refuse the same correct merged OCR text with a
 // different historical position even when the original owner is valid.
 const placement={anchor:g.anchor,operatorIndex:g.operatorIndex,width:g.width,height:g.height,rgbaSHA:g.rgbaSHA};
 const labels=[{text:candidateText,box:g.badCandidates[0].box,figure:g.anchor}];
 const held=[];const denied=await recoverReviewedMissedImageSources({edition:g.edition,page:4,rotation:0,placements:[placement],labels,toPdfBox:q=>q.box,toViewRect:([l,b,r,t])=>({x:l,y:b,w:r-l,h:t-b}),readPixels:async p=>({digest:p.rgbaSHA,width:p.width,height:p.height}),onHeld:(reason,detail)=>held.push({reason,detail})});
 assert.equal(denied.length,0);assert.equal(held[0].reason,'merged-variant-proof-held');assert.equal(applyReviewedMissedImageRecovery(labels,denied),labels);
});
test('batch actual page reader continues diagnostics but never treats held pages as successful',async()=>{
 const src=await readFile(join(process.env.PRIVATE_FIXTURE_ROOT,'ci','private-asml12-source-browser.mjs'),'utf8'),start=src.indexOf('async function collectScopePages('),end=src.indexOf("let stage='identity'",start);
 assert(start>=0&&end>start);const collect=new Function(src.slice(start,end)+';return collectScopePages;')();
 const visited=[],held=[];const got=await collect([2,4,8,10],async p=>{visited.push(p);if(p===4||p===10)throw Error('held');return {page:p};},async p=>held.push(p));
 assert.deepEqual(visited,[2,4,8,10]);assert.deepEqual(held,[4,10]);assert.deepEqual(got,{results:[{page:2},{page:8}],heldPages:[4,10]});
 assert(src.indexOf("if(heldPages.length)")<src.indexOf("const report={schema:'owner-asml12-genuine-original-source-browser-proof-v1'"));
});

// Page11 genuine focused diagnostic 51517808073 (fixed public fixture).
// The 13-character OCR candidate and exact box reproduce the actual hold.
test('actual page11 asml50 OCR candidate repairs only reviewed label and preserves all other groups',async()=>{
 const G=groups.filter(x=>x.page===11),g=G.find(x=>x.id==='asml50'),target=g.rows[1],candidateText='Layer Nr E: 0',candidateBox=[100,614,217.2,622.4],sha=x=>createHash('sha256').update(x).digest('hex');
 assert.equal(sha(candidateText),'250f312a5ffc86faabf27b8e22c84ff4ca51910104f80c83bb934379950296bd');assert.equal(sha(JSON.stringify(candidateBox)),'5f4bae27e82954065f3b382976275cbc4828f6b3ece2ee23fbb2b3af546d5f9e');assert.equal(sha(target.source),'45b677bd4bfce9e7832eadf5631c321c7ab6d67bea50a22d4158c07a64be0f7f');
 const P=[...new Map(G.map(q=>[q.operatorIndex,{anchor:q.anchor,operatorIndex:q.operatorIndex,width:q.width,height:q.height,rgbaSHA:q.rgbaSHA}])).values()];
 const old=G.flatMap(q=>q.badCandidates.map(b=>({text:b.text,box:b.box.slice(),figure:q.anchor.slice()})));
 const foreign={text:'unrelated existing source',box:[1,2,3,4]},neighbor={text:g.rows[2].source,box:g.rows[2].sourceReadingBox.slice(),figure:g.anchor.slice()};
 const make=()=>({text:candidateText,box:candidateBox.slice(),figure:g.anchor.slice()});
 const prove=async p=>({digest:p.rgbaSHA,width:p.width,height:p.height});
 const base={edition:g.edition,page:11,rotation:0,placements:P,toPdfBox:q=>q.box,toViewRect:([l,b,r,t])=>({x:l,y:b,w:r-l,h:t-b}),readPixels:prove};
 const actual=make(),labels=[foreign,...old,actual,neighbor],rec=await recoverReviewedMissedImageSources({...base,labels}),merged=applyReviewedMissedImageRecovery(labels,rec);
 assert.equal(rec.length,11,'actual exact public OCR variant must no longer hold entire group');assert(reviewedMissedImageGroupSatisfied(g.edition,11,0,merged,rec));assert.equal(merged.length,12);assert.equal(merged[0],foreign);assert(!merged.includes(actual));assert.equal(merged.filter(x=>x.text===target.source).length,1);assert.equal(merged.filter(x=>x.text===neighbor.text).length,1);
 for(const change of [{text:candidateText+' X'},{box:[100.2,614,217.2,622.4]},{figure:[0,0,999,999]}]){
  const bad={...make(),...change},input=[foreign,...old,bad,neighbor],r=await recoverReviewedMissedImageSources({...base,labels:input});assert.equal(r.length,0);assert.equal(applyReviewedMissedImageRecovery(input,r),input);
 }
 const duplicate=[foreign,...old,make(),make(),neighbor];assert.equal((await recoverReviewedMissedImageSources({...base,labels:duplicate})).length,0);
 const changed=make(),drift=[foreign,...old,changed,neighbor];const pending=recoverReviewedMissedImageSources({...base,labels:drift,readPixels:async p=>{await Promise.resolve();changed.text+=' changed';return prove(p);}});assert.equal((await pending).length,0);
 const changedAfter=make(),after=[foreign,...old,changedAfter,neighbor],bound=await recoverReviewedMissedImageSources({...base,labels:after});assert.equal(bound.length,11);changedAfter.box[0]+=.2;assert.equal(applyReviewedMissedImageRecovery(after,bound),after);assert(!reviewedMissedImageGroupSatisfied(g.edition,11,0,after,bound));
});

// Exact all-overlap diagnostic 51520080673 and retained original public
// axis glyph proof85c9c45a: merged OCR contains one genuine neighboring 2.
test('actual p11 merged OCR splits approved left label and preserves exact literal axis 2 reading-only',async()=>{
 const G=groups.filter(x=>x.page===11),g=G.find(x=>x.id==='asml50'),target=g.rows[2],candidateText='Layer ID(s) © MARKS 2',candidateBox=[100.10840861709521,609.7173036831133,377.9963863794302,614.8633773453788],axisBox=[375.9243970942857,610.9621864502652,377.9814072,614.2544940396551],sha=x=>createHash('sha256').update(x).digest('hex');
 assert.equal(sha(candidateText),'e86f8924c677ac82b3ace6b21c16478dc73f5b4cd63339d2d630b6f50a42fe59');assert.equal(sha(JSON.stringify(candidateBox)),'d2b79fc4a330cf50a00d646e9ed09619d69637c5c8d487d37557607278e75a93');assert.equal(sha(target.source),'c1efc2fa8e1c0ce9ea926f3cce47787489bcdaf2c346d58b9f9cb365257cb983');
 const P=[...new Map(G.map(q=>[q.operatorIndex,{anchor:q.anchor,operatorIndex:q.operatorIndex,width:q.width,height:q.height,rgbaSHA:q.rgbaSHA}])).values()];
 const prior=G.flatMap(q=>q.badCandidates.map(b=>({text:b.text,box:b.box.slice(),figure:q.anchor.slice()})));
 const make1=()=>({text:'Layer Nr E: 0',box:[100,614,217.2,622.4],figure:g.anchor.slice()});
 const make2=()=>({text:candidateText,box:candidateBox.slice(),figure:g.anchor.slice()});
 const foreign={text:'unrelated existing source',box:[1,2,3,4]},rect=([l,b,r,t])=>({x:l,y:b,w:r-l,h:t-b});
 const prove=async p=>({digest:p.rgbaSHA,width:p.width,height:p.height});
 const base={edition:g.edition,page:11,rotation:0,placements:P,toPdfBox:q=>q.box,toViewRect:rect,readPixels:prove};
 const input=(c=make2(),extra=[])=>[foreign,...prior,make1(),c,...extra];
 const labels=input(),recovered=await recoverReviewedMissedImageSources({...base,labels}),merged=applyReviewedMissedImageRecovery(labels,recovered);
 assert.equal(recovered.length,11,'all 11 exact approved source members must recover');assert(reviewedMissedImageGroupSatisfied(g.edition,11,0,merged,recovered));assert.equal(merged[0],foreign);assert.equal(merged.length,13);
 const literal=merged.find(x=>x.text==='2');assert(literal&&literal.readingOnly===true&&!literal.box&&!literal.figure);assert.equal(readBoundMissedImageSource(literal),null);assert(readReviewedAsml50AxisLiteral(literal));assert.deepEqual(literal.rect,rect(axisBox));assert.equal(merged.filter(x=>x.text==='2').length,1);assert.equal(merged[merged.indexOf(literal)-1].text,target.source);
 const originalTick={text:'2',kind:'label',readingOnly:true,box:axisBox.slice(),figure:g.anchor.slice(),rect:rect(axisBox)};
 const already=input(make2(),[originalTick]),r0=await recoverReviewedMissedImageSources({...base,labels:already}),m0=applyReviewedMissedImageRecovery(already,r0);assert.equal(r0.length,11);assert.equal(m0.filter(x=>x.text==='2').length,1);assert(m0.includes(originalTick));assert(reviewedMissedImageGroupSatisfied(g.edition,11,0,m0,r0));assert(readReviewedAsml50AxisLiteral(originalTick));
 const existingLiteral={...originalTick,readingOnly:false,box:axisBox.slice(),figure:g.anchor.slice()},existingInput=input(make2(),[existingLiteral]),existingRec=await recoverReviewedMissedImageSources({...base,labels:existingInput}),existingMerged=applyReviewedMissedImageRecovery(existingInput,existingRec);assert.equal(existingRec.length,11);assert(existingMerged.includes(existingLiteral));assert.equal(existingMerged.filter(x=>x.text==='2').length,1);assert.equal(existingLiteral.readingOnly,false);assert(readReviewedAsml50AxisLiteral(existingLiteral));
 for(const change of [{text:candidateText.replace(/ 2$/u,'')},{text:candidateText.replace(/ 2$/u,' 3')},{text:candidateText+' extra'},{box:[100.2,...candidateBox.slice(1)]},{figure:[0,0,999,999]}]){
  const bad=input({...make2(),...change}),r=await recoverReviewedMissedImageSources({...base,labels:bad});assert.equal(r.length,0);assert.equal(applyReviewedMissedImageRecovery(bad,r),bad);
 }
 for(const extras of [[originalTick,{...originalTick,box:axisBox.slice()}],[{...originalTick,text:'3'}],[{...originalTick,figure:[0,0,999,999]}]]){
  const bad=input(make2(),extras);assert.equal((await recoverReviewedMissedImageSources({...base,labels:bad})).length,0);
 }
 const saved={label:'PDF 第 11 頁 · 圖片辨識待校（'+(prior.length+1)+' 段）',lines:['2',...prior.map(x=>x.text)],result:['2',...prior.map(()=> '既有錯誤辨識草稿')],review:true,caution:false,imageReview:{images:P.length,labels:prior.length+1,uncertain:0,untranslated:0},labelBoxes:[{i:0,box:axisBox,figure:g.anchor},...prior.map((x,i)=>({i:i+1,box:x.box,figure:x.figure}))]};
 const reread=await recoverReviewedMissedImageSources({...base,labels:[]}),savedOut=mergeBoundMissedImageSourceSection(saved,reread,g.edition,11,0);assert(savedOut);assert.equal(savedOut.lines[0],'2');assert.equal(savedOut.result[0],'2');assert.deepEqual(savedOut.labelBoxes[0],saved.labelBoxes[0]);assert(!savedOut.imageSourceReadings.some(x=>x.i===0));assert.equal(savedOut.lines.length,12);
 const drift=make2(),live=input(drift);const pending=recoverReviewedMissedImageSources({...base,labels:live,readPixels:async p=>{await Promise.resolve();drift.text+=' changed';return prove(p);}});assert.equal((await pending).length,0);
 const later=make2(),after=input(later),r=await recoverReviewedMissedImageSources({...base,labels:after});assert.equal(r.length,11);later.box[1]+=.2;assert.equal(applyReviewedMissedImageRecovery(after,r),after);assert(!reviewedMissedImageGroupSatisfied(g.edition,11,0,after,r));
});
