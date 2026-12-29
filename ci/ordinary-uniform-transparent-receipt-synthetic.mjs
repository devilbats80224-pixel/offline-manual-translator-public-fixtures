import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {fileURLToPath} from 'node:url';
import {createCanvas,ImageData} from '@napi-rs/canvas';
import {PDFDocument,PDFName} from 'pdf-lib';
import {getDocument,OPS} from 'pdfjs-dist/legacy/build/pdf.mjs';
import {extractNativePdfPageText} from '../src/native-page-text.mjs';
import {bindNativeItemOwnershipDocument} from '../src/native-item-ownership.mjs';
import {captureOrdinaryDraftNativeOwner} from '../src/ordinary-native-draft-owner.mjs';
import {prepareOrdinaryDraftNativeParagraphAdaptiveSource} from '../src/native-ordinary-primary-adaptive-source.mjs';
import {prepareAdaptiveParagraphPreviewCandidate} from '../src/pdf-adaptive-paragraph-carrier.mjs';
const H=b=>createHash('sha256').update(b).digest('hex');
const open=(bytes,extra={})=>getDocument({data:new Uint8Array(bytes),disableFontFace:false,fontExtraProperties:true,useSystemFonts:false,standardFontDataUrl:fileURLToPath(new URL('../node_modules/pdfjs-dist/standard_fonts/',import.meta.url)),...extra});
const current=()=>true;
function canvas(w,h){const c=createCanvas(w,h),g=c.getContext('2d',{alpha:true,colorSpace:'srgb'});if(!g.getContextAttributes)g.getContextAttributes=()=>({alpha:true,colorSpace:'srgb',willReadFrequently:true});return c;}
async function originalFixture(longTranscript,fragmented=false,vectorBorder=false,colored=false,singleton=false){
 const fontBytes=await readFile(new URL('../node_modules/pdfjs-dist/standard_fonts/LiberationSans-Regular.ttf',import.meta.url)),N=PDFName.of;
 const u=o=>fontBytes.readUInt16BE(o),i=o=>fontBytes.readInt16BE(o),U=o=>fontBytes.readUInt32BE(o);
 const tables=Object.fromEntries(Array.from({length:u(4)},(_,k)=>[fontBytes.toString('ascii',12+k*16,16+k*16),U(20+k*16)]));
 const head=tables.head,hhea=tables.hhea,hmtx=tables.hmtx,cmap=tables.cmap,units=u(head+18),metrics=u(hhea+34),fontScale=n=>Math.round(1000*n/units);
 const record=Array.from({length:u(cmap+2)},(_,k)=>cmap+4+k*8).find(k=>u(k)===3&&u(k+2)===1&&u(cmap+U(k+4))===4);assert.ok(record&&units&&metrics);
 const map=cmap+U(record+4),segments=u(map+6)/2,end=map+14,start=end+segments*2+2,delta=start+segments*2,range=delta+segments*2;
 const glyph=code=>{let k=0;while(k<segments&&code>u(end+k*2))k++;assert.ok(k<segments&&code>=u(start+k*2));const x=u(range+k*2);if(!x)return (code+i(delta+k*2))&65535;const g=u(range+k*2+x+2*(code-u(start+k*2)));return g?(g+i(delta+k*2))&65535:0;};
 const widths=Array.from({length:95},(_,k)=>fontScale(u(hmtx+4*Math.min(glyph(k+32),metrics-1))));
 const pdf=await PDFDocument.create({updateMetadata:false}),page=pdf.addPage([300,180]),ctx=pdf.context;
 const descriptor=ctx.register(ctx.obj({Type:'FontDescriptor',FontName:'LiberationSans',Flags:32,FontBBox:[36,38,40,42].map(k=>fontScale(i(head+k))),ItalicAngle:0,Ascent:fontScale(i(hhea+4)),Descent:fontScale(i(hhea+6)),CapHeight:fontScale(i(hhea+4)),StemV:80,FontFile2:ctx.register(ctx.flateStream(fontBytes,{Length1:fontBytes.length}))}));
 const font=ctx.register(ctx.obj({Type:'Font',Subtype:'TrueType',BaseFont:'LiberationSans',FirstChar:32,LastChar:126,Widths:widths,Encoding:'WinAnsiEncoding',FontDescriptor:descriptor}));
 page.node.set(N('Resources'),ctx.obj({Font:{F1:font}}));
 const shows=s=>fragmented?[...s].map(ch=>`(${ch}) Tj`).join(' '):`(${s}) Tj`;
 const lines=singleton?[`BT /F1 10 Tf 20 142 Td ${shows('Verify that the cover is closed before operating the tool.')} ET`,'BT /F1 8 Tf 20 100 Td (Retained neighbor label) Tj ET']:[`${colored==='blue'?'0 0.4392156863 0.7529411765 rg ':colored?'0.8 0.2 0.4 rg ':''}BT /F1 10 Tf 20 142 Td ${shows('Verify that the cover is')} ET`,`${colored==='mixed'?'0.2 0.4 0.8 rg ':''}BT /F1 10 Tf 20 128 Td ${shows('closed before operating the tool.')} ET`,`${colored?'0 0 0 rg ':''}BT /F1 8 Tf 20 100 Td (Retained neighbor label) Tj ET`];
 if(vectorBorder==='fold')lines.unshift('0.3 0.4 0.5 rg q 1 0 0 1 10 10 cm 1 1 12 5 re f Q');else if(vectorBorder)lines.push('q 0.15 0.35 0.7 RG 1 w 12 110 245 48 re S Q');
 if(longTranscript)for(let n=0;n<7;n++)lines.push('BT /F1 5 Tf 20 '+(10+n*8)+' Td '+Array.from({length:30},()=>'(A) Tj').join(' ')+' ET');
 page.node.set(N('Contents'),ctx.register(ctx.flateStream(lines.join('\n'))));return new Uint8Array(await pdf.save({useObjectStreams:false}));
}
async function actualOwner(longTranscript,fragmented=false,vectorBorder=false,colored=false,singleton=false){
 const source=await originalFixture(longTranscript,fragmented,vectorBorder,colored,singleton),task=open(source,{disableFontFace:true}),pdf=await task.promise,pg=await pdf.getPage(1),raw=await pg.getTextContent(),view=pg.getViewport({scale:1}),{section}=await extractNativePdfPageText({pg,raw,view,p:1,OPS});
 const unit=section.units.find(u=>u.orig==='Verify that the cover is closed before operating the tool.');assert.ok(unit&&unit.boxes.length===(singleton?1:2),'actual authored source line count');
 const ordinal=section.units.indexOf(unit),sections=[section],fileDigest=H(source),doc={sections,fileDigest,nativeSourceItemAt:bindNativeItemOwnershipDocument(sections,fileDigest)};
 const body={lines:section.units.map(q=>q.orig),result:section.units.map(q=>q.orig),unresolved:section.units.map(()=>false)},terms=new Map(),context=Object.freeze({nativeDocumentRef:doc,nativeSectionRef:section,nativePageUnits:section.units,nativePageView:view,nativePageRotation:view.rotation,sourcePage:1,sourceOrdinal:ordinal,nativePageLines:section.units.map(q=>q.text),maintenanceContext:true,documentDigest:fileDigest});
 const committedTarget='操作設備前，確認外蓋已關閉。';unit.tr=committedTarget;body.result[ordinal]=committedTarget;
 const singletonCapture=singleton?(await import('../src/ordinary-native-draft-owner.mjs')).captureOrdinarySingleLineDraftNativeOwner:null;
 const ordinaryDraftOwner=(singletonCapture??captureOrdinaryDraftNativeOwner)({doc,section,body,ordinal,terms,context,current});assert.ok(ordinaryDraftOwner,singleton?'actual singleton current ordinary owner must pass':'actual ordinary multiline owner');
 return {source,task,pg,view,doc,section,ordinal,body,terms,context,committedTarget,ordinaryDraftOwner,open,OPS,current};
}

const mode=process.argv[2];assert.ok(['old','new'].includes(mode));globalThis.ImageData=ImageData;
for(const [name,colored,scale] of [['neutral',false,1],['thin',true,1],['uniform','blue',1.8],['mixed','mixed',1.8]]){
 const f=await actualOwner(false,false,false,colored);
 try{
  const token=await prepareOrdinaryDraftNativeParagraphAdaptiveSource(f),stages=[];
  const result=token?await prepareAdaptiveParagraphPreviewCandidate({source:f.source,sourceToken:token,open:f.open,createCanvas:canvas,previewScale:scale,onStage:x=>stages.push(x)}):null;
  const alpha=stages.filter(x=>x.includes('alpha-minted-current')||x.includes('alpha-clip-current')||x.includes('alpha-consumed-current'));
  console.log(JSON.stringify({mode,name,scale,token:!!token,accepted:!!result,alpha,physical:stages.filter(x=>x.startsWith('adaptive-physical-')),last:stages.at(-1)}));
  if(name==='neutral')assert.ok(result);
  if(name==='thin'||name==='mixed')assert.equal(alpha.length,0);
  if(mode==='old')assert.equal(alpha.length,0);
  if(mode==='new'&&name==='uniform'){assert.ok(result,'actual product uniform color route must accept');assert.ok(alpha.some(x=>x.includes('alpha-minted-current'))&&alpha.some(x=>x.includes('alpha-clip-current'))&&alpha.some(x=>x.includes('alpha-consumed-current')),'actual receipt not fallback');}
 }finally{await f.task.destroy();}
}
