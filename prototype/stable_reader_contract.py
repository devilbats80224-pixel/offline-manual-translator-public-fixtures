"""Pure proposed stable-reader contract; deliberately NOT an auth or API client.

Inputs must ultimately come from the immutable trusted workflow's fixed HTTPS
metadata reader, never workflow-dispatch-supplied paths or credentials. This
prototype does not authorize source reads or execute candidate code.
"""
from dataclasses import dataclass
import hashlib
import json
import re
from private_drive_candidate_pin import (
    validate_pin, verify_artifact_metadata, verify_checkout_relation,
    PRODUCT_REPO, PRODUCT_REPO_ID, PRODUCT_OWNER_ID, hex40, HEX64,
)
from private_drive_source_reader import Held, need

FIXTURE_REPOSITORY='devilbats80224-pixel/offline-manual-translator-public-fixtures'
FIXTURE_ID=1509056338
FIXTURE_OWNER_ID=PRODUCT_OWNER_ID
UNIT_NAME='Authenticated Ubuntu CJK font and unit regressions'
FIXTURE_GUARD_NAME='Verify exact 51 source identities, bytes and pages'
FIXTURE_WORKFLOW_NAME='Verify immutable public fixture corpus'
# Future explicitly approved immutable trust anchor, never a product SHA.
READER_REF='refs/heads/trusted-reader-v1'
READER_WORKFLOW='.github/workflows/private-drive-source-read.yml'
PIN_PATH='scripts/private_drive_candidate_pin.json'
GUARD_PATH='scripts/verify_fixtures.py'
PIN_LINE=rb"('scripts/private_drive_candidate_pin\.json':')([a-f0-9]{64})(')"

def digest(data):return hashlib.sha256(data).hexdigest()

@dataclass(frozen=True)
class ReaderTrust:
    """Values compiled into reviewed reader deployment, not dispatch inputs."""
    immutable_sha:str
    normalized_guard_sha:str

def verify_reader_identity(trust, identity):
    """Offline assertion check; actual provider must independently enforce it."""
    need(type(trust) is ReaderTrust and hex40(trust.immutable_sha) and
         HEX64.fullmatch(trust.normalized_guard_sha) is not None,'stable-trust-held')
    exact={'repository':FIXTURE_REPOSITORY,'repository_id':str(FIXTURE_ID),
           'repository_owner_id':str(FIXTURE_OWNER_ID),'event_name':'workflow_dispatch',
           'ref':READER_REF,'sha':trust.immutable_sha,'workflow_sha':trust.immutable_sha,
           'workflow_ref':f'{FIXTURE_REPOSITORY}/{READER_WORKFLOW}@{READER_REF}'}
    need(type(identity) is dict and all(identity.get(k)==v and type(identity.get(k)) is str for k,v in exact.items()),
         'stable-reader-identity-held')
    # No change to this anchor when product or manifest revisions change.
    return True

def exact_repo(value,repo_id):
    return (type(value) is dict and type(value.get('id')) is int and value['id']==repo_id and
            type(value.get('owner')) is dict and type(value['owner'].get('id')) is int and value['owner']['id']==FIXTURE_OWNER_ID)

def verify_protected_manifest(trust, *, main_ref, revision, pin_blob, guard_blob, fixture_run, fixture_job):
    """Validate data-only current-main pin and successful exact fixture guard."""
    need(hex40(revision) and type(main_ref) is dict and main_ref.get('ref')=='refs/heads/main' and
         type(main_ref.get('object')) is dict and main_ref['object'].get('type')=='commit' and
         main_ref['object'].get('sha')==revision,'stable-manifest-main-held')
    need(type(pin_blob) is bytes and 0<len(pin_blob)<=16384 and type(guard_blob) is bytes and
         0<len(guard_blob)<=512*1024,'stable-manifest-size-held')
    rows=list(re.finditer(PIN_LINE,guard_blob))
    need(len(rows)==1 and rows[0][2].decode()==digest(pin_blob),'stable-manifest-digest-held')
    canonical=re.sub(PIN_LINE,lambda m:m[1]+b'0'*64+m[3],guard_blob)
    need(digest(canonical)==trust.normalized_guard_sha,'stable-manifest-guard-drift-held')
    try:
        # Strict JSON shape. Duplicate keys and noncanonical alternative
        # encodings cannot be used as hidden candidate inputs.
        def pairs(entries):
            d={}
            for k,v in entries:
                if k in d:raise Held('stable-manifest-duplicate-key-held')
                d[k]=v
            return d
        pin=json.loads(pin_blob,object_pairs_hook=pairs)
        need((json.dumps(pin,separators=(',',':'),ensure_ascii=False)+'\n').encode()==pin_blob,
             'stable-manifest-canonical-held')
    except Held:raise
    except Exception:raise Held('stable-manifest-parse-held') from None
    validate_pin(pin)
    need(type(fixture_run) is dict and fixture_run.get('head_sha')==revision and
         fixture_run.get('head_branch')=='main' and fixture_run.get('event')=='push' and
         fixture_run.get('name')==FIXTURE_WORKFLOW_NAME and fixture_run.get('status')=='completed' and
         fixture_run.get('conclusion')=='success' and exact_repo(fixture_run.get('repository'),FIXTURE_ID) and
         exact_repo(fixture_run.get('head_repository'),FIXTURE_ID) and
         type(fixture_run.get('id')) is int and fixture_run['id']>0 and
         type(fixture_run.get('run_attempt')) is int and fixture_run['run_attempt']>0,
         'stable-manifest-fixture-guard-held')
    need(type(fixture_job) is dict and fixture_job.get('name')==FIXTURE_GUARD_NAME and
         fixture_job.get('head_sha')==revision and fixture_job.get('run_id')==fixture_run['id'] and
         fixture_job.get('run_attempt')==fixture_run['run_attempt'] and
         fixture_job.get('status')=='completed' and fixture_job.get('conclusion')=='success' and
         type(fixture_job.get('id')) is int and fixture_job['id']>0,'stable-manifest-fixture-job-held')
    return pin

def verify_product_prerequisites(pin, *, run, build, font, unit, artifact, font_artifact, checkout, pr):
    """Existing exact producer custody plus current unit prerequisite."""
    verify_artifact_metadata(pin,run,artifact,build,font_artifact,font)
    verify_checkout_relation(pin,run,checkout,pr)
    need(type(unit) is dict and unit.get('name')==UNIT_NAME and
         unit.get('head_sha')==pin['commit'] and unit.get('run_id')==pin['runId'] and
         unit.get('run_attempt')==pin['runAttempt'] and unit.get('status')=='completed' and
         unit.get('conclusion')=='success' and type(unit.get('id')) is int and unit['id']>0 and
         unit['id'] not in (pin['buildJobId'],pin['fontJobId']),'stable-product-unit-held')
    return True

def source_read_plan(*, trust, identity, manifest, product):
    """Returns only a public-data proof plan. Never grants credentials."""
    verify_reader_identity(trust,identity)
    pin=verify_protected_manifest(trust,**manifest)
    verify_product_prerequisites(pin,**product)
    return {'readerSHA':trust.immutable_sha,'manifestRevision':manifest['revision'],
            'manifestSHA':digest(manifest['pin_blob']),'fixtureGuardRun':manifest['fixture_run']['id'],
            'productHead':pin['commit'],'productTree':pin['tree'],'productCheckout':pin['checkoutCommit'],
            'productRun':pin['runId'],'productAttempt':pin['runAttempt'],'unitJob':product['unit']['id'],
            'productArtifactId':pin['artifactId'],'productArchiveSHA':pin['artifactArchiveSHA'],
            'fontArtifactId':pin['fontArtifactId'],'fontArchiveSHA':pin['fontArtifactArchiveSHA'],
            'distributionManifestSHA':pin['distributionManifestSHA'],'fullHTMLSHA':pin['fullHTMLSHA'],
            'fontPackageSHA':pin['fontPackageSHA'],'lockSHA':pin['lockSHA'],'assetsSHA':pin['assetsSHA'],
            'harnessSHA':pin['harnessSHA'],'fixtureManifestSHA':pin['fixtureManifestSHA'],
            'sourceSHA':pin['sourceSHA'],'sourceBytes':pin['sourceBytes'],
            'activationAllowed':False,'credentialAccess':False,'requiresActualIsolationAndRebuild':True}
