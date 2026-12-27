import test from 'node:test';import assert from 'node:assert/strict';import {createHash} from 'node:crypto';
import {projectNativeReadingOwnership,validateNativeReadingOwnership} from './current-product-qa-native-reading-owner.mjs';
const sha=x=>createHash('sha256').update(x).digest('hex'),hash=x=>sha(JSON.stringify(x));
function fixture(){
 const edition=sha('edition'),page=1,view={width:100,height:100,userUnit:1,scale:1,offsetX:0,offsetY:0,rotation:0,viewBox:[0,0,100,100],transform:[1,0,0,-1,0,100]},geometry=JSON.stringify([view.viewBox,view.rotation]);
 const item=(str,x)=>({str,dir:'ltr',transform:[10,0,0,10,x,20],width:5,height:10,hasEOL:false,fontName:'f'});
 const raw={items:[item('Wash',0),item('er',5)]},project=r=>({text:r.map(x=>x.str).join(''),orig:r.map(x=>x.str).join(''),x:r[0].transform[4],y:20,w:r.length*5,h:10});
 const box={...project(raw.items),noOverlay:false},section={p:1,view,units:[{text:'Washer',orig:'Washer',boxes:[box]}]};
 const native=raw.items.map(x=>({text:x.str,x:x.transform[4],y:20,w:5,h:10,upright:true}));
 const lineBytes=b=>JSON.stringify(['text','orig','x','y','w','h','noOverlay'].map(k=>b[k]));
 const row={ordinal:0,sourceSHA:sha('Washer'),geometrySHA:hash([lineBytes(box)]),indices:[0,1],lineItemSHAs:[hash(raw.items.map(r=>[r.str,r.dir,r.transform,r.width,r.height,r.hasEOL,r.fontName]))],role:'native-extraction-source-items-only'};
 const owned={itemCount:2,rows:[row]},source=['Washer'],target=['墊圈'];
 const physicalRows=[{kind:'body',ordinal:1,sourceSha:sha(source[0]),targetSha:sha(target[0]),nativeWitness:null,category:'unboundSource'}];
 const args={edition,page,geometry,raw,section,native,source,target,physicalRows,ownershipForPage:()=>owned,lineProjection:project,literalReason:()=>null};
 const p={edition,page,sourceNativeSHA:hash(native),sourceGeometrySHA:sha(geometry),sourceNativeItems:2,sourceNativeUnboundItems:2,rows:[{kind:'body',ordinal:1,sourceSHA:sha(source[0]),targetSHA:sha(target[0]),sourceAnchorSHA:null}]};
 return {args,p,row,owned};
}
test('joined source fragments only prove reading ownership, never target or paint',()=>{const {args,p}=fixture(),q=projectNativeReadingOwnership(args);assert.equal(q.additionalItems,2);assert.equal(q.rows[0].readingState,'target-present-review');assert.equal(q.rows[0].kind,'native-extraction-source-items-only');assert.equal(q.physicalOwnerAcceptance,'unknown');assert.equal(validateNativeReadingOwnership(q,p),true);assert.equal(validateNativeReadingOwnership({...q,raw:'must not leak'},p),false);assert.equal(validateNativeReadingOwnership({...q,edition:sha('other')},p),false);assert.equal(validateNativeReadingOwnership(q,{...p,rows:[{...p.rows[0],sourceAnchorSHA:sha('physical')}] }),false);assert.equal(validateNativeReadingOwnership(q,{...p,rows:[{...p.rows[0],targetSHA:sha('changed')}] }),false);});
test('unchanged genuine content and possible printed literal are distinct held states',()=>{for(const literal of [null,'printed-identifier']){const {args,p}=fixture();args.target[0]=args.source[0];args.physicalRows[0].targetSha=p.rows[0].targetSHA=sha(args.source[0]);args.literalReason=()=>literal;const q=projectNativeReadingOwnership(args);assert.equal(q.rows[0].readingState,literal?'possible-protected-literal-review':'unchanged-nonliteral-candidate');assert.equal(q.semanticAcceptance,'unknown');assert.ok(validateNativeReadingOwnership(q,p));}});
test('wrong source, partial page, stale geometry, duplicate raw member, and actual old physical ownership stay held',()=>{for(const edit of [x=>x.args.source[0]='foreign',x=>x.args.physicalRows=[],x=>x.args.native[0].x+=1,x=>x.row.indices=[0,0],x=>x.row.lineItemSHAs=[sha('wrong')],x=>{x.args.physicalRows[0].nativeWitness={start:0,end:1,itemsSha:hash(x.args.native)};}]){const x=fixture();edit(x);assert.equal(projectNativeReadingOwnership(x.args)?.additionalItems??0,0);}});
test('partial target and duplicate same source occurrences cannot claim complete reading',()=>{const x=fixture();x.args.target[0]='';x.args.physicalRows[0].targetSha=sha('');assert.equal(projectNativeReadingOwnership(x.args).rows[0].readingState,'partial-review');x.args.source.push('Washer');x.args.target.push('');x.args.section.units.push({...x.args.section.units[0]});x.owned.rows.push({...x.row,ordinal:1});x.args.physicalRows.push({...x.args.physicalRows[0],ordinal:2});assert.equal(projectNativeReadingOwnership(x.args).additionalItems,0);});
test('aggregate refuses duplicate same-source body occurrence even after re-digesting alternate index and ordinal',()=>{
 const {args,p}=fixture(),q=projectNativeReadingOwnership(args),r=structuredClone(q.rows[0]);
 r.ordinal=2;r.memberIndices=[2];r.memberSHA=hash([{different:'member'}]);r.ownerSHA=hash(['native-reading-owner-only-v1',p.edition,p.page,p.sourceNativeSHA,p.sourceGeometrySHA,r.ordinal,r.sourceSHA,r.targetSHA,r.readingState,r.geometrySHA,r.kind,r.memberIndices,r.memberSHA,r.lineItemSHAs]);
 const duplicate={...q,sourceNativeItems:3,additionalItems:3,rows:[q.rows[0],r]},page={...p,sourceNativeItems:3,sourceNativeUnboundItems:3,rows:[p.rows[0],{...p.rows[0],ordinal:2}]};
 assert.equal(validateNativeReadingOwnership(duplicate,page),false);assert.equal(validateNativeReadingOwnership(q,{...p,rows:[p.rows[0],{...p.rows[0],ordinal:2}]}),false);
});
function orientedFixture(){
 const x=fixture(),{args,row,owned,p}=x,view=args.section.view;
 Object.assign(view,{rotation:90,transform:[0,1,1,0,0,0]});args.geometry=JSON.stringify([view.viewBox,view.rotation]);p.sourceGeometrySHA=sha(args.geometry);
 const run=args.raw.items[0];Object.assign(run,{str:'Washer',transform:[0,10,-10,0,10,20]});args.raw.items.splice(1);
 args.native.splice(1);Object.assign(args.native[0],{text:'Washer',x:10,y:20,upright:false});p.sourceNativeItems=p.sourceNativeUnboundItems=1;p.sourceNativeSHA=hash(args.native);
 const box=args.section.units[0].boxes[0];Object.assign(box,{text:'Washer',orig:'Washer',x:10,w:5,noOverlay:true});
 const frame={rotation:90,direction:90,baseline:[[10,20],[10,25]],viewportAdvance:[[20,10],[25,10],[20,0],[25,0]]};
 const lineBytes=JSON.stringify(['text','orig','x','y','w','h','noOverlay'].map(k=>box[k])),viewBytes=JSON.stringify([100,100,90,[0,0,100,100],[0,1,1,0,0,0]]);
 Object.assign(row,{role:'native-oriented-extraction-source-items-only',sourceOnly:true,paintAuthority:false,visualOwnership:'unknown',indices:[0],lineItemSHAs:[hash([[run.str,run.dir,run.transform,run.width,run.height,run.hasEOL,run.fontName]])],geometrySHA:hash([[lineBytes,frame,viewBytes]])});owned.itemCount=1;
 return x;
}
test('oriented source-only frame derives exact cardinal baseline and viewport; foreign digest, transform and viewport hold',()=>{
 const {args,p}=orientedFixture(),q=projectNativeReadingOwnership(args);assert.equal(q.additionalItems,1);assert.equal(q.rows[0].kind,'native-oriented-extraction-source-items-only');assert.ok(validateNativeReadingOwnership(q,p));
 for(const change of [x=>x.row.geometrySHA=sha('forged geometry'),x=>{x.args.section.view.transform[4]+=1;const box=x.args.section.units[0].boxes[0],line=JSON.stringify(['text','orig','x','y','w','h','noOverlay'].map(k=>box[k]));const frame={rotation:90,direction:90,baseline:[[10,20],[10,25]],viewportAdvance:[[21,10],[26,10],[21,0],[26,0]]};x.row.geometrySHA=hash([[line,frame,JSON.stringify([100,100,90,[0,0,100,100],[0,1,1,0,1,0]])]]);},x=>x.args.geometry=JSON.stringify([[0,0,101,100],90]),x=>{const r=x.args.raw.items[0];r.transform[0]=10;r.transform[1]=0;r.transform[2]=0;r.transform[3]=10;x.row.lineItemSHAs=[hash([[r.str,r.dir,r.transform,r.width,r.height,r.hasEOL,r.fontName]])];}]){const x=orientedFixture();change(x);assert.equal(projectNativeReadingOwnership(x.args)?.additionalItems??0,0);}
});

test('Preview carries the exact existing source-only owner projection and denominators without promoting placement',async()=>{
 const {projectPreviewNativeSourceEvidence,validatePreviewNativeSourceEvidence}=await import('./current-product-qa-preview.mjs');
 const {args,p}=fixture(),q=projectNativeReadingOwnership(args);assert.ok(q);const projection={...p,sourceNativeBoundItems:p.sourceNativeItems-p.sourceNativeUnboundItems,nativeReadingOwnership:q,bodyPaired:true,observedPairIdentityComplete:true};
 const evidence=projectPreviewNativeSourceEvidence(projection),page={...projection,...evidence};
 assert.equal(evidence.nativeReadingOwnership,q);assert.equal(validatePreviewNativeSourceEvidence(page),true);assert.equal(q.physicalOwnerAcceptance,'unknown');assert.equal(q.semanticAcceptance,'unknown');assert.equal(q.visualAcceptance,'unknown');
 const malformed=[{sourceNativeBoundItems:2},{nativeReadingOwnership:{...q,edition:sha('foreign')}},{nativeReadingOwnership:{...q,physicalOwnerAcceptance:'accepted'}},{rows:page.rows.map(r=>({...r,targetSHA:sha('other')}))},{nativeReadingOwnership:{...q,rows:[...q.rows,...q.rows]}}];
 for(const patch of malformed)assert.equal(validatePreviewNativeSourceEvidence({...page,...patch}),false);
 const held={...p,sourceNativeItems:undefined,sourceNativeUnboundItems:undefined,rows:[],bodyPaired:false,observedPairIdentityComplete:false},heldEvidence=projectPreviewNativeSourceEvidence(held);
 assert.equal(heldEvidence.sourceNativeItems,null);assert.equal(heldEvidence.nativeReadingOwnership,null);assert.equal(validatePreviewNativeSourceEvidence({...held,...heldEvidence}),true);assert.equal(validatePreviewNativeSourceEvidence({...held,...heldEvidence,nativeReadingOwnership:q}),false);
 const missing={...page};delete missing.nativeReadingOwnership;assert.equal(validatePreviewNativeSourceEvidence(missing),false);
});
