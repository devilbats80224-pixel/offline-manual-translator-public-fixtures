"""Run two public synthetic containers, retain closed receipt only."""
import hashlib,json,os,pathlib,re,secrets,subprocess,sys,time
from public_noble_package_resolver import Held,need,require_public_only
from public_remote_harness_patch import PATCHED_ENTRY

SOURCE_SHA='6d55ae3e43d698a74c0269c6852581e0bfa4db2f1a947e5e1ee61786d2cb2db4'
SIDECAR={'schema':'public-dual-sidecar-ready-v1','sourceMount':False,'nonroot':True,'readOnlyRoot':True,'noCapability':True,'isolatedOffline':True}
CONTROLLER={'schema':'synthetic-dual-offline-runtime-receipt-v1','privateSource':False,'isolatedOffline':True,'readOnlyRoot':True,'nonroot':True,'noCapability':True,
            'separatePID':True,'separateMount':True,'sameIsolatedLoopback':True,'remoteBrowserDownload':True,'pdfjsReopen':True,'popplerReopen':True,'productAcceptance':False}
FORBIDDEN={'ACTIONS_ID_TOKEN_REQUEST_TOKEN','ACTIONS_ID_TOKEN_REQUEST_URL','PRIVATE_DRIVE_ACCESS_TOKEN','PRIVATE_DRIVE_FOLDER_ID','GOOGLE_APPLICATION_CREDENTIALS','GOOGLE_GHA_CREDS_PATH','GH_TOKEN'}
def sha(data):return hashlib.sha256(data).hexdigest()
def exact_value(actual,expected):
    return type(actual) is type(expected) and actual==expected
def sidecar_receipt(raw):
    r=json.loads(raw);need(type(r) is dict and set(r)==set(SIDECAR)|{'namespaces'} and all(exact_value(r[k],v) for k,v in SIDECAR.items()),'dual-sidecar-receipt-held')
    ns=r['namespaces'];need(type(ns) is dict and set(ns)=={'pid','mnt','net'} and all(type(v) is str and re.fullmatch(re.escape(k)+r':\[[0-9]+\]',v) for k,v in ns.items()),'dual-namespace-receipt-held')
    return r
def controller_receipt(raw):
    r=json.loads(raw);need(type(r) is dict and set(r)==set(CONTROLLER) and all(exact_value(r[k],v) for k,v in CONTROLLER.items()),'dual-controller-receipt-held');return r
def config_check(info,image,mode,source=None):
    c=info['Config'];h=info['HostConfig'];need(info['Image']==image and c['User']=='1001:1001' and h['NetworkMode']==mode and h['ReadonlyRootfs'] is True and h['Privileged'] is False and h['PidMode'] in ('','private') and h['IpcMode']=='private','dual-container-config-held')
    need('ALL' in h['CapDrop'] and any(x.startswith('no-new-privileges') for x in h['SecurityOpt']),'dual-container-capability-held')
    need(not FORBIDDEN.intersection(x.split('=',1)[0] for x in c['Env']),'dual-container-credential-held')
    mounts=[m for m in info['Mounts'] if m['Type']!='tmpfs']
    if source is None:need(not mounts,'dual-sidecar-mount-held')
    else:need(len(mounts)==1 and mounts[0]['Type']=='bind' and mounts[0]['Source']==str(source) and mounts[0]['Destination']=='/input/source.pdf' and mounts[0]['RW'] is False,'dual-controller-mount-held')

def docker(args,env=None,timeout=120,allow_fail=False):
    p=subprocess.run(['docker',*args],env=env,stdin=subprocess.DEVNULL,stdout=subprocess.PIPE,stderr=subprocess.PIPE,timeout=timeout)
    if allow_fail:return p
    need(p.returncode==0,'dual-docker-command-held')
    need(len(p.stdout)<=1024*1024,'dual-output-bound-held')
    return p.stdout
def create(common,more,env):
    result=docker(['create',*common,*more],env=env).decode().strip()
    need(re.fullmatch('[a-f0-9]{64}',result),'dual-container-id-held');return result
def inspect(ident):return json.loads(docker(['inspect',ident]))[0]
def run(image,source,output):
    require_public_only(os.environ);need(not os.environ.get('GH_TOKEN'),'dual-host-token-held')
    need(re.fullmatch('sha256:[a-f0-9]{64}',image),'dual-local-image-held')
    source=pathlib.Path(source).resolve(strict=True);need(source.is_file() and sha(source.read_bytes())==SOURCE_SHA,'dual-synthetic-input-held')
    output=pathlib.Path(output);output.mkdir()
    env={**os.environ,'CUSTODY_BROWSER_CHANNEL':secrets.token_hex(32)}
    common=['--pull=never','--platform','linux/amd64','--read-only','--cap-drop=ALL','--security-opt=no-new-privileges',
            '--ipc=private','--user','1001:1001','--tmpfs','/tmp:rw,noexec,nosuid,nodev','--tmpfs','/dev/shm:rw,nosuid,nodev',
            '--workdir','/trusted','--env','HOME=/tmp','--env','CUSTODY_BROWSER_CHANNEL','--entrypoint','/usr/bin/node']
    owned=[];side_raw=controller_raw=None
    try:
        browser=create(common,['--network=none',image,'/trusted/dual-browser-server.mjs'],env);owned.append(browser)
        config_check(inspect(browser),image,'none')
        docker(['start',browser])
        deadline=time.monotonic()+60
        while time.monotonic()<deadline:
            logs=docker(['logs',browser])
            if logs.strip() and logs.endswith(b'\n'):
                side=sidecar_receipt(logs);side_raw=logs;break
            need(inspect(browser)['State']['Running'] is True,'dual-sidecar-exited-held');time.sleep(.5)
        need(side_raw is not None,'dual-sidecar-ready-held')
        env['PUBLIC_SIDECAR_NAMESPACES']=json.dumps(side['namespaces'],separators=(',',':'))
        controller=create(common,['--network=container:'+browser,'--env','PUBLIC_SIDECAR_NAMESPACES',
               '--mount','type=bind,source='+str(source)+',target=/input/source.pdf,readonly',
               image,'/trusted/dual-controller-smoke.mjs'],env);owned.append(controller)
        config_check(inspect(controller),image,'container:'+browser,source)
        controller_raw=docker(['start','--attach',controller],timeout=120)
        controller_receipt(controller_raw)
    finally:
        cleaned=True
        for ident in reversed(owned):
            try:
                docker(['rm','-f',ident])
                result=docker(['inspect',ident],allow_fail=True)
                cleaned=cleaned and result.returncode!=0
            except Exception:cleaned=False
        need(cleaned,'dual-cleanup-held')
    need(side_raw is not None and controller_raw is not None,'dual-proof-held')
    # Publish only closed booleans and hashes, not process namespace identifiers.
    result={'schema':'public-dual-runtime-synthetic-proof-v1','imageId':image,'browserNoInputMount':True,
            'separatePID':True,'separateMount':True,'sameIsolatedLoopback':True,'remoteDownload':True,'pdfjsReopen':True,
            'popplerReopen':True,'exactContainerCleanup':True,'privateSource':False,'productAcceptance':False,
            'sidecarReceiptSHA':sha(side_raw),'controllerReceiptSHA':sha(controller_raw),'patchedHarnessEntrySHA':PATCHED_ENTRY}
    (output/'receipt.json').write_text(json.dumps(result,sort_keys=True)+'\n')
    return result
if __name__=='__main__':
    try:run(sys.argv[1],sys.argv[2],sys.argv[3])
    except Exception as e:
        # No raw process output, host paths or channel values in published logs.
        print('public dual runtime held: '+(str(e) if isinstance(e,Held) else 'unexpected-held'),file=sys.stderr);sys.exit(1)
