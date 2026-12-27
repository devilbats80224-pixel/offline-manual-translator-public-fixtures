// Exact existing owner-public source input. No raw output, render, model,
// app package, network source retrieval, public acceptance or Save.
import assert from 'node:assert/strict';
import {readFile,realpath,lstat,writeFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {pathToFileURL} from 'node:url';
import path from 'node:path';
const H=value=>createHash('sha256').update(value).digest('hex');
async function run(){
 const root=await realpath(process.cwd()),manifestBytes=await readFile(path.join(root,'manifest.json'));
 assert.equal(H(manifestBytes),'18712042fed9d8f5d6cf903f365b2892f6be934f14910747b55de0e0e0e498a5');
 const rows=JSON.parse(manifestBytes).rows.filter(r=>r.id==='foamtec-28');
 assert.equal(rows.length,1);const expected=rows[0];
 assert.equal(expected.sha256,'f7d1ad71431854d5ccae3501aee8fc7e71d8f58215b6f4d09b598d64af067677');
 const file=path.join(root,'fixtures','foamtec-28.pdf'),stat=await lstat(file);
 assert.ok(stat.isFile()&&!stat.isSymbolicLink());assert.equal(await realpath(file),file);
 const bytes=new Uint8Array(await readFile(file));assert.equal(H(bytes),expected.sha256);assert.equal(bytes.length,expected.bytes);
 const harness=pathToFileURL(path.join(root,'harness')+'/').href;
 const [{getDocument,OPS,VerbosityLevel},{extractNativePdfPageText},{bindNativeItemOwnershipDocument},{preparePublicReconstructedBodyReading,readPublicReconstructedBodyReading},{verifyRecoverySourceFixture}]=await Promise.all([
  import(new URL('node_modules/pdfjs-dist/legacy/build/pdf.mjs',harness)),import(new URL('src/native-page-text.mjs',harness)),import(new URL('src/native-item-ownership.mjs',harness)),import(new URL('src/public-reconstructed-body-reading.mjs',harness)),import(new URL('test/wipe-recovery-procedure-source-fixture.mjs',harness))
 ]);
 const task=getDocument({data:bytes.slice(),disableFontFace:true,useSystemFonts:false,isEvalSupported:false,verbosity:VerbosityLevel.ERRORS});
 try{
  const pdf=await task.promise,sections=[];let raw=null;
  assert.equal(pdf.numPages,expected.pages);assert.equal(pdf.numPages,5);
  for(let i=1;i<=pdf.numPages;i++){
   const pg=await pdf.getPage(i),items=await pg.getTextContent();
   sections.push((await extractNativePdfPageText({pg,raw:items,view:pg.getViewport({scale:1}),p:i,OPS})).section);
   if(i===2)raw=items;
  }
  const edition=expected.sha256,section=sections[1],doc={fileDigest:edition,sections,scannedPages:[],renderComparison(){throw Error('source only');},nativeSourceItemAt:bindNativeItemOwnershipDocument(sections,edition)};
  const args={source:bytes,edition,pageCount:pdf.numPages,raw,section,sections},token=await preparePublicReconstructedBodyReading(args),proof=readPublicReconstructedBodyReading(token);
  assert.ok(proof);
  const verified=await verifyRecoverySourceFixture({doc,args,token,proof});
  assert.equal(verified.groups,1);assert.ok(verified.negatives>=4);
  const output={schema:'fo28-joined-source-only-v1',edition,page:2,members:[9,10],sourceSHA:'5dd4796b73a24e930fbac50c2e66fe460731a3aad8634d4a76ede15d76bd5857',targetSHA:'328498441d192f457e8fb820afe7de7b68b21db9ca000eb156fa368b35a51cf0',publicCommit:process.env.PUBLIC_COMMIT,publicTree:process.env.PUBLIC_TREE,fixtureCheckout:process.env.GITHUB_SHA,run:process.env.GITHUB_RUN_ID,verifiedGroups:verified.groups,negativeChecks:verified.negatives,modelInvocations:0,currentMain:true,sharedCatalogue:true,sourceOnly:true,physicalAccepted:false,saveVerified:false,releaseAcceptance:false};
  await writeFile(path.join(process.env.RUNNER_TEMP,'fo28-joined-source-proof.json'),JSON.stringify(output)+'\n',{flag:'wx'});
  console.log('Exact existing source, current approved main and old copied fallback verified, no model or physical acceptance.');
 }finally{await task.destroy();}
}
try{await run();}catch(e){console.error('Fo28 source-only exact fixture refused:',e?.code??e?.name??'failure');process.exitCode=1;}
