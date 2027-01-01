import copy,hashlib,json,pathlib,tempfile,unittest
from unittest.mock import patch
from public_noble_package_resolver import Held
import public_dual_runtime_run as r
import public_remote_harness_patch as h
ROOT=pathlib.Path(__file__).resolve().parent.parent
class PublicDualRuntime(unittest.TestCase):
    def test_actual_docker_inspect_contract(self):
        image='sha256:'+'a'*64;source=pathlib.Path('/synthetic/source.pdf')
        base={'Image':image,'Config':{'User':'1001:1001','Env':['HOME=/tmp','CUSTODY_BROWSER_CHANNEL=synthetic']},
              'HostConfig':{'NetworkMode':'none','ReadonlyRootfs':True,'Privileged':False,'PidMode':'','IpcMode':'private','CapDrop':['ALL'],'SecurityOpt':['no-new-privileges=true']},'Mounts':[]}
        r.config_check(base,image,'none')
        controller=copy.deepcopy(base);controller['HostConfig']['NetworkMode']='container:'+'b'*64
        controller['Mounts']=[{'Type':'bind','Source':str(source),'Destination':'/input/source.pdf','RW':False}]
        r.config_check(controller,image,'container:'+'b'*64,source)
        for field,value in [('ReadonlyRootfs',False),('Privileged',True),('NetworkMode','host'),('PidMode','host')]:
            bad=copy.deepcopy(base);bad['HostConfig'][field]=value
            with self.assertRaises(Held):r.config_check(bad,image,'none')
        bad=copy.deepcopy(base);bad['Mounts']=controller['Mounts']
        with self.assertRaises(Held):r.config_check(bad,image,'none')
        bad=copy.deepcopy(controller);bad['Mounts'][0]['RW']=True
        with self.assertRaises(Held):r.config_check(bad,image,'container:'+'b'*64,source)
    def test_closed_receipts_and_exact_remote_harness_patch(self):
        side={**r.SIDECAR,'namespaces':{'pid':'pid:[12]','net':'net:[13]','mnt':'mnt:[14]'}}
        self.assertEqual(r.sidecar_receipt(json.dumps(side))['sourceMount'],False)
        with self.assertRaises(Held):r.sidecar_receipt(json.dumps({**side,'raw':'not allowed'}))
        self.assertEqual(r.controller_receipt(json.dumps(r.CONTROLLER)),r.CONTROLLER)
        with self.assertRaises(Held):r.controller_receipt(json.dumps({**r.CONTROLLER,'separatePID':False}))
        raw=b'\n'.join([h.OLD_IMPORT,h.OLD_LAUNCH,h.OLD_DOWNLOAD]);expected=b'\n'.join([h.NEW_IMPORT,h.NEW_LAUNCH,h.NEW_DOWNLOAD])
        with patch.object(h,'HARNESS_ENTRY',hashlib.sha256(raw).hexdigest()),patch.object(h,'PATCHED_ENTRY',hashlib.sha256(expected).hexdigest()):
            self.assertEqual(h.patch_entry(raw),expected)
            with self.assertRaises(Held):h.patch_entry(raw+b'changed')
    def test_public_only_workflow_no_private_credentials_or_image_release(self):
        w=(ROOT/'.github/workflows/public-dual-runtime-proof.yml').read_text()
        for expected in ('id-token: none','actions: read','artifact-ids: 18425505194','run-id: 53197668674','qa/public-dual-runtime-synthetic-proof-20270102','public_dual_runtime_run.py','receipt.json'):
            self.assertIn(expected,w)
        for forbidden in ('workflow_dispatch:','pull_request_target:','id-token: write','secrets.','packages: write','docker push','/var/run/docker.sock','google-github-actions/auth'):
            self.assertNotIn(forbidden,w)
        self.assertNotIn('GH_TOKEN:',w[w.index('      - name: Build one public immutable runtime image'):])
        self.assertEqual(w.count('id-token: none'),2)
