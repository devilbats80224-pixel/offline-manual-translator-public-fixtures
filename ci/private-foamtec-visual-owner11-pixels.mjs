// Independent per-source-scope ink: one changed pixel in overlap cannot
// substantiate both owners. Shared changes are diagnostic only.
export function exclusiveChanged(a,b,scopes){
 if(a.w!==b.w||a.height!==b.height||a.pixels.length!==b.pixels.length||a.pixels.length!==a.w*a.height*4)throw Error('raster-geometry');
 const boxes=scopes.map(([l,bot,r,t])=>{const q=a.v.convertToViewportPoint(l,t),z=a.v.convertToViewportPoint(r,bot);return [Math.floor(Math.min(q[0],z[0])),Math.floor(Math.min(q[1],z[1])),Math.ceil(Math.max(q[0],z[0])),Math.ceil(Math.max(q[1],z[1]))];});
 const counts=boxes.map(()=>0);let exterior=0,sharedOverlap=0;
 for(let i=0;i<a.pixels.length;i+=4){if(a.pixels[i]===b.pixels[i]&&a.pixels[i+1]===b.pixels[i+1]&&a.pixels[i+2]===b.pixels[i+2]&&a.pixels[i+3]===b.pixels[i+3])continue;const x=i/4%a.w,y=Math.floor(i/4/a.w),owners=boxes.flatMap(([l,t,r,v],j)=>x>=l&&x<r&&y>=t&&y<v?[j]:[]);if(!owners.length)exterior++;else if(owners.length===1)counts[owners[0]]++;else sharedOverlap++;}
 return {counts,exterior,sharedOverlap};
}
export function exclusiveOwnerInk(witness){return witness.exterior===0&&witness.counts.length>0&&witness.counts.every(n=>n>0);}
