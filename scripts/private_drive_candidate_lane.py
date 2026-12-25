"""Trusted runner phases. Fixed static pins, no free-form ref, no raw logging."""
import hashlib
import json
import os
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

def verify_current(pin,product):
    env=browser_environment(os.environ)
    verify_package(pin,command(['git','rev-parse','HEAD'],product,env=env,capture=True).decode().strip(),
      command(['git','rev-parse','HEAD^{tree}'],product,env=env,capture=True).decode().strip(),
      lambda name:(product/name).read_bytes())
    command(['node','scripts/verify-dist.mjs'],product,env=env)

def prepare(pin,runner,on_phase=lambda _:None,*,prefix_only=False,diagnostic_only=False):
    # No Drive token present in this phase. All source/build before the token-only step.
    on_phase('preauth-scope')
    need(not os.environ.get('PRIVATE_DRIVE_ACCESS_TOKEN'),'candidate-premature-token-held')
    base=runner/PRODUCER;base.mkdir(mode=0o700)
    on_phase('metadata-run')
    run=gh_json(f'actions/runs/{pin["runId"]}',base)
    on_phase('metadata-build');build=gh_json(f'actions/jobs/{pin["buildJobId"]}',base)
    on_phase('metadata-font');font=gh_json(f'actions/jobs/{pin["fontJobId"]}',base)
    on_phase('metadata-bundle-artifact');artifact=gh_json(f'actions/artifacts/{pin["artifactId"]}',base)
    on_phase('metadata-font-artifact');fa=gh_json(f'actions/artifacts/{pin["fontArtifactId"]}',base)
    on_phase('metadata-producer-guard');verify_artifact_metadata(pin,run,artifact,build,fa,font)
    on_phase('metadata-checkout');checkout=gh_json(f"git/commits/{pin['checkoutCommit']}",base)
    on_phase('metadata-pr');pr=gh_json(f"pulls/{pin['prNumber']}",base) if pin['event']=='pull_request' else None
    on_phase('metadata-checkout-guard');verify_checkout_relation(pin,run,checkout,pr)
    # Rebuild the exact already-reviewed public source on the trusted fixture
    # runner before any private source authorization. No cross-repo archive
    # download and no GitHub credential. Compare independently sealed producer
    # distribution bytes: every listed file and full HTML SHA must match.
    on_phase('source-environment');env=browser_environment(os.environ)
    on_phase('source-checkout');product=base/'product';source_checkout(pin,product)
    on_phase('source-file-pins')
    need(file_digest(product/'package-lock.json')==pin['lockSHA'] and
         file_digest(product/'assets.sha256.json')==pin['assetsSHA'] and
         file_digest(product/'test/novellus-whole-browser.mjs')==pin['harnessSHA'],'candidate-source-pins-held')
    if prefix_only:
        print(json.dumps({'stage':'candidate-preauth-prefix-only','commit':pin['commit'],'checkoutCommit':pin['checkoutCommit'],
            'independentProducerMetadataVerified':True,'sourcePinsVerified':True,'rebuiltPackageByteEqual':False,
            'fontPackageByteEqual':False,'completeTrustedReceipt':False}))
        return
    on_phase('runtime-dependencies');command(['npm','ci','--ignore-scripts'],product,env=env)
    on_phase('runtime-model');command(['bash','scripts/fetch-model.sh'],product,env=env,timeout=600)
    on_phase('build-full');command(['npm','run','build'],product,env=env,timeout=600)
    on_phase('build-ci-fixture');command(['npm','run','build','--','--ci-test-fixture'],product,env=env,timeout=600)
    on_phase('build-manifest');command(['bash','-c','cd dist && sha256sum *.html sop-contextual-session-v1.mjs > SHA256SUMS'],product,env=env)
    on_phase('build-fixture-manifest');fixed=product/'fixed-public-fixtures';fixed.mkdir();(fixed/'manifest.json').write_bytes((ROOT/'manifest.json').read_bytes())
    on_phase('build-byte-verify');verify_current(pin,product)
    # Reacquire only the public authenticated Ubuntu package, independently
    # verified by the existing official producer code; require byte-identical
    # package SHA from the exact producer. No new repository access.
    font_output=base/'font-output'
    font_env={**env,'GITHUB_OUTPUT':str(font_output)}
    on_phase('font-prepare');command(['python3','-B','scripts/ubuntu-cjk-font-artifact.py','prepare',str(base/'font')],product,env=font_env,timeout=600)
    on_phase('font-output-verify');need(font_output.read_text().splitlines()==['package-sha='+pin['fontPackageSHA']],'candidate-font-output-held')
    font_output.unlink()
    on_phase('font-byte-verify');verify_font_package(pin,file_digest(base/'font'/'font.deb'),json.loads((base/'font'/'receipt.json').read_text()))
    on_phase('browser-runtime');command(['npx','playwright','install','--with-deps','chromium'],product,env=env,timeout=600)
    on_phase('pdf-runtime');command(['pdftoppm','-v'],product,env=env)
    result={'stage':'candidate-preauth','commit':pin['commit'],'checkoutCommit':pin['checkoutCommit'],'independentProducerMetadataVerified':True,'rebuiltPackageByteEqual':True,'fontPackageByteEqual':True}
    if diagnostic_only:result.update(stage='candidate-preauth-diagnostic-only',completeTrustedReceipt=False)
    print(json.dumps(result))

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

def prepare_failure_metadata(phase,error):
    # Fixed categories only. Never stringify an untrusted exception or its
    # command, URL, body, path, reason or traceback.
    if phase is None:return {}
    result={'phase':phase,'category':'unexpected'}
    if isinstance(error,Held):result['category']='explicit-held'
    elif isinstance(error,urllib.error.HTTPError):
        result['category']='http-status'
        if type(error.code) is int and 100<=error.code<=599:result['httpStatus']=error.code
    elif isinstance(error,urllib.error.URLError):
        result['category']='transport-timeout' if isinstance(error.reason,TimeoutError) else 'transport'
    elif isinstance(error,TimeoutError):result['category']='transport-timeout'
    elif isinstance(error,json.JSONDecodeError):result['category']='metadata-json'
    elif isinstance(error,subprocess.TimeoutExpired):result['category']='command-timeout'
    elif isinstance(error,OSError):
        result['category']='local-io'
        if type(error.errno) is int and 0<=error.errno<=4095:result['errno']=error.errno
    return result

def main():
    phase=None
    def set_phase(value):
        nonlocal phase
        phase=value
    try:
        need(len(sys.argv)==2 and sys.argv[1] in ('prepare','prepare-prefix','prepare-diagnostic','handoff','browser-ordinary','browser-sop','cleanup'),'candidate-mode-held')
        runner=root_path(os.environ.get('RUNNER_TEMP',''))
        if sys.argv[1]=='cleanup':cleanup_source(runner);return 0
        pin=load_static_pin()
        if sys.argv[1] in ('browser-ordinary','browser-sop'):run_browser(pin,runner,sys.argv[1].split('-')[1])
        elif sys.argv[1] in ('prepare','prepare-prefix','prepare-diagnostic'):prepare(pin,runner,on_phase=set_phase,prefix_only=sys.argv[1]=='prepare-prefix',diagnostic_only=sys.argv[1]=='prepare-diagnostic')
        else:handoff_source(pin,runner)
        return 0
    except Held as e:
        print(json.dumps({'stage':'candidate-lane-held','code':str(e),**prepare_failure_metadata(phase,e)}),file=sys.stderr);return 1
    except Exception as e:
        print(json.dumps({'stage':'candidate-lane-held','code':'unexpected-held',**prepare_failure_metadata(phase,e)}),file=sys.stderr);return 1
if __name__=='__main__':sys.exit(main())
