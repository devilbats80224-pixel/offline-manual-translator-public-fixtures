"""Synthetic-only cross-job package, no credentials or original PDFs."""
import hashlib
import json
import os
import re
import sys
import stat
import zipfile
from pathlib import Path

NAMES=('synthetic.pdf','index.html','probe.js')
MARKER='SYNTHETIC_STABLE_READER_ONLY'
def sha(raw):return hashlib.sha256(raw).hexdigest()
def require(ok):
    if not ok:raise ValueError('synthetic-custody-held')
def identity(run,attempt,head):
    require(type(run) is str and re.fullmatch('[1-9][0-9]*',run) and
            type(attempt) is str and re.fullmatch('[1-9][0-9]*',attempt) and
            type(head) is str and re.fullmatch('[a-f0-9]{40}',head))
    return dict(run=run,attempt=attempt,head=head)
def pdf():
    body=[b'<< /Type /Catalog /Pages 2 0 R >>',b'<< /Type /Pages /Kids [3 0 R] /Count 1 >>',
          b'<< /Type /Page /Parent 2 0 R /MediaBox [0 0 200 200] >>']
    raw=b'%PDF-1.4\n';offsets=[0]
    for n,b in enumerate(body,1):
        offsets.append(len(raw));raw+=f'{n} 0 obj\n'.encode()+b+b'\nendobj\n'
    xref=len(raw);raw+=b'xref\n0 4\n0000000000 65535 f \n'
    raw+=b''.join(f'{v:010} 00000 n \n'.encode() for v in offsets[1:])
    return raw+f'trailer\n<< /Size 4 /Root 1 0 R >>\nstartxref\n{xref}\n%%EOF\n'.encode()
def payload():
    # Probe is frozen trusted synthetic code, not a candidate's arbitrary script.
    return {'synthetic.pdf':pdf(),'index.html':(
        '<!doctype html><meta charset="utf-8"><title>synthetic</title>'
        '<p id="proof">pending</p><script>document.getElementById("proof").textContent="'+MARKER+'";</script>').encode(),
        'probe.js':Path(__file__).with_name('stable_reader_synthetic_probe.js').read_bytes()}
def manifest(data,id_):
    return (json.dumps(dict(schema='stable-reader-synthetic-v1',identity=id_,
        files={k:dict(bytes=len(v),sha256=sha(v)) for k,v in sorted(data.items())}),sort_keys=True,separators=(',',':'))+'\n').encode()
def build(root,id_):
    root.mkdir(mode=0o755)
    data=payload()
    for k,v in data.items():(root/k).write_bytes(v)
    raw=manifest(data,id_);(root/'manifest.json').write_bytes(raw)
    return sha(raw)
def verify(root,id_,expected):
    require(type(expected) is str and re.fullmatch('[a-f0-9]{64}',expected))
    require(root.is_dir() and not root.is_symlink() and set(x.name for x in root.iterdir())==set(NAMES)|{'manifest.json'})
    data=payload()
    for k,v in data.items():
        p=root/k;require(p.is_file() and not p.is_symlink() and p.stat().st_nlink==1 and p.stat().st_size==len(v) and p.read_bytes()==v)
    p=root/'manifest.json';raw=manifest(data,id_)
    require(p.is_file() and not p.is_symlink() and p.stat().st_nlink==1 and p.stat().st_size==len(raw) and p.read_bytes()==raw and sha(raw)==expected)
    return True
def unpack(download,root,id_,archive_sha,manifest_sha):
    require(type(archive_sha) is str and re.fullmatch('[a-f0-9]{64}',archive_sha))
    require(download.is_dir() and not download.is_symlink())
    files=list(download.iterdir());require(len(files)==1)
    source=files[0];require(source.is_file() and not source.is_symlink() and source.stat().st_size<=128*1024)
    require(sha(source.read_bytes())==archive_sha)
    data=payload();expected={**data,'manifest.json':manifest(data,id_)}
    with zipfile.ZipFile(source) as z:
        rows=z.infolist()
        require(len(rows)==len(expected) and {r.filename for r in rows}==set(expected))
        for r in rows:
            raw=expected[r.filename]
            kind=stat.S_IFMT(r.external_attr>>16)
            require(kind in (0,stat.S_IFREG) and not r.is_dir() and not r.flag_bits&1
                    and r.file_size==len(raw) and z.read(r)==raw)
    require(sha(expected['manifest.json'])==manifest_sha)
    root.mkdir(mode=0o755)
    for k,v in expected.items():(root/k).write_bytes(v)
    verify(root,id_,manifest_sha)

METADATA_STAGES=frozenset(('metadata-input','metadata-shape','artifact-id','artifact-name','artifact-expired',
    'artifact-digest','artifact-size','workflow-run-shape','workflow-run-id','workflow-head','workflow-repository','workflow-head-repository'))
PUBLIC_ERRORS=frozenset(('stable-metadata-path-held','stable-metadata-response-held','stable-metadata-unavailable-held',
    'stable-metadata-http-401-held','stable-metadata-http-403-held','stable-metadata-http-404-held',
    'stable-metadata-http-429-held','stable-metadata-http-5xx-held','stable-metadata-http-other-held','stable-metadata-json-held',
    'candidate-public-metadata-size-held','candidate-public-metadata-redirect-held'))
class MetadataHeld(ValueError):pass
def metadata_need(ok,stage):
    if not ok:raise MetadataHeld(stage)
def metadata_error(error):
    # Never reflect an unrecognized exception message, even on a synthetic job.
    if isinstance(error,MetadataHeld) and str(error) in METADATA_STAGES:
        return 'synthetic-custody-held:'+str(error)
    from private_drive_source_reader import Held
    if isinstance(error,Held) and str(error) in PUBLIC_ERRORS:
        return 'synthetic-custody-held:'+str(error)
    return 'synthetic-custody-held:metadata-unclassified'

def verify_artifact_metadata(data,id_,artifact_id,archive_sha):
    metadata_need(type(artifact_id) is str and re.fullmatch('[1-9][0-9]*',artifact_id) and
        type(archive_sha) is str and re.fullmatch('[a-f0-9]{64}',archive_sha),'metadata-input')
    metadata_need(type(data) is dict,'metadata-shape')
    metadata_need(type(data.get('id')) is int and data['id']==int(artifact_id),'artifact-id')
    metadata_need(data.get('name')=='stable-reader-synthetic-'+id_['run']+'-'+id_['attempt'],'artifact-name')
    metadata_need(data.get('expired') is False,'artifact-expired')
    metadata_need(data.get('digest')=='sha256:'+archive_sha,'artifact-digest')
    metadata_need(type(data.get('size_in_bytes')) is int and 0<data['size_in_bytes']<=128*1024,'artifact-size')
    wr=data.get('workflow_run')
    metadata_need(type(wr) is dict,'workflow-run-shape')
    metadata_need(type(wr.get('id')) is int and wr['id']==int(id_['run']),'workflow-run-id')
    metadata_need(wr.get('head_sha')==id_['head'],'workflow-head')
    metadata_need(type(wr.get('repository_id')) is int and wr['repository_id']==1509056338,'workflow-repository')
    metadata_need(type(wr.get('head_repository_id')) is int and wr['head_repository_id']==1509056338,'workflow-head-repository')

def main():
    require(len(sys.argv) in (3,4,6));op,path=sys.argv[1:3]
    id_=identity(os.environ.get('GITHUB_RUN_ID'),os.environ.get('GITHUB_RUN_ATTEMPT'),os.environ.get('GITHUB_SHA'))
    if op=='metadata' and len(sys.argv)==4:
        from stable_reader_metadata import public_metadata, FIXTURE_REPOSITORY
        try:verify_artifact_metadata(public_metadata(FIXTURE_REPOSITORY,'actions/artifacts/'+path),id_,path,sys.argv[3])
        except Exception as e:sys.exit(metadata_error(e))
    elif op=='build' and len(sys.argv)==3:print(build(Path(path),id_))
    elif op=='verify' and len(sys.argv)==4:verify(Path(path),id_,sys.argv[3])
    elif op=='unpack' and len(sys.argv)==6:unpack(Path(path),Path(sys.argv[3]),id_,sys.argv[4],sys.argv[5])
    else:require(False)
if __name__=='__main__':
    try:main()
    except Exception:sys.exit('synthetic-custody-held')
