"""Official public metadata + separately materialized public byte handoff.

GitHub's archive download endpoint requires Actions:read authorization.
No token, archive URL/redirect, arbitrary repository or alternative access
is accepted here. A normal existing artifact-transfer service materializes
the exact immutable archive outside the reader; this module proves it.
"""
from private_drive_source_reader import need
from private_drive_candidate_pin import hex40,PRODUCT_REPO
from stable_reader_contract import FIXTURE_REPOSITORY
from stable_reader_metadata import public_metadata,resolve_evidence,unique_rows,one,positive
from stable_reader_product_data import (
    PublicBuilderTrust,BUILDER_REF,BUILDER_WORKFLOW,BUILDER_JOB,
    verify_builder_artifact,verify_public_candidate_capsule,
)

def latest_builder_query(builder_trust):
    need(type(builder_trust) is PublicBuilderTrust and hex40(builder_trust.immutable_sha),'public-handoff-builder-trust-held')
    return ('actions/workflows/'+BUILDER_WORKFLOW.rsplit('/',1)[-1]+'/runs?event=workflow_dispatch&branch='+
            BUILDER_REF+'&head_sha='+builder_trust.immutable_sha+'&per_page=1')

def latest_builder(get,builder_trust):
    # Only the current dedicated immutable builder run: no selecting an older
    # successful result, no scanning every historical candidate or rerunning.
    raw=get(FIXTURE_REPOSITORY,latest_builder_query(builder_trust))
    need(type(raw) is dict and type(raw.get('total_count')) is int and raw['total_count']>0 and
         type(raw.get('workflow_runs')) is list and len(raw['workflow_runs'])==1 and
         type(raw['workflow_runs'][0]) is dict,'public-handoff-builder-latest-held')
    return raw['workflow_runs'][0]

def resolve_handoff_evidence(trust,identity,builder_trust,*,get=public_metadata):
    plan,pin,manifest,product=resolve_evidence(trust,identity,get)
    run=latest_builder(get,builder_trust)
    rid=positive(run.get('id'));attempt=positive(run.get('run_attempt'))
    explicit_run=get(FIXTURE_REPOSITORY,f'actions/runs/{rid}')
    # Compare only custody fields; no mutable display text or timestamps.
    run_fields=('id','run_attempt','head_sha','head_branch','path','name','event',
                'status','conclusion','repository','head_repository')
    need(type(explicit_run) is dict and all(explicit_run.get(k)==run.get(k) for k in run_fields),'public-handoff-builder-run-held')
    job=one(unique_rows(get(FIXTURE_REPOSITORY,f'actions/runs/{rid}/attempts/{attempt}/jobs?per_page=100'),'jobs','total_count'),BUILDER_JOB)
    name=f'public-product-data-{rid}-{attempt}-{plan["manifestRevision"]}-{plan["manifestSHA"]}'
    artifacts=unique_rows(get(FIXTURE_REPOSITORY,f'actions/runs/{rid}/artifacts?per_page=100'),'artifacts','total_count')
    chosen=one(artifacts,name)
    artifact=get(FIXTURE_REPOSITORY,f'actions/artifacts/{positive(chosen.get("id"))}')
    fields=('id','name','expired','digest','size_in_bytes','workflow_run')
    need(type(artifact) is dict and all(artifact.get(k)==chosen.get(k) for k in fields),'public-handoff-artifact-list-held')
    sha=verify_builder_artifact(builder_trust,run,job,artifact,
        manifest_revision=plan['manifestRevision'],manifest_sha=plan['manifestSHA'])
    again=latest_builder(get,builder_trust)
    need(all(again.get(k)==run.get(k) for k in run_fields) and
         get(FIXTURE_REPOSITORY,'git/ref/heads/main')==manifest['main_ref'] and
         get(PRODUCT_REPO,f"actions/runs/{pin['runId']}")==product['run'] and
         (pin['event']!='pull_request' or get(PRODUCT_REPO,f"pulls/{pin['prNumber']}")==product['pr']),
         'public-handoff-current-held')
    descriptor={'schema':'public-product-artifact-transfer-v1','repository':FIXTURE_REPOSITORY,
        'readerSHA':plan['readerSHA'],'builderSHA':builder_trust.immutable_sha,
        'manifestRevision':plan['manifestRevision'],'manifestSHA':plan['manifestSHA'],
        'productHead':plan['productHead'],'productTree':plan['productTree'],
        'runId':rid,'attempt':attempt,'jobId':job['id'],'artifactId':artifact['id'],
        'archiveSHA':sha,'archiveBytes':artifact['size_in_bytes'],
        'credentialAccess':False,'activationAllowed':False}
    return descriptor,manifest,product,run,job,artifact

def prepare_public_artifact_transfer(trust,identity,builder_trust,*,get=public_metadata):
    """Metadata descriptor only, for the separate authorized transfer service."""
    descriptor,*_=resolve_handoff_evidence(trust,identity,builder_trust,get=get)
    return descriptor

def consume_materialized_public_artifact(archive,descriptor,*,trust,identity,builder_trust,get=public_metadata):
    """On reader side only: validate exact local public data, no fetch/execute."""
    before,manifest,product,run,job,artifact=resolve_handoff_evidence(trust,identity,builder_trust,get=get)
    need(type(descriptor) is dict and descriptor==before,'public-handoff-descriptor-held')
    proof=verify_public_candidate_capsule(archive,trust=trust,identity=identity,manifest=manifest,product=product,
        builder_trust=builder_trust,builder_run=run,builder_job=job,artifact=artifact)
    after,*_=resolve_handoff_evidence(trust,identity,builder_trust,get=get)
    need(after==before,'public-handoff-current-held')
    return {**proof,'independentMetadataRechecked':True,'readerExecutesCandidate':False}
