"""Private diagnostic package receipt/ZIP gate. No API writes or upload.
Consumer supplies separately pinned actual same-repo producer metadata.
No fixture, original document, owner vocabulary or raw output is included.
"""
import hashlib, io, json, os, re, stat, zipfile
from pathlib import Path

REPO='devilbats80224-pixel/offline-manual-translator-public-fixtures'
REPO_ID=1509056338
NAMES=('維修手冊_離線翻譯.html','sop-contextual-session-v1.mjs')
FILES=tuple('dist/'+n for n in NAMES)+('dist/SHA256SUMS','package-receipt.json')
MAX_ZIP=200*1024*1024
MAX_TOTAL=220*1024*1024

def need(v,reason):
    if not v: raise ValueError(reason)
def strict_int(v): return type(v) is int and v>0
def h(v,n=64): return isinstance(v,str) and re.fullmatch('[a-f0-9]{'+str(n)+'}',v) is not None
def sha(b): return hashlib.sha256(b).hexdigest()
def canon(v): return (json.dumps(v,ensure_ascii=False,sort_keys=True,separators=(',',':'))+'\n').encode()
def strict_json(b):
    def pairs(raw):
        o={}
        for k,v in raw:
            need(k not in o,'duplicate-json-key');o[k]=v
        return o
    return json.loads(b,object_pairs_hook=pairs,parse_constant=lambda _: (_ for _ in ()).throw(ValueError('invalid-json-number')))

def verify_pins(p):
    need(type(p) is dict and set(p)=={'repo','repoId','producerRun','producerAttempt','producerJobId','producerJobName','producerHead','producerWorkflow','producerArtifactId','artifactName','zipSHA','zipBytes','receiptSHA','sourceCommit','sourceTree','productTree','patchSHA'},'pin-fields')
    need(p['repo']==REPO and type(p['repoId']) is int and p['repoId']==REPO_ID,'owner-pin')
    need(all(strict_int(p[k]) for k in ('producerRun','producerAttempt','producerJobId','producerArtifactId','zipBytes')) and p['zipBytes']<=MAX_ZIP,'numeric-pin')
    need(all(h(p[k],40) for k in ('producerHead','sourceCommit','sourceTree','productTree')) and all(h(p[k]) for k in ('zipSHA','receiptSHA','patchSHA')),'sha-pin')
    need(p['producerJobName']=='Build exact private diagnostic package' and re.fullmatch(r'\.github/workflows/private-fo14-package-producer-[a-z0-9-]+\.yml',p['producerWorkflow']) is not None,'workflow-pin')
    need(p['artifactName']==f"fo14-diagnostic-package-{p['producerRun']}-{p['producerAttempt']}",'artifact-name')

def verify_meta(p,run,job,artifact):
    verify_pins(p)
    need(type(run) is dict and run.get('id')==p['producerRun'] and type(run.get('id')) is int and run.get('run_attempt')==p['producerAttempt'] and type(run.get('run_attempt')) is int and run.get('head_sha')==p['producerHead'] and run.get('path')==p['producerWorkflow'] and run.get('event')=='push' and run.get('status')=='completed' and run.get('conclusion') in ('success','failure'),'producer-run')
    for k in ('repository','head_repository'):
        r=run.get(k)
        need(type(r) is dict and type(r.get('id')) is int and r['id']==REPO_ID and r.get('full_name')==REPO and r.get('private') is True,'producer-private-owner')
    need(type(job) is dict and type(job.get('id')) is int and job['id']==p['producerJobId'] and type(job.get('run_id')) is int and job['run_id']==p['producerRun'] and type(job.get('run_attempt')) is int and job['run_attempt']==p['producerAttempt'] and job.get('head_sha')==p['producerHead'] and job.get('name')==p['producerJobName'] and job.get('status')=='completed' and job.get('conclusion')=='success','producer-job')
    steps=job.get('steps')
    need(type(steps) is list,'producer-job-steps')
    for name in ('Exact package source identity','Actual build and verify package','Prepare immutable package receipt','Upload exact package artifact'):
        matches=[s for s in steps if type(s) is dict and s.get('name')==name]
        need(len(matches)==1 and matches[0].get('status')=='completed' and matches[0].get('conclusion')=='success','producer-job-steps')
    need(type(artifact) is dict and type(artifact.get('id')) is int and artifact['id']==p['producerArtifactId'] and artifact.get('name')==p['artifactName'] and artifact.get('expired') is False and type(artifact.get('size_in_bytes')) is int and artifact['size_in_bytes']==p['zipBytes'] and artifact.get('digest')=='sha256:'+p['zipSHA'],'artifact-meta')
    ar=artifact.get('workflow_run')
    need(type(ar) is dict and type(ar.get('id')) is int and ar['id']==p['producerRun'] and type(ar.get('repository_id')) is int and ar['repository_id']==REPO_ID and type(ar.get('head_repository_id')) is int and ar['head_repository_id']==REPO_ID and ar.get('head_sha')==p['producerHead'],'artifact-producer-binding')
    return {'producerOverall':run['conclusion'],'producerBuild':'success','releaseAccepted':False}

def verification_receipt(p):
    return {k:p[k] for k in ('repo','repoId','producerRun','producerAttempt','producerHead','producerWorkflow','sourceCommit','sourceTree','productTree','patchSHA')}

def verify_zip(p,z):
    verify_pins(p)
    need(type(z) is bytes and len(z)==p['zipBytes'] and len(z)<=MAX_ZIP and sha(z)==p['zipSHA'],'zip-identity')
    with zipfile.ZipFile(io.BytesIO(z)) as f:
        rows=f.infolist();need(len(rows)==len(FILES) and {i.filename for i in rows}==set(FILES),'zip-exact-allowlist')
        total=0
        for i in rows:
            mode=(i.external_attr>>16)&0xffff
            need(not i.is_dir() and not (i.flag_bits&1) and stat.S_IFMT(mode) in (0,stat.S_IFREG),'zip-entry-type')
            need(0<i.file_size<=MAX_ZIP,'zip-entry-cap');total+=i.file_size
            need(total<=MAX_TOTAL,'zip-total-cap')
        need(f.getinfo('package-receipt.json').file_size<=4096 and f.getinfo('dist/SHA256SUMS').file_size<=1024,'receipt-cap')
        b=f.read('package-receipt.json');need(sha(b)==p['receiptSHA'],'receipt-pin')
        r=strict_json(b);need(canon(r)==b,'receipt-canonical');need(type(r) is dict and set(r)=={'schema','identity','files'} and type(r['schema']) is int and r['schema']==1 and r['identity']==verification_receipt(p),'receipt-source-identity')
        files=r['files'];need(type(files) is list and len(files)==2,'receipt-file-count')
        expected=[]
        for name,row in zip(NAMES,files):
            need(type(row) is dict and set(row)=={'name','bytes','sha256'} and row['name']==name and strict_int(row['bytes']) and h(row['sha256']),'receipt-file-entry')
            i=f.getinfo('dist/'+name);need(i.file_size==row['bytes'],'package-size')
            dig=hashlib.sha256();n=0
            with f.open(i) as source:
                for chunk in iter(lambda:source.read(1024*1024),b''):
                    n+=len(chunk);need(n<=i.file_size,'package-stream-cap');dig.update(chunk)
            need(n==i.file_size and dig.hexdigest()==row['sha256'],'package-content')
            expected.append(row['sha256']+'  '+name+'\n')
        need(f.read('dist/SHA256SUMS')==''.join(expected).encode(),'package-checksum-manifest')
        return {'verified':True,'files':files,'sourceCommit':p['sourceCommit'],'productTree':p['productTree'],'releaseAccepted':False}

def producer_receipt(identity,dist):
    """Receipt for one already successful exact package build, no copy/upload."""
    need(type(identity) is dict and set(identity)=={'repo','repoId','producerRun','producerAttempt','producerHead','producerWorkflow','sourceCommit','sourceTree','productTree','patchSHA'},'producer-identity-fields')
    need(identity['repo']==REPO and type(identity['repoId']) is int and identity['repoId']==REPO_ID and strict_int(identity['producerRun']) and strict_int(identity['producerAttempt']),'producer-identity-owner')
    need(all(h(identity[k],40) for k in ('producerHead','sourceCommit','sourceTree','productTree')) and h(identity['patchSHA']),'producer-identity-sha')
    need(re.fullmatch(r'\.github/workflows/private-fo14-package-producer-[a-z0-9-]+\.yml',identity['producerWorkflow']) is not None,'producer-workflow')
    dist=Path(dist)
    identity_of=lambda st:(st.st_dev,st.st_ino,st.st_mode,st.st_nlink,st.st_size,st.st_mtime_ns,st.st_ctime_ns)
    initial=dist.lstat();need(stat.S_ISDIR(initial.st_mode),'producer-dist')
    flags=os.O_RDONLY|os.O_NOFOLLOW|os.O_CLOEXEC
    parent=os.open(dist,flags|os.O_DIRECTORY)
    try:
        parent_identity=identity_of(os.fstat(parent));need(parent_identity==identity_of(initial),'producer-parent-identity')
        def read_regular(name,limit,collect=False):
            st=os.stat(name,dir_fd=parent,follow_symlinks=False)
            need(stat.S_ISREG(st.st_mode) and st.st_nlink==1 and 0<st.st_size<=limit,'producer-file-type')
            fd=os.open(name,flags|os.O_NONBLOCK,dir_fd=parent)
            try:
                before=os.fstat(fd);fp=identity_of(before)
                need(fp==identity_of(st) and stat.S_ISREG(before.st_mode) and before.st_nlink==1,'producer-open-identity')
                dig=hashlib.sha256();n=0;parts=[]
                while True:
                    b=os.read(fd,1024*1024)
                    if not b:break
                    n+=len(b);need(n<=before.st_size,'producer-stream-cap');dig.update(b)
                    if collect:parts.append(b)
                need(n==before.st_size and identity_of(os.fstat(fd))==fp and identity_of(os.stat(name,dir_fd=parent,follow_symlinks=False))==fp,'producer-file-drift')
                return n,dig.hexdigest(),b''.join(parts) if collect else None
            finally:os.close(fd)
        rows=[];manifest=[];total=0
        for name in NAMES:
            n,digest,_=read_regular(name,MAX_ZIP);total+=n;need(total<=MAX_TOTAL,'producer-total')
            rows.append({'name':name,'bytes':n,'sha256':digest});manifest.append(digest+'  '+name+'\n')
        _,_,actual=read_regular('SHA256SUMS',1024,True)
        need(actual==''.join(manifest).encode(),'producer-manifest')
        need(identity_of(os.fstat(parent))==parent_identity and identity_of(dist.lstat())==parent_identity,'producer-parent-drift')
        return canon({'schema':1,'identity':identity,'files':rows})
    finally:os.close(parent)
