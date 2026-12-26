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
