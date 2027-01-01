// Frozen harness startup dependency smoke only; no source acquisition.
import assert from 'node:assert/strict';
const modules={
 './test/local-sop-byte-bridge.mjs':['localFullSopByteBridge','sendExactPackageBody'],
 './src/local-model-request-observation.mjs':['typedModelRequestObservation'],
 './test/novellus-figure-address-source.mjs':['proveNovellusFigureAddressSources'],
 './test/novellus-whole-observation.mjs':['pageCards','bodyObservation','figureObservation','assertLiveCoverage'],
 './src/pdf-image-bounds.mjs':['rasterBounds'],
 './src/source-graphic-inventory.mjs':['sourceGraphicInventory'],
 './src/translation-quality.mjs':['maintenanceContext'],
 './test/publisher-source.mjs':['readExactTrustedLocalSource'],
 './test/publisher-poppler-raster.mjs':['independentPublisherRaster'],
 './test/public-technical-preview-geometry.mjs':['previewRasterChanges','exactPreviewPdfPixels'],
 './scripts/stage-pages.mjs':['localFullSopBundle'],
 './src/native-page-text.mjs':['extractNativePdfPageText'],
};
for(const [path,exports] of Object.entries(modules)){const imported=await import(path);for(const name of exports)assert.equal(typeof imported[name],'function');}
console.log(JSON.stringify({schema:'public-frozen-harness-import-receipt-v1',modules:Object.keys(modules).length,privateSource:false,productAcceptance:false}));
