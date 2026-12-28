import test from 'node:test';import assert from 'node:assert/strict';import {exactRetainedFilenamePixels,validRetainedFilenameProof} from './current-product-qa-repeated-filename.mjs';
test('literal filename source ink and exact same original-position target required',()=>{
 const pixels=new Uint8Array(8*8*3).fill(255);for(let y=2;y<5;y++)for(let x=2;x<5;x++)pixels[(y*8+x)*3]=0;
 const source={width:8,height:8,pixels},target={width:8,height:8,pixels:pixels.slice()},rect=[1,1,6,6];
 assert.equal(exactRetainedFilenamePixels(source,target,rect),true);target.pixels[(3*8+3)*3]=255;assert.equal(exactRetainedFilenamePixels(source,target,rect),false);
 const blank={width:8,height:8,pixels:new Uint8Array(8*8*3).fill(255)};assert.equal(exactRetainedFilenamePixels(blank,blank,rect),false);
 assert.equal(exactRetainedFilenamePixels(source,target,[-1,0,6,6]),false);
});

test("plain copied literal claims have no actual proof brand",()=>{const fake=Object.freeze({ordinal:1,sourceSHA:"a".repeat(64),targetSHA:"a".repeat(64),retainedPixelsCurrent:true});assert.equal(validRetainedFilenameProof(fake,{page:1,ordinal:1,sourceSHA:fake.sourceSHA,targetSHA:fake.targetSHA}),false);});
import {extractNativePdfPageText} from '../src/native-page-text.mjs';
import {bindNativeItemOwnershipDocument} from '../src/native-item-ownership.mjs';
import {observeRepeatedFilenameLiterals} from './current-product-qa-repeated-filename.mjs';
import {createHash} from 'node:crypto';
test('actual synthetic native owner token rejects foreign page, receipt, copied claim and observed pixel ABA',async()=>{
 const source='Synthetic Machine Service 123456.docx',edition='a'.repeat(64),sections=[];
 const view=()=>({rotation:0,userUnit:1,scale:1,offsetX:0,offsetY:0,width:600,height:800,viewBox:[0,0,600,800],transform:[1,0,0,-1,0,800],clone({scale}){return {width:600*scale,height:800*scale,convertToViewportPoint:(x,y)=>[x*scale,(800-y)*scale]};}});
 const item=(str,y)=>({str,dir:'ltr',fontName:'body',transform:[10,0,0,10,50,y],width:230,height:10,hasEOL:true});
 for(let p=1;p<=2;p++){const r=await extractNativePdfPageText({pg:{rotate:0},raw:{items:[item('A different native body source.',620),item(source,20)]},view:view(),p,OPS:{}});sections.push(r.section);}
 const doc={fileDigest:edition,sections};doc.nativeSourceItemAt=bindNativeItemOwnershipDocument(sections,edition);
 const body={source:sections[0].units.map(u=>u.orig),target:sections[0].units.map(u=>u.orig)},ordinal=body.source.indexOf(source)+1;
 const pixels=new Uint8Array(900*1200*3).fill(0),pair={source:{width:900,height:1200,pixels},target:{width:900,height:1200,pixels:pixels.slice()},receipt:Object.freeze({})};
 const proof=observeRepeatedFilenameLiterals({doc,page:1,body,pair});assert.equal(proof.length,1);
 const digest=createHash('sha256').update(source).digest('hex'),args={doc,edition,page:1,body,receipt:pair.receipt,ordinal,sourceSHA:digest,targetSHA:digest};
 assert.equal(validRetainedFilenameProof(proof[0],args),true);
 for(const altered of [{page:2},{receipt:{}},{doc:{...doc}},{body:{...body}}])assert.equal(validRetainedFilenameProof(proof[0],{...args,...altered}),false);
 assert.equal(validRetainedFilenameProof(Object.freeze({...proof[0]}),args),false);
 const symmetric=observeRepeatedFilenameLiterals({doc,page:1,body,pair})[0];
 pair.source.pixels.fill(5);pair.target.pixels.fill(5);assert.equal(validRetainedFilenameProof(symmetric,args),false);
 pair.source.pixels.fill(0);pair.target.pixels.fill(0);assert.equal(validRetainedFilenameProof(symmetric,args),false);
 const replaced=observeRepeatedFilenameLiterals({doc,page:1,body,pair})[0],oldSource=pair.source,oldTarget=pair.target;
 pair.source={...oldSource,pixels:oldSource.pixels.slice()};pair.target={...oldTarget,pixels:oldTarget.pixels.slice()};assert.equal(validRetainedFilenameProof(replaced,args),false);
 pair.source=oldSource;pair.target=oldTarget;assert.equal(validRetainedFilenameProof(replaced,args),false);
 pair.target.pixels.fill(255);assert.equal(validRetainedFilenameProof(proof[0],args),false);pair.target.pixels.fill(0);assert.equal(validRetainedFilenameProof(proof[0],args),false);
});
