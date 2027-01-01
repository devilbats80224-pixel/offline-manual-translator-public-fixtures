"""Trusted runner phases. Fixed static pins, no free-form ref, no raw logging."""
import hashlib
import json
import os
import re
import stat
import subprocess
import sys
import urllib.request
import urllib.error
from pathlib import Path
from private_drive_candidate_pin import (load_static_pin, verify_artifact_metadata,
    verify_font_package, verify_package, verify_checkout_relation, browser_environment, PRODUCT_REPO)
from private_drive_source_reader import prove_source, Held, need, NOVELLUS_SHA
from private_drive_runner_handoff import create_handoff, read_handoff, root_path, DIRECTORY, FILENAME

ROOT=Path(__file__).resolve().parent.parent
PRODUCER='trusted-novellus-product'
RECEIPT='trusted-novellus-handoff.json'
MAX_METADATA=1024*1024

def command(argv, cwd, *, env=None, capture=False, timeout=600):
    result=subprocess.run(argv,cwd=cwd,env=env,check=False,stdin=subprocess.DEVNULL,
                          stdout=subprocess.PIPE if capture else subprocess.DEVNULL,
                          stderr=subprocess.DEVNULL,timeout=timeout)
    need(result.returncode==0,'candidate-command-held')
    return result.stdout if capture else None

class NoRedirect(urllib.request.HTTPRedirectHandler):
    def redirect_request(self,*args,**kwargs):raise Held('candidate-public-metadata-redirect-held')

def bounded_metadata(response):
    payload=response.read(MAX_METADATA+1)
    need(len(payload)<=MAX_METADATA,'candidate-public-metadata-size-held')
    return json.loads(payload)

def gh_json(path,cwd):
    # Public metadata only. GitHub documents anonymous artifact metadata but
    # requires target-repo Actions:read for archive bytes; never try that route.
    import re
    need(re.fullmatch(r'(?:actions/(?:runs|jobs|artifacts)/[1-9][0-9]*|git/commits/[a-f0-9]{40}|pulls/[1-9][0-9]*)',path),'candidate-public-metadata-path-held')
    url='https://api.github.com/repos/'+PRODUCT_REPO+'/'+path
    opener=urllib.request.build_opener(urllib.request.ProxyHandler({}),NoRedirect())
    request=urllib.request.Request(url,headers={'Accept':'application/vnd.github+json','User-Agent':'trusted-source-custody'})
    with opener.open(request,timeout=20) as response:
        need(response.status==200 and response.geturl()==url,'candidate-public-metadata-held')
        return bounded_metadata(response)

def file_digest(path):
    with path.open('rb') as source:
        return hashlib.file_digest(source,'sha256').hexdigest()

def source_checkout(pin, product):
    product.mkdir(mode=0o700)
    command(['git','init','-q'],product)
    command(['git','-c','credential.helper=','fetch','--no-tags','--depth=1','https://github.com/'+PRODUCT_REPO+'.git',pin['checkoutCommit']],product)
    command(['git','checkout','--detach','FETCH_HEAD'],product)
    need(command(['git','rev-parse','HEAD'],product,capture=True).decode().strip()==pin['checkoutCommit'] and
         command(['git','rev-parse','HEAD^{tree}'],product,capture=True).decode().strip()==pin['tree'],'candidate-source-identity-held')

def retained_lite_source(product, base, product_lock):
    # This is the exact independent public Lite source pin owned by the
    # already verified producer checkout, not a caller-supplied branch,
    # URL or artifact. Retrieve only the same immutable public repository.
    try:
        path=product/'config'/'retained-lite-source.json'
        info=path.lstat()
        need(stat.S_ISREG(info.st_mode) and 0<info.st_size<=4096,'candidate-lite-pin-held')
        pin=json.loads(path.read_bytes())
        need(type(pin) is dict and set(pin)=={'schema','commit','tree','packageLockSHA256'} and
             pin['schema']=='retained-lite-source-v1' and
             all(type(pin[k]) is str and re.fullmatch('[a-f0-9]{40}',pin[k]) for k in ('commit','tree')) and
             type(pin['packageLockSHA256']) is str and re.fullmatch('[a-f0-9]{64}',pin['packageLockSHA256']) and
             pin['packageLockSHA256']==product_lock,'candidate-lite-pin-held')
    except Held:raise
    except Exception:raise Held('candidate-lite-pin-held') from None
    lite=base/'retained-lite-source'
    need(lite!=product and not lite.exists() and not lite.is_symlink(),'candidate-lite-source-held')
    source_checkout({'checkoutCommit':pin['commit'],'tree':pin['tree']},lite)
    need(file_digest(lite/'package-lock.json')==pin['packageLockSHA256'] and
         command(['git','status','--porcelain','--untracked-files=all'],lite,capture=True)==b'',
         'candidate-lite-source-held')
    return lite

def verify_current(pin,product):
    env=browser_environment(os.environ)
    verify_package(pin,command(['git','rev-parse','HEAD'],product,env=env,capture=True).decode().strip(),
      command(['git','rev-parse','HEAD^{tree}'],product,env=env,capture=True).decode().strip(),
      lambda name:(product/name).read_bytes())
    command(['node','scripts/verify-dist.mjs'],product,env=env)

def prepare(pin,runner):
    # No Drive token present in this phase. All source/build before the token-only step.
    need(not os.environ.get('PRIVATE_DRIVE_ACCESS_TOKEN'),'candidate-premature-token-held')
    base=runner/PRODUCER;base.mkdir(mode=0o700)
    run=gh_json(f'actions/runs/{pin["runId"]}',base)
    build=gh_json(f'actions/jobs/{pin["buildJobId"]}',base);font=gh_json(f'actions/jobs/{pin["fontJobId"]}',base)
    artifact=gh_json(f'actions/artifacts/{pin["artifactId"]}',base);fa=gh_json(f'actions/artifacts/{pin["fontArtifactId"]}',base)
    verify_artifact_metadata(pin,run,artifact,build,fa,font)
    checkout=gh_json(f"git/commits/{pin['checkoutCommit']}",base)
    pr=gh_json(f"pulls/{pin['prNumber']}",base) if pin['event']=='pull_request' else None
    verify_checkout_relation(pin,run,checkout,pr)
    # Rebuild the exact already-reviewed public source on the trusted fixture
    # runner before any private source authorization. No cross-repo archive
    # download and no GitHub credential. Compare independently sealed producer
    # distribution bytes: every listed file and full HTML SHA must match.
    env=browser_environment(os.environ)
    product=base/'product';source_checkout(pin,product)
    need(file_digest(product/'package-lock.json')==pin['lockSHA'] and
         file_digest(product/'assets.sha256.json')==pin['assetsSHA'] and
         file_digest(product/'test/novellus-whole-browser.mjs')==pin['harnessSHA'],'candidate-source-pins-held')
    lite=retained_lite_source(product,base,pin['lockSHA'])
    command(['npm','ci','--ignore-scripts'],product,env=env)
    command(['bash','scripts/fetch-model.sh'],product,env=env,timeout=600)
    command(['npm','run','build'],product,env=env,timeout=600)
    # Same retained independent source and manifest recipe as the pinned
    # producer. The product builder independently rechecks Lite tree, lock
    # and exact receipt; verify_current still compares all distribution bytes.
    command(['npm','run','build','--','--lite'],product,env={**env,'LITE_SOURCE_DIR':str(lite)},timeout=600)
    command(['npm','run','build','--','--ci-test-fixture'],product,env=env,timeout=600)
    command(['bash','-c','cd dist && sha256sum *.html sop-contextual-session-v1.mjs retained-lite-source.json > SHA256SUMS'],product,env=env)
    fixed=product/'fixed-public-fixtures';fixed.mkdir();(fixed/'manifest.json').write_bytes((ROOT/'manifest.json').read_bytes())
    verify_current(pin,product)
    # Reacquire only the public authenticated Ubuntu package, independently
    # verified by the existing official producer code; require byte-identical
    # package SHA from the exact producer. No new repository access.
    font_output=base/'font-output'
    font_env={**env,'GITHUB_OUTPUT':str(font_output)}
    command(['python3','-B','scripts/ubuntu-cjk-font-artifact.py','prepare',str(base/'font')],product,env=font_env,timeout=600)
    need(font_output.read_text().splitlines()==['package-sha='+pin['fontPackageSHA']],'candidate-font-output-held')
    font_output.unlink()
    verify_font_package(pin,file_digest(base/'font'/'font.deb'),json.loads((base/'font'/'receipt.json').read_text()))
    command(['npx','playwright','install','--with-deps','chromium'],product,env=env,timeout=600)
    command(['pdftoppm','-v'],product,env=env)
    print(json.dumps({'stage':'candidate-preauth','commit':pin['commit'],'checkoutCommit':pin['checkoutCommit'],'independentProducerMetadataVerified':True,'rebuiltPackageByteEqual':True,'fontPackageByteEqual':True}))

def identity(info):return [info.st_dev,info.st_ino,info.st_uid]
def owned(path, expected, kind):
    try:
        info=path.lstat();return kind(info.st_mode) and identity(info)==expected
    except OSError:return False

def handoff_source(pin,runner):
    # This is its own process and exits before any candidate/browser execution.
    source_token=os.environ.pop('PRIVATE_DRIVE_ACCESS_TOKEN','');folder=os.environ.pop('PRIVATE_DRIVE_FOLDER_ID','')
    descriptor=runner/RECEIPT
    need(not descriptor.exists() and not descriptor.is_symlink(),'candidate-handoff-receipt-held')
    def store(data):
        receipt=create_handoff(runner,data)
        try:
            fd=os.open(descriptor,os.O_WRONLY|os.O_CREAT|os.O_EXCL|os.O_NOFOLLOW,0o600)
            with os.fdopen(fd,'w') as output:
                output.write(json.dumps({'directory':identity(receipt.directory),'file':identity(receipt.file),'receipt':identity(os.fstat(output.fileno()))}))
        except BaseException:
            receipt.cleanup();raise
    proof=prove_source(source_token,folder,'novellus',verified_payload_sink=store)
    del source_token,folder
    need(proof['bytesRead'] is True and proof['exactSourceSHA']==NOVELLUS_SHA and proof['rawRetained'] is True,'candidate-handoff-source-held')
    # No raw or receipt location in log. Ephemeral file remains until cleanup.
    print(json.dumps({'stage':'candidate-source-handoff','sourceSHA':NOVELLUS_SHA,'ephemeral':True}))

def load_receipt(runner):
    descriptor=runner/RECEIPT
    fd=os.open(descriptor,os.O_RDONLY|os.O_NOFOLLOW|os.O_NONBLOCK)
    with os.fdopen(fd,'r') as inp:
        info=os.fstat(inp.fileno());need(stat.S_ISREG(info.st_mode) and info.st_size<=512 and
             stat.S_IMODE(info.st_mode)==0o600 and info.st_nlink==1 and info.st_uid==os.getuid(),'candidate-receipt-held')
        data=json.loads(inp.read(513))
    need(type(data) is dict and set(data)=={'directory','file','receipt'} and all(type(v) is list and len(v)==3 and
        all(type(x) is int and x>=0 for x in v) for v in data.values()) and data['receipt']==identity(info),'candidate-receipt-held')
    folder=runner/DIRECTORY;target=folder/FILENAME
    need(owned(folder,data['directory'],stat.S_ISDIR) and owned(target,data['file'],stat.S_ISREG) and
         owned(descriptor,data['receipt'],stat.S_ISREG),'candidate-handoff-identity-held')
    return data,target

def project_report(raw,pin,mode):
    # Never forward a raw stdout/stderr/error string. Closed aggregate only.
    reports=[]
    for line in raw.splitlines():
        try:r=json.loads(line)
        except (TypeError,ValueError):continue
        if type(r) is dict and r.get('schema')=='novel-whole-output-observation/1':reports.append(r)
    need(len(reports)==1,'candidate-browser-report-held');r=reports[0]
    need(r.get('mode')==mode and r.get('sourceSHA')==NOVELLUS_SHA and r.get('assetSHA')==pin['fullHTMLSHA'] and
         r.get('outward')==0 and r.get('allNativeBodyAccounted') is True and r.get('completeTranslationAcceptance') is False and
         r.get('fullFigureCoverageAccepted') is False and r.get('numericProtectedExpected')==9 and
         type(r.get('pages')) is list and len(r['pages'])==9 and all(type(p) is dict and p.get('previewReady') is True and
           p.get('reopenGeometry') is True and p.get('numericProtectedNative')==1 and p.get('numericProtectedPoppler')==1 and
           p.get('numericProtectedPreview')==1 for p in r['pages']), 'candidate-browser-report-held')
    h=r.get('outputSHA');need(type(h) is str and len(h)==64 and all(c in '0123456789abcdef' for c in h),'candidate-browser-report-held')
    keys=('source-unknown','missing-target','unresolved-target','quality-screen','exact-printed-literal',
          'unchanged-needs-role-review','target-needs-role-review','reading-screen-clear')
    counts={k:0 for k in keys};source_rows=source_count=target_count=reused_expected=reused_exact=0
    for expected_page,page in enumerate(r['pages'],1):
        fields=('sourceRows','bodySourceRows','bodyTargetRows','reusedExpected','reusedExact')
        need(type(page.get('page')) is int and page['page']==expected_page and page.get('exactSourceOrder') is True and
             all(type(page.get(k)) is int and 0<=page[k]<=133 for k in fields) and
             page['sourceRows']==page['bodySourceRows']==page['bodyTargetRows'] and
             page['reusedExpected']==page['reusedExact']<=page['sourceRows'],'candidate-browser-report-held')
        c=page.get('counts');need(type(c) is dict and set(c)<=set(keys) and
            all(type(v) is int and 0<=v<=133 for v in c.values()) and sum(c.values())==page['sourceRows'],'candidate-browser-report-held')
        source_rows+=page['sourceRows'];source_count+=page['bodySourceRows'];target_count+=page['bodyTargetRows']
        reused_expected+=page['reusedExpected'];reused_exact+=page['reusedExact']
        for k,v in c.items():counts[k]+=v
    need(source_rows==source_count==target_count==133 and reused_expected==reused_exact==26 and
         counts['missing-target']==0,'candidate-browser-report-held')
    timings={k:r.get(k) for k in ('firstBodyPageMs','bodyReadyMs','saveReadyMs','imageTailAfterBodyMs','saveMs','allPreviewPagesMs','fullElapsedMs')}
    need(all(type(v) is int and 0<=v<=900000 for v in timings.values()),'candidate-browser-report-held')
    return {'stage':'trusted-novellus-browser','mode':mode,'productSHA':pin['commit'],'assetSHA':pin['fullHTMLSHA'],
            'sourceSHA':NOVELLUS_SHA,'outputSHA':h,'pages':9,'sourceRows':source_rows,
            'reusedRows':reused_exact,'bodyCounts':counts,'timingsMs':timings,
            'completeTranslationAcceptance':False,'fullFigureCoverageAccepted':False}

def run_browser(pin,runner,mode):
    need(mode in ('ordinary','sop'),'candidate-mode-held')
    # This process has no Drive token step environment. Child receives a strict allowlist.
    need(not any(os.environ.get(k) for k in ('PRIVATE_DRIVE_ACCESS_TOKEN','PRIVATE_DRIVE_FOLDER_ID','GOOGLE_APPLICATION_CREDENTIALS','GOOGLE_GHA_CREDS_PATH')),
         'candidate-token-environment-held')
    _,target=load_receipt(runner);read_handoff(runner)
    product=runner/PRODUCER/'product';verify_current(pin,product)
    load_receipt(runner);read_handoff(runner)
    raw=command(['node','test/novellus-whole-browser.mjs',mode,'--trusted-local',str(target)],product,
                env=browser_environment(os.environ),capture=True,timeout=900)
    need(len(raw)<=2*1024*1024,'candidate-browser-report-held')
    print(json.dumps(project_report(raw,pin,mode)))
    load_receipt(runner);read_handoff(runner)

def cleanup_source(runner):
    descriptor=runner/RECEIPT
    if not descriptor.exists() and not descriptor.is_symlink():
        need(not (runner/DIRECTORY).exists() and not (runner/DIRECTORY).is_symlink(),'candidate-cleanup-unbound-held');return
    data,target=load_receipt(runner)
    need(owned(target,data['file'],stat.S_ISREG),'candidate-cleanup-held');target.unlink()
    need(owned(target.parent,data['directory'],stat.S_ISDIR),'candidate-cleanup-held');target.parent.rmdir()
    need(owned(descriptor,data['receipt'],stat.S_ISREG),'candidate-cleanup-held');descriptor.unlink()
    print('{"stage":"candidate-source-cleanup","rawRetained":false}')

def main():
    try:
        need(len(sys.argv)==2 and sys.argv[1] in ('prepare','handoff','browser-ordinary','browser-sop','cleanup'),'candidate-mode-held')
        runner=root_path(os.environ.get('RUNNER_TEMP',''))
        if sys.argv[1]=='cleanup':cleanup_source(runner);return 0
        pin=load_static_pin()
        if sys.argv[1] in ('browser-ordinary','browser-sop'):run_browser(pin,runner,sys.argv[1].split('-')[1])
        else:{'prepare':prepare,'handoff':handoff_source}[sys.argv[1]](pin,runner)
        return 0
    except Held as e:
        print(json.dumps({'stage':'candidate-lane-held','code':str(e)}),file=sys.stderr);return 1
    except Exception:
        print('{"stage":"candidate-lane-held","code":"unexpected-held"}',file=sys.stderr);return 1
if __name__=='__main__':sys.exit(main())
