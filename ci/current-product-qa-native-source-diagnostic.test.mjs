import assert from 'node:assert/strict';
import test from 'node:test';
import {readFileSync} from 'node:fs';
import {projectPreviewAdaptiveTrace,validatePreviewAdaptiveTrace} from './current-product-qa-preview.mjs';
const source=readFileSync(new URL('./current-product-qa-preview.mjs',import.meta.url),'utf8');
const start=source.indexOf('  const readTrace=()=>{'),end=source.indexOf('  const readGraphicCoverage=()=>{',start);
assert.ok(start>=0&&end>start);
const browser=new Function('stage','traceVocabulary',source.slice(start,end)+'\nreturn readTrace();');
const hex='a'.repeat(64),valid=['l1o','l5g','m6o','m9g','s1o','p8g','r9o','u7g','n01o','n7fg'].map((c,i)=>'asp-'+c+'-'+(i===9?6000:i+1)+'-'+hex);
const invalid=['asp-n00o-1-'+hex,'asp-n80g-1-'+hex,'asp-n0Ao-1-'+hex,'asp-m0o-1-'+hex,'asp-l6o-1-'+hex,'asp-s2o-1-'+hex,'asp-p9g-1-'+hex,'asp-r0o-1-'+hex,'asp-u8g-1-'+hex,'asp-m6x-1-'+hex,'asp-m6o-0-'+hex,'asp-m6o-01-'+hex,'asp-m6o-6001-'+hex,'asp-m6o-1-'+hex.slice(1),'asp-m6o-1-'+hex+'\n'];
const existing=['asp-owner-1-'+hex,'asp-probe-probe-unavailable','asp-delta-1-2-3-4','asp-'+hex];
test('closed native source refusal code browser capture and server projection agree, reject unknown',()=>{
 const capture=stages=>browser({dataset:{adaptivePreviewTrace:JSON.stringify(stages)}},[]);
 assert.deepEqual(capture([...existing,...valid,...invalid]),[...existing,...valid]);
 const projected=projectPreviewAdaptiveTrace([...existing,...valid]);assert.ok(projected);assert.ok(validatePreviewAdaptiveTrace(projected));assert.deepEqual(projected.stages,[...existing,...valid]);
 for(const code of invalid)assert.equal(projectPreviewAdaptiveTrace([code]),null,code);
 assert.equal(capture(Array(49).fill(valid[0])),null);
 assert.equal(projectPreviewAdaptiveTrace(Array(49).fill(valid[0])),null);
});
