"""Data-only public product capsule prototype. No auth, network, extract or execute.

The immutable reader still needs separately approved and actually proven
isolation before any restricted source access; these receipts cannot grant it.
"""
from dataclasses import dataclass
import hashlib
import json
import os
import stat
import zipfile
from pathlib import Path
from private_drive_source_reader import Held, need
from private_drive_candidate_pin import validate_pin, hex40, HEX64
from stable_reader_contract import (
    FIXTURE_REPOSITORY, FIXTURE_ID, exact_repo, source_read_plan,
    verify_protected_manifest,
)

# Proposed dedicated credential-free builder identity, not an active workflow.
BUILDER_REF='stable-reader-builder-v1'
BUILDER_WORKFLOW='.github/workflows/stable-reader-public-product.yml'
BUILDER_NAME='Stable reader public product data'
BUILDER_JOB='Independent exact public product rebuild'
FULL='維修手冊_離線翻譯.html'
DIST_NAMES=(FULL,'ci-no-model-test-fixture.html','sop-contextual-session-v1.mjs')
PINNED_MEMBERS=('SHA256SUMS',*DIST_NAMES,'font.deb','candidate-plan.json')
MAX_MEMBER={FULL:180*1024*1024,'ci-no-model-test-fixture.html':16*1024*1024,
            'sop-contextual-session-v1.mjs':1024*1024,'SHA256SUMS':4096,
            'font.deb':80*1024*1024,'candidate-plan.json':16384}
MAX_CAPSULE=250*1024*1024

@dataclass(frozen=True)
class PublicBuilderTrust:
    """Separately reviewed public builder code SHA, never candidate input."""
    immutable_sha:str

def canonical(value):
    return (json.dumps(value,sort_keys=True,separators=(',',':'),ensure_ascii=False)+'\n').encode()

def hash_bytes(value):return hashlib.sha256(value).hexdigest()

def exact_int(value,expected):
    return type(value) is int and value==expected

def positive(value):return type(value) is int and value>0

def verify_builder_artifact(trust,run,job,artifact,*,manifest_revision,manifest_sha):
    """Checks authoritative public metadata, not claims inside the ZIP."""
    need(type(trust) is PublicBuilderTrust and hex40(trust.immutable_sha) and
         hex40(manifest_revision) and HEX64.fullmatch(manifest_sha),'public-capsule-builder-trust-held')
    need(type(run) is dict and positive(run.get('id')) and positive(run.get('run_attempt')) and
         run.get('head_sha')==trust.immutable_sha and run.get('head_branch')==BUILDER_REF and
         run.get('path')==BUILDER_WORKFLOW and run.get('name')==BUILDER_NAME and
         run.get('event')=='workflow_dispatch' and run.get('status')=='completed' and
         run.get('conclusion')=='success' and exact_repo(run.get('repository'),FIXTURE_ID) and
         exact_repo(run.get('head_repository'),FIXTURE_ID),'public-capsule-builder-run-held')
    need(type(job) is dict and positive(job.get('id')) and job.get('name')==BUILDER_JOB and
         job.get('head_sha')==trust.immutable_sha and exact_int(job.get('run_id'),run['id']) and
         exact_int(job.get('run_attempt'),run['run_attempt']) and job.get('status')=='completed' and
         job.get('conclusion')=='success','public-capsule-builder-job-held')
    name=f'public-product-data-{run["id"]}-{run["run_attempt"]}-{manifest_revision}-{manifest_sha}'
    need(type(artifact) is dict and positive(artifact.get('id')) and artifact.get('name')==name and
         artifact.get('expired') is False and positive(artifact.get('size_in_bytes')) and
         artifact['size_in_bytes']<=MAX_CAPSULE and type(artifact.get('digest')) is str and
         artifact['digest'].startswith('sha256:') and HEX64.fullmatch(artifact['digest'][7:]),
         'public-capsule-artifact-held')
    wr=artifact.get('workflow_run')
    need(type(wr) is dict and exact_int(wr.get('id'),run['id']) and wr.get('head_sha')==trust.immutable_sha and
         exact_int(wr.get('repository_id'),FIXTURE_ID) and exact_int(wr.get('head_repository_id'),FIXTURE_ID),
         'public-capsule-artifact-run-held')
    return artifact['digest'][7:]

def manifest_hashes(raw,pin):
    need(type(raw) is bytes and 0<len(raw)<=MAX_MEMBER['SHA256SUMS'] and
         hash_bytes(raw)==pin['distributionManifestSHA'],'public-capsule-manifest-held')
    try:
        rows=raw.decode('utf-8').splitlines()
        result={}
        for row in rows:
            sha,name=row.split('  ',1)
            need(HEX64.fullmatch(sha) and name in DIST_NAMES and name not in result,'public-capsule-manifest-members-held')
            result[name]=sha
        need(set(result)==set(DIST_NAMES) and result[FULL]==pin['fullHTMLSHA'],'public-capsule-manifest-members-held')
        return result
    except Held:raise
    except Exception:raise Held('public-capsule-manifest-members-held') from None

def stream_sha(source,size,limit):
    need(type(size) is int and 0<size<=limit,'public-capsule-size-held')
    h=hashlib.sha256();total=0
    while True:
        chunk=source.read(min(1024*1024,size+1-total))
        if not chunk:break
        total+=len(chunk)
        need(total<=size,'public-capsule-size-held');h.update(chunk)
    need(total==size,'public-capsule-size-held')
    return h.hexdigest()

def open_regular(path,limit):
    fd=os.open(path,os.O_RDONLY|os.O_NOFOLLOW|os.O_NONBLOCK)
    try:
        info=os.fstat(fd)
        need(stat.S_ISREG(info.st_mode) and info.st_nlink==1 and 0<info.st_size<=limit,'public-capsule-file-held')
        return os.fdopen(fd,'rb'),info.st_size
    except BaseException:
        os.close(fd);raise

def package_receipt(archive,plan,pin,expected_archive_sha,expected_archive_size):
    """Verify archive bytes and closed ZIP contents; never return payload paths."""
    validate_pin(pin)
    f,size=open_regular(Path(archive),MAX_CAPSULE)
    with f:
        need(size==expected_archive_size and stream_sha(f,size,MAX_CAPSULE)==expected_archive_sha,'public-capsule-archive-held')
        f.seek(0)
        try:
            with zipfile.ZipFile(f) as z:
                rows=z.infolist()
                need(len(rows)==len(PINNED_MEMBERS) and {r.filename for r in rows}==set(PINNED_MEMBERS),'public-capsule-member-set-held')
                need(sum(r.file_size for r in rows)<=MAX_CAPSULE,'public-capsule-size-held')
                for row in rows:
                    need(stat.S_IFMT(row.external_attr>>16) in (0,stat.S_IFREG) and not row.is_dir() and
                         not row.flag_bits&1 and row.compress_type in (zipfile.ZIP_STORED,zipfile.ZIP_DEFLATED) and
                         0<row.file_size<=MAX_MEMBER[row.filename],'public-capsule-member-held')
                sums=z.read('SHA256SUMS');expected=manifest_hashes(sums,pin)
                exact_plan=canonical(plan)
                need(len(exact_plan)<=MAX_MEMBER['candidate-plan.json'] and z.read('candidate-plan.json')==exact_plan,'public-capsule-plan-held')
                expected.update({'SHA256SUMS':pin['distributionManifestSHA'],'font.deb':pin['fontPackageSHA'],
                                 'candidate-plan.json':hash_bytes(exact_plan)})
                members={}
                for row in rows:
                    with z.open(row) as file:
                        digest=stream_sha(file,row.file_size,MAX_MEMBER[row.filename])
                    need(digest==expected[row.filename],'public-capsule-member-digest-held')
                    members[row.filename]={'sha256':digest,'bytes':row.file_size}
            # A second same open file identity/digest after all reads prevents
            # substituting an archive during the sequence of ZIP observations.
            info=os.fstat(f.fileno());f.seek(0)
            need(info.st_size==size and stream_sha(f,size,MAX_CAPSULE)==expected_archive_sha,'public-capsule-archive-held')
        except Held:raise
        except Exception:raise Held('public-capsule-zip-held') from None
    return members

def verify_public_candidate_capsule(archive,*,trust,identity,manifest,product,builder_trust,builder_run,builder_job,artifact):
    # Recreate the plan from trusted current immutable reader and reviewed
    # manifest/product metadata. A ZIP-supplied receipt is never authority.
    plan=source_read_plan(trust=trust,identity=identity,manifest=manifest,product=product)
    pin=verify_protected_manifest(trust,**manifest)
    sha=verify_builder_artifact(builder_trust,builder_run,builder_job,artifact,
        manifest_revision=plan['manifestRevision'],manifest_sha=plan['manifestSHA'])
    members=package_receipt(archive,plan,pin,sha,artifact['size_in_bytes'])
    return {'schema':'public-product-data-capsule-proof-v1','readerSHA':plan['readerSHA'],
            'manifestRevision':plan['manifestRevision'],'manifestSHA':plan['manifestSHA'],
            'productHead':plan['productHead'],'productTree':plan['productTree'],
            'productRun':plan['productRun'],'productAttempt':plan['productAttempt'],
            'builderSHA':builder_trust.immutable_sha,'builderRun':builder_run['id'],
            'builderAttempt':builder_run['run_attempt'],'builderJob':builder_job['id'],
            'artifactId':artifact['id'],'archiveSHA':sha,'members':members,
            'exactPublicBytesVerified':True,'activationAllowed':False,
            'credentialAccess':False,'requiresActualIsolationAndRebuild':True}

def stage_public_candidate_data(runner,plan,pin):
    """Stage only reviewed public producer bytes for a future upload step.

    Invoked after the existing independently verified credential-free build.
    Production reader never invokes this code or the builder.
    """
    validate_pin(pin)
    need(plan.get('activationAllowed') is False and plan.get('credentialAccess') is False and
         plan.get('productHead')==pin['commit'] and plan.get('productTree')==pin['tree'] and
         plan.get('productCheckout')==pin['checkoutCommit'] and plan.get('fullHTMLSHA')==pin['fullHTMLSHA'] and
         plan.get('distributionManifestSHA')==pin['distributionManifestSHA'] and plan.get('fontPackageSHA')==pin['fontPackageSHA'],
         'public-capsule-plan-held')
    from private_drive_candidate_lane import PRODUCER
    base=Path(runner)/PRODUCER;dist=base/'product'/'dist';font=base/'font'
    for path in (base,base/'product',dist,font):
        need(stat.S_ISDIR(path.lstat().st_mode),'public-capsule-file-held')
    source,size=open_regular(dist/'SHA256SUMS',MAX_MEMBER['SHA256SUMS'])
    with source:sums=source.read(size+1)
    expected=manifest_hashes(sums,pin)
    expected.update({'SHA256SUMS':pin['distributionManifestSHA'],'font.deb':pin['fontPackageSHA']})
    dest=Path(runner)/'stable-public-product-data'
    dest.mkdir(mode=0o700) # refuses existing path; never overwrites
    created=[]
    try:
        for name,digest in expected.items():
            path=(font if name=='font.deb' else dist)/name
            file,size=open_regular(path,MAX_MEMBER[name])
            target=dest/name
            with file:
                h=hashlib.sha256();total=0
                fd=os.open(target,os.O_CREAT|os.O_EXCL|os.O_WRONLY|os.O_NOFOLLOW,0o600)
                created.append(target)
                with os.fdopen(fd,'wb') as out:
                    while True:
                        part=file.read(1024*1024)
                        if not part:break
                        total+=len(part);need(total<=size,'public-capsule-size-held')
                        h.update(part);out.write(part)
                    need(total==size and h.hexdigest()==digest,'public-capsule-member-digest-held')
                    out.flush();os.fsync(out.fileno())
        raw=canonical(plan);need(0<len(raw)<=MAX_MEMBER['candidate-plan.json'],'public-capsule-plan-held')
        target=dest/'candidate-plan.json';fd=os.open(target,os.O_CREAT|os.O_EXCL|os.O_WRONLY|os.O_NOFOLLOW,0o600)
        created.append(target)
        with os.fdopen(fd,'wb') as out:
            out.write(raw);out.flush();os.fsync(out.fileno())
        need(set(x.name for x in dest.iterdir())==set(PINNED_MEMBERS),'public-capsule-member-set-held')
        return dest
    except BaseException:
        for path in created:path.unlink()
        dest.rmdir()
        raise
