"""Exact synthetic container configuration check. Never logs inspect body."""
import json
import re
import sys
from stable_reader_synthetic import require

IMAGE='mcr.microsoft.com/playwright@sha256:6446946a1d9fd62d9ae501312a2d76a43ee688542b21622056a372959b65d63d'
def inspect(data,source,canary):
    require(type(data) is list and len(data)==1)
    c=data[0];h=c['HostConfig'];conf=c['Config'];mounts=c['Mounts']
    require(conf['Image']==IMAGE and conf['User']=='1000:1000' and
        conf['Entrypoint']==['node'] and conf['Cmd']==['/fixture/probe.js',canary] and
        h['NetworkMode']=='none' and h['ReadonlyRootfs'] is True and h['Privileged'] is False and
        h['PidMode'] not in ('host',) and not h['PidMode'].startswith('container:') and
        h['IpcMode']=='private' and h['CapDrop']==['ALL'] and not h.get('CapAdd') and
        h['SecurityOpt']==['no-new-privileges=true'] and not h.get('Devices') and not h.get('DeviceRequests') and
        not h.get('PortBindings') and not h.get('VolumesFrom') and h.get('PidsLimit')==256 and
        h.get('Memory')==1073741824 and h.get('Tmpfs')=={'/tmp':'rw,nosuid,nodev,size=256m,mode=1777'})
    require(type(mounts) is list and len(mounts)==1 and mounts[0]['Type']=='bind' and
        mounts[0]['Source']==source and mounts[0]['Destination']=='/fixture' and mounts[0]['RW'] is False)
    forbidden=('ACTIONS_ID_TOKEN_REQUEST_URL','ACTIONS_ID_TOKEN_REQUEST_TOKEN','PRIVATE_DRIVE_ACCESS_TOKEN',
        'PRIVATE_DRIVE_FOLDER_ID','GOOGLE_APPLICATION_CREDENTIALS','GOOGLE_GHA_CREDS_PATH','STABLE_READER_HOST_CANARY')
    require(not any(e.split('=',1)[0] in forbidden for e in conf['Env']))
def receipt(data,host_net,host_mnt):
    require(type(data) is dict and set(data)=={'schema','uid','gid','networkNamespace','mountNamespace','browserMarker','rawPrivateSource'} and
        data['schema']=='stable-reader-synthetic-isolation-v1' and data['uid']==data['gid']==1000 and
        data['browserMarker'] is True and data['rawPrivateSource'] is False)
    for key,host,kind in (('networkNamespace',host_net,'net'),('mountNamespace',host_mnt,'mnt')):
        require(re.fullmatch(kind+r':\[[0-9]+\]',data[key]) and data[key]!=host)
if __name__=='__main__':
    try:
        require(len(sys.argv)==5)
        op,filename,*args=sys.argv[1:]
        with open(filename) as f:data=json.load(f)
        if op=='inspect':inspect(data,*args)
        elif op=='receipt':receipt(data,*args)
        else:require(False)
    except Exception:sys.exit('synthetic-isolation-held')
