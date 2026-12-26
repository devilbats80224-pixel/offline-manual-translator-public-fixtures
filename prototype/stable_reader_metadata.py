"""Fixed public metadata adapter and credential-free build entry; not live auth."""
import base64
import json
import os
import re
import urllib.request
import urllib.error
from pathlib import Path
from stable_reader_contract import (FIXTURE_REPOSITORY, PIN_PATH, GUARD_PATH,
    PRODUCT_REPO, UNIT_NAME, FIXTURE_GUARD_NAME, hex40, source_read_plan,
    verify_protected_manifest, verify_reader_identity)
from private_drive_source_reader import Held, need
from private_drive_candidate_lane import NoRedirect, bounded_metadata, prepare
from private_drive_candidate_pin import validate_pin

# Public metadata only: no bearer, no arbitrary repository, URL or redirects.
PATH = re.compile(r'(?:git/ref/heads/main|contents/scripts/(?:private_drive_candidate_pin\.json|verify_fixtures\.py)\?ref=[a-f0-9]{40}|actions/workflows/verify-fixtures\.yml/runs\?event=push&branch=main&head_sha=[a-f0-9]{40}&per_page=100|actions/runs/[1-9][0-9]*/attempts/[1-9][0-9]*/jobs\?per_page=100|actions/(?:runs|jobs|artifacts)/[1-9][0-9]*|git/commits/[a-f0-9]{40}|pulls/[1-9][0-9]*)')

BUILDER_METADATA_PATH = re.compile(r'(?:actions/workflows/stable-reader-public-product\.yml/runs\?event=workflow_dispatch&branch=stable-reader-builder-v1&head_sha=[a-f0-9]{40}&per_page=1|actions/runs/[1-9][0-9]*/artifacts\?per_page=100)')

def public_metadata(repo,path):
    need(repo in (FIXTURE_REPOSITORY,PRODUCT_REPO) and type(path) is str and
         (PATH.fullmatch(path) or repo==FIXTURE_REPOSITORY and BUILDER_METADATA_PATH.fullmatch(path)),
         'stable-metadata-path-held')
    url='https://api.github.com/repos/'+repo+'/'+path
    req=urllib.request.Request(url,headers={'Accept':'application/vnd.github+json','User-Agent':'stable-reader-public-metadata'})
    try:
        opener=urllib.request.build_opener(urllib.request.ProxyHandler({}),NoRedirect())
        with opener.open(req,timeout=20) as response:
            need(response.status==200 and response.geturl()==url,'stable-metadata-response-held')
            return bounded_metadata(response)
    except Held:raise
    except urllib.error.HTTPError as e:
        # Fixed status categories only; no message, response body, URL or retry.
        reason={401:'http-401',403:'http-403',404:'http-404',429:'http-429'}.get(e.code,'http-5xx' if 500<=e.code<=599 else 'http-other')
        raise Held('stable-metadata-'+reason+'-held') from None
    except (json.JSONDecodeError,UnicodeDecodeError):raise Held('stable-metadata-json-held') from None
    except Exception:raise Held('stable-metadata-unavailable-held') from None

def positive(v):
    need(type(v) is int and v>0,'stable-metadata-id-held')
    return v

def unique_rows(result,key,count_key):
    need(type(result) is dict and type(result.get(key)) is list and
         type(result.get(count_key)) is int and result[count_key]==len(result[key])<=100,
         'stable-metadata-pagination-held')
    rows=result[key]
    ids=[positive(r.get('id')) for r in rows if type(r) is dict]
    need(len(ids)==len(rows)==len(set(ids)),'stable-metadata-duplicate-held')
    return rows

def one(rows,name):
    matches=[r for r in rows if r.get('name')==name]
    need(len(matches)==1,'stable-metadata-job-held')
    return matches[0]

def blob(get,revision,path,limit):
    data=get(FIXTURE_REPOSITORY,f'contents/{path}?ref={revision}')
    need(type(data) is dict and data.get('path')==path and data.get('type')=='file' and
         data.get('encoding')=='base64' and type(data.get('size')) is int and 0<data['size']<=limit
         and type(data.get('content')) is str,'stable-metadata-blob-held')
    try:raw=base64.b64decode(data['content'].replace('\n',''),validate=True)
    except Exception:raise Held('stable-metadata-blob-held') from None
    need(len(raw)==data['size'],'stable-metadata-blob-held')
    return raw

def resolve_evidence(trust,identity,get=public_metadata):
    """Fetch exact current protected manifest and public producer metadata."""
    verify_reader_identity(trust,identity)
    main=get(FIXTURE_REPOSITORY,'git/ref/heads/main')
    revision=main.get('object',{}).get('sha') if type(main) is dict else None
    need(hex40(revision),'stable-metadata-main-held')
    runs=unique_rows(get(FIXTURE_REPOSITORY,'actions/workflows/verify-fixtures.yml/runs?event=push&branch=main&head_sha='+revision+'&per_page=100'),'workflow_runs','total_count')
    # Reject ambiguity, rather than selecting an earlier successful attempt.
    need(len(runs)==1,'stable-metadata-fixture-run-held')
    fr=runs[0];fid=positive(fr.get('id'));attempt=positive(fr.get('run_attempt'))
    fj=one(unique_rows(get(FIXTURE_REPOSITORY,f'actions/runs/{fid}/attempts/{attempt}/jobs?per_page=100'),'jobs','total_count'),FIXTURE_GUARD_NAME)
    manifest=dict(main_ref=main,revision=revision,pin_blob=blob(get,revision,PIN_PATH,16384),
        guard_blob=blob(get,revision,GUARD_PATH,512*1024),fixture_run=fr,fixture_job=fj)
    pin=verify_protected_manifest(trust,**manifest)
    def p(path):return get(PRODUCT_REPO,path)
    rid=pin['runId'];a=pin['runAttempt']
    jobs=unique_rows(p(f'actions/runs/{rid}/attempts/{a}/jobs?per_page=100'),'jobs','total_count')
    product=dict(run=p(f'actions/runs/{rid}'),build=p(f'actions/jobs/{pin["buildJobId"]}'),
        font=p(f'actions/jobs/{pin["fontJobId"]}'),unit=one(jobs,UNIT_NAME),
        artifact=p(f'actions/artifacts/{pin["artifactId"]}'),font_artifact=p(f'actions/artifacts/{pin["fontArtifactId"]}'),
        checkout=p(f'git/commits/{pin["checkoutCommit"]}'),pr=p(f'pulls/{pin["prNumber"]}') if pin['event']=='pull_request' else None)
    fields=('id','name','head_sha','run_id','run_attempt','status','conclusion')
    need(all(any(all(r.get(f)==product[k].get(f) for f in fields) for r in jobs)
             for k in ('build','font')),'stable-metadata-producer-list-held')
    plan=source_read_plan(trust=trust,identity=identity,manifest=manifest,product=product)
    need(get(FIXTURE_REPOSITORY,'git/ref/heads/main')==main and p(f'actions/runs/{rid}')==product['run'] and
         (pin['event']!='pull_request' or p(f'pulls/{pin["prNumber"]}')==product['pr']),
         'stable-metadata-current-held')
    return plan,pin,manifest,product

def resolve(trust,identity,get=public_metadata):
    plan,pin,_,_=resolve_evidence(trust,identity,get)
    return plan,pin

def credential_free_build(trust,identity,runner,*,get=public_metadata):
    """Invoke the existing exact package rebuild ONLY on a no-OIDC builder."""
    # Environment guard supplements (never substitutes for) separate job permissions.
    forbidden=('ACTIONS_ID_TOKEN_REQUEST_URL','ACTIONS_ID_TOKEN_REQUEST_TOKEN','PRIVATE_DRIVE_ACCESS_TOKEN',
        'PRIVATE_DRIVE_FOLDER_ID','GOOGLE_APPLICATION_CREDENTIALS','GOOGLE_GHA_CREDS_PATH')
    need(not any(k in os.environ for k in forbidden),'stable-build-credential-held')
    plan,pin=resolve(trust,identity,get)
    prepare(pin,Path(runner))
    final,final_pin=resolve(trust,identity,get)
    need(final==plan and final_pin==pin,'stable-build-current-held')
    # Stage public data only; this never creates or uses a reader credential.
    from stable_reader_product_data import stage_public_candidate_data
    stage_public_candidate_data(Path(runner),plan,pin)
    after,after_pin=resolve(trust,identity,get)
    need(after==plan and after_pin==pin,'stable-build-current-held')
    return {'plan':plan,'existingIndependentRebuildPassed':True,'publicDataCapsuleStaged':True,
            'credentialAccess':False,'activationAllowed':False,'requiresActualIsolationAndRebuild':True}
