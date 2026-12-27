import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {projectCurrentPageQA} from './current-product-qa-project.mjs';
import {observePrivatePage} from './private-fixture-output-observation.mjs';
const sha=s=>createHash('sha256').update(s).digest('hex');
const body={source:['Use 10 nm'],target:['使用 10 mm']};
function args(){
 const counts=Object.fromEntries(['approvedLiteral','definiteTextUntranslated','unboundIdenticalEnglish','partialEnglishLeft','noChineseBound','emptyBound','qualityFlag','chineseScreenClear','unboundSource','other','duplicateRecognizedSource','actualUnplacedReport','originalNativeStillSearchable','nativeTargetAtAnchor','placementUnknown','verifiedProcedureRelation'].map(k=>[k,0]));
 counts.qualityFlag=1;counts.placementUnknown=1;
 const row={kind:'body',ordinal:1,sourceSha:sha(body.source[0]),targetSha:sha(body.target[0]),category:'qualityFlag',placement:'placementUnknown',procedureRelation:false,sourceSnippet:'secret raw',targetSnippet:'hidden target',near:['private raw']};
 return {document:'synthetic',page:1,edition:'a'.repeat(64),packageSHA:'b'.repeat(64),outputSHA:'c'.repeat(64),sourceNativeSHA:'d'.repeat(64),outputNativeSHA:'e'.repeat(64),sourceGeometrySHA:'f'.repeat(64),outputGeometrySHA:'f'.repeat(64),body,ocr:null,observation:{page:1,sourceNativeItems:1,sourceNativeBoundItems:1,sourceNativeUnboundItems:0,bodyPaired:true,ocrPaired:false,omittedRows:0,counts,rows:[row],visible:{status:'not-observed',rows:[]}}};
}
test('actual observer pair hash checked and raw snippets stripped; missing OCR stays unknown',()=>{
 const x=projectCurrentPageQA(args()),raw=JSON.stringify(x);assert.equal(x.observedPairIdentityComplete,true);assert.equal(x.ocrPaired,false);assert.equal(x.visualAcceptance,'unknown');assert(!raw.includes('secret raw'));assert(!raw.includes('private raw'));assert(!raw.includes(body.target[0]));assert(x.rows[0].qaFlags.some(s=>s.includes('unit')||s.includes('measurement')));
});
test('altered pair, incorrect count, duplicate row and omitted row distinguished',()=>{
 const a=args();assert.throws(()=>projectCurrentPageQA({...a,body:{source:body.source,target:['foreign']}}));
 const x=args();x.observation.counts.other=1;assert.throws(()=>projectCurrentPageQA(x));
 const y=args();y.observation.rows=[];y.observation.omittedRows=1;assert.equal(projectCurrentPageQA(y).observedPairIdentityComplete,false);
 const z=args();z.observation.rows.push(z.observation.rows[0]);assert.throws(()=>projectCurrentPageQA(z));
});
test('native source without nonempty displayed body cannot pass paired-output completeness',()=>{
 const a=args();a.body={source:[''],target:['']};a.observation.rows[0].sourceSha=sha('');a.observation.rows[0].targetSha=sha('');
 const r=projectCurrentPageQA(a);assert.equal(r.bodyPaired,true);assert.equal(r.bodySourceNonemptyCount,0);assert.equal(r.observedPairIdentityComplete,false);
});

test('only source-bound byte-identical standalone URL is an immutable literal; mixed and ordinary words remain untranslated',()=>{
 const cases=[['https://example.com/a?part=10',true],['www.example.com',true],['HTTP://example.com',true],['www.example.com Clean valve',false],['Read https://example.com',false],['Clean valve',false],['AMAT WxP',false]];
 for(const [source,legal] of cases){
  const a=args();a.body={source:[source],target:[source]};const r=a.observation.rows[0];r.sourceSha=r.targetSha=sha(source);r.category='definiteTextUntranslated';r.nativeWitness={start:0,end:0,itemsSha:'a'.repeat(64),boxes:[[0,0,20,10]]};a.observation.counts.qualityFlag=0;a.observation.counts.definiteTextUntranslated=1;
  const x=projectCurrentPageQA(a);assert.equal(x.rows[0].category,legal?'approvedLiteral':'definiteTextUntranslated');assert.equal(x.counts.approvedLiteral,Number(legal));assert.equal(x.counts.definiteTextUntranslated,Number(!legal));assert.equal(x.rows[0].placement,'placementUnknown');assert.equal(x.counts.placementUnknown,1);assert.equal(x.observedPairIdentityComplete,true);assert.equal(x.visualAcceptance,'unknown');
  if(legal){
   const native=r.nativeWitness;delete r.nativeWitness;assert.equal(projectCurrentPageQA(a).rows[0].category,'definiteTextUntranslated');r.nativeWitness=native;
   a.body.target[0]=source+' ';r.targetSha=sha(a.body.target[0]);assert.equal(projectCurrentPageQA(a).rows[0].category,'definiteTextUntranslated');a.body.target[0]=source;r.targetSha=sha(source);
   a.body.source.push('Clean valve');a.body.target.push('Clean valve');a.observation.omittedRows=1;a.observation.counts.definiteTextUntranslated++;a.observation.counts.placementUnknown++;assert.equal(projectCurrentPageQA(a).rows[0].category,'definiteTextUntranslated');assert.equal(projectCurrentPageQA(a).observedPairIdentityComplete,false);
  }
 }
});

test('reclassification requires actual typed native or visual source witness, not a truthy object',async()=>{
 const a=args(),source='www.example.com',it={text:source,x:2,y:4,w:20,h:10,upright:true};a.body={source:[source],target:[source]};
 a.observation=await observePrivatePage({page:1,sourceSha:a.edition,body:a.body,native:[it]});const r=a.observation.rows[0],valid=r.nativeWitness;assert.equal(r.category,'definiteTextUntranslated');assert.equal(projectCurrentPageQA(a).rows[0].category,'approvedLiteral');
 for(const bad of [{},{...valid,itemsSha:'bad'},{...valid,end:1},{...valid,start:-1},{...valid,boxes:[]},{...valid,boxes:[[0,0,20,0]]},{...valid,boxes:[[0,0,NaN,2]]},{...valid,boxes:[new Array(4)]},{...valid,foreign:true}]){r.nativeWitness=bad;assert.equal(projectCurrentPageQA(a).rows[0].category,'definiteTextUntranslated');}
 a.observation=await observePrivatePage({page:1,sourceSha:a.edition,body:a.body,native:[],visualSourceLines:[{text:source,box:[2,4,22,14],confidence:95}]});const v=a.observation.rows[0],visual=v.visualWitness;assert.equal(projectCurrentPageQA(a).rows[0].category,'approvedLiteral');
 for(const bad of [{},{...visual,confidence:84},{...visual,confidence:101},{...visual,box:[2,4,2,14]},{...visual,box:[2,4,Infinity,14]},{...visual,foreign:true}]){v.visualWitness=bad;assert.equal(projectCurrentPageQA(a).rows[0].category,'definiteTextUntranslated');}
 a.ocr=a.body;a.body=null;a.observation=await observePrivatePage({page:1,sourceSha:a.edition,ocr:a.ocr,native:[it],visualSourceLines:[{text:source,box:[2,4,22,14],confidence:95}]});const o=a.observation.rows[0];o.visualWitness=null;o.nativeWitness=valid;assert.equal(projectCurrentPageQA(a).rows[0].category,'definiteTextUntranslated');
});

test('the current corpus QA uses the shared product literal decision without asserting uncertain identity or numeric translation',async()=>{
 const make=async source=>{const a=args();a.body={source:[source],target:[source]};a.observation=await observePrivatePage({page:1,sourceSha:a.edition,body:a.body,native:[{text:source,x:2,y:4,w:20,h:10,upright:true}]});return a;};
 for(const x of ['RIT SMFL','WWW.example.test','40 nm','LAM 2300']){const a=await make(x),p=projectCurrentPageQA(a);assert.equal(p.rows[0].category,'approvedLiteral');assert.equal(p.counts.approvedLiteral,1);assert.equal(p.visualAcceptance,'unknown');}
 for(const x of ['HT999999','HT5790S']){const a=await make(x),p=projectCurrentPageQA(a);assert.equal(p.rows[0].category,'other');assert.equal(p.counts.approvedLiteral,0);assert.ok(p.rows[0].qaFlags.includes('printed-identity-role-review'));}
 const a=await make('Read https://example.test');assert.equal(projectCurrentPageQA(a).rows[0].category,'definiteTextUntranslated');
 const n=projectCurrentPageQA(await make('N'));assert.equal(n.rows[0].category,'other');assert.ok(n.rows[0].qaFlags.includes('printed-symbol-role-review'));
 for(const bad of ['https:///example.test','https://example.test/a\0b','https://example.test/a\x7fb'])assert.equal(projectCurrentPageQA(await make(bad)).rows[0].category,'definiteTextUntranslated');
 const {screenPair}=await import('./current-product-qa-screen.mjs');assert.ok(screenPair('Wait 15 seconds','等待 15 分鐘','actual-displayed-pair').flags.includes('printed-numeric-order-screen'));assert.equal(screenPair('Wait 15 seconds','等待 15 秒','actual-displayed-pair').flags.length,0);
 for(const [s,t] of [['Keep ≤ .25 µm','保持 > .25 µm'],['Use -2.50 V','使用 2.50 V'],['Use 2 V and 5 V','使用 5 V 與 2 V'],['Use 12 nm','使用 12 mm']])assert.ok(screenPair(s,t,'actual-displayed-pair').flags.includes('printed-numeric-order-screen'));
});

test('contextual filename role is only admitted from complete native body evidence',async()=>{
 const a=args(),f='LAM 2300 POLY ETCH Wet Scrub PM 20261224.docx',prose='Chamber PM procedure';a.body={source:[f,prose],target:[f,prose]};
 const item=(text,y)=>({text,x:0,y,w:100,h:10,upright:true});a.observation=await observePrivatePage({page:1,sourceSha:a.edition,body:a.body,native:[item(f,100),item(prose,50)]});
 assert.equal(projectCurrentPageQA(a).rows[0].category,'approvedLiteral');assert.equal(projectCurrentPageQA(a).rows[1].category,'definiteTextUntranslated');
 a.observation=await observePrivatePage({page:1,sourceSha:a.edition,body:a.body,native:[item(f,100)]});assert.equal(projectCurrentPageQA(a).rows[0].category,'definiteTextUntranslated');
});

test('legacy contextual-table or normalized-equal approval never bypasses current complete identity and shared role',async()=>{
 const make=async(source,target,native)=>{const a=args();a.body={source,target};a.observation=await observePrivatePage({page:1,sourceSha:a.edition,body:a.body,native});return a;};
 const item=(text,y)=>({text,x:0,y,w:100,h:10,upright:true}),table=['Required Supplies:','1 ea.','HT1234','UltraSOLV® Sponge'];
 const partial=await make(table,table,[item(table[1],100)]);assert.equal(partial.observation.rows[1].category,'approvedLiteral');assert.equal(partial.observation.rows[1].literalReason,'package-bound-literal-table');
 const held=projectCurrentPageQA(partial);assert.equal(held.rows[1].category,'other');assert.ok(held.rows[1].qaFlags.includes('legacy-approved-literal-unconfirmed'));assert.equal(partial.observation.rows[1].category,'approvedLiteral');assert.equal(held.counts.approvedLiteral,0);
 const full=await make(table,table,table.map((s,i)=>item(s,100-i*20)));assert.equal(projectCurrentPageQA(full).rows[1].category,'approvedLiteral');
 const drift=await make(['40 nm'],['40  nm'],[item('40 nm',100)]);assert.equal(drift.observation.rows[0].category,'approvedLiteral');const changed=projectCurrentPageQA(drift);assert.equal(changed.rows[0].category,'other');assert.ok(changed.rows[0].qaFlags.includes('printed-literal-source-target-drift'));
 const exact=await make(['40 nm'],['40 nm'],[item('40 nm',100)]);assert.equal(projectCurrentPageQA(exact).rows[0].category,'approvedLiteral');
 const mixed=await make(['Use 40 nm'],['Use 40 nm'],[item('Use 40 nm',100)]);assert.equal(projectCurrentPageQA(mixed).rows[0].category,'definiteTextUntranslated');
 const legacy=await make(['Chamber'],['Chamber'],[item('Chamber',100)]);assert.equal(legacy.observation.rows[0].category,'approvedLiteral');assert.equal(projectCurrentPageQA(legacy).rows[0].category,'other');
});

test('actual uniquely matched layout failures expose only typed reason and bound hash; ambiguous reasons never fabricated',async()=>{
 const source='Clean valve',target='清潔閥門',b={page:1,source,translation:target},it={text:source,x:2,y:4,w:20,h:10,upright:true};
 const make=async(layout,body={source:[source],target:[target]},ocr=null)=>{
  const a=args();a.body=body;a.ocr=ocr;a.layout=layout;
  a.observation=await observePrivatePage({page:1,sourceSha:a.edition,body,ocr,native:[it],layout});return a;
 };
 const cases=[
  [{state:'overflow'},'fit-overflow'],
  [{state:'image-overlap',reason:'譯文會蓋住原圖；改看中英閱讀版'},'raster-overlap'],
  [{state:'style-unresolved',reason:'無法確認原行的字色或字型變化，保留原樣並列出譯文'},'style-ink-or-font-unconfirmed'],
  [{state:'unsupported-layout',kind:'public-primary-body-reading-only'},'primary-reading-only'],
  [{state:'unsupported-layout',kind:'fo17-compact-adjacent-source-protected'},'protected-adjacent-native-source'],
  [{state:'image-caption-unplaced',blocker:'budget-deferred'},'image-placement-budget-deferred']
 ];
 for(const [extra,kind] of cases){
  const a=await make([{...b,...extra}]),before=JSON.stringify(a.observation),p=projectCurrentPageQA(a),r=p.rows[0];
  assert.equal(r.placement,'actualUnplacedReport');assert.equal(r.placementFailureKind,kind);assert.match(r.placementFailureAnchorSHA,/^[a-f0-9]{64}$/);assert.equal(p.counts.actualUnplacedReport,1);assert.equal(JSON.stringify(a.observation),before);assert.ok(!JSON.stringify(p).includes(source));assert.ok(!JSON.stringify(p).includes(target));
 }
 const unknown=await make([{...b,state:'style-unresolved',reason:'invented private diagnostic'}]);const held=projectCurrentPageQA(unknown);assert.equal(held.rows[0].placementFailureKind,'unknown');assert.match(held.rows[0].placementFailureAnchorSHA,/^[a-f0-9]{64}$/);assert.ok(!JSON.stringify(held).includes('invented private diagnostic'));
 const drift=await make([{...b,source:source+' ',state:'overflow'}]);const stale=projectCurrentPageQA(drift);assert.equal(stale.rows[0].placement,'actualUnplacedReport');assert.equal(stale.rows[0].placementFailureKind,'unknown');assert.equal(stale.rows[0].placementFailureAnchorSHA,null);
 for(const layout of [[],[{...b,page:2,state:'overflow'}],[{...b,state:'overflow'},{...b,state:'overflow'}],[{...b,translation:target+'其他',state:'overflow'}]]){const a=await make(layout),r=projectCurrentPageQA(a).rows[0];assert.equal(r.placementFailureKind,null);assert.equal(r.placementFailureAnchorSHA,null);}
 const dup=await make([{...b,state:'overflow'}],{source:[source,source],target:[target,target]});assert.ok(projectCurrentPageQA(dup).rows.every(r=>r.placementFailureKind===null&&r.placementFailureAnchorSHA===null));
 const cross=await make([{...b,state:'overflow'}],{source:[source],target:[target]},{source:[source],target:[target]});assert.ok(projectCurrentPageQA(cross).rows.every(r=>r.placementFailureKind==='unknown'&&r.placementFailureAnchorSHA===null));
 const crossDifferent=await make([{...b,state:'overflow'}],{source:[source],target:[target]},{source:[source],target:[target+'其他']});assert.equal(projectCurrentPageQA(crossDifferent).rows[0].placementFailureKind,'unknown');assert.equal(projectCurrentPageQA(crossDifferent).rows[0].placementFailureAnchorSHA,null);
});

test('exact current style failure projects only evaluated closed subtype, never raw or unbound diagnostics',async()=>{
 const source='Clean valve',target='清潔閥門',base={page:1,source,translation:target,state:'style-unresolved',reason:'無法確認原行的字色或字型變化，保留原樣並列出譯文'};
 const make=async layout=>{const a=args();a.body={source:[source],target:[target]};a.layout=layout;a.observation=await observePrivatePage({page:1,sourceSha:a.edition,body:a.body,native:[{text:source,x:2,y:4,w:20,h:10,upright:true}],layout});return projectCurrentPageQA(a);};
 const p=await make([{...base,styleDiagnostic:{styleAt:'ink-unconfirmed',colorPlan:'paired-label-unbound'}}]);assert.equal(p.rows[0].placementFailureKind,'style-ink-or-font-unconfirmed');assert.deepEqual(p.rows[0].placementStyleDiagnostic,{styleAt:'ink-unconfirmed',colorPlan:'paired-label-unbound'});assert.equal(p.counts.actualUnplacedReport,1);
 // New contextual role holds distinguish the known broad ink family,
 // without guessing a more specific failed crop/proof stage.
 const contextualReason='原文強調字色尚未逐一確認，保留原行供校對';
 const held=await make([{...base,reason:contextualReason}]);
 assert.equal(held.rows[0].placementFailureKind,'style-ink-or-font-unconfirmed');
 assert.deepEqual(held.rows[0].placementStyleDiagnostic,{styleAt:'unknown',colorPlan:'unknown'});
 assert.equal(held.rows[0].placement,'actualUnplacedReport');assert.equal(held.counts.actualUnplacedReport,1);
 assert.equal(held.semanticAcceptance,'unknown');assert.equal(held.visualAcceptance,'unknown');assert.ok(!JSON.stringify(held).includes(contextualReason));
 const different=await make([{...base,reason:contextualReason+'。'}]);assert.equal(different.rows[0].placementFailureKind,'unknown');
 const wrongState=await make([{...base,reason:contextualReason,state:'overflow'}]);assert.equal(wrongState.rows[0].placementFailureKind,'fit-overflow');
 const wrongSource=await make([{...base,reason:contextualReason,source:source+' '}]);assert.equal(wrongSource.rows[0].placementFailureKind,'unknown');

 for(const bad of [undefined,{styleAt:'secret text',colorPlan:'available'},{styleAt:'ink-unconfirmed',colorPlan:'available',box:[1,2,3,4]},{styleAt:'ink-unconfirmed'},Object.create({styleAt:'ink-unconfirmed',colorPlan:'available'})]){
  const r=(await make([{...base,styleDiagnostic:bad}])).rows[0];assert.deepEqual(r.placementStyleDiagnostic,{styleAt:'unknown',colorPlan:'unknown'});assert.ok(!JSON.stringify(r).includes('secret text'));assert.ok(!JSON.stringify(r).includes('box'));
 }
 const d=(await make([{...base,source:source+' ',styleDiagnostic:{styleAt:'ink-unconfirmed',colorPlan:'available'}}])).rows[0];assert.equal(d.placementFailureKind,'unknown');assert.equal(d.placementStyleDiagnostic,null);
 const foreign=(await make([{...base,state:'overflow',styleDiagnostic:{styleAt:'ink-unconfirmed',colorPlan:'available'}}])).rows[0];assert.equal(foreign.placementFailureKind,'fit-overflow');assert.equal(foreign.placementStyleDiagnostic,null);
});

test('RIT institution header requires exact edition, ordinal, three native companion rows and preserved native/output visual proof',async()=>{
 const edition='5b3e3c74885d505247a36a98916158e555458e61ebc71aae0d40313e8023fbe7';
 const title='Title: P5000 Chamber A - TEOS',institution='RIT SMFL';
 const pageLines=(page=1)=>{
  const source=Array.from({length:page===1?26:24},(_,i)=>'Synthetic body line '+(i+1));
  source[0]='RIT';source[1]=title;source[page===1?8:5]=institution;return source;
 };
 const make=async({page=1,source=pageLines(page),target=source.slice(),nativeSource=source,documentEdition=edition,ocr=null}={})=>{
  const a=args();a.document='rit-teos';a.page=page;a.edition=documentEdition;a.body={source,target};a.ocr=ocr;
  const native=nativeSource.map((text,i)=>({text,x:10,y:1000-i*22,w:120,h:10,pixelBox:[20,20+i*44,260,40+i*44],upright:true}));
  const output=structuredClone(native),visible={status:'independent-ocr-and-raster-observed',rows:[{kind:'independent-visible-unchanged-english',sourceSha:sha('RIT'),targetSha:sha('RIT'),sourceBox:[22,22,100,38],targetBox:[22,22,100,38],confidence:[98,98]}]};
  a.sourceNative=native;a.outputNative=output;a.sourceNativeSHA=sha(JSON.stringify(native));a.outputNativeSHA=sha(JSON.stringify(output));
  a.outputSHA='b'.repeat(64);
  a.observation=await observePrivatePage({page,sourceSha:documentEdition,body:a.body,ocr,native,output,samePageGeometry:true,visible,visualSourceLines:[{text:'RIT',box:[22,22,100,38],confidence:98}]});return a;
 };
 for(const page of [1,2]){
  const a=await make({page}),before=JSON.stringify(a.observation),x=projectCurrentPageQA(a);
  assert.equal(a.observation.rows[0].category,'definiteTextUntranslated');
  assert.ok(a.observation.rows.every(r=>r.nativeWitness));
  assert.equal(x.rows[0].category,'approvedLiteral');
  const unscoped=projectCurrentPageQA(await make({page,documentEdition:'a'.repeat(64)}));
  assert.equal(x.counts.approvedLiteral,unscoped.counts.approvedLiteral+1);
  assert.equal(x.counts.definiteTextUntranslated,unscoped.counts.definiteTextUntranslated-1);
  assert.deepEqual(x.rows.slice(1).map(r=>r.category),unscoped.rows.slice(1).map(r=>r.category));
  assert.equal(x.rows[0].placement,a.observation.rows[0].placement);
  assert.equal(x.visualAcceptance,'unknown');assert.equal(JSON.stringify(a.observation),before);
  assert.ok(!JSON.stringify(x).includes(title));assert.ok(!JSON.stringify(x).includes('Synthetic body line'));
 }
 const held=a=>assert.notEqual(projectCurrentPageQA(a).rows[0].category,'approvedLiteral');
 held(await make({documentEdition:'a'.repeat(64)}));
 held(await make({page:2,source:pageLines(1)}));
 const mixed=pageLines();mixed[0]='RIT maintenance';held(await make({source:mixed}));
 const wrongTitle=pageLines();wrongTitle[1]='Synthetic different title';held(await make({source:wrongTitle}));
 const duplicate=pageLines();duplicate[3]='RIT';held(await make({source:duplicate}));
 const late=pageLines();[late[0],late[2]]=[late[2],late[0]];const lateProjection=projectCurrentPageQA(await make({source:late}));assert.notEqual(lateProjection.rows[2].category,'approvedLiteral');
 const changed=pageLines();changed[0]='RIT ';held(await make({target:changed}));
 const fragmented=pageLines(),partial=await make({nativeSource:fragmented.filter((_,i)=>i!==10)});
 assert.ok(partial.observation.rows.some(r=>r.kind==='body'&&!r.nativeWitness));
 assert.equal(projectCurrentPageQA(partial).rows[0].category,'approvedLiteral');
 const missing=pageLines();held(await make({nativeSource:missing.filter((_,i)=>i!==8)}));
 const duplicateNative=await make({nativeSource:[...pageLines(),'RIT']});held(duplicateNative);
 const missingTitle=await make({nativeSource:pageLines().filter((_,i)=>i!==1)});held(missingTitle);
 for(const mutate of [
  a=>delete a.outputNative,
  a=>a.sourceNativeSHA='9'.repeat(64),
  a=>a.outputNativeSHA='9'.repeat(64),
  a=>a.outputGeometrySHA='9'.repeat(64),
  a=>{a.outputNative[0].text='Other';a.outputNativeSHA=sha(JSON.stringify(a.outputNative));},
  a=>{a.outputNative[0].x+=1;a.outputNativeSHA=sha(JSON.stringify(a.outputNative));},
  a=>{a.outputNative.push({...a.outputNative[0]});a.outputNativeSHA=sha(JSON.stringify(a.outputNative));},
  a=>{a.observation.rows[1].nativeWitness={...a.observation.rows[1].nativeWitness,itemsSha:'9'.repeat(64)};},
  a=>a.observation.visible.rows[0].targetBox[0]++,
  a=>a.observation.visible.rows[0].targetSha='9'.repeat(64),
  a=>{a.observation.visible.rows[0].sourceBox=[300,300,350,350];a.observation.visible.rows[0].targetBox=[300,300,350,350];},
  a=>a.observation.visible.rows[0].confidence=[84,98],
  a=>delete a.observation.rows[0].visualWitness,
  a=>a.observation.rows[0].visualWitness.confidence=97,
  a=>a.observation.rows[0].visualWitness.box[0]++,
  ...[['20','20','260','40'],[20,20,NaN,40],[-1,20,260,40],[20,20,20,40],[20,20,260,20]].map(box=>a=>{
   a.sourceNative[0].pixelBox=box.slice();a.outputNative[0].pixelBox=box.slice();
   a.sourceNativeSHA=sha(JSON.stringify(a.sourceNative));a.outputNativeSHA=sha(JSON.stringify(a.outputNative));
   a.observation.rows[0].nativeWitness.itemsSha=sha(JSON.stringify([a.sourceNative[0]]));
  }),
  a=>a.observation.visible.rows=[]
 ]){const a=await make();mutate(a);held(a);}
 const visual=await make();delete visual.observation.rows[0].nativeWitness;visual.observation.rows[0].visualWitness={box:[10,20,130,30],confidence:95};held(visual);
 const omitted=await make();omitted.observation.rows.pop();omitted.observation.omittedRows=1;held(omitted);
 const cross=await make({ocr:{source:['RIT'],target:['RIT']}});const o=projectCurrentPageQA(cross).rows.find(r=>r.kind==='ocr');assert.ok(o);assert.notEqual(o.category,'approvedLiteral');
 const {printedLiteralPolicy}=await import('../src/printed-literal-policy.mjs');assert.equal(printedLiteralPolicy('RIT').approved,false);
});

test('exact four reviewed raised-degree native groups classify only five bound non-Han components without paint or authority',async()=>{
 const {readFile}=await import('node:fs/promises');
 const path=await import('node:path');
 const {fileURLToPath}=await import('node:url');
 const {getDocument,OPS,VerbosityLevel}=await import('pdfjs-dist/legacy/build/pdf.mjs');
 const {extractNativePdfPageText}=await import('../src/native-page-text.mjs');
 const {viewportPixelBox}=await import('./private-fixture-output-observation.mjs');
 const {default:pack}=await import('../src/public-technical-phrase-pack.json',{with:{type:'json'}});
 const root=process.env.PRIVATE_FIXTURE_ROOT||fileURLToPath(new URL('../',import.meta.url));
 const ids=['foamtec-31','foamtec-32','foamtec-34','amat-p5000-rit-teos'];
 let positives=0;
 for(const id of ids){
  const bytes=await readFile(path.join(root,'fixtures',id+'.pdf')),edition=sha(bytes);
  const groups=pack.filter(g=>g.edition===edition&&g.raisedDegree===true);
  assert.equal(groups.length,1);const [group]=groups;
  const task=getDocument({data:new Uint8Array(bytes),isEvalSupported:false,disableFontFace:true,useSystemFonts:false,verbosity:VerbosityLevel.ERRORS});
  try{
   const pdf=await task.promise,p=await pdf.getPage(group.page),raw=await p.getTextContent(),viewport=p.getViewport({scale:2});
   const native=raw.items.filter(i=>typeof i.str==='string'&&i.str.trim()).map(i=>{
    const x=i.transform[4],y=i.transform[5],w=i.width,h=i.height;
    return {text:i.str,x,y,w,h,pixelBox:viewportPixelBox(viewport,x,y,w,h),upright:Math.abs(i.transform[1])<.02&&Math.abs(i.transform[2])<.02&&i.transform[0]>0&&i.transform[3]>0};
   });
   const section=(await extractNativePdfPageText({pg:p,raw,view:p.getViewport({scale:1}),p:group.page,OPS})).section;
   const source=section.units.map(u=>u.text),target=source.slice();
   for(const r of group.rows){assert.equal(sha(source[r.index]),r.sourceSHA);target[r.index]=r.target;}
   const make=async(body={source:source.slice(),target:target.slice()})=>{
    const a=args();a.document=id;a.page=group.page;a.edition=edition;a.body=body;a.sourceNative=native;a.sourceNativeSHA=sha(JSON.stringify(native));a.sourceGeometrySHA=sha(JSON.stringify([p.view,p.rotate]));
    a.observation=await observePrivatePage({page:a.page,sourceSha:a.edition,body:a.body,native});
    return a;
   };
   const a=await make(),prior=a.observation.rows.filter(r=>r.category==='noChineseBound'&&group.rows.some(m=>m.index+1===r.ordinal));
   assert.equal(prior.length,id==='amat-p5000-rit-teos'?2:1);
   const before=JSON.stringify(a.observation),x=projectCurrentPageQA(a);
   for(const r of prior){
    const current=x.rows.find(q=>q.ordinal===r.ordinal&&q.kind==='body');
    assert.equal(current.category,'other');assert.ok(current.qaFlags.includes('reviewed-raised-degree-component'));assert.equal(current.placement,r.placement);positives++;
   }
   assert.equal(x.counts.noChineseBound,a.observation.counts.noChineseBound-prior.length);assert.equal(x.counts.other,a.observation.counts.other+prior.length);
   assert.equal(JSON.stringify(a.observation),before);assert.equal(x.visualAcceptance,'unknown');assert.equal(x.semanticAcceptance,'unknown');
   const assertHeld=b=>{const y=projectCurrentPageQA(b);assert.ok(!y.rows.some(q=>q.qaFlags.includes('reviewed-raised-degree-component')));};
   assertHeld({...a,edition:'a'.repeat(64)});assertHeld({...a,document:'foreign'});
   assertHeld({...a,sourceGeometrySHA:'a'.repeat(64)});assertHeld({...a,sourceNativeSHA:'a'.repeat(64)});
   const bad=await make();const r=bad.observation.rows.find(q=>q.ordinal===prior[0].ordinal&&q.kind==='body');delete r.nativeWitness;assert.ok(!projectCurrentPageQA(bad).rows.find(q=>q.ordinal===r.ordinal&&q.kind==='body').qaFlags.includes('reviewed-raised-degree-component'));
   const changed=target.slice();changed[group.rows[0].index]+=' ';assertHeld(await make({source:source.slice(),target:changed}));
   const wrong=source.slice();wrong[group.rows[0].index]+=' ';assertHeld(await make({source:wrong,target:target.slice()}));
   const removed=await make();removed.observation.rows.pop();removed.observation.omittedRows++;assertHeld(removed);
   p.cleanup();
  }finally{await task.destroy();}
 }
 assert.equal(positives,5);
});

test('actual reviewed native filename/footer source witnesses admit only 72 exact unchanged printed identities',async()=>{
 const {readFile}=await import('node:fs/promises'),path=await import('node:path'),{fileURLToPath}=await import('node:url');
 const {getDocument,OPS,VerbosityLevel}=await import('pdfjs-dist/legacy/build/pdf.mjs');
 const {extractNativePdfPageText}=await import('../src/native-page-text.mjs');
 const {viewportPixelBox}=await import('./private-fixture-output-observation.mjs');
 const {default:catalog}=await import('../src/native-filename-footer-catalog.json',{with:{type:'json'}});
 const {verifiedPublicFilenameFooterLiteral}=await import('../src/native-filename-footer.mjs');
 // Exact previously reviewed 68 records remain byte-identical as JSON. The
 // only addition re-proves the four original native filename/footer occurrences.
 assert.equal(catalog.length,72);
 assert.equal(sha(JSON.stringify(catalog.slice(0,68))),'5eb09e7f7165180356b9bfc20dbf5b15e48f7a6803912ad227352b141240ffdc');
 const added=catalog.slice(68);
 assert.equal(sha(JSON.stringify(added)),'ea8694b59999a65f6ce8cf3acf90017db09357c634b0628f2723ccd43a26b80f');
 assert.deepEqual(added.map(r=>[r.document,r.edition,r.page,r.index,r.sourceSHA]),[1,2,3,4].map(page=>['foamtec-35','fc1db5e63dbbd88707c247779d1a218aec441c8764069e7e9646553e3f3d0e1f',page,2,'fffc564a14a858c484280019ed4cc41e33659d509db47f563f432d7a24236b7f']));
 const root=process.env.PRIVATE_FIXTURE_ROOT||fileURLToPath(new URL('../',import.meta.url));let accepted=0,addedAccepted=0;
 for(const document of new Set(catalog.map(r=>r.document))){
  const bytes=await readFile(path.join(root,'fixtures',document+'.pdf')),edition=sha(bytes),task=getDocument({data:new Uint8Array(bytes),isEvalSupported:false,disableFontFace:true,useSystemFonts:false,verbosity:VerbosityLevel.ERRORS});
  try{const pdf=await task.promise;
   for(const footer of catalog.filter(r=>r.document===document)){
    assert.equal(edition,footer.edition);const page=await pdf.getPage(footer.page),raw=await page.getTextContent(),viewport=page.getViewport({scale:2});
    const native=raw.items.filter(i=>typeof i.str==='string'&&i.str.trim()).map(i=>{const x=i.transform[4],y=i.transform[5],w=i.width,h=i.height;return {text:i.str,x,y,w,h,pixelBox:viewportPixelBox(viewport,x,y,w,h),upright:Math.abs(i.transform[1])<.02&&Math.abs(i.transform[2])<.02&&i.transform[0]>0&&i.transform[3]>0};});
    const s=(await extractNativePdfPageText({pg:page,raw,view:page.getViewport({scale:1}),p:footer.page,OPS})).section;
    const source=s.units.map(u=>u.text),target=source.slice(),a=args();a.document=document;a.page=footer.page;a.edition=edition;a.body={source,target};a.sourceNative=native;a.sourceNativeSHA=sha(JSON.stringify(native));a.sourceGeometrySHA=sha(JSON.stringify([page.view,page.rotate]));
    if(added.includes(footer)){
     const u=s.units[footer.index],context={documentDigest:edition,sourcePage:footer.page,sourceOrdinal:footer.index,nativePageLines:source,nativePageUnits:s.units,nativePageRotation:s.view.rotation,nativePageView:s.view};
     assert.ok(verifiedPublicFilenameFooterLiteral(u.text,context));
     const matches=native.filter(item=>item.upright&&item.text===u.orig);assert.equal(matches.length,1);
     assert.equal(a.sourceNativeSHA,footer.sourceNativeSHA);assert.equal(a.sourceGeometrySHA,footer.sourceGeometrySHA);
     assert.equal(verifiedPublicFilenameFooterLiteral(u.text,{...context,sourceOrdinal:footer.index+1}),false);
     assert.equal(verifiedPublicFilenameFooterLiteral(u.text,{...context,nativePageRotation:90}),false);
     addedAccepted++;
    }
    a.observation=await observePrivatePage({page:a.page,sourceSha:edition,body:a.body,native});
    const row=a.observation.rows.find(r=>r.kind==='body'&&r.ordinal===footer.index+1);
    assert.equal(row.sourceSha,footer.sourceSHA);assert.equal(row.targetSha,footer.sourceSHA);assert.equal(sha(JSON.stringify(row.nativeWitness)),footer.sourceAnchorSHA);
    const before=JSON.stringify(a.observation),projected=projectCurrentPageQA(a),current=projected.rows.find(r=>r.kind==='body'&&r.ordinal===footer.index+1);
    assert.equal(current.category,'approvedLiteral');assert.ok(current.qaFlags.includes('reviewed-native-filename-footer'));assert.equal(projected.rows.filter(r=>r.qaFlags.includes('reviewed-native-filename-footer')).length,1);assert.equal(current.placement,row.placement);assert.equal(projected.semanticAcceptance,'unknown');assert.equal(projected.visualAcceptance,'unknown');assert.equal(JSON.stringify(a.observation),before);
    const held=b=>assert.ok(!projectCurrentPageQA(b).rows.some(r=>r.qaFlags.includes('reviewed-native-filename-footer')));
    for(const b of [{...a,edition:'a'.repeat(64)},{...a,document:'other-source'},{...a,sourceNativeSHA:'a'.repeat(64)},{...a,sourceGeometrySHA:'a'.repeat(64)},{...a,sourceNative:null}])held(b);
    const witness=row.nativeWitness;delete row.nativeWitness;held(a);row.nativeWitness=witness;
    const badSource=source.slice();badSource[footer.index-1]+=' changed';const bad={...a,body:{source:badSource,target:target.slice()}};bad.observation=await observePrivatePage({page:a.page,sourceSha:edition,body:bad.body,native});held(bad);
    const drift={...a,body:{source:source.slice(),target:target.slice()}};drift.body.target[footer.index]+=' changed';drift.observation=await observePrivatePage({page:a.page,sourceSha:edition,body:drift.body,native});held(drift);
    if(footer.trailingPrintedPage!==undefined){const changed=source.slice();changed[footer.index]=changed[footer.index].replace(/\d$/u,'9');const variant={...a,body:{source:changed,target:changed.slice()}};variant.observation=await observePrivatePage({page:a.page,sourceSha:edition,body:variant.body,native});held(variant);}
    const removed={...a,observation:structuredClone(a.observation)};removed.observation.rows.pop();removed.observation.omittedRows++;held(removed);
    accepted++;page.cleanup();
   }
  }finally{await task.destroy();}
 }
 assert.equal(accepted,72);assert.equal(addedAccepted,4);
});

import {planSourceGraphics,observeGraphicRegions,observeGraphicGroupContexts} from './current-product-qa-graphics.mjs';
test('actual projected page binds positive crop source to existing exact visual row without changing quality/placement or exposing text',()=>{
 const a=args(),ops={transform:1,paintImageXObject:2};
 const plan=planSourceGraphics({fnArray:[1,2],argsArray:[[30,0,0,20,10,20],['synthetic',30,20]]},ops,{width:100,height:100,convertToViewportPoint:(x,y)=>[x,100-y]},0);
 const frame={width:100,height:100,pixels:Buffer.alloc(30000)},line={text:a.body.source[0],box:[2,3,12,8],confidence:96};
 const [l,t]=plan.regions[0].pixelBox;
 a.observation.rows[0].visualWitness={box:[l+2,t+3,l+12,t+8],confidence:96};
 const context={edition:a.edition,page:a.page,sourceNativeSHA:a.sourceNativeSHA,sourceGeometrySHA:a.sourceGeometrySHA,outputSHA:a.outputSHA};
 const regions=observeGraphicRegions(plan,frame,frame,()=>[line],()=>({rows:[{sourceSha:sha(line.text),targetSha:sha(line.text),sourceBox:line.box,targetBox:line.box}]}),context);
 a.graphicObservation={...plan,regions,sourceGroupContexts:observeGraphicGroupContexts(plan,frame)};
 const r=projectCurrentPageQA(a),c=r.sourceGraphicObservation.regions[0].cropLineEvidence.source[0];
 assert.equal(c.row.ordinal,1);assert.equal(c.row.targetSHA,r.rows[0].targetSHA);assert.equal(c.row.visualAnchorSHA,r.rows[0].visualAnchorSHA);assert.equal(c.row.protectedLiteral,null);
 assert.equal(r.rows[0].category,'qualityFlag');assert.equal(r.rows[0].placement,'placementUnknown');assert.equal(r.visualAcceptance,'unknown');assert.ok(!JSON.stringify(r).includes(line.text));
});

test('body failure diagnostics bind actual live body ordinal, source/target hashes and independent native owner geometry without authority',async()=>{
 const {projectLocalBodyFailureRows,validateLocalBodyFailureRows}=await import('./current-product-qa-dom-witness.mjs');
 const edition='a'.repeat(64),geometrySHA='b'.repeat(64),sourceSHA=sha(body.source[0]),targetSHA=sha(body.target[0]);
 const section={p:1,units:[{text:body.source[0],orig:body.source[0]}]},sourcePages=[{sourceSection:section}],pages=[{page:1,edition,sourceNativeSHA:'c'.repeat(64),sourceGeometrySHA:'d'.repeat(64),rows:[{kind:'body',ordinal:1,sourceSHA,targetSHA}]}];
 const owner={rows:[{ordinal:0,role:'native-extraction-source-items-only',sourceSHA,geometrySHA}]},request={edition,sourcePages,body:{1:body},pages,ownershipForPage:s=>s===section?owner:null};
 const row={page:1,ordinal:1,sourceSHA,targetSHA,geometrySHA,firstModelStage:'protected-primary',firstModelIssue:'protected-anchor-unmatched',terminalIssue:'number-unit-binding'};
 const observed={schema:'local-native-body-failure-v1',edition,rows:[row]};
 const detailed={...row,firstModelRoute:'caption-body',firstModelSubtype:'marker-duplicate',terminalSubtype:null};
 const newObserved={...observed,rows:[detailed]},detailEvidence=projectLocalBodyFailureRows({...request,observed:newObserved});
 assert.equal(detailEvidence.rows[0].firstModelRoute,'caption-body');assert.equal(detailEvidence.rows[0].firstModelSubtype,'marker-duplicate');assert.equal(detailEvidence.rows[0].terminalSubtype,null);assert.equal(validateLocalBodyFailureRows(detailEvidence,{sourceSha:edition,pagesObserved:pages}),true);
 for(const patch of [{firstModelRoute:'raw private reply'},{firstModelSubtype:'raw reply'},{firstModelIssue:'draft-empty'},{terminalSubtype:'marker-missing'},{firstModelStage:null,firstModelIssue:null},{raw:'raw'}])assert.equal(projectLocalBodyFailureRows({...request,observed:{...observed,rows:[{...detailed,...patch}]}}),null);
 const unknownRoute={...detailed,firstModelRoute:null};assert.equal(projectLocalBodyFailureRows({...request,observed:{...observed,rows:[unknownRoute]}}),null);
 const missingField={...detailed};delete missingField.terminalSubtype;assert.equal(projectLocalBodyFailureRows({...request,observed:{...observed,rows:[missingField]}}),null);
 const direct={...detailed,firstModelRoute:'direct',terminalIssue:'protected-anchor-unmatched',terminalSubtype:'marker-malformed'};assert.ok(projectLocalBodyFailureRows({...request,observed:{...observed,rows:[direct]}}));
 const evidence=projectLocalBodyFailureRows({...request,observed});assert.equal(evidence.rows.length,1);assert.equal(evidence.sourceOnly,true);assert.equal(evidence.semanticAcceptance,'unknown');assert.equal(evidence.paintAuthority,false);assert.equal(validateLocalBodyFailureRows(evidence,{sourceSha:edition,pagesObserved:pages}),true);
 for(const patch of [{page:2},{ordinal:2},{sourceSHA:'f'.repeat(64)},{targetSHA:'f'.repeat(64)},{geometrySHA:'f'.repeat(64)}])assert.equal(projectLocalBodyFailureRows({...request,observed:{...observed,rows:[{...row,...patch}]}}),null);
 for(const patch of [{terminalIssue:'private text'},{firstModelStage:'unrecognized'},{firstModelIssue:null},{raw:'must not pass'}])assert.equal(projectLocalBodyFailureRows({...request,observed:{...observed,rows:[{...row,...patch}]}}),null);
 assert.equal(projectLocalBodyFailureRows({...request,observed:{...observed,edition:'f'.repeat(64)}}),null);
 assert.equal(projectLocalBodyFailureRows({...request,observed:{...observed,rows:[row,row]}}),null);
 assert.equal(projectLocalBodyFailureRows({...request,observed,body:{1:{...body,target:['different']}}}),null);
 assert.equal(projectLocalBodyFailureRows({...request,observed,ownershipForPage:()=>null}),null);
 assert.equal(validateLocalBodyFailureRows({...evidence,rows:[{...evidence.rows[0],targetSHA:'f'.repeat(64)}]},{sourceSha:edition,pagesObserved:pages}),false);
});

// Playwright serializes this exact closure into a fresh browser realm. Run
// the same closure text with a minimal DOM, before the independent Node
// projection, so a browser-side allowlist omission cannot pass our tests.
test('serialized browser body-failure witness transports only all three typed detail fields or exact legacy row',async()=>{
 const {runInNewContext}=await import('node:vm'),{domWitness,projectLocalBodyFailureRows,validateLocalBodyFailureRows}=await import('./current-product-qa-dom-witness.mjs');
 const edition='a'.repeat(64),geometrySHA='b'.repeat(64),sourceSHA=sha(body.source[0]),targetSHA=sha(body.target[0]);
 const base={page:1,ordinal:1,sourceSHA,targetSHA,geometrySHA,firstModelStage:'protected-primary',firstModelIssue:'protected-anchor-unmatched',terminalIssue:'protected-anchor-unmatched'};
 const detailed={...base,firstModelRoute:'caption-body',firstModelSubtype:'marker-malformed',terminalSubtype:null};
 const input=rows=>({schema:'local-native-body-failure-v1',edition,rows});
 const run=(v,alter='')=>JSON.parse(JSON.stringify(runInNewContext(`globalThis.document={querySelectorAll:()=>[],getElementById:()=>null,querySelector:()=>null};const observed=JSON.parse(wire);${alter};globalThis.__readLocalBodyFailureRows=()=>observed;(${domWitness.toString()})();`,{wire:JSON.stringify(v)}))).localBodyFailures;
 assert.deepEqual(run(input([base])),input([base]));assert.deepEqual(run(input([detailed])),input([detailed]));
 const mixed={...detailed,ordinal:2,firstModelRoute:'direct',terminalSubtype:'marker-missing'};assert.deepEqual(run(input([base,mixed])),input([base,mixed]));
 const noFirst={...detailed,firstModelStage:null,firstModelIssue:null,firstModelRoute:null,firstModelSubtype:null,terminalSubtype:'marker-foreign'};assert.deepEqual(run(input([noFirst])),input([noFirst]));
 for(const patch of [{firstModelRoute:'raw text'},{firstModelSubtype:'foreign text'},{terminalSubtype:'raw model reply'},{firstModelIssue:'draft-empty'},{terminalIssue:'draft-empty',terminalSubtype:'marker-missing'},{firstModelStage:null,firstModelIssue:null},{firstModelRoute:null},{raw:'must not pass'}])assert.equal(run(input([{...detailed,...patch}])),null);
 for(const k of ['firstModelRoute','firstModelSubtype','terminalSubtype']){const missing={...detailed};delete missing[k];assert.equal(run(input([missing])),null);}
 assert.equal(run(input([detailed,detailed])),null);assert.equal(run(input([detailed]),`Object.defineProperty(observed.rows[0],'firstModelRoute',{enumerable:true,get(){throw Error('foreign getter')}})`),null);
 const section={p:1,units:[{text:body.source[0],orig:body.source[0]}]},sourcePages=[{sourceSection:section}],pages=[{page:1,edition,sourceNativeSHA:'c'.repeat(64),sourceGeometrySHA:'d'.repeat(64),rows:[{kind:'body',ordinal:1,sourceSHA,targetSHA}]}];
 const owner={rows:[{ordinal:0,role:'native-extraction-source-items-only',sourceSHA,geometrySHA}]};
 const projected=projectLocalBodyFailureRows({edition,sourcePages,body:{1:body},pages,ownershipForPage:s=>s===section?owner:null,observed:run(input([detailed]))});
 assert.ok(projected);assert.equal(projected.rows[0].firstModelRoute,'caption-body');assert.equal(projected.rows[0].firstModelSubtype,'marker-malformed');assert.equal(projected.semanticAcceptance,'unknown');assert.equal(projected.paintAuthority,false);assert.equal(projected.automaticPromotion,false);assert.equal(validateLocalBodyFailureRows(projected,{sourceSha:edition,pagesObserved:pages}),true);
});
