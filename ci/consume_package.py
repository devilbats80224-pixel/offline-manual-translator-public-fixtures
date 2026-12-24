"""Exact private diagnostic package consumer. Calls only same-repo read-only
GitHub metadata/artifact routes when invoked with pinned actual producer IDs.
No writes to GitHub, no private fixture or owner bank transport.
"""
import hashlib,io,json,os,re,selectors,stat,subprocess,time,zipfile
from pathlib import Path
from package_reuse import REPO,REPO_ID,NAMES,MAX_ZIP,need,sha,verify_pins,verify_meta,verify_zip,verification_receipt,strict_json,canon

def checked_extract(p,run,job,artifact,z,dest):
    """Fresh caller-owned dist directory only, no archive-path extraction."""
    status=verify_meta(p,run,job,artifact);verified=verify_zip(p,z)
    dest=Path(dest);need(dest.name=='dist' and dest.parent.is_dir() and not dest.parent.is_symlink() and not dest.exists(),'consumer-exclusive-dist')
    parent_flags=os.O_RDONLY|os.O_DIRECTORY|os.O_NOFOLLOW|os.O_CLOEXEC
    fingerprint=lambda st:(st.st_dev,st.st_ino,st.st_mode,st.st_nlink,st.st_size,st.st_mtime_ns,st.st_ctime_ns)
    parent_st=dest.parent.lstat();need(stat.S_ISDIR(parent_st.st_mode),'consumer-parent-type')
    parent=os.open(dest.parent,parent_flags)
    try:
        need(fingerprint(os.fstat(parent))==fingerprint(parent_st),'consumer-parent-identity')
        os.mkdir('dist',mode=0o700,dir_fd=parent)
        fd=os.open('dist',parent_flags,dir_fd=parent)
        try:
            ds=os.fstat(fd);need(fingerprint(ds)==fingerprint(os.stat('dist',dir_fd=parent,follow_symlinks=False)),'consumer-dist-identity')
            names=(*NAMES,'SHA256SUMS')
            with zipfile.ZipFile(io.BytesIO(z)) as archive:
                for name in names:
                    i=archive.getinfo('dist/'+name)
                    out=os.open(name,os.O_WRONLY|os.O_CREAT|os.O_EXCL|os.O_NOFOLLOW|os.O_CLOEXEC|os.O_NONBLOCK,0o600,dir_fd=fd)
                    try:
                        n=0;dig=hashlib.sha256()
                        with archive.open(i) as source:
                            for chunk in iter(lambda:source.read(1024*1024),b''):
                                n+=len(chunk);need(n<=i.file_size,'consumer-copy-cap');dig.update(chunk)
                                view=memoryview(chunk)
                                while view:
                                    w=os.write(out,view);need(w>0,'consumer-write');view=view[w:]
                        st=os.fstat(out);need(stat.S_ISREG(st.st_mode) and st.st_nlink==1 and st.st_size==n==i.file_size,'consumer-copy-size')
                        if name in NAMES:need(dig.hexdigest()==next(r['sha256'] for r in verified['files'] if r['name']==name),'consumer-copy-sha')
                    finally:os.close(out)
            need(set(os.listdir(fd))==set(names),'consumer-dist-allowlist')
            # Read the exact same extracted directory descriptor; never
            # validate a same-content replacement pathname after closing it.
            def reread(name,limit,collect=False):
                before=os.stat(name,dir_fd=fd,follow_symlinks=False)
                need(stat.S_ISREG(before.st_mode) and before.st_nlink==1 and 0<before.st_size<=limit,'consumer-readback-file')
                with os.fdopen(os.open(name,os.O_RDONLY|os.O_NOFOLLOW|os.O_CLOEXEC|os.O_NONBLOCK,dir_fd=fd),'rb') as f:
                    identity=fingerprint(os.fstat(f.fileno()));need(identity==fingerprint(before),'consumer-readback-identity')
                    n=0;dig=hashlib.sha256();parts=[]
                    for chunk in iter(lambda:f.read(1024*1024),b''):
                        n+=len(chunk);need(n<=before.st_size,'consumer-readback-cap');dig.update(chunk)
                        if collect:parts.append(chunk)
                    need(n==before.st_size and fingerprint(os.fstat(f.fileno()))==identity and fingerprint(os.stat(name,dir_fd=fd,follow_symlinks=False))==identity,'consumer-readback-drift')
                    return n,dig.hexdigest(),b''.join(parts) if collect else None
            rows=[];manifest=[]
            for name in NAMES:
                n,digest,_=reread(name,MAX_ZIP);rows.append({'name':name,'bytes':n,'sha256':digest});manifest.append(digest+'  '+name+'\n')
            _,_,actual_manifest=reread('SHA256SUMS',1024,True)
            need(actual_manifest==''.join(manifest).encode(),'consumer-post-copy-manifest')
            actual=canon({'schema':1,'identity':verification_receipt(p),'files':rows})
            need(sha(actual)==p['receiptSHA'],'consumer-post-copy-receipt')
            ds2=os.fstat(fd);need((ds2.st_dev,ds2.st_ino)==(ds.st_dev,ds.st_ino) and fingerprint(ds2)==fingerprint(os.stat('dist',dir_fd=parent,follow_symlinks=False)),'consumer-dist-drift')
            parent_final=os.fstat(parent);need((parent_final.st_dev,parent_final.st_ino)==(parent_st.st_dev,parent_st.st_ino) and fingerprint(parent_final)==fingerprint(dest.parent.lstat()),'consumer-parent-drift')
        finally:os.close(fd)
    finally:os.close(parent)
    return {**status,**verified,'postCopyReceiptSHA':sha(actual),'diagnosticOnly':True}

def command_bytes(args,cap,seconds):
    process=subprocess.Popen(args,stdout=subprocess.PIPE,stderr=subprocess.DEVNULL)
    data=bytearray();deadline=time.monotonic()+seconds;selector=selectors.DefaultSelector()
    try:
        selector.register(process.stdout,selectors.EVENT_READ)
        while True:
            remain=deadline-time.monotonic();need(remain>0,'bounded-command-deadline')
            ready=selector.select(remain);need(bool(ready),'bounded-command-deadline')
            chunk=os.read(process.stdout.fileno(),min(1024*1024,cap+1-len(data)))
            if not chunk:break
            data.extend(chunk);need(len(data)<=cap,'bounded-command-output-cap')
        need(process.wait(timeout=max(.001,deadline-time.monotonic()))==0,'bounded-command-status')
        return bytes(data)
    finally:
        selector.close()
        if process.poll() is None:process.kill();process.wait()
        process.stdout.close()

def metadata(route):
    return strict_json(command_bytes(['gh','api',route],2*1024*1024,30))

def download_zip(p):
    data=command_bytes(['gh','api',f'repos/{REPO}/actions/artifacts/{p["producerArtifactId"]}/zip'],p['zipBytes'],120)
    need(len(data)==p['zipBytes'],'artifact-download-size');return data

def consume(p,dest):
    verify_pins(p)
    need(os.environ.get('GITHUB_REPOSITORY')==REPO and os.environ.get('PRIVATE_REPO')=='true' and os.environ.get('PRIVATE_REPO_ID')==str(REPO_ID),'consumer-owner')
    # Current repo and the separately pinned successful build identity are
    # independently retrieved; no new cross-repo token or outgoing write.
    repo=metadata(f'repos/{REPO}')
    need(repo.get('id')==REPO_ID and repo.get('full_name')==REPO and repo.get('private') is True,'consumer-live-owner')
    run=metadata(f'repos/{REPO}/actions/runs/{p["producerRun"]}')
    job=metadata(f'repos/{REPO}/actions/jobs/{p["producerJobId"]}')
    artifact=metadata(f'repos/{REPO}/actions/artifacts/{p["producerArtifactId"]}')
    verify_meta(p,run,job,artifact)
    return checked_extract(p,run,job,artifact,download_zip(p),dest)
