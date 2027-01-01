import hashlib,json,pathlib,tempfile,unittest,zipfile
from unittest.mock import patch
import public_immutable_runtime_inputs as p
import public_verify_runtime_receipt as r
from public_noble_package_resolver import Held
ROOT=pathlib.Path(__file__).resolve().parent.parent
class PublicRuntime(unittest.TestCase):
    def setUp(self):
        self.tmp=tempfile.TemporaryDirectory(dir=ROOT);self.addCleanup(self.tmp.cleanup);self.root=pathlib.Path(self.tmp.name)
    def test_exact_archive_only_and_no_extra_entries(self):
        data=b'synthetic public package';h=hashlib.sha256(data).hexdigest();manifest=(h+'  font.deb\n').encode()
        receipt={'privateSource':False,'packageInstallation':False,'manifestSHA256':hashlib.sha256(manifest).hexdigest(),
                 'packages':[{'localName':'font.deb','Size':str(len(data)),'SHA256':h}]}
        for extra in (False,True):
            archive=self.root/('bad.zip' if extra else 'good.zip')
            with zipfile.ZipFile(archive,'w') as z:
                z.writestr('resolution.json',json.dumps(receipt));z.writestr('debs/SHA256SUMS',manifest);z.writestr('debs/font.deb',data)
                if extra:z.writestr('other.txt','not admitted')
            with patch.object(p,'ARCHIVE_SHA',hashlib.sha256(archive.read_bytes()).hexdigest()),patch.object(p,'MANIFEST_SHA',receipt['manifestSHA256']),patch.object(p,'PACKAGES',{'font.deb':h}):
                if extra:
                    with self.assertRaises(Held):p.package_archive(archive,self.root/'bad')
                else:
                    p.package_archive(archive,self.root/'good');self.assertEqual((self.root/'good/font.deb').read_bytes(),data)
    def test_frozen_source_and_receipt_reject_changed_or_extra(self):
        data=b'synthetic public source';meta={'bytes':len(data),'sha256':hashlib.sha256(data).hexdigest()}
        manifest={'commit':p.COMMIT,'tree':p.TREE,'runtimeProof':'required-not-run','files':{'test/frozen.mjs':meta}}
        p.materialize(manifest,lambda n:data,self.root/'source')
        with self.assertRaises(Held):p.materialize(manifest,lambda n:b'changed',self.root/'reject')
        with self.assertRaises(Held):p.materialize({**manifest,'files':{'../outside':meta}},lambda n:data,self.root/'escape')
        (self.root/'import.json').write_text(json.dumps(r.IMPORT))
        (self.root/'synthetic.json').write_text(json.dumps(r.SYNTHETIC))
        self.assertFalse(r.verify(self.root,'sha256:'+'a'*64)['productAcceptance'])
        (self.root/'synthetic.json').write_text(json.dumps({**r.SYNTHETIC,'extra':'not admitted'}))
        with self.assertRaises(Held):r.verify(self.root,'sha256:'+'a'*64)
    def test_public_only_ci_exact_artifact_and_no_credentials_forwarded(self):
        w=(ROOT/'.github/workflows/public-immutable-runtime-proof.yml').read_text()
        for expected in ('actions: read','id-token: none','artifact-ids: 18425505194','run-id: 53197668674',
                         'skip-decompress: true','digest-mismatch: error','--network=none','--read-only','--cap-drop=ALL',
                         'source.pdf,target=/input/source.pdf,readonly','--security-opt=no-new-privileges',
                         'persist-credentials: false','--user 1001:1001'):
            self.assertIn(expected,w)
        for forbidden in ('workflow_dispatch:','pull_request_target:','id-token: write','secrets.','--privileged','/var/run/docker.sock','google-github-actions/auth','packages: write','pages: write'):
            self.assertNotIn(forbidden,w)
        self.assertNotIn('GH_TOKEN:',w[w.index('      - name: Build one public immutable runtime image'):])
        self.assertEqual(w.count('id-token: none'),2)

    def test_python_xz_extraction_without_external_xz_command(self):
        import io,tarfile
        from public_expand_node import expand,ROOT as archive_root
        archive=self.root/'node.tar.xz';data=b'synthetic node executable'
        with tarfile.open(archive,'w:xz') as t:
            info=tarfile.TarInfo(archive_root+'/bin/node');info.size=len(data);info.mode=0o755
            t.addfile(info,io.BytesIO(data))
        self.assertEqual((expand(archive,self.root/'extract')/'bin/node').read_bytes(),data)
        docker=(ROOT/'scripts/public_immutable_runtime.Dockerfile').read_text()
        self.assertIn('python3 /opt/expand-node.py',docker)
        self.assertNotIn('tar -xJf',docker)

    def test_build_path_keeps_os_package_configuration_tools(self):
        docker=(ROOT/'scripts/public_immutable_runtime.Dockerfile').read_text()
        path=next(line.split('=',1)[1] for line in docker.splitlines() if line.startswith('ENV PATH=')).split(':')
        self.assertEqual(path[0],'/opt/trusted-node/bin')
        for directory in ('/usr/local/sbin','/usr/sbin','/sbin'):
            self.assertIn(directory,path)
