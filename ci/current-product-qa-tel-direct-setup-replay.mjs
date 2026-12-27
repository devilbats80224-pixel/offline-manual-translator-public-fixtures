// Exact test-only correction for the previous producer's synthetic
// browser setup. No product source/HTML, original, current target, or
// actual p2 Preview/Save verifier is modified. The fixture is ephemeral.
import {createHash} from 'node:crypto';import {readFile,writeFile} from 'node:fs/promises';import path from 'node:path';import {fileURLToPath} from 'node:url';
const H=x=>createHash('sha256').update(x).digest('hex'),need=(x,s)=>{if(!x)throw Error(s);};
const expectedEntry='7e1007b494fa5f019f6f6ad76b8fc60f91e568a45f5c580630a89c78cf9b4c57',expectedRunner='81086535f315888d4e38b04a69a4b886dddb2eee8dc9d1ccc56747704ecefc2b';
function one(text,from,to){need(text.split(from).length===2,'exact unique test-only setup seam');return text.replace(from,to);}
export function patchTelDirectSyntheticSetup({entry,runner}={}){
 need(typeof entry==='string'&&typeof runner==='string'&&H(entry)===expectedEntry&&H(runner)===expectedRunner,'exact previously built test-only browser entry and runner');
 let e=entry,r=runner;
 e=one(e,"g.fillStyle='#2c2e35';g.font='48px \"Noto Sans CJK TC\",sans-serif';g.fillText('測試 12 nm',8,59);const rgba=", "stage='browser-setup-glyph-layer-alpha';const synthetic=g.createImageData(w,h);for(let y=8;y<69;y++)for(let x=12;x<360;x++){const k=(y*w+x)*4,inside=x>=20&&x<352&&y>=16&&y<61;synthetic.data[k]=44;synthetic.data[k+1]=46;synthetic.data[k+2]=53;synthetic.data[k+3]=inside?255:((x+y)%5+1)*40;}g.putImageData(synthetic,0,0);const rgba=");
 e=one(e,"const layer=await prepareReviewedDirectGlyphLayerPdf", "stage='browser-setup-glyph-layer-raw';const layer=await prepareReviewedDirectGlyphLayerPdf");
 e=one(e,"const frames=[];for(const [b,p]", "stage='browser-setup-glyph-layer-render';const frames=[];for(const [b,p]");
 e=one(e,"let count=0,core=0;","let count=0,core=0,partialMax=0;stage='browser-setup-glyph-layer-composite';");
 e=one(e,"if(mask[i]===0)core++;need([44,46,53].every((n,j)=>Math.abs(color[i+j]-Math.round(n+(255-n)*mask[i]/255))<=1));","need(mask[i]===mask[i+1]&&mask[i]===mask[i+2]&&mask[i]<255);if(mask[i]===0){core++;need([44,46,53].every((n,j)=>color[i+j]===n));}for(const [j,n] of [44,46,53].entries())partialMax=Math.max(partialMax,Math.abs(color[i+j]-Math.round(n+(255-n)*mask[i]/255)));");
 e=one(e,"need(count>20&&core>0&&layer.current());c.width=c.height=1;stage='browser-setup-current';return true;","need(count>20&&core>0&&layer.current());globalThis.readExactTelDirectSetupResult=()=>({changed:count,opaque:core,partialMax});c.width=c.height=1;stage='browser-setup-current';return true;");
 r=one(r,"stage='browser-setup';setup=await p.evaluate(()=>globalThis.proveExactTelDirectBrowserSetup());assert.equal(setup,true);","stage='browser-setup';const setupObserved=await p.evaluate(async()=>{try{return {ok:await globalThis.proveExactTelDirectBrowserSetup(),stage:globalThis.readExactTelDirectStage(),detail:globalThis.readExactTelDirectSetupResult?.()??null};}catch{return {ok:false,stage:globalThis.readExactTelDirectStage()};}});setup=setupObserved.ok===true;const setupStages=new Set(['browser-setup-pdf','browser-setup-font','browser-setup-glyph-layer','browser-setup-glyph-layer-alpha','browser-setup-glyph-layer-raw','browser-setup-glyph-layer-render','browser-setup-glyph-layer-composite','browser-setup-current']);if(!setup){failure={stage:setupStages.has(setupObserved.stage)?setupObserved.stage:'browser-setup',kind:'closed-synthetic-setup',messageSHA:H('closed-synthetic-setup')};throw Error('closed-synthetic-setup');}const d=setupObserved.detail;assert.ok(d&&[d.changed,d.opaque,d.partialMax].every(n=>Number.isSafeInteger(n)&&n>=0)&&d.opaque<=d.changed&&d.changed<=1440000&&d.partialMax<=255);console.log(JSON.stringify({stage:'browser-setup-deterministic-current',changed:d.changed,opaque:d.opaque,partialMax:d.partialMax,diagnosticOnly:true}));");
 return Object.freeze({entry:e,runner:r});
}
if(process.argv[1]&&path.resolve(process.argv[1])===fileURLToPath(import.meta.url)){
 need(process.env.PUBLIC_BATCH_TEL_DIRECT_SETUP_REPLAY==='1','exact explicit setup replay only');
 const a='test/native-reviewed-damaged-direct-browser-entry.mjs',b='test/native-reviewed-damaged-direct-browser.mjs',patched=patchTelDirectSyntheticSetup({entry:await readFile(a,'utf8'),runner:await readFile(b,'utf8')});
 await writeFile(a,patched.entry);await writeFile(b,patched.runner);console.log(JSON.stringify({stage:'exact-test-only-synthetic-setup-corrected',entrySHA:H(patched.entry),runnerSHA:H(patched.runner),productChanged:false}));
}
