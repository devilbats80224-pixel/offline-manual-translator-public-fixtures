// Exact UI-generated trailing image-review status rows are not original OCR
// or translations. The passive current image ledger must agree with the
// entire actual source/target suffix before any numeric warning is removed.
export function generatedImageStatusRows(ocr,coverage){
 try{
  if(coverage?.observationalOnly!==true||coverage.imageSourceUnknown!==0||
     !Number.isSafeInteger(coverage.imageObserved)||coverage.imageObserved<1||
     !Number.isSafeInteger(coverage.imageUncertain)||coverage.imageUncertain<0||
     !Number.isSafeInteger(coverage.imageUntranslated)||coverage.imageUntranslated<0||
     !Number.isSafeInteger(coverage.graphicSourceUnknown)||coverage.graphicSourceUnknown<0||
     !Array.isArray(ocr?.source)||!Array.isArray(ocr?.target)||ocr.source.length!==ocr.target.length||
     ocr.source.length<coverage.imageObserved||ocr.source.length>coverage.imageObserved+3)return null;
  const source=ocr.source,target=ocr.target,rows=new Map();let i=coverage.imageObserved,uncertain=0,held=false;
  const match=/^另有 ([1-9][0-9]{0,4}) 段辨識不確定。$/u.exec(source[i]??"");
  if(match){
   uncertain=Number(match[1]);if(uncertain>coverage.imageUncertain||target[i]!=="辨識未確認；已保留原圖。")return null;
   rows.set(++i,"uncertain-recognition");
  }
  if(source[i]==="圖像或向量來源範圍尚未完整核對。"){
   if(coverage.graphicSourceUnknown<1||coverage.imageUncertain<=uncertain||target[i]!=="仍待核對來源範圍；不能視為全部翻譯完成。")return null;
   held=true;rows.set(++i,"source-coverage-held");
  }
  if(!held&&coverage.imageUncertain!==uncertain)return null;
  if(coverage.imageUntranslated){
   if(source[i]!==`另有 ${coverage.imageUntranslated} 段圖中文字尚未譯出。`||target[i]!=="圖中文字尚未確認；已保留原圖。")return null;
   rows.set(++i,"untranslated-image-reading");
  }
  return i===source.length?rows:null;
 }catch{return null;}
}
export function generatedImageStatusFlags(flags,role){
 if(!["uncertain-recognition","source-coverage-held","untranslated-image-reading"].includes(role))return flags;
 return [...flags.filter(x=>x!=="number-mismatch"&&x!=="printed-numeric-order-screen"),"generated-image-status",role];
}
