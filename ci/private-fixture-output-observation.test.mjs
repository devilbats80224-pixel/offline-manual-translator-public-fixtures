import {test} from 'node:test';import assert from 'node:assert/strict';
import {sha,literalReason,exactNativeSpan,observePrivatePage,visibleResiduals,ocrLines,viewportPixelBox} from './private-fixture-output-observation.mjs';
const it=(text,x=0,y=100)=>({text,x,y,w:20,h:10,upright:true}),sourceSha='a'.repeat(64);
test('bound unchanged prose is definite; explicitly approved printed literal excluded; duplicate source not owner',async()=>{
 const r=await observePrivatePage({page:1,sourceSha,native:[it('Clean valve'),it('HT5790S',0,80),it('Pump',0,70),it('Pump',0,50)],body:{source:['Clean valve','HT5790S','Pump'],target:['Clean valve','HT5790S','Pump']}});
 assert.equal(r.counts.definiteTextUntranslated,1);assert.equal(r.counts.approvedLiteral,1);assert.equal(r.counts.unboundIdenticalEnglish,1);assert.equal(r.rows[0].sourceSha,sha('Clean valve'));assert.equal(r.rows[1].sourceSnippet,undefined);
 assert.equal(literalReason('Chamber',[]),'owner-approved-standalone-term');assert.equal(literalReason('CHAMBER WALL',[]),null);assert.equal(literalReason('ASML',[]),'package-approved-exact-identifier');assert.equal(literalReason('PUMP',[]),null);
});
test('exact grouping preserves words, coordinates, and two-line source; no compact-only word merge or duplicate',()=>{
 const a=[it('Use the',0,100),it('pump',0,88)];assert.equal(exactNativeSpan(a,'Use the pump').boxes.length,2);
 assert.equal(exactNativeSpan(a,'Usethepump'),null);assert.equal(exactNativeSpan([...a,it('Use the pump',0,50)],'Use the pump'),null);
});
test('quality and actual unplaced separate, snippets capped, Chinese-clear not raw',async()=>{
 const s='Use 12 mm',t='使用 13 mm',r=await observePrivatePage({page:2,sourceSha,native:[it(s)],body:{source:[s],target:[t]},layout:[{page:2,source:s,translation:t,state:'overflow'}]});
 assert.equal(r.counts.qualityFlag,1);assert.equal(r.counts.actualUnplacedReport,1);assert.equal(r.rows[0].sourceSnippet,s);
 const ok=await observePrivatePage({page:2,sourceSha,native:[it('Clean valve')],body:{source:['Clean valve'],target:['清潔閥門']}});
 assert.equal(ok.rows[0].sourceSnippet,undefined);
});
test('visual unchanged requires independent same high-confidence OCR, same source region pixels and excludes literal',()=>{
 const frame={width:20,height:10,pixels:Buffer.alloc(20*10*3,40)};
 const s={text:'Clean valve',box:[1,1,12,6],confidence:95},t={...s};
 assert.equal(visibleResiduals({sourceFrame:frame,targetFrame:frame,sourceLines:[s],targetLines:[t]}).rows.length,1);
 const changed={...frame,pixels:Buffer.from(frame.pixels)};changed.pixels[(2*20+2)*3]=255;
 assert.equal(visibleResiduals({sourceFrame:frame,targetFrame:changed,sourceLines:[s],targetLines:[t]}).rows.length,0);
 assert.equal(visibleResiduals({sourceFrame:frame,targetFrame:frame,sourceLines:[{...s,text:'HT5790S'}],targetLines:[{...s,text:'HT5790S'}]}).rows.length,0);
 const header='level\tpage_num\tblock_num\tpar_num\tline_num\tword_num\tleft\ttop\twidth\theight\tconf\ttext\n';
 const lines=ocrLines(header+'5\t1\t1\t1\t1\t1\t1\t1\t4\t4\t90\tClean\n5\t1\t1\t1\t1\t2\t7\t1\t4\t4\t20\tvalve',frame);
 assert.equal(lines.length,0);
});
test('mixed English retained is separate from full unchanged, duplicate recognized visual row counted once',async()=>{
 const s='Use the cloth before the process',t='請 Use the cloth before the process';
 const a=await observePrivatePage({page:3,sourceSha,native:[it(s)],body:{source:[s],target:[t]}});
 assert.equal(a.counts.partialEnglishLeft,1);assert.equal(a.counts.definiteTextUntranslated,0);
 const v={text:'Pump',box:[1,1,30,12],confidence:95};
 const b=await observePrivatePage({page:3,sourceSha,native:[it('Pump')],body:{source:['Pump'],target:['Pump']},ocr:{source:['Pump'],target:['Pump']},visualSourceLines:[v]});
 assert.equal(b.counts.definiteTextUntranslated,1);assert.equal(b.counts.duplicateRecognizedSource,1);
});

test('current point-only PDF.js viewport supports all physical corners, removed rectangle API stays absent',()=>{
 const v={convertToViewportPoint:(x,y)=>[2*x,100-2*y]};
 assert.throws(()=>v.convertToViewportRectangle([10,20,15,24]),TypeError);
 assert.deepEqual(viewportPixelBox(v,10,20,5,4),[20,52,30,60]);
 assert.deepEqual(viewportPixelBox({convertToViewportPoint:(x,y)=>[2*y,2*x]},10,20,5,4),[40,20,48,30]);
});

test('complete same native owner beyond old 32 item / six line caps, actual geometry and uniqueness still required',()=>{
 const items=Array.from({length:40},(_,i)=>it('word'+i,20*(i%5),100-12*Math.floor(i/5))),source=items.map(x=>x.text).join(' ');
 const span=exactNativeSpan(items,source);assert.equal(span.boxes.length,40);assert.equal(span.start,0);assert.equal(span.end,39);
 const displaced=items.map((x,i)=>i===15?{...x,x:55}:x);assert.equal(exactNativeSpan(displaced,source),null);
 const duplicate=items.concat(items.map(x=>({...x,y:x.y-200})));assert.equal(exactNativeSpan(duplicate,source),null);
});
