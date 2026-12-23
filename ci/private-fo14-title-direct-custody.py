"""Revalidate exact prior actual direct proof, without a native rerun."""
import hashlib,json,os,pathlib,subprocess
ROOT=pathlib.Path.cwd()
REPO='devilbats80224-pixel/offline-manual-translator-public-fixtures'
OWNER=1509056338
HEAD='509720b3152482afa14f82cb76699a42d632dca8';TREE='380a3f72215b7ea1c289f691780840d2eef43d5f'
RUN=51440640210;JOB=158956779483
PINS={
 'fixtures/foamtec-14.pdf':('6b257c08507a149d252142216543f372a3c835b7af2f9fb9fba6625834a596e7','f9807728ff90f58218a0b556c3de313ae9e8afac'),
 'ci/owner-reviewed-residual-next25.json':('ef450f786a0480dc4fb0439959394d3b8f22b02094fda24b815c9f074ade567e','9b047e513753ab72d37f556564a8274c570ca8c7'),
 'ci/fo14-title-reviewed-code.patch':('b0ab0f18675830c46d4df52cb57a0d4da85b98ddb1f56322d525cdf125becc21','e3e4ce64531bc9b89baaa02264c780edbab72888'),
 'ci/private-fo14-title-native-direct.mjs':('d84f01a17c1954f62e2ae7bc5b900d86d7a7a1e7fad6fc7552201d63d6a23c6b','dd8baf0431d07da5af729beec192dcf451789fc1')
}
def need(v,stage):
 if not v:raise SystemExit('Fo14 exact direct custody held: '+stage)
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
need(rows['.github/workflows/private-fo14-title-native-direct.yml']['sha']=='dec7cfc94ca517dd6fc8e6e6f3f906fa6c57d9bf','prior exact executed workflow')
r=api('actions/runs/'+str(RUN));j=api('actions/jobs/'+str(JOB))
need(r['id']==RUN and r['head_sha']==HEAD and r['event']=='push' and r['run_attempt']==1 and r['status']=='completed' and r['conclusion']=='success' and r['repository']['id']==OWNER and r['repository']['private'] is True and r['head_repository']['id']==OWNER and r['head_repository']['private'] is True and r['head_branch']=='review/private-fo14-title-native-2495','prior actual run')
need(j['id']==JOB and j['run_id']==RUN and j['head_sha']==HEAD and j['status']=='completed' and j['conclusion']=='success' and len([s for s in j['steps'] if s['number']==6 and s['name']=='Actual direct eight-title original ownership and native searchable foreground proof' and s['conclusion']=='success'])==1,'prior actual direct job')
logs=subprocess.check_output(['gh','api','--allow-escape-sequences',f'repos/{REPO}/actions/jobs/{JOB}/logs']).decode()
marker='{"stage":"exact-fixed-title-direct-proof"';matches=[json.loads(line[line.index(marker):]) for line in logs.splitlines() if marker in line]
need(len(matches)==1,'unique prior actual typed proof');p=matches[0]
need(hashlib.sha256(json.dumps(p,ensure_ascii=False,separators=(',',':')).encode()).hexdigest()=='5c623c8ec38a04127f867a5aeb08cf438c87513224e787b51f83fc436cf02bb7','exact prior typed proof bytes')
need(p['sourceSha']==PINS['fixtures/foamtec-14.pdf'][0] and p['pages']==8 and p['operators']==16 and p['changedStreams']==10 and p['originalObjects']==413 and p['scopeCount']==p['searchableSegments']==16 and p['ordinarySaveVerified'] is False and p['workerVerified'] is False and p['ownerDeviceImported'] is False,'proof boundary')
need([x['page'] for x in p['changes']]==list(range(1,9)),'all eight pages')
for page in p['changes']:
 need([x['scale'] for x in page['rows']]==[1,1.5],'both independent scales')
 for row in page['rows']:
  need(row['carrierDelta']==0,'searchable carrier visual equality')
  for layer in ('removed','written','finalDelta'):
   d=row[layer];need(len(d['counts'])==2 and all(type(n) is int and n>=20 for n in d['counts']) and d['exterior']==d['overlap']==d['foreignInk']==0 and d['changed']==sum(d['counts']),'owned title scope evidence')
print(json.dumps({'sourceIdentityUnchanged':True,'priorActualDirectRun':RUN,'priorActualDirectJob':JOB,'pages':8,'nativeScopes':16,'currentProof':'exact previous same source/candidate identity','ordinarySaveVerified':False,'workerVerified':False,'result':'pass'}))
