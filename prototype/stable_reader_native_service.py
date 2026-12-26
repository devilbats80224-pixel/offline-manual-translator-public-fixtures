"""Synthetic-only native Chromium service probe and closed host verification."""
import hashlib
import html.parser
import json
import os
import re
import subprocess
import sys
import time
from pathlib import Path

CHROME_VERSION='Google Chrome 158.0.8127.88'
MARKER='SYNTHETIC_STABLE_READER_ONLY'
FILES={'index.html','synthetic.pdf','probe.js','manifest.json'}
PROPS={'DynamicUser':'yes','PrivateNetwork':'yes','PrivateTmp':'yes','ProtectHome':'yes',
       'ProtectSystem':'strict','PrivateDevices':'yes','NoNewPrivileges':'yes',
       'CapabilityBoundingSet':'','AmbientCapabilities':'','ProtectKernelTunables':'yes',
       'ProtectKernelModules':'yes','ProtectControlGroups':'yes','ProtectProc':'invisible',
       'InaccessiblePaths':'/run','KillMode':'control-group'}
ENV={'HOME':'/tmp','PATH':'/usr/bin:/bin','LANG':'C.UTF-8'}
class Held(ValueError):pass
def need(ok,stage):
    if not ok:raise Held(stage)
def sha(raw):return hashlib.sha256(raw).hexdigest()
def property_map(raw,allowed):
    fields={}
    for row in raw.splitlines():
        key,sep,value=row.partition('=')
        need(sep and key in allowed and key not in fields,'host-properties-format')
        fields[key]=value
    return fields

def host_properties(raw,path):
    expected={**PROPS,'ReadOnlyPaths':str(path)}
    fields=property_map(raw,set(expected))
    for key,value in expected.items():
        need(key in fields,'host-property-missing-'+key)
        need(fields[key]==value,'host-property-mismatch-'+key)

STATE_ENUMS={
    'LoadState':{'loaded','not-found','error','bad-setting','masked','stub'},
    'ActiveState':{'active','inactive','failed','activating','deactivating','reloading','maintenance'},
    'SubState':{'dead','start','start-pre','start-post','running','exited','failed','stop','stop-sigterm','stop-sigkill','stop-post','auto-restart'},
    'Result':{'success','resources','protocol','timeout','exit-code','signal','core-dump','watchdog','start-limit-hit','oom-kill','exec-condition','dependency'},
}
STATE_NUMBERS={'ExecMainCode','ExecMainStatus'}
def state_observation(raw):
    allowed=set(STATE_ENUMS)|STATE_NUMBERS
    fields=property_map(raw,allowed)
    out={k:fields[k] if fields.get(k) in values else 'unknown' for k,values in STATE_ENUMS.items()}
    for key in STATE_NUMBERS:
        val=fields.get(key,'')
        out[key]=int(val) if re.fullmatch('[0-9]{1,3}',val) and int(val)<=255 else None
    return out

def verify_capsule(root,digest):
    need(re.fullmatch('[a-f0-9]{64}',digest) and set(p.name for p in root.iterdir())==FILES,'capsule-members')
    raw=(root/'manifest.json').read_bytes()
    need(len(raw)<=16384 and sha(raw)==digest,'capsule-manifest')
    m=json.loads(raw)
    need(m['schema']=='stable-reader-synthetic-v1' and set(m['files'])==FILES-{'manifest.json'},'capsule-manifest')
    for name,rec in m['files'].items():
        p=root/name
        need(p.is_file() and not p.is_symlink() and p.stat().st_size==rec['bytes']<=16384 and sha(p.read_bytes())==rec['sha256'],'capsule-bytes')
    need((root/'synthetic.pdf').read_bytes().startswith(b'%PDF-1.4'),'capsule-pdf')

class Table(html.parser.HTMLParser):
    def __init__(self):
        super().__init__();self.rows=[];self.row=None;self.cell=None;self.text=[];self.skip=0
    def handle_starttag(self,tag,attrs):
        if tag in ('script','style'):self.skip+=1
        if self.skip:return
        if tag=='tr':self.row=[]
        if tag in ('td','th') and self.row is not None:self.cell=[]
    def handle_data(self,data):
        if self.skip:return
        self.text.append(data)
        if self.cell is not None:self.cell.append(data)
    def handle_endtag(self,tag):
        if tag in ('script','style'):self.skip=max(0,self.skip-1);return
        if self.skip:return
        if tag in ('td','th') and self.cell is not None and self.row is not None:
            self.row.append(' '.join(''.join(self.cell).split()));self.cell=None
        if tag=='tr' and self.row is not None:self.rows.append(self.row);self.row=None

def sandbox_page(raw):
    p=Table();p.feed(raw.decode('utf-8','strict'))
    text=' '.join(' '.join(p.text).split())
    need('You are adequately sandboxed.' in text and 'You are not adequately sandboxed!' not in text,'browser-sandbox-status')
    for name in ('PID namespaces','Network namespaces','Seccomp-BPF sandbox'):
        need([r for r in p.rows if r and r[0]==name]==[[name,'Yes']],'browser-sandbox-status')

def chromium(url,profile):
    # No sandbox-disabling option or host policy fallback.
    result=subprocess.run(['/usr/bin/google-chrome','--headless','--disable-gpu','--disable-background-networking',
        '--no-first-run','--lang=en-US','--user-data-dir='+profile,'--dump-dom',url],
        env=ENV,stdin=subprocess.DEVNULL,stdout=subprocess.PIPE,stderr=subprocess.PIPE,timeout=45)
    if result.returncode!=0:
        raise Held('browser-sandbox-or-namespace' if re.search(b'sandbox|namespace',result.stderr,re.I) else 'browser-exit')
    need(len(result.stdout)<=1048576,'browser-output-size')
    return result.stdout

def inaccessible(path):
    try:
        with open(path,'rb') as f:pass
    except (FileNotFoundError,PermissionError):return True
    return False

def path_hidden(path):
    try:os.stat(path);return False
    except (FileNotFoundError,PermissionError):return True

def probe(root,digest,home_canary,tmp_canary):
    need(os.getuid()>0 and os.getgid()>0 and os.geteuid()==os.getuid() and os.getegid()==os.getgid(),'child-user')
    need(dict(os.environ)==ENV,'child-environment')
    status=Path('/proc/self/status').read_text()
    need(re.search(r'^NoNewPrivs:\s+1$',status,re.M) and all(re.search(r'^'+k+r':\s+0+$',status,re.M) for k in ('CapEff','CapPrm','CapBnd')),'child-kernel')
    need(sorted(p.name for p in Path('/sys/class/net').iterdir())==['lo'] and len(Path('/proc/net/route').read_text().strip().splitlines())==1,'child-network')
    need(inaccessible(home_canary) and inaccessible(tmp_canary) and path_hidden('/run/docker.sock') and path_hidden('/run/systemd/private'),'child-host-canary')
    verify_capsule(root,digest)
    try:
        fd=os.open(root/'forbidden-write',os.O_WRONLY|os.O_CREAT|os.O_EXCL,0o600)
        os.close(fd);raise Held('child-input-write')
    except OSError as e:need(e.errno in (13,30),'child-input-write')
    # Brief synthetic-only interval allows independent host systemctl property check.
    time.sleep(3)
    v=subprocess.run(['/usr/bin/google-chrome','--version'],env=ENV,stdin=subprocess.DEVNULL,stdout=subprocess.PIPE,stderr=subprocess.DEVNULL,timeout=10)
    need(v.returncode==0 and v.stdout.decode().strip()==CHROME_VERSION,'browser-version')
    sandbox_page(chromium('chrome://sandbox','/tmp/stable-reader-sandbox-profile'))
    need(b'<p id="proof">SYNTHETIC_STABLE_READER_ONLY</p>' in chromium((root/'index.html').as_uri(),'/tmp/stable-reader-marker-profile'),'browser-marker')
    print(json.dumps(dict(schema='stable-reader-native-systemd-v1',uid=os.getuid(),gid=os.getgid(),manifestSHA=digest,
        browserVersion=CHROME_VERSION,networkNamespace=os.readlink('/proc/self/ns/net'),mountNamespace=os.readlink('/proc/self/ns/mnt'),
        sandbox=True,browserMarker=True,hostCanaryDenied=True,inputReadonly=True,rawPrivateSource=False)))

def receipt(d,expected,host_net,host_mnt,host_uid):
    fields={'schema','uid','gid','manifestSHA','browserVersion','networkNamespace','mountNamespace','sandbox','browserMarker','hostCanaryDenied','inputReadonly','rawPrivateSource'}
    need(type(d) is dict and set(d)==fields and d['schema']=='stable-reader-native-systemd-v1' and
        type(d['uid']) is int and d['uid']>0 and d['uid']!=host_uid and type(d['gid']) is int and d['gid']>0 and
        d['manifestSHA']==expected and d['browserVersion']==CHROME_VERSION and
        all(d[k] is True for k in ('sandbox','browserMarker','hostCanaryDenied','inputReadonly')) and d['rawPrivateSource'] is False,'receipt-shape')
    for key,host,kind in [('networkNamespace',host_net,'net'),('mountNamespace',host_mnt,'mnt')]:
        need(re.fullmatch(kind+r':\[[0-9]+\]',d[key]) and d[key]!=host,'receipt-namespace')

def main():
    if len(sys.argv)==6 and sys.argv[1]=='probe':probe(Path(sys.argv[2]),*sys.argv[3:])
    elif len(sys.argv)==4 and sys.argv[1]=='properties':host_properties(Path(sys.argv[2]).read_text(),Path(sys.argv[3]))
    elif len(sys.argv)==3 and sys.argv[1]=='state':print(json.dumps(state_observation(Path(sys.argv[2]).read_text()),sort_keys=True))
    elif len(sys.argv)==7 and sys.argv[1]=='receipt':receipt(json.loads(Path(sys.argv[2]).read_text()),*sys.argv[3:6],int(sys.argv[6]))
    else:raise Held('argument')
if __name__=='__main__':
    try:main()
    except Held as e:sys.exit('synthetic-native-held:'+str(e))
    except Exception:sys.exit('synthetic-native-held:unclassified')
