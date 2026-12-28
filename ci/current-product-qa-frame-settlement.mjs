// One bounded re-observation of a genuine current mounted generation after
// a base→advanced race. No translation, selection, renderer or authority.
export async function observeCurrentPreviewSettlement({capture,waitCurrent,deadline,clock=()=>Date.now()}={}){
 if(typeof capture!=='function'||typeof waitCurrent!=='function'||typeof clock!=='function'||!Number.isFinite(deadline))return null;
 const started=clock(),first=await capture();
 if(first?.pair||first?.refusal!=='frame-generation-held')return {result:first,initialRefusal:first?.refusal??null,reobserved:false,readElapsedMs:Math.max(0,clock()-started)};
 const remaining=Math.floor(deadline-clock());
 if(remaining<=0||!await waitCurrent(remaining))return {result:first,initialRefusal:first.refusal,reobserved:false,readElapsedMs:Math.max(0,clock()-started)};
 if(clock()>=deadline)return {result:first,initialRefusal:first.refusal,reobserved:false,readElapsedMs:Math.max(0,clock()-started)};
 const latest=await capture();
 return {result:latest,initialRefusal:first.refusal,reobserved:true,readElapsedMs:Math.max(0,clock()-started)};
}
