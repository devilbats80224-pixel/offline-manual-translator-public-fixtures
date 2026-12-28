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
  noGraphicPaintObserved:!inventory.needsQuickScan&&annotationCount===0,sourceWidth:Math.ceil(viewport.width),sourceHeight:Math.ceil(viewport.height)};
}
export const MAX_REGION_CROPS=16;
export function cropSourceFrame(frame,box){
 const [l,t,r,b]=box.map(Number);
 if(![l,t,r,b].every(Number.isSafeInteger)||l<0||t<0||r>frame.width||b>frame.height||r<=l||b<=t)throw Error('invalid source crop');
 const width=r-l,height=b-t;const pixels=Buffer.alloc(width*height*3);
 for(let y=t;y<b;y++)frame.pixels.copy(pixels,(y-t)*width*3,(y*frame.width+l)*3,(y*frame.width+r)*3);
 return {width,height,pixels,ppm:Buffer.concat([Buffer.from('P6\n'+width+' '+height+'\n255\n'),pixels])};
}
export function observeGraphicRegions(plan,sourceFrame,targetFrame,recognize,visibleResiduals,context=null){
 return observeGraphicBatch(plan,sourceFrame,targetFrame,recognize,visibleResiduals,context,plan.regions,()=>true);
}
function observeGraphicBatch(plan,sourceFrame,targetFrame,recognize,visibleResiduals,context,selected,current,continuation=false){
 const observations=[];
 let done=0;const started=Date.now(),withinBudget=()=>Date.now()-started<30000;
 const recognizeCrop=crop=>{
  // Preserve the historical first batch timeout exactly. New continuation
  // cannot start an OCR invocation past its own remaining batch budget.
  if(!continuation)return recognize(crop.ppm,crop,10000);
  if(!current())throw Error('source crop retired');
  const remaining=30000-(Date.now()-started);
  if(remaining<=0)throw Error('source crop budget held');
  return recognize(crop.ppm,crop,Math.min(10000,remaining));
 };
 for(const r of selected){
  if(!r.withinPage||done>=MAX_REGION_CROPS||!withinBudget()||!current()||!sourceFrame){observations.push({...r,sourceCropCompleted:false,targetCropCompleted:false,sourceEnglishLines:null,targetEnglishLines:null,visibleResidualCount:null,state:r.withinPage?'not-scanned-bounded-or-unavailable':'off-page-or-degenerate'});continue;}
  done++;
  let sourceCropCompleted=false,targetCropCompleted=false,sourceEnglishLines=null,targetEnglishLines=null,visibleResidualCount=null,evidence=null;
  try{
   const a=cropSourceFrame(sourceFrame,r.pixelBox),s=recognizeCrop(a);if(!current())throw Error('source crop retired');sourceCropCompleted=true;sourceEnglishLines=s.length;
   // A negative OCR crop cannot prove a no-text photo. Only a positive source
   // observation requests the matching output crop; other target remains unknown.
   if(s.length&&withinBudget()&&current()&&targetFrame&&targetFrame.width===sourceFrame.width&&targetFrame.height===sourceFrame.height){
    const b=cropSourceFrame(targetFrame,r.pixelBox),t=recognizeCrop(b);if(!current())throw Error('target crop retired');targetCropCompleted=true;targetEnglishLines=t.length;
    const residual=visibleResiduals({sourceFrame:a,targetFrame:b,sourceLines:s,targetLines:t});
    visibleResidualCount=residual.rows.length;
    // Preserve existing measured counts even if additive identity evidence is held.
    try{if(sourceFrame.width===plan.sourceWidth&&sourceFrame.height===plan.sourceHeight){const candidate=makeCropLineEvidence(plan,r,s,t,residual.rows,context);evidence=projectCropEvidence(plan,{...r,state:'positive-source-region-review',sourceCropCompleted,targetCropCompleted,sourceEnglishLines,targetEnglishLines,visibleResidualCount},candidate,null,context);}}catch{}
   }
  }catch{} // typed unknown for this exact region, no raw OCR output
  observations.push({...r,sourceCropCompleted,targetCropCompleted,sourceEnglishLines,targetEnglishLines,visibleResidualCount,state:sourceCropCompleted?(sourceEnglishLines>0?'positive-source-region-review':'negative-source-region-unverified'):'crop-held',...(evidence?{cropLineEvidence:evidence}:{})});
 }
 return observations;
}

// Continue only exact uncovered original owners on this already-open page.
// Keep the historic first batch and its cap; at most two extra batches of
// sixteen, each with the same independent 30s budget. No failed or grouped
// member is retried, no additional render, no acceptance change.
export const MAX_REGION_CONTINUATION_BATCHES=2;
export function observeGraphicRegionsWithContinuation(plan,sourceFrame,targetFrame,recognize,visibleResiduals,context,{current=()=>true,signal}={}){
 if(plan.regions.length<=MAX_REGION_CROPS)return {regions:observeGraphicRegions(plan,sourceFrame,targetFrame,recognize,visibleResiduals,context),...observeGraphicGroupContextFields(plan,sourceFrame)};
 const exactFrame=f=>!!f&&int(f.width)&&int(f.height)&&f.width===plan.sourceWidth&&f.height===plan.sourceHeight&&f.width*f.height<=16_000_000&&Buffer.isBuffer(f.pixels)&&f.pixels.length===f.width*f.height*3;
 const frameSeal=f=>exactFrame(f)?H(f.pixels):null;
 const ctx=()=>context&&[context.edition,context.sourceNativeSHA,context.sourceGeometrySHA,context.outputSHA].every(isHash)&&int(context.page)&&context.page>0?JSON.stringify(context):null;
 let planStamp,contextStamp,sourceStamp,targetStamp,live=false;
 try{
  planStamp=JSON.stringify(plan);contextStamp=ctx();sourceStamp=frameSeal(sourceFrame);targetStamp=targetFrame?frameSeal(targetFrame):null;
  live=!!contextStamp&&!!sourceStamp&&(!targetFrame||!!targetStamp)&&typeof current==='function'&&current()===true&&!signal?.aborted;
 }catch{}
 const guard=()=>{
  if(!live)return false;
  try{live=!signal?.aborted&&current()===true&&ctx()===contextStamp&&JSON.stringify(plan)===planStamp&&frameSeal(sourceFrame)===sourceStamp&&(!targetFrame||frameSeal(targetFrame)===targetStamp);}
  catch{live=false;}
  return live;
 };
 const regions=observeGraphicRegions(plan,sourceFrame,targetFrame,recognize,visibleResiduals,context),fields=observeGraphicGroupContextFields(plan,sourceFrame);
 if(!guard())return {regions,...observeGraphicGroupContextFields(plan,null)};
 if(!fields.sourceGroupContexts)return {regions,...fields};
 const groups=projectGroupContexts(plan,fields.sourceGroupContexts),covered=new Set(groups.groups.filter(g=>g.state==='context-crop-only-unverified').flatMap(g=>g.members.map(m=>m.operatorIndex+':'+m.boundOrdinal)));
 const indexes=regions.flatMap((r,i)=>r.state==='not-scanned-bounded-or-unavailable'&&!r.sourceCropCompleted&&r.withinPage&&!covered.has(r.operatorIndex+':'+r.boundOrdinal)?[i]:[]);
 const staged=[];
 for(let b=0;b<MAX_REGION_CONTINUATION_BATCHES&&b*MAX_REGION_CROPS<indexes.length;b++){
  if(!guard())break;
  const chosen=indexes.slice(b*MAX_REGION_CROPS,(b+1)*MAX_REGION_CROPS);
  const observed=observeGraphicBatch(plan,sourceFrame,targetFrame,recognize,visibleResiduals,context,chosen.map(i=>plan.regions[i]),guard,true);
  if(!guard())break;
  staged.push(...chosen.map((i,k)=>[i,observed[k]]));
 }
 if(!guard())return {regions,...observeGraphicGroupContextFields(plan,null)};
 for(const [i,observed] of staged)regions[i]=observed;
 return {regions,...fields};
}

// Separate context-only census of tiny physical fragments. Reuses the already
// rendered original source frame; never requests OCR or marks an individual
// crop complete. Membership is exact operator+ordinal+pixel geometry, even
// when two independently painted members share the same pixel rectangle.
const GROUP_SCHEMA='graphic-source-group-context-v1',MAX_CONTEXT_MEMBERS=3000,MAX_CONTEXT_GROUPS=100,MAX_CONTEXT_PIXELS=4000000;
const H=x=>createHash('sha256').update(x).digest('hex'),own=(x,k)=>{const d=x&&Object.getOwnPropertyDescriptor(x,k);return d&&Object.hasOwn(d,'value')?d.value:undefined;};
const dense=a=>Array.isArray(a)&&Reflect.ownKeys(a).length===a.length+1&&Array.from({length:a.length},(_,i)=>Object.getOwnPropertyDescriptor(a,String(i))).every(d=>d&&Object.hasOwn(d,'value'));
const closed=(o,keys)=>o&&Object.getPrototypeOf(o)===Object.prototype&&Reflect.ownKeys(o).length===keys.length&&keys.every(k=>Object.hasOwn(o,k)&&Object.hasOwn(Object.getOwnPropertyDescriptor(o,k),'value'));
const sameBox=(a,b)=>dense(a)&&a.length===4&&a.every((x,i)=>Number.isSafeInteger(x)&&x===b[i]);
const sameMembers=(a,b)=>dense(a)&&a.length===b.length&&a.every((x,i)=>closed(x,['operatorIndex','boundOrdinal','pixelBox'])&&x.operatorIndex===b[i].operatorIndex&&x.boundOrdinal===b[i].boundOrdinal&&sameBox(x.pixelBox,b[i].pixelBox));
function groupContextPlan(plan,width,height){
 need(Number.isSafeInteger(width)&&width>0&&Number.isSafeInteger(height)&&height>0,'graphic context frame geometry');
 const members=[],seen=new Set();need(dense(plan.regions),'graphic context region identity');
 const operators=new Map();need(dense(plan.operatorReceipts),'graphic context operator identity');
 for(const op of plan.operatorReceipts){need(int(own(op,'operatorIndex'))&&int(own(op,'expected'))&&int(own(op,'bound'))&&!operators.has(op.operatorIndex),'graphic context operator identity');operators.set(op.operatorIndex,op);}
 for(const r of plan.regions){
  const k=own(r,'operatorIndex'),i=own(r,'boundOrdinal'),b=own(r,'pixelBox'),within=own(r,'withinPage'),op=operators.get(k);
  need(int(k)&&int(i)&&op&&i<op.bound&&!seen.has(k+':'+i)&&dense(b)&&b.length===4&&b.every(Number.isSafeInteger)&&typeof within==='boolean','graphic context member identity');seen.add(k+':'+i);
  if(!within)continue;
  need(b[0]>=0&&b[1]>=0&&b[2]<=width&&b[3]<=height&&b[2]>b[0]&&b[3]>b[1],'graphic context member geometry');
  if(Math.min(b[2]-b[0],b[3]-b[1])<12)members.push({operatorIndex:k,boundOrdinal:i,pixelBox:b.slice()});
 }
 const n=members.length;
 // An incomplete operator census or an over-cap page is an explicit hold.
 if(n>MAX_CONTEXT_MEMBERS||plan.unboundRaster!==false||plan.annotationCount!==0||[...operators.values()].some(o=>o.malformed!==false||o.expected!==o.bound))return {eligibleTinyRegions:n,groups:[],status:'context-plan-held'};
 const parent=members.map((_,i)=>i),find=i=>{while(parent[i]!==i){parent[i]=parent[parent[i]];i=parent[i];}return i;};
 for(let i=0;i<n;i++)for(let j=0;j<i;j++){
  const a=members[i].pixelBox,b=members[j].pixelBox;if(Math.max(a[0]-b[2],b[0]-a[2],0)<=2&&Math.max(a[1]-b[3],b[1]-a[3],0)<=2)parent[find(j)]=find(i);
 }
 const sets=new Map();for(let i=0;i<n;i++){const k=find(i),v=sets.get(k)??[];v.push(members[i]);sets.set(k,v);}
 const groups=[...sets.values()].filter(m=>m.length>1).map(m=>{
  const pixelBox=[Math.min(...m.map(x=>x.pixelBox[0])),Math.min(...m.map(x=>x.pixelBox[1])),Math.max(...m.map(x=>x.pixelBox[2])),Math.max(...m.map(x=>x.pixelBox[3]))];
  return {groupSHA:H(JSON.stringify([plan.operatorSequenceSHA,width,height,pixelBox,m])),pixelBox,members:m};
 }).sort((a,b)=>b.members.length-a.members.length||a.pixelBox[1]-b.pixelBox[1]||a.pixelBox[0]-b.pixelBox[0]||a.members[0].operatorIndex-b.members[0].operatorIndex||a.members[0].boundOrdinal-b.members[0].boundOrdinal).slice(0,MAX_CONTEXT_GROUPS);
 return {eligibleTinyRegions:n,groups,status:'context-plan-observed'};
}
function contextResult(plan,width,height,source){
 const p=groupContextPlan(plan,width,height),groups=[];let pixels=0,completedMemberContexts=0;
 for(const group of p.groups){
  const [l,t,r,b]=group.pixelBox,area=(r-l)*(b-t);let cropSHA=null;
  if(source&&pixels+area<=MAX_CONTEXT_PIXELS){try{cropSHA=H(cropSourceFrame(source,group.pixelBox).pixels);pixels+=area;completedMemberContexts+=group.members.length;}catch{}}
  groups.push({...group,contextCropSHA:cropSHA,state:cropSHA?'context-crop-only-unverified':'context-crop-held'});
 }
 const groupedMemberCount=groups.reduce((n,g)=>n+g.members.length,0);
 return {schema:GROUP_SCHEMA,width,height,status:p.status,eligibleTinyRegions:p.eligibleTinyRegions,groupedMemberCount,ungroupedMemberCount:p.eligibleTinyRegions-groupedMemberCount,completedMemberContexts,heldMemberContexts:groupedMemberCount-completedMemberContexts,groups,sourceCoverageAcceptance:'unknown'};
}
export function observeGraphicGroupContexts(plan,sourceFrame){
 const width=own(plan,'sourceWidth'),height=own(plan,'sourceHeight');
 const source=sourceFrame&&sourceFrame.width===width&&sourceFrame.height===height&&Buffer.isBuffer(sourceFrame.pixels)&&sourceFrame.pixels.length===width*height*3?sourceFrame:null;
 return contextResult(plan,width,height,source);
}
// Context planning is additive: a malformed/unsupported page dimension or
// context-only failure cannot erase an otherwise established individual
// observation. Absence means context unknown; never claim no graphic paint.
export function observeGraphicGroupContextFields(plan,sourceFrame){
 try{return {sourceWidth:own(plan,'sourceWidth'),sourceHeight:own(plan,'sourceHeight'),sourceGroupContexts:observeGraphicGroupContexts(plan,sourceFrame)};}catch{return {};}
}
function projectGroupContexts(plan,value){
 need(closed(value,['schema','width','height','status','eligibleTinyRegions','groupedMemberCount','ungroupedMemberCount','completedMemberContexts','heldMemberContexts','groups','sourceCoverageAcceptance'])&&own(value,'schema')===GROUP_SCHEMA&&own(value,'sourceCoverageAcceptance')==='unknown'&&dense(own(value,'groups')),'graphic group context schema');
 const width=own(value,'width'),height=own(value,'height'),p=contextResult(plan,width,height,null);
 need(Number.isSafeInteger(own(plan,'sourceWidth'))&&Number.isSafeInteger(own(plan,'sourceHeight'))&&plan.sourceWidth===width&&plan.sourceHeight===height,'stale or absent group context source dimensions');
 need(value.status===p.status&&value.eligibleTinyRegions===p.eligibleTinyRegions&&value.groupedMemberCount===p.groupedMemberCount&&value.ungroupedMemberCount===p.ungroupedMemberCount&&value.groups.length===p.groups.length,'graphic group context census');
 let done=0,pixels=0;const groups=value.groups.map((g,i)=>{
  const expected=p.groups[i];need(closed(g,['groupSHA','pixelBox','members','contextCropSHA','state'])&&own(g,'groupSHA')===expected.groupSHA&&sameBox(own(g,'pixelBox'),expected.pixelBox)&&sameMembers(own(g,'members'),expected.members),'stale or foreign graphic group context');
  const crop=own(g,'contextCropSHA'),state=own(g,'state');need(crop===null&&state==='context-crop-held'||typeof crop==='string'&&/^[a-f0-9]{64}$/.test(crop)&&state==='context-crop-only-unverified','graphic context outcome');
  if(crop){done+=expected.members.length;const [l,t,r,b]=expected.pixelBox;pixels+=(r-l)*(b-t);need(pixels<=MAX_CONTEXT_PIXELS,'graphic context pixel budget');}
  return {...expected,contextCropSHA:crop,state};
 });
 need(value.completedMemberContexts===done&&value.heldMemberContexts===p.groupedMemberCount-done,'graphic context completion totals');
 return {...p,completedMemberContexts:done,heldMemberContexts:p.groupedMemberCount-done,groups};
}

// Additive observation only. Absolute page boxes are derived exactly from
// crop-local OCR coordinates; no raw OCR text is retained or emitted.
const CROP_SCHEMA='graphic-crop-line-evidence-v1',MAX_CROP_LINES=1200;
const isHash=x=>typeof x==='string'&&/^[a-f0-9]{64}$/.test(x);
const rect=b=>dense(b)&&b.length===4&&b.every(int)&&b[2]>b[0]&&b[3]>b[1];
const intersects=(a,b)=>Math.min(a[2],b[2])>Math.max(a[0],b[0])&&Math.min(a[3],b[3])>Math.max(a[1],b[1]);
const contains=(a,b)=>a[0]<=b[0]&&a[1]<=b[1]&&a[2]>=b[2]&&a[3]>=b[3];
const regionKey=r=>r.operatorIndex+':'+r.boundOrdinal;
const scopeSHA=(p,r,c)=>{
 need(c&&[c.edition,c.sourceNativeSHA,c.sourceGeometrySHA,c.outputSHA].every(isHash)&&int(c.page)&&c.page>0&&isHash(p.operatorSequenceSHA)&&int(p.sourceWidth)&&int(p.sourceHeight)&&rect(r.pixelBox)&&contains([0,0,p.sourceWidth,p.sourceHeight],r.pixelBox),'crop page identity');
 return H(JSON.stringify([c.edition,c.page,c.sourceNativeSHA,c.sourceGeometrySHA,c.outputSHA,p.operatorSequenceSHA,p.sourceWidth,p.sourceHeight,r.operatorIndex,r.boundOrdinal,r.pixelBox]));
};
const nearLine=(a,b)=>a.lineSHA===b.lineSHA&&a.box.every((v,i)=>Math.abs(v-b.box[i])<=3);
function lineOwner(p,r,box){
 if(p.unboundRaster!==false||p.annotationCount!==0||!Array.isArray(p.operatorReceipts)||
    p.operatorReceipts.some(op=>!int(op.operatorIndex)||op.operatorIndex>=p.operatorCount||op.malformed!==false||!int(op.expected)||op.expected<1||op.expected!==op.bound)||
    p.operatorReceipts.filter(op=>op.operatorIndex===r.operatorIndex&&int(r.boundOrdinal)&&r.boundOrdinal<op.bound).length!==1)return 'source-owner-held';
 if(p.regions.some(x=>x.withinPage&&regionKey(x)!==regionKey(r)&&intersects(x.pixelBox,box)))return 'overlapping-graphic-regions-held';
 return 'exclusive-region-geometry-only';
}
function cropLine(p,r,l){
 const b=own(l,'box'),t=own(l,'text');need(rect(b)&&typeof t==='string'&&t.length>0&&t.length<=200&&contains([0,0,r.pixelBox[2]-r.pixelBox[0],r.pixelBox[3]-r.pixelBox[1]],b),'crop line data');
 const box=[b[0]+r.pixelBox[0],b[1]+r.pixelBox[1],b[2]+r.pixelBox[0],b[3]+r.pixelBox[1]];
 return {lineSHA:H(t),box,boxSHA:H(JSON.stringify(box)),owner:lineOwner(p,r,box)};
}
function makeCropLineEvidence(p,r,s,t,residuals,context){
 need(isHash(p.operatorSequenceSHA)&&int(p.sourceWidth)&&int(p.sourceHeight)&&dense(s)&&dense(t)&&dense(residuals)&&s.length<=MAX_CROP_LINES&&t.length<=MAX_CROP_LINES&&residuals.length<=MAX_CROP_LINES,'crop evidence input');
 const source=s.map(l=>({...cropLine(p,r,l),row:null,pageResidual:null})),target=t.map(l=>cropLine(p,r,l)),matches=[];
 for(const m of residuals){
  const ids=(a,sha,b)=>{need(rect(b),'crop residual box');const hash=H(JSON.stringify([b[0]+r.pixelBox[0],b[1]+r.pixelBox[1],b[2]+r.pixelBox[0],b[3]+r.pixelBox[1]]));return a.flatMap((l,i)=>l.lineSHA===sha&&l.boxSHA===hash?[i]:[]);};
  const a=ids(source,own(m,'sourceSha'),own(m,'sourceBox')),b=ids(target,own(m,'targetSha'),own(m,'targetBox'));
  need(a.length===1&&b.length===1&&source[a[0]].lineSHA===target[b[0]].lineSHA,'crop residual identity');matches.push([a[0],b[0]]);
 }
 return {schema:CROP_SCHEMA,scopeSHA:scopeSHA(p,r,context),source,target,residualPairs:matches};
}
// Raw witness is consumed only within the existing in-memory page observer.
// The projected row is independently hash checked by projectCurrentPageQA.
export function bindGraphicCropRows(g,rawRows,rows,visibleRows=[]){
 if(!g||!Array.isArray(rawRows)||!Array.isArray(rows))return g;
 const projected=new Map(rows.map(r=>[r.kind+':'+r.ordinal,r]));
 return {...g,regions:g.regions.map(r=>{
  if(!r.cropLineEvidence)return r;
  const e=r.cropLineEvidence;
  const source=e.source.map((l,i)=>{
   if(l.owner!=='exclusive-region-geometry-only'||e.source.filter(v=>nearLine(v,l)).length!==1)return l;
   const pair=e.residualPairs.find(m=>m[0]===i),target=pair?e.target[pair[1]]:null;
   const residualMatches=target?visibleRows.filter(v=>v.sourceSHA===l.lineSHA&&v.sourceBoxSHA===l.boxSHA&&v.targetSHA===target.lineSHA&&v.targetBoxSHA===target.boxSHA):[];
   const current=residualMatches.length===1?{...l,pageResidual:{targetSHA:target.lineSHA,targetBoxSHA:target.boxSHA}}:l;
   const matches=rawRows.filter(q=>q.sourceSha===l.lineSHA&&q.visualWitness&&sameBox(q.visualWitness.box,l.box)&&Number.isFinite(q.visualWitness.confidence));
   if(matches.length!==1)return current;
   const q=matches[0],v=projected.get(q.kind+':'+q.ordinal),w=q.visualWitness;
   if(!v||v.sourceSHA!==l.lineSHA||v.visualAnchorSHA!==H(JSON.stringify(w))||w.confidence<85||w.confidence>100||rows.filter(x=>x.sourceSHA===l.lineSHA&&x.visualAnchorSHA===v.visualAnchorSHA).length!==1)return current;
   return {...current,row:{kind:v.kind,ordinal:v.ordinal,targetSHA:v.targetSHA,visualAnchorSHA:v.visualAnchorSHA,sourceAnchorSHA:v.sourceAnchorSHA,confidence:w.confidence,protectedLiteral:v.category==='approvedLiteral'&&v.sourceSHA===v.targetSHA?'verified-current-row-literal':null}};
  });
  return {...r,cropLineEvidence:{...e,source}};
 })};
}
function projectCropEvidence(p,r,e,rows,context){
 need(closed(e,['schema','scopeSHA','source','target','residualPairs'])&&e.schema===CROP_SCHEMA&&e.scopeSHA===scopeSHA(p,r,context)&&r.withinPage===true&&r.state==='positive-source-region-review'&&r.sourceCropCompleted&&r.targetCropCompleted&&r.sourceEnglishLines>0&&dense(e.source)&&dense(e.target)&&dense(e.residualPairs)&&e.source.length===r.sourceEnglishLines&&e.target.length===r.targetEnglishLines&&e.residualPairs.length===r.visibleResidualCount&&[e.source,e.target,e.residualPairs].every(a=>a.length<=MAX_CROP_LINES),'crop evidence scope');
 const structuralLine=(l,source)=>{
  need(closed(l,source?['lineSHA','box','boxSHA','owner','row','pageResidual']:['lineSHA','box','boxSHA','owner'])&&isHash(l.lineSHA)&&rect(l.box)&&contains(r.pixelBox,l.box)&&l.boxSHA===H(JSON.stringify(l.box))&&l.owner===lineOwner(p,r,l.box),'crop line identity');
  return l;
 };
 const source=e.source.map(l=>structuralLine(l,true)),target=e.target.map(l=>structuralLine(l,false));
 for(const l of source)if(l.row!==null){
   const q=l.row;need(l.owner==='exclusive-region-geometry-only'&&closed(q,['kind','ordinal','targetSHA','visualAnchorSHA','sourceAnchorSHA','confidence','protectedLiteral'])&&['body','ocr'].includes(q.kind)&&int(q.ordinal)&&q.ordinal>0&&isHash(q.targetSHA)&&isHash(q.visualAnchorSHA)&&(q.sourceAnchorSHA===null||isHash(q.sourceAnchorSHA))&&Number.isFinite(q.confidence)&&q.confidence>=85&&q.confidence<=100&&q.visualAnchorSHA===H(JSON.stringify({box:l.box,confidence:q.confidence})),'crop row witness');
   need(source.filter(v=>nearLine(v,l)).length===1&&Array.isArray(rows),'crop row ambiguity');
   const matches=rows.filter(v=>v.sourceSHA===l.lineSHA&&v.visualAnchorSHA===q.visualAnchorSHA);need(matches.length===1,'crop row duplicate or absent');
   const v=matches[0];need(v.kind===q.kind&&v.ordinal===q.ordinal&&v.targetSHA===q.targetSHA&&v.sourceAnchorSHA===q.sourceAnchorSHA&&q.protectedLiteral===(v.category==='approvedLiteral'&&v.sourceSHA===v.targetSHA?'verified-current-row-literal':null),'crop row foreign witness');
 }
 const seenA=new Set(),seenB=new Set();
 for(const m of e.residualPairs){need(dense(m)&&m.length===2&&m.every(int)&&m[0]<source.length&&m[1]<target.length&&!seenA.has(m[0])&&!seenB.has(m[1])&&source[m[0]].lineSHA===target[m[1]].lineSHA&&source[m[0]].box.every((v,i)=>Math.abs(v-target[m[1]].box[i])<=3)&&source.filter(l=>nearLine(l,source[m[0]])).length===1&&target.filter(l=>nearLine(l,source[m[0]])).length===1,'crop residual pair identity');seenA.add(m[0]);seenB.add(m[1]);}
 for(const [i,l] of source.entries())if(l.pageResidual!==null){
  const q=l.pageResidual,pair=e.residualPairs.find(m=>m[0]===i),t=pair&&target[pair[1]];
  need(l.owner==='exclusive-region-geometry-only'&&closed(q,['targetSHA','targetBoxSHA'])&&t&&q.targetSHA===t.lineSHA&&q.targetBoxSHA===t.boxSHA&&Array.isArray(context?.visibleResiduals)&&context.visibleResiduals.filter(v=>v.sourceSHA===l.lineSHA&&v.sourceBoxSHA===l.boxSHA&&v.targetSHA===q.targetSHA&&v.targetBoxSHA===q.targetBoxSHA).length===1,'crop page residual foreign or duplicate');
 }
 return e;
}
const int=x=>Number.isSafeInteger(x)&&x>=0;
const need=(v,s)=>{if(!v)throw Error(s);};
export function projectGraphicObservation(g,rows=null,context=null){
 const keys=['operatorCount','rasterOperatorCount','rasterRegionCount','annotationCount'];
 need(/^[a-f0-9]{64}$/.test(g.operatorSequenceSHA??'')&&keys.every(k=>int(g[k]))&&['vectorPaint','unboundRaster','needsGraphicScan','noGraphicPaintObserved'].every(k=>typeof g[k]==='boolean')&&Array.isArray(g.regions)&&g.regions.length===g.rasterRegionCount&&Array.isArray(g.operatorReceipts)&&g.operatorReceipts.length===g.rasterOperatorCount,'invalid source graphic census');
 const operators=g.operatorReceipts.map(r=>{need(int(r.operatorIndex)&&int(r.expected)&&int(r.bound)&&r.bound<=r.expected&&typeof r.malformed==='boolean','graphic operator receipt');return {operatorIndex:r.operatorIndex,expected:r.expected,bound:r.bound,malformed:r.malformed};});
 need(new Set(operators.map(r=>r.operatorIndex)).size===operators.length&&operators.reduce((n,r)=>n+r.bound,0)===g.rasterRegionCount,'graphic operator bound totals');
 const regions=g.regions.map(r=>{
  need(int(r.operatorIndex)&&int(r.boundOrdinal)&&Array.isArray(r.pixelBox)&&r.pixelBox.length===4&&r.pixelBox.every(Number.isSafeInteger)&&typeof r.withinPage==='boolean'&&typeof r.sourceCropCompleted==='boolean'&&typeof r.targetCropCompleted==='boolean'&&[r.sourceEnglishLines,r.targetEnglishLines,r.visibleResidualCount].every(x=>x===null||int(x))&&['not-scanned-bounded-or-unavailable','off-page-or-degenerate','positive-source-region-review','negative-source-region-unverified','crop-held'].includes(r.state),'graphic region receipt');
  need(!r.targetCropCompleted||r.sourceCropCompleted&&r.sourceEnglishLines>0,'graphic target crop without source');
  return {operatorIndex:r.operatorIndex,boundOrdinal:r.boundOrdinal,pixelBox:r.pixelBox,withinPage:r.withinPage,sourceCropCompleted:r.sourceCropCompleted,targetCropCompleted:r.targetCropCompleted,sourceEnglishLines:r.sourceEnglishLines,targetEnglishLines:r.targetEnglishLines,visibleResidualCount:r.visibleResidualCount,state:r.state,...(Object.hasOwn(r,'cropLineEvidence')?{cropLineEvidence:projectCropEvidence(g,r,own(r,'cropLineEvidence'),rows,context)}:{})};
 });
 const ids=new Set();for(const r of regions){const k=r.operatorIndex+':'+r.boundOrdinal;need(!ids.has(k)&&operators.some(x=>x.operatorIndex===r.operatorIndex&&r.boundOrdinal<x.bound),'foreign duplicate graphic region');ids.add(k);}
 need(g.noGraphicPaintObserved===(!g.needsGraphicScan&&g.rasterOperatorCount===0&&!g.vectorPaint&&!g.unboundRaster&&g.annotationCount===0),'invalid no-graphic-source claim');
 return {operatorSequenceSHA:g.operatorSequenceSHA,operatorCount:g.operatorCount,rasterOperatorCount:g.rasterOperatorCount,rasterRegionCount:g.rasterRegionCount,annotationCount:g.annotationCount,vectorPaint:g.vectorPaint,unboundRaster:g.unboundRaster,needsGraphicScan:g.needsGraphicScan,noGraphicPaintObserved:g.noGraphicPaintObserved,operatorReceipts:operators,regions,sourceCoverageAcceptance:'unknown',...(!Object.hasOwn(g,'sourceGroupContexts')&&regions.some(r=>r.cropLineEvidence)?{sourceWidth:own(g,'sourceWidth'),sourceHeight:own(g,'sourceHeight')}:{ }),...(Object.hasOwn(g,'sourceGroupContexts')?{sourceWidth:own(g,'sourceWidth'),sourceHeight:own(g,'sourceHeight'),sourceGroupContexts:projectGroupContexts({operatorSequenceSHA:g.operatorSequenceSHA,unboundRaster:g.unboundRaster,annotationCount:g.annotationCount,operatorReceipts:operators,regions,sourceWidth:own(g,'sourceWidth'),sourceHeight:own(g,'sourceHeight')},own(g,'sourceGroupContexts'))}:{})};
}

// Select only an independently computed source graphic plan whose actual
// PDF.js viewport matches the mounted Preview frame (existing rounding),
// preferring the exact normal Preview-scale plan. Never rescale regions.
export function selectPreviewGraphicSourcePlan(source,frame){
 if(!Number.isSafeInteger(frame?.width)||!Number.isSafeInteger(frame?.height)||frame.width<1||frame.height<1)return null;
 const match=(plan,size)=>plan&&Array.isArray(size)&&size.length===2&&size.every(Number.isFinite)&&Math.abs(frame.width-size[0])<=1&&Math.abs(frame.height-size[1])<=1;
 if(match(source?.fo11GraphicPlan,source.fo11GraphicSize))return {plan:source.fo11GraphicPlan,plane:'preview-plane'};
 if(match(source?.graphicPlan,source.rasterSize))return {plan:source.graphicPlan,plane:'source-plane'};
 return null;
}
