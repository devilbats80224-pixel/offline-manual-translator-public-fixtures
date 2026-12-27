// Exact pinned test-only selection and observation vocabulary. No product
// runtime, actual source/target, color, placement or Save verifier changes.
import {createHash} from 'node:crypto';
import {readFile,writeFile} from 'node:fs/promises';
import path from 'node:path';import {fileURLToPath} from 'node:url';
const H=x=>createHash('sha256').update(x).digest('hex'),need=(x,s)=>{if(!x)throw Error(s);};
const coreSHA='1176920cc446b1ccb97325f30cbe1e47816e75c7204e584a6cb8dd2589db0e75',runnerSHA='c27f75223e5eb68285e96c8d82dced9552600ea35d88851697bc2a7533697517';
function one(text,from,to){need(text.split(from).length===2,'exact unique test-only p5 seam');return text.replace(from,to);}
export function patchTelP5Replay({core,runner}={}){
 need(typeof core==='string'&&typeof runner==='string'&&H(core)===coreSHA&&H(runner)===runnerSHA,'exact pinned test-only core and runner');
 let c=one(core,'heldFive?[2,6,3,5,7]:[2,4,6,3,5,7]','heldFive?[5]:[2,4,6,3,5,7]');
 const enumValues=['direct-canvas-layer-authored-opaque-color-held','direct-canvas-layer-authored-white-edge-held','direct-canvas-compositor-scope-overlap-ink',...['input','tile','independent-alpha','current','create','write','output','reopen','page-shape','image-raw','terminal','render'].map(x=>'direct-canvas-glyph-layer-'+x+'-held')];
 c=one(c,"'direct-canvas-glyph-layer-current','direct-canvas-pixel-proof'","'direct-canvas-glyph-layer-current',"+enumValues.map(x=>JSON.stringify(x)).join(',')+",'direct-canvas-pixel-proof'");
 let r=one(runner,'heldFive?[2,6,3,5,7]:[2,4,6,3,5,7],expectedCounts=heldFive?[3,1,2,2,2]:[3,2,1,2,2,2]','heldFive?[5]:[2,4,6,3,5,7],expectedCounts=heldFive?[2]:[3,2,1,2,2,2]');
 r=one(r,'assert.ok(!heldFive||multi);','assert.ok(heldFive&&multi&&!save);');
 return Object.freeze({core:c,runner:r});
}
if(process.argv[1]&&path.resolve(process.argv[1])===fileURLToPath(import.meta.url)){
 need(process.env.PUBLIC_BATCH_TEL_P5_REPLAY==='1','explicit p5 replay only');
 const a='test/native-reviewed-damaged-current-source-core.mjs',b='test/native-reviewed-damaged-direct-browser.mjs',p=patchTelP5Replay({core:await readFile(a,'utf8'),runner:await readFile(b,'utf8')});
 await writeFile(a,p.core);await writeFile(b,p.runner);console.log(JSON.stringify({stage:'exact-test-only-page5-and-closed-trace',coreSHA:H(p.core),runnerSHA:H(p.runner),productChanged:false,saveVerified:false}));
}
