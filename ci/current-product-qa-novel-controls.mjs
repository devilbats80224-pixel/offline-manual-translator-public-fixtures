// Actual ordinary Preview user controls, no OCR/Save/semantic grant.
import {createHash} from 'node:crypto';
const H=b=>createHash('sha256').update(b).digest('hex');
const exact=(a,b)=>a&&b&&a.receipt.originalSHA===b.receipt.originalSHA&&a.receipt.targetSHA===b.receipt.targetSHA&&a.receipt.width===b.receipt.width&&a.receipt.height===b.receipt.height&&a.receipt.route===b.receipt.route;
export async function observeNovelOrdinaryControls({page,p,pair,read}){
 const stage=page.locator('#pdf-compare-stage'),range=page.locator('#pdf-compare-range'),result={schema:'ordinary-slider-box-observation-v1',status:'held',sliderCurrent:false,boxCurrent:false,rawFrameUnchanged:false,distinctVisibleScreens:false,saveVerified:false};let phase='current-stage',region=false;
 try{
  if(!exact(pair,await read()))return {...result,reason:phase};await stage.scrollIntoViewIfNeeded({timeout:12000});
  await range.fill('100',{timeout:10000});const original=H(await stage.screenshot({timeout:12000}));
  await range.fill('0',{timeout:10000});const translated=H(await stage.screenshot({timeout:12000}));
  phase='slider-drag';const r=await stage.boundingBox();if(!r||r.width<50||r.height<50)return {...result,reason:phase};
  const vh=await page.evaluate(()=>innerHeight),y=(Math.max(0,r.y)+Math.min(vh,r.y+r.height))/2,x=r.x+r.width*.25,xx=r.x+r.width*.73;
  await page.mouse.move(x,y);await page.mouse.down();await page.mouse.move(xx,y,{steps:3});await page.mouse.up();
  const ratio=Number(await range.inputValue());result.sliderCurrent=Math.abs(ratio-73)<=1&&await stage.evaluate((e,q)=>e.style.getPropertyValue('--split')===q+'%',ratio)&&exact(pair,await read());if(!result.sliderCurrent)return {...result,reason:phase};
  phase='box-ui';const details=page.locator('#preview-more');if(!await details.evaluate(e=>e.open))await details.locator('summary').click({timeout:10000});
  await page.locator('#region-mode').click({timeout:10000});region=true;await stage.scrollIntoViewIfNeeded({timeout:12000});
  const q=await stage.boundingBox(),height=await page.evaluate(()=>innerHeight);if(!q||q.width<50||q.height<50)return {...result,reason:phase};
  const lo=Math.max(0,-q.y)/q.height,hi=Math.min(q.height,height-q.y)/q.height,a=pair.source,b=pair.target;let hit=null;
  for(let yy=Math.ceil(Math.max(.06,lo+.04)*a.height);yy<Math.floor(Math.min(.94,hi-.04)*a.height)&&!hit;yy++)for(let xx=Math.floor(.06*a.width);xx<Math.floor(.94*a.width);xx++){const k=(yy*a.width+xx)*3;if([0,1,2].some(j=>a.pixels[k+j]!==b.pixels[k+j])){hit=[xx/a.width,yy/a.height];break;}}
  if(!hit)return {...result,reason:'visible-changed-region-held'};
  const left=Math.max(.01,hit[0]-.04),right=Math.min(.99,hit[0]+.14),top=Math.max(lo+.005,hit[1]-.03),bottom=Math.min(hi-.005,hit[1]+.09);
  await page.mouse.move(q.x+q.width*left,q.y+q.height*top);await page.mouse.down();await page.mouse.move(q.x+q.width*right,q.y+q.height*bottom,{steps:4});await page.mouse.up();
  phase='box-current';const roi=await stage.evaluate(e=>{if(e.dataset.regionMask!=='true'||e.dataset.ready!=='true'||e.dataset.imagesReady!=='true'||e.dataset.updating==='true')return false;return ['left','top','right','bottom'].every(k=>Number.isFinite(parseFloat(e.style.getPropertyValue('--roi-'+k))));});
  result.boxCurrent=roi&&await page.locator('#region-undo').isVisible()&&exact(pair,await read());if(!result.boxCurrent)return {...result,reason:phase};
  const masked=H(await stage.screenshot({timeout:12000}));result.distinctVisibleScreens=original!==translated&&masked!==original&&masked!==translated;result.rawFrameUnchanged=exact(pair,await read());
  result.status=result.sliderCurrent&&result.boxCurrent&&result.rawFrameUnchanged&&result.distinctVisibleScreens?'observed':'held';return {...result,reason:result.status==='observed'?null:'screen-composite-held'};
 }catch{return {...result,reason:phase};}
 finally{if(region)try{await page.locator('#region-undo').click({timeout:5000});await page.locator('#region-mode').click({timeout:5000});}catch{}try{await range.fill('0',{timeout:5000});}catch{}}
}
