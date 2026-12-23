# Same private repository only: independently verify exact prior raw receipt
# hashes/identity before one previously incomplete TEL ordinary output retry.
import hashlib,io,json,os,pathlib,subprocess,zipfile
def need(ok,label):
    if not ok: raise SystemExit('Private retry scope refused: '+label)
h=lambda b:hashlib.sha256(b).hexdigest()
root=pathlib.Path(__file__).resolve().parent.parent
repo=os.environ.get('GITHUB_REPOSITORY')
need(repo=='devilbats80224-pixel/offline-manual-translator-public-fixtures','private repo name')
api=lambda p:json.loads(subprocess.check_output(['gh','api',f'repos/{repo}/{p}'],timeout=20))
repoMeta=json.loads(subprocess.check_output(['gh','api',f'repos/{repo}'],timeout=20))
need(repoMeta['id']==1509056338 and repoMeta['private'] is True,'private repo ID')
pins=json.loads((root/'ci/private-output-retry-pins.json').read_text())
selection=json.loads((root/'ci/output-selection.json').read_text())
manifest=(root/'manifest.json').read_bytes();need(h(manifest)==pins['manifestSha'],'fixture manifest')
rows={r['id']:r for r in json.loads(manifest)['rows']}
need(pins['schema']==1 and pins['run']=='51406780446' and pins['head']=='bab2d80c26274f66a42ce6d5b820df95a5df4e7c' and pins['attempt']=='1' and pins['packageSha']==selection['packageSha'] and pins['pendingId']=='tel-lithius-pm','exact prior run and selected source')
run=api('actions/runs/'+pins['run'])
need(run['head_sha']==pins['head'] and run['run_attempt']==1 and run['status']=='completed' and run['conclusion']=='failure','prior exact terminal')
all_rows=[];shards=set()
for a in pins['artifacts']:
    shard=a['shard'];need(type(shard)is int and 0<=shard<8 and shard not in shards,'unique prior shard');shards.add(shard)
    meta=api('actions/artifacts/'+str(a['id']))
    need(meta['name']==f'private-output-{shard}' and meta['expired'] is False and meta['size_in_bytes']==a['bytes'] and meta['digest']=='sha256:'+a['archiveSha'] and meta['workflow_run']['id']==int(pins['run']) and meta['workflow_run']['head_sha']==pins['head'],'artifact identity')
    data=subprocess.check_output(['gh','api',f'repos/{repo}/actions/artifacts/{a["id"]}/zip'],timeout=20)
    need(len(data)==a['bytes'] and h(data)==a['archiveSha'],'archive digest')
    with zipfile.ZipFile(io.BytesIO(data)) as z:
        need(sorted(z.namelist())==['receipt.json','receipt.sha256'] and z.getinfo('receipt.json').file_size<=20_000_000,'bounded receipt only')
        raw=z.read('receipt.json');need(h(raw)==a['rawReceiptSha']==z.read('receipt.sha256').decode().strip(),'raw receipt digest')
    d=json.loads(raw);need(d['schema']==2 and d['run']==pins['run'] and d['attempt']=='1' and d['shard']==shard and d['packageSha']==pins['packageSha'] and d['manifestSha']==pins['manifestSha'],'exact receipt header')
    # JS numeric representation for actual resultSha, no raw receipt print.
    subprocess.run(['node','--input-type=module','-e',"import fs from 'node:fs';import{createHash}from'node:crypto';const d=JSON.parse(fs.readFileSync(0,'utf8'));for(const r of d.receipts)if(r.outputSha&&r.pagesObserved.length&&createHash('sha256').update(JSON.stringify([r.sourceSha,r.packageSha,r.outputSha,r.pagesObserved])).digest('hex')!==r.resultSha)process.exit(1);"],input=raw,check=True)
    all_rows.extend(d['receipts'])
need(shards==set(range(8)) and len(all_rows)==15 and {r['id']for r in all_rows}==set(selection['ids']),'exact original selected15')
for r in all_rows:
    e=rows[r['id']];need(r['sourceSha']==e['sha256'] and r['pages']==e['pages'] and r['packageSha']==pins['packageSha'],'exact source and package')
complete=[r for r in all_rows if r['successful']];pending=[r for r in all_rows if not r['successful']]
need(len(complete)==14 and sorted(r['id']for r in complete)==pins['completedIds'] and sum(r['pages']for r in complete)==93,'exact14 prior complete')
need(all(r['stage']=='observed' and r['outputSha'] and r['outward']==0 and len(r['pagesObserved'])==r['pages'] and all(p['bodyPaired'] and p['visible']['status']=='independent-ocr-and-raster-observed' for p in r['pagesObserved']) for r in complete),'actual ordinary + visual scope')
need(len(pending)==1 and pending[0]['id']=='tel-lithius-pm','one pending')
r=pending[0];need(r['stage']=='reading-ready' and r['failureReason']=='bounded-stage-timeout' and r['outputSha'] is None and r['outward']==0 and len(r['pagesObserved'])==17 and sum(p['bodyPaired'] for p in r['pagesObserved'])==17 and sum(p['ocrPaired'] for p in r['pagesObserved'])==11 and r['modelRequests']==69 and r['procedureHits']==106,'exact prior TEL partial state')
proof={'priorRun':pins['run'],'priorHead':pins['head'],'packageSha':pins['packageSha'],'sourceSha':r['sourceSha'],'selectedId':r['id'],'selectedPages':17,'retainedPreviousPrivateOrdinaryOutputs':14,'retainedPreviousPrivateVisualPages':93,'priorBodyPages':17,'priorOcrPages':11,'priorModelRequests':69}
digest=h(json.dumps(proof,sort_keys=True,separators=(',',':')).encode())
with open(os.environ['GITHUB_OUTPUT'],'a') as f:f.write('retry_proof_sha='+digest+'\n')
print(json.dumps({**proof,'retryProofSha':digest,'scope':'one incomplete document only, no repeated successful output'}))
