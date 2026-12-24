// Actual fixed original equipment context + injected ephemeral lookup entries.
// This is not an assertion about any stored user glossary or production state.
import {readFile} from 'node:fs/promises';import{createHash}from'node:crypto';import{fileURLToPath}from'node:url';
import{getDocument,OPS}from'pdfjs-dist/legacy/build/pdf.mjs';import{extractNativePdfPageText}from'../src/native-page-text.mjs';
import * as domain from '../src/domain-candidate-admission.mjs';import{resolveScopedLexicalTerms}from'../src/scoped-lexical-resolution.mjs';import{withApprovedDomainTerms}from'../src/approved-domain-relations.mjs';
const need=(v,s)=>{if(!v)throw Error(s);},sha=b=>createHash('sha256').update(b).digest('hex');
const reviewed=new Map([['vat valve','增值稅閥門'],['vat valves','增值稅閥門'],['vat','增值稅'],['vat rate','增值稅率'],['vat tax','增值稅'],['value added tax','增值稅'],['vat payable','應繳增值稅'],['vat percentage','增值稅百分比'],['vat (value added tax)','增值稅'],['etch tools','牽引工具'],['metal etcher','牽引工具'],['traction tool','牽引工具'],['university','大學'],['wafer','晶圓'],['chamber wall','腔室壁']]);
const aliases=['vat','vat rate','vat tax','value added tax','vat payable','vat percentage','vat (value added tax)'];
const params={defaults:new Map([['wafer','晶圓']]),current:new Map([['wafer','晶圓']]),catalogue:reviewed,reviewed,catalogueValidated:true,reviewedValidated:true};
let stage='identity',task;
try{
 need(process.env.GITHUB_REPOSITORY==='devilbats80224-pixel/offline-manual-translator-public-fixtures'&&process.env.PRIVATE_REPO==='true'&&process.env.PRIVATE_REPO_ID==='1509056338','owner-only');
 const bytes=await readFile('../fixtures/foamtec-33.pdf'),edition='59d42b5af1b75860e635233d988bef6182cba92b07302a07b9a68f3d7009244a';need(bytes.length===776523&&sha(bytes)===edition,'exact-original');
 stage='original-native-source';task=getDocument({data:new Uint8Array(bytes),disableFontFace:true,isEvalSupported:false,useSystemFonts:false,useWorkerFetch:false,standardFontDataUrl:fileURLToPath(new URL('../node_modules/pdfjs-dist/standard_fonts/',import.meta.url)),wasmUrl:fileURLToPath(new URL('../node_modules/pdfjs-dist/wasm/',import.meta.url))});const doc=await task.promise;need(doc.numPages===13,'exact-page-count');const sections=[];
 for(let p=1;p<=13;p++){const pg=await doc.getPage(p);try{const raw=await pg.getTextContent();const n=await extractNativePdfPageText({pg,raw,view:pg.getViewport({scale:1}),p,OPS,documentDigest:edition});need(n?.section,'native-page');sections.push(n.section);}finally{pg.cleanup();}}
 const source=sections[12].units.filter(u=>u.text.startsWith('Continue to wipe out VAT valve by wrapping'));need(source.length===1&&source[0].text.includes('HT5790S')&&source[0].text.includes('FT831')&&source[0].text.includes('IPA'),'source-context');const title=sections.slice(1).filter(s=>s.units.some(u=>['LAM 9600 METAL ETCH VAT VALVE PM PROCEDURE:','LAM 9600 METAL ETCH VAT VALVE PM PROCEDURE (CONT’D):'].includes(u.text)));need(title.length===12,'equipment-heading');const text=source[0].text;
 stage='actual-equipment-lookup';
 if(process.env.VAT_EXPECT_RED==='1'){
  const terms=resolveScopedLexicalTerms({...params,equipmentHardware:true}).terms;const leaks=aliases.filter(key=>terms.has(key));
  need(leaks.length===7&&terms.get('vat valve')!=='VAT 閥'&&terms.get('vat valves')!=='VAT 閥','baseline-ingress-wrong-candidates');
  console.log(JSON.stringify({stage,baselineRed:true,originalPages:13,sourceSHA:sha(text),wrongAliasEntries:leaks.length,providerCalls:0}));}
 else{
  need(domain.vatEquipmentDocument(sections)===true,'hardware-context-from-original');const terms=resolveScopedLexicalTerms({...params,equipmentHardware:domain.vatEquipmentDocument(sections)}).terms;
  need(aliases.every(key=>!terms.has(key))&&terms.get('vat valve')==='VAT 閥'&&terms.get('vat valves')==='VAT 閥','hardware-ingress-canonical');
  need(terms.get('etch tools')==='蝕刻設備'&&!terms.has('traction tool')&&!terms.has('university')&&terms.get('wafer')==='晶圓'&&terms.get('chamber wall')==='腔室壁','previous-approved-scope-preserved');
  const local=withApprovedDomainTerms(text,terms,[text]);need(local.get('vat')==='VAT'&&local.get('vat valves')==='VAT 閥','actual-sentence-context');
  need(!domain.admitsDomainSentence(text,'將 HT5790S 擦拭布包覆在 FT831 握柄上，擦拭增值稅閥門，再以 IPA 沾濕布後擦拭增值稅閥門。'),'incorrect-hardware-sentence-rejected');
  const invoice=[{units:[{text:'Invoice VAT rate and VAT payable'}]}];need(domain.vatEquipmentDocument(invoice)===false&&domain.vatEquipmentDocument([...sections,...invoice])===false,'nonhardware-and-mixed-context-isolated');
  for(const pages of [invoice,[...sections,...invoice]]){const ordinary=resolveScopedLexicalTerms({...params,equipmentHardware:domain.vatEquipmentDocument(pages)}).terms;need(aliases.every(k=>ordinary.has(k))&&ordinary.get('vat')==='增值稅'&&ordinary.get('vat valve')==='VAT 閥','invoice-tax-legitimate');}
  console.log(JSON.stringify({stage,originalPages:13,sourceSHA:sha(text),removedWrongHardwareAliases:7,canonicalValves:2,nonhardwareAndMixedTaxPreserved:true,providerCalls:0,visualAccepted:0,storageMutation:false}));}
}catch(e){console.error(JSON.stringify({stage,expected:'actual equipment source-scoped lookup or exact baseline ingress red',actual:'held',reason:e.message?.match(/^[a-z-]+$/u)?e.message:'typed-stage-held'}));process.exitCode=1;}finally{await task?.destroy().catch(()=>{});}
