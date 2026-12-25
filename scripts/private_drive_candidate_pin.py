"""Static, source-only pin contract for the future trusted hosted candidate lane.
No dynamic product ref, network, Drive auth, browser or publishing action here.
"""
import hashlib
import json
import re
from pathlib import Path
from private_drive_source_reader import Held, need, MANIFEST_SHA, NOVELLUS_SHA, NOVELLUS_BYTES
from private_drive_runner_handoff import candidate_environment

PRODUCT_REPO = 'devilbats80224-pixel/offline-manual-translator'
PRODUCT_REPO_ID = 1492875666
PRODUCT_OWNER_ID = 260052141
BUILD_JOB_NAME = "Build pinned HTML once"
FONT_JOB_NAME = "Authenticated Ubuntu CJK font artifact"
MANIFEST = Path(__file__).resolve().with_name('private_drive_candidate_pin.json')
HEX40 = re.compile(r'^[a-f0-9]{40}$')
HEX64 = re.compile(r'^[a-f0-9]{64}$')
FIELDS = {'schema','state','repository','repositoryId','commit','tree','runId','artifactId',
          'artifactArchiveSHA','distributionManifestSHA','fullHTMLSHA','lockSHA','assetsSHA',
          'fixtureManifestSHA','harnessSHA','ownerId','runAttempt','buildJobId','fontJobId',
          'fontArtifactId','fontArtifactArchiveSHA','fontPackageSHA','sourceSHA','sourceBytes','checkoutCommit','baseCommit','prNumber','event'}

def validate_pin(pin):
    need(type(pin) is dict and set(pin)==FIELDS and pin['schema']=='private-drive-candidate-pin-v1' and
         pin['state']=='reviewed-exact' and pin['repository']==PRODUCT_REPO and
         type(pin['repositoryId']) is int and pin['repositoryId']==PRODUCT_REPO_ID and
         type(pin['ownerId']) is int and pin['ownerId']==PRODUCT_OWNER_ID and
         pin['fixtureManifestSHA']==MANIFEST_SHA and pin['sourceSHA']==NOVELLUS_SHA and
         type(pin['sourceBytes']) is int and pin['sourceBytes']==NOVELLUS_BYTES,'candidate-pin-held')
    need(all(type(pin[k]) is str and HEX40.fullmatch(pin[k]) for k in ('commit','checkoutCommit','tree')) and
         all(type(pin[k]) is int and pin[k]>0 for k in ('runId','runAttempt','buildJobId','fontJobId','artifactId','fontArtifactId')) and
         pin['buildJobId']!=pin['fontJobId'] and pin['artifactId']!=pin['fontArtifactId'] and
         all(type(pin[k]) is str and HEX64.fullmatch(pin[k]) for k in
             ('artifactArchiveSHA','distributionManifestSHA','fullHTMLSHA','lockSHA','assetsSHA','harnessSHA','fontArtifactArchiveSHA','fontPackageSHA')),
         'candidate-pin-held')
    need((pin['event']=='pull_request' and hex40(pin['baseCommit']) and
          type(pin['prNumber']) is int and pin['prNumber']>0 and pin['checkoutCommit']!=pin['commit']) or
         (pin['event']=='push' and pin['checkoutCommit']==pin['commit'] and pin['baseCommit'] is None and pin['prNumber'] is None),
         'candidate-checkout-pin-held')
    return pin

def hex40(value):return type(value) is str and HEX40.fullmatch(value) is not None

def load_static_pin():
    try:return validate_pin(json.loads(MANIFEST.read_text()))
    except Held:raise
    except Exception:raise Held('candidate-pin-held') from None

def exact_int(value, expected):
    return type(value) is int and value==expected

def exact_repo(value):
    return (type(value) is dict and exact_int(value.get('id'),PRODUCT_REPO_ID) and
            type(value.get('owner')) is dict and exact_int(value['owner'].get('id'),PRODUCT_OWNER_ID))

def verify_artifact_metadata(pin, run, artifact, producer, font_artifact, font_producer):
    validate_pin(pin)
    need(type(run) is dict and exact_int(run.get('id'),pin['runId']) and
         exact_int(run.get('run_attempt'),pin['runAttempt']) and run.get('head_sha')==pin['commit'] and
         run.get('name')=='Offline document checks' and run.get('event')==pin['event'] and
         run.get('status') in ('in_progress','completed') and exact_repo(run.get('repository')) and
         exact_repo(run.get('head_repository')),'candidate-run-custody-held')
    # The two successful producers are required even if the rest of the exact
    # candidate run is in progress or fails. This is diagnostic custody only.
    for job,job_id,name,art,art_id,art_name,archive in (
        (producer,pin['buildJobId'],BUILD_JOB_NAME,artifact,pin['artifactId'],'offline-html',pin['artifactArchiveSHA']),
        (font_producer,pin['fontJobId'],FONT_JOB_NAME,font_artifact,pin['fontArtifactId'],'ubuntu-cjk-font',pin['fontArtifactArchiveSHA'])):
        need(type(job) is dict and exact_int(job.get('id'),job_id) and job.get('name')==name and
             exact_int(job.get('run_id'),pin['runId']) and exact_int(job.get('run_attempt'),pin['runAttempt']) and
             job.get('head_sha')==pin['commit'] and job.get('status')=='completed' and job.get('conclusion')=='success',
             'candidate-producer-custody-held')
        need(type(art) is dict and exact_int(art.get('id'),art_id) and art.get('name')==art_name and
             art.get('expired') is False and art.get('digest')=='sha256:'+archive,'candidate-artifact-custody-held')
        wr=art.get('workflow_run')
        need(type(wr) is dict and exact_int(wr.get('id'),pin['runId']) and wr.get('head_sha')==pin['commit'] and
             exact_int(wr.get('repository_id'),PRODUCT_REPO_ID) and exact_int(wr.get('head_repository_id'),PRODUCT_REPO_ID),
             'candidate-artifact-custody-held')

def verify_checkout_relation(pin,run,checkout,pr=None):
    validate_pin(pin)
    need(type(checkout) is dict and checkout.get('sha')==pin['checkoutCommit'] and
         type(checkout.get('commit')) is dict and type(checkout['commit'].get('tree')) is dict and
         checkout['commit']['tree'].get('sha')==pin['tree'],'candidate-checkout-tree-held')
    if pin['event']=='push':
        need(run.get('head_branch')=='main' and pr is None,'candidate-main-checkout-held');return
    parents=checkout.get('parents')
    need(type(parents) is list and len(parents)==2 and
         [v.get('sha') if type(v) is dict else None for v in parents]==[pin['baseCommit'],pin['commit']],
         'candidate-merge-parents-held')
    prs=run.get('pull_requests')
    need(type(prs) is list and len(prs)==1 and type(prs[0]) is dict and exact_int(prs[0].get('number'),pin['prNumber']) and
         type(prs[0].get('head')) is dict and prs[0]['head'].get('sha')==pin['commit'] and
         type(prs[0].get('base')) is dict and prs[0]['base'].get('sha')==pin['baseCommit'],'candidate-run-pr-held')
    need(type(pr) is dict and exact_int(pr.get('number'),pin['prNumber']) and pr.get('state')=='open' and
         pr.get('merged') is False and pr.get('merge_commit_sha')==pin['checkoutCommit'] and
         type(pr.get('head')) is dict and pr['head'].get('sha')==pin['commit'] and exact_repo(pr['head'].get('repo')) and
         type(pr.get('base')) is dict and pr['base'].get('sha')==pin['baseCommit'] and pr['base'].get('ref')=='main' and
         exact_repo(pr['base'].get('repo')),'candidate-current-pr-held')

def verify_archives(pin, archive_digest, font_archive_digest):
    validate_pin(pin)
    need(type(archive_digest) is str and archive_digest==pin['artifactArchiveSHA'] and
         type(font_archive_digest) is str and font_archive_digest==pin['fontArtifactArchiveSHA'],
         'candidate-archive-digest-held')

def verify_font_package(pin, package_digest, receipt):
    validate_pin(pin)
    need(type(package_digest) is str and package_digest==pin['fontPackageSHA'] and
         type(receipt) is dict and receipt.get('sha256')==pin['fontPackageSHA'],
         'candidate-font-package-held')

def verify_package(pin, checkout_commit, checkout_tree, read_bytes):
    validate_pin(pin)
    need(checkout_commit==pin['checkoutCommit'] and checkout_tree==pin['tree'],'candidate-source-identity-held')
    names={'package-lock.json':'lockSHA','assets.sha256.json':'assetsSHA',
           'test/novellus-whole-browser.mjs':'harnessSHA','dist/SHA256SUMS':'distributionManifestSHA',
           'dist/維修手冊_離線翻譯.html':'fullHTMLSHA','fixed-public-fixtures/manifest.json':'fixtureManifestSHA'}
    for name,key in names.items():
        data=read_bytes(name)
        need(type(data) is bytes and hashlib.sha256(data).hexdigest()==pin[key],'candidate-package-bytes-held')
    sums=read_bytes('dist/SHA256SUMS').splitlines()
    expected=(pin['fullHTMLSHA']+'  維修手冊_離線翻譯.html').encode()
    need(sums.count(expected)==1,'candidate-dist-manifest-held')

def browser_environment(env):
    # Only sanitized candidate process environment, never credentials or OIDC.
    child=candidate_environment(env)
    need('PATH' in child and child.get('CI')=='true' and child.get('GITHUB_ACTIONS')=='true',
         'candidate-environment-held')
    return child
