import {getDocument,OPS,GlobalWorkerOptions} from 'pdfjs-dist/build/pdf.mjs';import {prove} from './private-foamtec-fo10-source-run.mjs';
GlobalWorkerOptions.workerSrc='/pdf.worker.mjs';
globalThis.runFo10=async()=>{const source=new Uint8Array(await (await fetch('/source.pdf')).arrayBuffer()),open=data=>getDocument({data:data.slice(),disableFontFace:true,isEvalSupported:false,useSystemFonts:false,useWorkerFetch:false,standardFontDataUrl:location.origin+'/fonts/',wasmUrl:location.origin+'/wasm/'});return prove({source,open,OPS});};
