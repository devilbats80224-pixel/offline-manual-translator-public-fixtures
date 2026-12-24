import {createHash} from 'node:crypto';
// Independent observer only: exact existing source graphic/raster census helper from reviewed source 12707373. Not product paint.
// Track painted raster locations in PDF coordinates, independently of raster bytes.
const identity=[1,0,0,1,0,0];
const compose=([a,b,c,d,e,f],[g,h,i,j,k,l])=>[a*g+c*h,b*g+d*h,a*i+c*j,b*i+d*j,a*k+c*l+e,b*k+d*l+f];
export function rasterBounds({fnArray,argsArray},ops,{onUprightNamed,onOrthogonalNamed,onRasterPaint}={}){
  const stack=[],bounds=[];
  let matrix=identity;
  function add([a,b,c,d,e,f]){
    const x=[e,a+e,c+e,a+c+e],y=[f,b+f,d+f,b+d+f];
    const rect=[Math.min(...x),Math.min(...y),Math.max(...x),Math.max(...y)];
    if(!rect.every(Number.isFinite)||rect[2]<=rect[0]||rect[3]<=rect[1])return false;
    bounds.push(rect);return true;
  }
  for(let i=0;i<fnArray.length;i++){
    const op=fnArray[i],args=argsArray[i];
    if(op===ops.save||op===ops.paintFormXObjectBegin){
      stack.push(matrix);
      if(op===ops.paintFormXObjectBegin&&args?.[0])matrix=compose(matrix,args[0]);
    }else if(op===ops.restore||op===ops.paintFormXObjectEnd)matrix=stack.pop()??identity;
    else if(op===ops.transform)matrix=compose(matrix,args);
    else if(op===ops.paintImageXObject||op===ops.paintInlineImageXObject||op===ops.paintImageMaskXObject){
      const bound=add(matrix);onRasterPaint?.({operatorIndex:i,expected:1,bound:Number(bound),malformed:false});
      if((onUprightNamed||onOrthogonalNamed)&&op===ops.paintImageXObject&&Array.isArray(args)&&typeof args[0]==='string'){
        const [a,b,c,d,e,f]=matrix;
        if(matrix.every(Number.isFinite)&&a>0&&d>0&&Math.abs(b)<1e-7&&Math.abs(c)<1e-7)
          onUprightNamed?.({anchor:[e,f,e+a,f+d],name:args[0],width:args[1],height:args[2],operatorIndex:i});
        const axis=(x,y)=>(Math.abs(x)<1e-7)!==(Math.abs(y)<1e-7),det=a*d-b*c;
        if(matrix.every(Number.isFinite)&&axis(a,b)&&axis(c,d)&&det>1e-7&&Number.isSafeInteger(args[1])&&Number.isSafeInteger(args[2])&&args[1]>0&&args[2]>0)
          onOrthogonalNamed?.({matrix:matrix.slice(),name:args[0],width:args[1],height:args[2],operatorIndex:i});
      }
    }
    else if(op===ops.paintImageXObjectRepeat){
      const [,sx,sy,positions]=args;
      let bound=0;const expected=Math.floor((positions?.length??0)/2),malformed=!expected||positions.length%2!==0;
      for(let p=0;p+1<(positions?.length??0);p+=2)bound+=Number(add(compose(matrix,[sx,0,0,sy,positions[p],positions[p+1]])));
      onRasterPaint?.({operatorIndex:i,expected,bound,malformed});
    }else if(op===ops.paintInlineImageXObjectGroup||op===ops.paintImageMaskXObjectGroup){
      const entries=op===ops.paintInlineImageXObjectGroup?args[1]:args[0];
      let bound=0;const expected=entries?.length??0,malformed=!Array.isArray(entries)||!expected;
      for(const item of Array.isArray(entries)?entries:[])if(item?.transform)bound+=Number(add(compose(matrix,item.transform)));
      onRasterPaint?.({operatorIndex:i,expected,bound,malformed});
    }else if(op===ops.paintImageMaskXObjectRepeat){
      const [,sx,skewX,skewY,sy,positions]=args;
      let bound=0;const expected=Math.floor((positions?.length??0)/2),malformed=!expected||positions.length%2!==0;
      for(let p=0;p+1<(positions?.length??0);p+=2)bound+=Number(add(compose(matrix,[sx,skewX,skewY,sy,positions[p],positions[p+1]])));
      onRasterPaint?.({operatorIndex:i,expected,bound,malformed});
    }
  }
  return bounds;
}

// This is a source census, not a claim that vector paint is text, or that OCR
// returning zero/only one label proves visual source completeness.
const vectorPaintNames=['fill','eoFill','stroke','closeStroke','fillStroke','eoFillStroke','closeFillStroke','closeEOFillStroke','shadingFill','paintSolidColorImageMask'];
const rasterPaintNames=['paintImageXObject','paintInlineImageXObject','paintImageMaskXObject','paintImageXObjectRepeat','paintInlineImageXObjectGroup','paintImageMaskXObjectGroup','paintImageMaskXObjectRepeat'];
const boxOK=b=>Array.isArray(b)&&b.length===4&&b.every(Number.isFinite)&&b[2]>b[0]&&b[3]>b[1];
export function sourceGraphicInventory(operatorList,ops,raster,paintReceipts=[]){
 if(!Array.isArray(operatorList?.fnArray)||!Array.isArray(raster)||!raster.every(boxOK))throw new RangeError('Source graphic inventory not readable');
 const ids=new Set(vectorPaintNames.map(n=>ops[n]).filter(Number.isInteger));
 const vector=operatorList.fnArray.some((n,i)=>ids.has(n)||n===ops.constructPath&&ids.has(operatorList.argsArray?.[i]?.[0]));
 const rasterIDs=new Set(rasterPaintNames.map(n=>ops[n]).filter(Number.isInteger));
 const indexes=operatorList.fnArray.flatMap((n,i)=>rasterIDs.has(n)?[i]:[]);
 const unique=new Map();for(const row of paintReceipts){if(unique.has(row.operatorIndex))throw new RangeError('Duplicate source paint receipt');unique.set(row.operatorIndex,row);}
 const unboundRaster=indexes.some(i=>{const p=unique.get(i);return !p||p.malformed!==false||!Number.isInteger(p.expected)||p.expected<1||p.expected!==p.bound;})||
 indexes.length!==unique.size||[...unique.values()].reduce((n,p)=>n+p.bound,0)!==raster.length;
 const tiny=raster.filter(([l,b,r,t])=>r-l<12||t-b<12).length;
 return {vector,rasterCount:raster.length,tiny,unboundRaster,needsQuickScan:vector||unboundRaster||raster.length>0};
}

// Plan all bound raster regions in source page pixel coordinates (the same
// independent 144dpi viewport used by the existing observer). Unbound
// operators, vector paint and annotations remain explicit unknown, never
// inferred no-text photographs.
export function planSourceGraphics(list,ops,viewport,annotationCount){
 if(!Array.isArray(list?.fnArray)||list.fnArray.length>500000||!Number.isSafeInteger(annotationCount)||annotationCount<0||!Number.isFinite(viewport?.width)||!Number.isFinite(viewport?.height)||typeof viewport.convertToViewportPoint!=='function')throw Error('graphic source inventory input');
 const receipts=[],bounds=rasterBounds(list,ops,{onRasterPaint:r=>receipts.push(r)});
 const inventory=sourceGraphicInventory(list,ops,bounds,receipts),regions=[];let n=0;
 for(const r of receipts)for(let j=0;j<r.bound;j++){
  const b=bounds[n++],points=[[b[0],b[1]],[b[0],b[3]],[b[2],b[1]],[b[2],b[3]]].map(x=>viewport.convertToViewportPoint(...x));
  if(!points.every(p=>p.every(Number.isFinite)))throw Error('graphic region coordinate');
  const x0=Math.max(0,Math.floor(Math.min(...points.map(p=>p[0])))),y0=Math.max(0,Math.floor(Math.min(...points.map(p=>p[1]))));
  const x1=Math.min(Math.ceil(viewport.width),Math.ceil(Math.max(...points.map(p=>p[0])))),y1=Math.min(Math.ceil(viewport.height),Math.ceil(Math.max(...points.map(p=>p[1]))));
  regions.push({operatorIndex:r.operatorIndex,boundOrdinal:j,pixelBox:[x0,y0,x1,y1],withinPage:x1>x0&&y1>y0});
 }
 if(n!==bounds.length)throw Error('unbound raster geometry enumeration');
 return {operatorSequenceSHA:createHash('sha256').update(JSON.stringify(list.fnArray)).digest('hex'),operatorCount:list.fnArray.length,rasterOperatorCount:receipts.length,rasterRegionCount:regions.length,vectorPaint:inventory.vector,unboundRaster:inventory.unboundRaster,annotationCount,needsGraphicScan:inventory.needsQuickScan||annotationCount>0,regions,operatorReceipts:receipts,
  noGraphicPaintObserved:!inventory.needsQuickScan&&annotationCount===0};
}
export const MAX_REGION_CROPS=16;
export function cropSourceFrame(frame,box){
 const [l,t,r,b]=box.map(Number);
 if(![l,t,r,b].every(Number.isSafeInteger)||l<0||t<0||r>frame.width||b>frame.height||r<=l||b<=t)throw Error('invalid source crop');
 const width=r-l,height=b-t;const pixels=Buffer.alloc(width*height*3);
 for(let y=t;y<b;y++)frame.pixels.copy(pixels,(y-t)*width*3,(y*frame.width+l)*3,(y*frame.width+r)*3);
 return {width,height,pixels,ppm:Buffer.concat([Buffer.from('P6\n'+width+' '+height+'\n255\n'),pixels])};
}
export function observeGraphicRegions(plan,sourceFrame,targetFrame,recognize,visibleResiduals){
 const observations=[];
 let done=0;const started=Date.now(),withinBudget=()=>Date.now()-started<30000;
 for(const r of plan.regions){
  if(!r.withinPage||done>=MAX_REGION_CROPS||!withinBudget()||!sourceFrame){observations.push({...r,sourceCropCompleted:false,targetCropCompleted:false,sourceEnglishLines:null,targetEnglishLines:null,visibleResidualCount:null,state:r.withinPage?'not-scanned-bounded-or-unavailable':'off-page-or-degenerate'});continue;}
  done++;
  let sourceCropCompleted=false,targetCropCompleted=false,sourceEnglishLines=null,targetEnglishLines=null,visibleResidualCount=null;
  try{
   const a=cropSourceFrame(sourceFrame,r.pixelBox),s=recognize(a.ppm,a,10000);sourceCropCompleted=true;sourceEnglishLines=s.length;
   // A negative OCR crop cannot prove a no-text photo. Only a positive source
   // observation requests the matching output crop; other target remains unknown.
   if(s.length&&withinBudget()&&targetFrame&&targetFrame.width===sourceFrame.width&&targetFrame.height===sourceFrame.height){
    const b=cropSourceFrame(targetFrame,r.pixelBox),t=recognize(b.ppm,b,10000);targetCropCompleted=true;targetEnglishLines=t.length;
    visibleResidualCount=visibleResiduals({sourceFrame:a,targetFrame:b,sourceLines:s,targetLines:t}).rows.length;
   }
  }catch{} // typed unknown for this exact region, no raw OCR output
  observations.push({...r,sourceCropCompleted,targetCropCompleted,sourceEnglishLines,targetEnglishLines,visibleResidualCount,state:sourceCropCompleted?(sourceEnglishLines>0?'positive-source-region-review':'negative-source-region-unverified'):'crop-held'});
 }
 return observations;
}

const int=x=>Number.isSafeInteger(x)&&x>=0;
const need=(v,s)=>{if(!v)throw Error(s);};
export function projectGraphicObservation(g){
 const keys=['operatorCount','rasterOperatorCount','rasterRegionCount','annotationCount'];
 need(/^[a-f0-9]{64}$/.test(g.operatorSequenceSHA??'')&&keys.every(k=>int(g[k]))&&['vectorPaint','unboundRaster','needsGraphicScan','noGraphicPaintObserved'].every(k=>typeof g[k]==='boolean')&&Array.isArray(g.regions)&&g.regions.length===g.rasterRegionCount&&Array.isArray(g.operatorReceipts)&&g.operatorReceipts.length===g.rasterOperatorCount,'invalid source graphic census');
 const operators=g.operatorReceipts.map(r=>{need(int(r.operatorIndex)&&int(r.expected)&&int(r.bound)&&r.bound<=r.expected&&typeof r.malformed==='boolean','graphic operator receipt');return {operatorIndex:r.operatorIndex,expected:r.expected,bound:r.bound,malformed:r.malformed};});
 need(new Set(operators.map(r=>r.operatorIndex)).size===operators.length&&operators.reduce((n,r)=>n+r.bound,0)===g.rasterRegionCount,'graphic operator bound totals');
 const regions=g.regions.map(r=>{
  need(int(r.operatorIndex)&&int(r.boundOrdinal)&&Array.isArray(r.pixelBox)&&r.pixelBox.length===4&&r.pixelBox.every(Number.isSafeInteger)&&typeof r.withinPage==='boolean'&&typeof r.sourceCropCompleted==='boolean'&&typeof r.targetCropCompleted==='boolean'&&[r.sourceEnglishLines,r.targetEnglishLines,r.visibleResidualCount].every(x=>x===null||int(x))&&['not-scanned-bounded-or-unavailable','off-page-or-degenerate','positive-source-region-review','negative-source-region-unverified','crop-held'].includes(r.state),'graphic region receipt');
  need(!r.targetCropCompleted||r.sourceCropCompleted&&r.sourceEnglishLines>0,'graphic target crop without source');
  return {operatorIndex:r.operatorIndex,boundOrdinal:r.boundOrdinal,pixelBox:r.pixelBox,withinPage:r.withinPage,sourceCropCompleted:r.sourceCropCompleted,targetCropCompleted:r.targetCropCompleted,sourceEnglishLines:r.sourceEnglishLines,targetEnglishLines:r.targetEnglishLines,visibleResidualCount:r.visibleResidualCount,state:r.state};
 });
 const ids=new Set();for(const r of regions){const k=r.operatorIndex+':'+r.boundOrdinal;need(!ids.has(k)&&operators.some(x=>x.operatorIndex===r.operatorIndex&&r.boundOrdinal<x.bound),'foreign duplicate graphic region');ids.add(k);}
 need(g.noGraphicPaintObserved===(!g.needsGraphicScan&&g.rasterOperatorCount===0&&!g.vectorPaint&&!g.unboundRaster&&g.annotationCount===0),'invalid no-graphic-source claim');
 return {operatorSequenceSHA:g.operatorSequenceSHA,operatorCount:g.operatorCount,rasterOperatorCount:g.rasterOperatorCount,rasterRegionCount:g.rasterRegionCount,annotationCount:g.annotationCount,vectorPaint:g.vectorPaint,unboundRaster:g.unboundRaster,needsGraphicScan:g.needsGraphicScan,noGraphicPaintObserved:g.noGraphicPaintObserved,operatorReceipts:operators,regions,sourceCoverageAcceptance:'unknown'};
}
