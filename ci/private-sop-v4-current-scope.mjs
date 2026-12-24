// Actual current original13 source-bound drafts from immutable same-private
// run. Parent-side scope only; native/reader proof remains separate.
import assert from 'node:assert/strict';import {readFile} from 'node:fs/promises';import {createHash} from 'node:crypto';import {resolve,join} from 'node:path';import {pathToFileURL} from 'node:url';
const H=x=>createHash('sha256').update(x).digest('hex');let stage='identity';
try{
 assert.equal(process.env.GITHUB_REPOSITORY,'devilbats80224-pixel/offline-manual-translator-public-fixtures');assert.equal(process.env.PRIVATE_REPO,'true');assert.equal(process.env.PRIVATE_REPO_ID,'1509056338');
 const root=resolve(process.env.PRIVATE_FIXTURE_ROOT),source=resolve(process.env.SOP_V4_PARENT_SOURCE),out=resolve(process.env.SOP_V4_PRIVATE_OUTPUT),priorPath=resolve(process.env.SOP_V4_PRIOR63),draftPath=resolve(process.env.SOP_V4_CURRENT_DRAFTS);
 const helper=join(out,'sop-dependency-group-session-v4.mjs'),bundle=await readFile(helper);assert.equal(H(bundle),'635fe73397e4aa15c5ea103ac5ec62bd197d166d06c8e5592fe290e639ab4634');
 const {createDependencyParent}=await import(pathToFileURL(join(source,'web','sop-dependency-parent.mjs')).href);const api=await import(pathToFileURL(helper).href);
 let priorConfirm=0,groupConfirm=0,sessionConfirm=0;
 const parent=createDependencyParent({loadProtocol:()=>api,digestFile:async f=>H(Buffer.from(await f.arrayBuffer())),confirmPrior:()=>{priorConfirm++;return true;},confirmGroup:()=>{groupConfirm++;return true;},confirmSession:()=>{sessionConfirm++;return true;}});
 try{
  stage='original-prior-approval';const paths=[priorPath,join(root,'ci','owner-contextual-approval-import-390.json')],pins=['deadce591936cd5bcdfdcacb787feda0b04dafb5f95a50ba15582e9128f8dc12','ba090421bbd94dbc41ebf4f668a011d8ee257801f61cbc0005d6d221d58b233f'];
  for(const [i,p] of paths.entries()){const bytes=await readFile(p);assert.equal(H(bytes),pins[i]);const result=await parent.importOriginal(new File([bytes],'prior.json',{type:'application/json'}));assert.equal(result.count,[63,390][i]);}
  stage='actual-native-reviewed-groups';const raw=await readFile(draftPath);assert.equal(H(raw),'9bdbead961cae04c3876f2b2c1792382024adc076077d68763a3ce4e9fb54017');const drafts=JSON.parse(raw).drafts;assert.equal(drafts.length,4);
  const outcome=await parent.importGroups(drafts.map(d=>new File([d.raw],'group.json',{type:'application/json'})));assert.deepEqual(outcome,{groups:4,prior:453});
  const exact=new Map([['Fo07-after-cool-ring','foamtec-07'],['Fo12-heater-only-and-forbidden','foamtec-12'],['Fo17-dry-perimeter','foamtec-17'],['Fo33-turbo-seal-prohibition','foamtec-33']]);
  let newRows=0,depRows=0;
  for(const x of drafts){
   stage='actual-parent-scope';const draft=JSON.parse(x.raw),q=draft.body,doc=exact.get(x.groupId);assert(doc);exact.delete(x.groupId);const data=await readFile(join(root,'fixtures',doc+'.pdf'));assert.equal(H(data),q.edition);
   const file=new File([data],doc+'.pdf',{type:'application/pdf'}),prepared=await parent.prepare(file,{mode:'page-focus',page:q.page});assert(prepared);
   const scoped=await prepared.envelope({nonce:'a'.repeat(32),id:'b'.repeat(32)});assert(scoped);assert.equal(scoped.contextualConsent.version,4);
   const wire=JSON.parse(await scoped.ownerContextualFile.text()),groups=JSON.parse(wire.stored).records;assert.equal(groups.length,1);assert.equal(groups[0].envelope.groupSha,draft.groupSha);
   const members=groups[0].envelope.body.members,old=members.filter(m=>m.role==='prior');assert.equal(wire.prior.length,old.length);assert.equal(old.length,x.priorCount);
   for(const m of old)assert(wire.prior.some(r=>r.association.approvalSha===m.prior.approvalSha&&r.association.batchSha===m.prior.batchSha));
   newRows+=members.filter(m=>m.role==='new').length;depRows+=old.length;assert.equal(await prepared.envelope({nonce:'a'.repeat(32),id:'b'.repeat(32)}),null);
  }
  assert.equal(exact.size,0);assert.equal(newRows,13);assert.equal(depRows,2);assert.equal(priorConfirm,2);assert.equal(groupConfirm,4);assert.equal(sessionConfirm,1);
  console.log(JSON.stringify({stage:'actual-current-parent-scope',newRows,readonlyPrior:depRows,originalPacks:priorConfirm,groups:groupConfirm,session:sessionConfirm,visualAccepted:0}));
 }finally{parent.clear();}
}catch{console.error(JSON.stringify({stage,expected:'exact current original13 parent V4 scopes and immutable prior receipts',actual:'stage-held'}));process.exitCode=1;}
