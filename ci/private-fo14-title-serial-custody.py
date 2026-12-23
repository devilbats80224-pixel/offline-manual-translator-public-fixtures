"""Revalidate exact prior actual ordered serial proof, without a native rerun."""
import hashlib,json,os,pathlib,subprocess
ROOT=pathlib.Path.cwd()
REPO='devilbats80224-pixel/offline-manual-translator-public-fixtures'
OWNER=1509056338
HEAD='a5c192e00adb7fbda2157fae8d61f2ba1e08c3e8';TREE='06bd6a966581411f39a5b3304707659519bedf6c'
RUN=51445168649;JOB=158972353916
PINS={
 'fixtures/foamtec-14.pdf':('6b257c08507a149d252142216543f372a3c835b7af2f9fb9fba6625834a596e7','f9807728ff90f58218a0b556c3de313ae9e8afac'),
 'ci/owner-reviewed-fo14-title-pack-8.json':('54629a27166564ddcd0ccb137017c08a54d4ff40354db5f981632adf3c3b9bf2','dec66e4de3bff45621b2bc3190ff2357a4b6c017'),
 'ci/fo14-title-serial-reviewed-code.patch':('d284a33b7b0a47280902d6871b81500d2f9414a1af01a506341997eb0bac0b86','4578cff9a9a3096709cec724bd8198646623423c'),
 'ci/private-fo14-title-serial.mjs':('c48dca5a8c6795361028f3cd3a5ec5c751fc31ce325fa29b848670a8b78125ab','46bce7ff3dc02da03466f09db2f7a7db37f4d241')
}
def need(v,stage):
 if not v:raise SystemExit('Fo14 exact serial custody held: '+stage)
def api(path):return json.loads(subprocess.check_output(['gh','api',f'repos/{REPO}/{path}']))
need(os.environ.get('GITHUB_REPOSITORY')==REPO and os.environ.get('PRIVATE_REPO')=='true' and os.environ.get('PRIVATE_REPO_ID')==str(OWNER),'private owner')
for path,(digest,blob) in PINS.items():
 p=ROOT/path;need(p.is_file() and not p.is_symlink() and p.resolve()==p,'fixture regular identity')
 need(hashlib.sha256(p.read_bytes()).hexdigest()==digest,'current exact source bytes')
 need(subprocess.check_output(['git','rev-parse','HEAD:'+path],text=True).strip()==blob,'current exact Git blob')
commit=api('git/commits/'+HEAD);need(commit['tree']['sha']==TREE,'prior actual Git tree')
tree=api('git/trees/'+TREE+'?recursive=1');need(tree['truncated'] is False,'prior tree not truncated')
rows={x['path']:x for x in tree['tree']}
for path,(_,blob) in PINS.items():need(rows[path]['type']=='blob' and rows[path]['sha']==blob,'prior exact same source blob')
need(rows['.github/workflows/private-fo14-title-serial.yml']['sha']=='3c37df971792a253728fe0c27c62351e8006d317','prior exact executed workflow')
r=api('actions/runs/'+str(RUN));j=api('actions/jobs/'+str(JOB))
need(r['id']==RUN and r['head_sha']==HEAD and r['event']=='push' and r['run_attempt']==1 and r['status']=='completed' and r['conclusion']=='success' and r['repository']['id']==OWNER and r['repository']['private'] is True and r['head_repository']['id']==OWNER and r['head_repository']['private'] is True and r['head_branch']=='review/private-fo14-title-serial-619568','prior actual run')
need(j['id']==JOB and j['run_id']==RUN and j['head_sha']==HEAD and j['status']=='completed' and j['conclusion']=='success' and len([s for s in j['steps'] if s['number']==6 and s['name']=='Actual bounded ordered first/split/last and whole eight-page session without partial output' and s['conclusion']=='success'])==1,'prior actual direct job')
logs=subprocess.check_output(['gh','api','--allow-escape-sequences',f'repos/{REPO}/actions/jobs/{JOB}/logs']).decode()
marker='{"stage":"actual exact Fo14 ordered session final proof"';matches=[json.loads(line[line.index(marker):]) for line in logs.splitlines() if marker in line]
need(len(matches)==1,'unique prior actual typed proof');p=matches[0]
need(hashlib.sha256(json.dumps(p,ensure_ascii=False,separators=(',',':')).encode()).hexdigest()=='b1b62be5c2a67e4e32ff9d55a4387cb0bbd35a512f6cf600dcd003b60894b6e1','exact prior typed proof bytes')

need(p['sourceSha']==PINS['fixtures/foamtec-14.pdf'][0] and p['pages']==8 and p['nativeScopes']==16 and p['ordinarySaveVerified'] is False and p['workerVerified'] is False and p['lowCoreAdmitted'] is False and p['ownerDeviceImported'] is False and p['modelCalls']==0,'proof boundary')
need(type(p['sealMs']) is int and 0<p['sealMs']<=9000 and type(p['elapsedMs']) is int and 0<p['elapsedMs']<=81000,'measured seal and total')
need([x['page'] for x in p['receipts']]==list(range(1,9)) and [x['page'] for x in p['proofs']]==list(range(1,9)),'all eight pages ordered')
prior=p['sourceSha']
for r,proof in zip(p['receipts'],p['proofs']):
 need(r['priorSha']==proof['sourceSha']==prior and r['finalSha']==proof['finalSha'] and type(r['elapsedMs']) is int and 0<r['elapsedMs']<=9000 and r['partialBytesExposed'] is False,'exact ordered receipt without partial bytes')
 need(hashlib.sha256(json.dumps(proof,ensure_ascii=False,separators=(',',':')).encode()).hexdigest()==r['proofSha'],'exact page proof digest')
 prior=r['finalSha']
 need([x['scale'] for x in proof['changes']]==[1,1.5] and len(proof['scopes'])==2,'both independent scales')
 for row in proof['changes']:
  need(row['carrierDelta']==0,'searchable carrier visual equality')
  for layer in ('removed','written','finalDelta'):
   d=row[layer];need(len(d['counts'])==2 and all(type(n) is int and n>=20 for n in d['counts']) and d['exterior']==d['overlap']==d['foreignInk']==0 and d['changed']==sum(d['counts']),'owned title scope evidence')
need(prior==p['finalSha']=='3440cef71b268feaa4b5d7a883de5a5c5b4f662ebebae88a9d42bda1bfe224a5' and p['closureSha']=='d913df070d2866fc0202f41103fad08cd7851ae51845dcd7bf879ec5c599119c','whole final closure')
print(json.dumps({'sourceIdentityUnchanged':True,'priorActualSerialRun':RUN,'priorActualSerialJob':JOB,'pages':8,'nativeScopes':16,'maxPageMs':max(r['elapsedMs'] for r in p['receipts']),'totalMs':p['elapsedMs'],'currentProof':'exact previous same source/candidate identity','ordinarySaveVerified':False,'workerVerified':False,'lowCoreAdmitted':False,'result':'pass'}))
