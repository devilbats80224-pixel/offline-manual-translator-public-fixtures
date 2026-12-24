import {test} from 'node:test';import assert from 'node:assert/strict';import {readFile} from 'node:fs/promises';import {createHash} from 'node:crypto';import {join} from 'node:path';
const H=x=>createHash('sha256').update(x).digest('hex');
test('19 exact source-only rows, seven adaptations, no transport or duplicate source locator',async()=>{
 const anchor=await readFile(join(process.env.PRIVATE_FIXTURE_ROOT,'ci','nonfoam-final19-source-only-anchor.json'));assert.equal(H(anchor),'84cb0bebc008966a837bff42eedd9ea6d4412b4d2e8c67be190cf785f47f7e34');
 const p=JSON.parse(anchor),rows=p.rows;assert.equal(p.newTransport,0);assert.equal(rows.length,19);assert.equal(new Set(rows.map(r=>r.document+':'+r.uid)).size,19);assert.equal(rows.filter(r=>r.oldCanonical!==r.target).length,7);
 assert(rows.every(r=>H(r.source)===r.sourceSHA&&H(r.target)===r.targetSHA&&r.sourceGroup.length>=2&&r.role!=='bitmap-source-only'));
 for(const r of rows)for(const g of r.sourceGroup)assert(rows.some(x=>x.document===r.document&&x.page===g.page&&x.index===g.index&&x.source===g.source));
});
