# Verify completed ordinary TEL run without re-running any already observed
# source. The actual runner and all outcome comparators remain byte-identical.
import hashlib,io,json,os,pathlib,subprocess,zipfile
ROOT=pathlib.Path(__file__).resolve().parent.parent
repo='devilbats80224-pixel/offline-manual-translator-public-fixtures'
run='51409369396';head='6b8b6cedfb0326c5ec7dc3e181bb3bb8c6d5fa84'
h=lambda b:hashlib.sha256(b).hexdigest()
def need(ok,label):
    if not ok:raise SystemExit('Completed evidence refused: '+label)
need(os.environ.get('GITHUB_REPOSITORY')==repo,'private repository')
meta=json.loads(subprocess.check_output(['gh','api',f'repos/{repo}'],timeout=20));need(meta['private'] is True and meta['id']==1509056338,'private exact owner repository')
for name,digest in {
 'ci/private-fixture-output-run.mjs':'c6d316f1fda6cc96ab1d07e2d28761706b4de8c8087d7de97e622fb2f6630c42',
 'ci/private-fixture-output-observation.mjs':'1796722edc74d81029aa22115d5294f2c2689844a777b0192fe7f3e1c828439a',
 'ci/private-fixture-selection.mjs':'fe26da9d21752bb16b35b09ff6192576dd737a0202699a7dcc6afc9e940191fb',
 'ci/private-fixture-output-aggregate.mjs':'7a10fcac0cbac113a3edbc3baef9e640a29cffa9fc5e339861d0ec89cc3889a7',
 'manifest.json':'18712042fed9d8f5d6cf903f365b2892f6be934f14910747b55de0e0e0e498a5',
}.items():need(h((ROOT/name).read_bytes())==digest,'unchanged exact executed source '+name)
api=lambda p:json.loads(subprocess.check_output(['gh','api',f'repos/{repo}/{p}'],timeout=20))
r=api('actions/runs/'+run);need(r['head_sha']==head and r['status']=='completed' and r['conclusion']=='success' and r['run_attempt']==1,'actual final run green')
jobs=api('actions/runs/'+run+'/jobs?per_page=100')['jobs']
need({x['id'] for x in jobs if x['status']=='completed' and x['conclusion']=='success'}=={158849177740,158849690224,158855312372},'all three original actual jobs green')
aid=17695762189;a=api('actions/artifacts/'+str(aid))
digest='ce177393bd188206afc17c03f9782103a3da69446795d4e699902dff90e12832'
need(a['name']=='private-output-0' and a['expired'] is False and a['size_in_bytes']==39887 and a['digest']=='sha256:'+digest and a['workflow_run']['id']==int(run) and a['workflow_run']['head_sha']==head,'exact prior artifact')
b=subprocess.check_output(['gh','api',f'repos/{repo}/actions/artifacts/{aid}/zip'],timeout=20);need(len(b)==39887 and h(b)==digest,'archive SHA')
with zipfile.ZipFile(io.BytesIO(b)) as z:
    need(sorted(z.namelist())==['receipt.json','receipt.sha256'] and z.getinfo('receipt.json').file_size<=20_000_000,'bounded receipt only')
    raw=z.read('receipt.json')
    need(h(raw)==z.read('receipt.sha256').decode().strip()=='d3f274cb702995ce89cb2c59b04d2c79b81a51b5966442aecf2a6f6fd87afef6','raw receipt SHA')
d=json.loads(raw)
pkg='ca7b3e8eb3e8f8c93e2852203e6ade2d00e1033c35b411529e1e936cdbe04173'
need(d['schema']==3 and d['run']==run and d['attempt']=='1' and d['shard']==0 and d['packageSha']==pkg and d['retryProofSha']=='9b424e8e78e0c4707c10e71e68372d316dbb0497bf73ae0060e025bd0f36170e' and d['previousPrivateRun']=='51406780446' and len(d['receipts'])==1,'exact held-only proof scope')
x=d['receipts'][0];pages=x['pagesObserved']
need(x['id']=='tel-lithius-pm' and x['sourceSha']=='1e08aa896827a0c5a06e2613b4bb6e219e44bd714dcf86987429a4cc84d64122' and x['successful'] is True and x['stage']=='observed' and x['outward']==0 and len(pages)==17 and all(p['bodyPaired'] and p['ocrPaired'] and p['visible']['status']=='independent-ocr-and-raster-observed' for p in pages),'actual TEL body/OCR/ordinary Save visual pages')
need(x['outputSha']=='94e923cfd9cfa4b82a300e4c619ffbb2ed62508cd086eff6a2de7e440333739c' and x['resultSha']=='5b7d80d65b46d925eda1e55fa47ec02536f9441e38567318ae8257858d80b928','exact actual output/result')
subprocess.run(['node','--input-type=module','-e',"import fs from 'node:fs';import{createHash}from'node:crypto';let r=JSON.parse(fs.readFileSync(0,'utf8')).receipts[0];if(createHash('sha256').update(JSON.stringify([r.sourceSha,r.packageSha,r.outputSha,r.pagesObserved])).digest('hex')!==r.resultSha)process.exit(1)"],input=raw,check=True)
print(json.dumps({'run':run,'TELordinarySave':True,'bodyPages':17,'ocrPages':17,'visualPages':17,'sourceSha':x['sourceSha'],'outputSha':x['outputSha'],'packageSha':pkg,'scope':'previous actual proof plus unchanged runner; no new model execution, no semantic acceptance claim'}))
