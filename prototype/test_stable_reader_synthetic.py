import tempfile,unittest
from pathlib import Path
from stable_reader_synthetic import build,verify,identity
class SyntheticTests(unittest.TestCase):
    def test_exact_and_foreign_tampered(self):
        with tempfile.TemporaryDirectory() as tmp:
            p=Path(tmp)/'capsule'
            i=identity('123','1','1'*40);d=build(p,i)
            self.assertTrue(verify(p,i,d))
            for other in (identity('124','1','1'*40),identity('123','2','1'*40),identity('123','1','2'*40)):
                with self.assertRaises(ValueError):verify(p,other,d)
            with self.assertRaises(ValueError):verify(p,i,'0'*64)
            x=p/'synthetic.pdf';raw=x.read_bytes();x.write_bytes(raw+b'foreign')
            with self.assertRaises(ValueError):verify(p,i,d)
            x.write_bytes(raw);(p/'extra').touch()
            with self.assertRaises(ValueError):verify(p,i,d)
            (p/'extra').unlink();x.unlink();x.symlink_to(p/'index.html')
            with self.assertRaises(ValueError):verify(p,i,d)
    def test_malformed_identity(self):
        for run in ('','0','a','01'):
            with self.assertRaises(ValueError):identity(run,'1','1'*40)
    def test_archive_digest_and_closed_zip(self):
        import zipfile
        from stable_reader_synthetic import unpack,sha
        with tempfile.TemporaryDirectory() as tmp:
            t=Path(tmp);p=t/'capsule';d=t/'download';d.mkdir();i=identity('123','1','1'*40);m=build(p,i);z=d/'capsule.zip'
            def pack(extra=None):
                with zipfile.ZipFile(z,'w') as f:
                    for x in p.iterdir():f.write(x,x.name)
                    if extra:f.writestr(extra,b'foreign')
                return sha(z.read_bytes())
            h=pack()
            unpack(d,t/'exact',i,h,m)
            with self.assertRaises(ValueError):unpack(d,t/'bad',i,'0'*64,m)
            h=pack('../outside')
            with self.assertRaises(ValueError):unpack(d,t/'bad',i,h,m)
            self.assertFalse((t/'bad').exists())
    def test_metadata_same_run_closed(self):
        import copy
        from stable_reader_synthetic import verify_artifact_metadata,metadata_error,MetadataHeld
        i=identity('123','1','1'*40);sha='a'*64
        data=dict(id=2,name='stable-reader-synthetic-123-1',expired=False,digest='sha256:'+sha,size_in_bytes=100,
                  workflow_run=dict(id=123,head_sha='1'*40,repository_id=1509056338,head_repository_id=1509056338))
        verify_artifact_metadata(data,i,'2',sha)
        for key,value,stage in [('id',3,'artifact-id'),('name','stable-reader-synthetic-123-2','artifact-name'),('expired',True,'artifact-expired'),('digest','sha256:'+'b'*64,'artifact-digest'),('size_in_bytes',0,'artifact-size'),('workflow_run',None,'workflow-run-shape')]:
            x=copy.deepcopy(data);x[key]=value
            with self.assertRaisesRegex(ValueError,'^'+stage+'$'):verify_artifact_metadata(x,i,'2',sha)
        for key,value,stage in [('id',124,'workflow-run-id'),('head_sha','2'*40,'workflow-head'),('repository_id',1,'workflow-repository'),('head_repository_id',1,'workflow-head-repository')]:
            x=copy.deepcopy(data);x['workflow_run'][key]=value
            with self.assertRaisesRegex(ValueError,'^'+stage+'$'):verify_artifact_metadata(x,i,'2',sha)
        self.assertEqual(metadata_error(MetadataHeld('workflow-head')),'synthetic-custody-held:workflow-head')
        self.assertEqual(metadata_error(MetadataHeld('must-not-echo')),'synthetic-custody-held:metadata-unclassified')
        self.assertEqual(metadata_error(ValueError('must-not-echo')),'synthetic-custody-held:metadata-unclassified')
    def test_isolation_inspect_and_receipt_negatives(self):
        import copy
        from stable_reader_synthetic_isolation import inspect,receipt,IMAGE
        host=dict(NetworkMode='none',ReadonlyRootfs=True,Privileged=False,PidMode='',IpcMode='private',CapDrop=['ALL'],SecurityOpt=['no-new-privileges=true'],PidsLimit=256,Memory=1073741824,Tmpfs={'/tmp':'rw,nosuid,nodev,size=256m,mode=1777'})
        c=dict(HostConfig=host,Config=dict(Image=IMAGE,User='1000:1000',Entrypoint=['node'],Cmd=['/fixture/probe.js','/canary'],Env=['HOME=/tmp']),Mounts=[dict(Type='bind',Source='/capsule',Destination='/fixture',RW=False)])
        inspect([c],'/capsule','/canary')
        for k,v,stage in [('NetworkMode','host','inspect-network-rootfs-privilege'),('ReadonlyRootfs',False,'inspect-network-rootfs-privilege'),('Privileged',True,'inspect-network-rootfs-privilege'),('PidMode','host','inspect-pid-ipc'),('IpcMode','host','inspect-pid-ipc'),('CapDrop',[],'inspect-capabilities-security'),('SecurityOpt',[],'inspect-capabilities-security'),('Memory',0,'inspect-resource-tmpfs')]:
            x=copy.deepcopy(c);x['HostConfig'][k]=v
            with self.assertRaisesRegex(ValueError,'^synthetic-isolation-held:'+stage+'$'):inspect([x],'/capsule','/canary')
        x=copy.deepcopy(c);x['Mounts'][0]['RW']=True
        with self.assertRaisesRegex(ValueError,'^synthetic-isolation-held:inspect-mount$'):inspect([x],'/capsule','/canary')
        x=copy.deepcopy(c);x['Config']['Env'].append('ACTIONS_ID_TOKEN_REQUEST_TOKEN=synthetic')
        with self.assertRaisesRegex(ValueError,'^synthetic-isolation-held:inspect-env$'):inspect([x],'/capsule','/canary')
        proof=dict(schema='stable-reader-synthetic-isolation-v1',uid=1000,gid=1000,networkNamespace='net:[2]',mountNamespace='mnt:[2]',browserMarker=True,rawPrivateSource=False)
        receipt(proof,'net:[1]','mnt:[1]')
        for k,v in [('networkNamespace','net:[1]'),('mountNamespace','mnt:[1]'),('uid',0),('browserMarker',False),('rawPrivateSource',True)]:
            x=copy.deepcopy(proof);x[k]=v
            with self.assertRaises(ValueError):receipt(x,'net:[1]','mnt:[1]')

if __name__=='__main__':unittest.main()
