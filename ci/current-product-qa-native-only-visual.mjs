// Independently parsed native source and actual original raster. No OCR
// confidence, raw public data, semantic or painting grant.
const sources=new WeakMap();
export function captureNativeOnlyVisualSource({items,viewport,inventory,isDecorationOnly,expected}){
 try{
  if(typeof isDecorationOnly!=='function'||isDecorationOnly(inventory)!==true||inventory.needsQuickScan!==false||inventory.nativeDecorationCount!==expected.decorations||!Array.isArray(items)||typeof viewport?.convertToViewportPoint!=='function')return null;
  const width=Math.ceil(viewport.width),height=Math.ceil(viewport.height),nonblank=items.filter(q=>typeof q?.str==='string'&&q.str.trim());
  if(!Number.isSafeInteger(width)||!Number.isSafeInteger(height)||width<1||height<1||width*height>1440000||nonblank.length!==expected.items||Array.from(items.map(q=>q.str).join('').replace(/\s/gu,'')).length!==expected.chars)return null;
  const lines=nonblank.map(i=>{
   const m=i.transform,h=i.height,w=i.width;if(!Array.isArray(m)||m.length!==6||!m.every(Number.isFinite)||m[1]!==0||m[2]!==0||h<=0||w<=0)throw Error('native-shape');
   const l=m[4],r=l+w,b=m[5]-h*.23,t=m[5]+h,xy=[[l,b],[r,b],[l,t],[r,t]].map(q=>viewport.convertToViewportPoint(...q));
   if(xy.some(q=>!Array.isArray(q)||q.length!==2||!q.every(Number.isFinite)))throw Error('native-viewport');
   // Integer outer sampling of the real source typography envelope and
   // adjacent anti-alias pixel. Any other actual ink remains unknown.
   const box=[Math.max(0,Math.floor(Math.min(...xy.map(q=>q[0])))-1),Math.max(0,Math.floor(Math.min(...xy.map(q=>q[1])))-1),Math.min(width,Math.ceil(Math.max(...xy.map(q=>q[0])))+1),Math.min(height,Math.ceil(Math.max(...xy.map(q=>q[1])))+1)];
   if(box[0]>=box[2]||box[1]>=box[3])throw Error('native-box');return Object.freeze({text:i.str,box:Object.freeze(box),confidence:null});
  });
  const token=Object.freeze({});sources.set(token,{width,height,lines:Object.freeze(lines),expected:Object.freeze({...expected})});return token;
 }catch{return null;}
}
export function observeNativeOnlyVisualSource(token,frame){
 try{
  const p=sources.get(token);if(!p||frame?.width!==p.width||frame.height!==p.height||!Buffer.isBuffer(frame.pixels)||frame.pixels.length!==p.width*p.height*3)return null;
  const {width:w,height:h,lines}=p,pixels=frame.pixels,mask=new Uint8Array(w*h);let totalInk=0;
  for(const row of lines){let ink=0;const [l,t,r,b]=row.box;for(let y=t;y<b;y++){mask.fill(1,y*w+l,y*w+r);for(let x=l;x<r;x++){const k=(y*w+x)*3;if(pixels[k]<255||pixels[k+1]<255||pixels[k+2]<255)ink++;}}if(!ink)return null;}
  for(let cell=0;cell<mask.length;cell++){const k=cell*3;if(pixels[k]===255&&pixels[k+1]===255&&pixels[k+2]===255)continue;if(mask[cell]!==1)return null;totalInk++;}
  if(!totalInk)return null;
  return {lines,proof:Object.freeze({schema:'independent-native-source-raster-v1',nativeItems:p.expected.items,nonspaceChars:p.expected.chars,decorationCount:p.expected.decorations,allSourceInkCovered:true,sourceOCR:false})};
 }catch{return null;}
}
export function validCornellNativeOnlyVisualProof(p){return p?.schema==='independent-native-source-raster-v1'&&Object.keys(p).length===6&&p.nativeItems===34&&p.nonspaceChars===2348&&p.decorationCount===8&&p.allSourceInkCovered===true&&p.sourceOCR===false;}
