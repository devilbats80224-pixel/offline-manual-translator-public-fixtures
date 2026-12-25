import json
import pathlib
import tempfile
import unittest
import io
from unittest.mock import patch
import private_drive_candidate_lane as lane
from private_drive_source_reader import Held, NOVELLUS_SHA
import private_drive_runner_handoff as handoff

ROOT=pathlib.Path(__file__).resolve().parent.parent
class CandidateLaneTests(unittest.TestCase):
    def setUp(self):
        self.temp=tempfile.TemporaryDirectory(prefix='candidate-lane-synthetic-',dir=ROOT)
        self.addCleanup(self.temp.cleanup)
        self.root=pathlib.Path(self.temp.name).resolve()
    def test_held_pin_precedes_every_phase_and_auth(self):
        with patch.dict(lane.os.environ,{'RUNNER_TEMP':str(self.root)}),patch.object(lane.sys,'argv',['lane','prepare']),patch.object(lane,'load_static_pin',side_effect=Held('candidate-pin-held')),patch.object(lane,'prepare') as phase:
            self.assertEqual(lane.main(),1);phase.assert_not_called()
        wf=(ROOT/'.github/workflows/private-drive-source-read.yml').read_text()
        ordered=['Require the exact reviewed trusted workflow','private_drive_candidate_lane.py prepare','id: drive-auth','private_drive_candidate_lane.py handoff',
                 'private_drive_candidate_lane.py browser-ordinary','private_drive_candidate_lane.py browser-sop','private_drive_candidate_lane.py cleanup']
        self.assertEqual(sorted(wf.index(x) for x in ordered),[wf.index(x) for x in ordered])
        self.assertIn("if: always() && inputs.operation == 'novellus-browser'",wf)
        self.assertNotIn('upload-artifact',wf);self.assertNotIn('pull_request:',wf)
    def test_public_metadata_bound_and_no_cross_repo_archive_route(self):
        self.assertEqual(lane.bounded_metadata(io.BytesIO(b'{"ok":true}')),{'ok':True})
        with self.assertRaisesRegex(Held,'candidate-public-metadata-size-held'):
            lane.bounded_metadata(io.BytesIO(b'x'*(lane.MAX_METADATA+2)))
        with patch.object(lane.urllib.request,'build_opener') as network:
            for endpoint in ('actions/artifacts/123/zip','commits/'+'a'*40,'git/commits/'+'a'*40+'?page=2'):
                with self.assertRaises(Held):lane.gh_json(endpoint,self.root)
            network.assert_not_called()
        self.assertFalse(hasattr(lane,'fetch_archive'))
        wf=(ROOT/'.github/workflows/private-drive-source-read.yml').read_text()
        self.assertNotIn('GH_TOKEN:',wf)
    def test_pre_auth_rebuild_mismatch_stops_before_font_or_browser(self):
        pin={'runId':1,'buildJobId':2,'fontJobId':3,'artifactId':4,'fontArtifactId':5,'checkoutCommit':'a'*40,'event':'push',
             'lockSHA':'x','assetsSHA':'x','harnessSHA':'x'}
        calls=[]
        def checkout(_,product):
            product.mkdir();(product/'test').mkdir()
        def cmd(argv,cwd,**kwargs):calls.append(argv)
        with patch.dict(lane.os.environ,{'CI':'true','GITHUB_ACTIONS':'true','PATH':'/usr/bin'}),             patch.object(lane,'gh_json',return_value={}) as metadata,patch.object(lane,'verify_artifact_metadata'),patch.object(lane,'verify_checkout_relation'),             patch.object(lane,'source_checkout',side_effect=checkout),patch.object(lane,'file_digest',return_value='x'),             patch.object(lane,'command',side_effect=cmd),patch.object(lane,'verify_current',side_effect=Held('candidate-package-bytes-held')):
            with self.assertRaisesRegex(Held,'candidate-package-bytes-held'):lane.prepare(pin,self.root)
        self.assertIn('git/commits/'+'a'*40,[call.args[0] for call in metadata.call_args_list])
        self.assertNotIn('commits/'+'a'*40,[call.args[0] for call in metadata.call_args_list])
        self.assertEqual(calls[:4],[['npm','ci','--ignore-scripts'],['bash','scripts/fetch-model.sh'],
            ['npm','run','build'],['npm','run','build','--','--ci-test-fixture']])
        self.assertFalse(any('ubuntu-cjk' in str(c) or 'playwright' in str(c) for c in calls))
    def test_source_handoff_receipt_exact_cleanup_and_no_reuse(self):
        raw=b'%PDF-synthetic-source'
        import hashlib
        with patch.multiple(handoff,NOVELLUS_BYTES=len(raw),NOVELLUS_SHA=hashlib.sha256(raw).hexdigest()),patch.object(lane,'prove_source') as reader:
            def fake(token,folder,mode,verified_payload_sink):
                verified_payload_sink(raw);return {'bytesRead':True,'exactSourceSHA':NOVELLUS_SHA,'rawRetained':True}
            reader.side_effect=fake
            lane.handoff_source({},self.root)
            _,target=lane.load_receipt(self.root);self.assertEqual(target.read_bytes(),raw)
            self.assertEqual(target.stat().st_mode&0o777,0o600)
            lane.cleanup_source(self.root)
            self.assertEqual(list(self.root.iterdir()),[])
            lane.cleanup_source(self.root)
    def test_typed_browser_projection_omits_raw(self):
        pin={'commit':'a'*40,'fullHTMLSHA':'b'*64}
        page={'previewReady':True,'reopenGeometry':True,'numericProtectedNative':1,'numericProtectedPoppler':1,'numericProtectedPreview':1}
        pages=[{**page,'page':i,'sourceRows':n,'bodySourceRows':n,'bodyTargetRows':n,'exactSourceOrder':True,
                'reusedExpected':k,'reusedExact':k,'counts':{'reading-screen-clear':n}} for i,(n,k) in enumerate(zip([13]+[15]*8,[2]+[3]*8),1)]
        report={'schema':'novel-whole-output-observation/1','mode':'ordinary','sourceSHA':NOVELLUS_SHA,'assetSHA':'b'*64,
          'outputSHA':'c'*64,'outward':0,'allNativeBodyAccounted':True,'completeTranslationAcceptance':False,
          'fullFigureCoverageAccepted':False,'numericProtectedExpected':9,'pages':pages,'raw':'private source disguised',**{k:10 for k in ('firstBodyPageMs','bodyReadyMs','saveReadyMs','imageTailAfterBodyMs','saveMs','allPreviewPagesMs','fullElapsedMs')}}
        raw=json.dumps(report).encode();out=lane.project_report(raw,pin,'ordinary');self.assertNotIn('private source disguised',json.dumps(out))
        for key,val in [('assetSHA','0'*64),('outward',1),('pages',[]),('completeTranslationAcceptance',True),('mode','sop')]:
            with self.assertRaises(Held):lane.project_report(json.dumps({**report,key:val}).encode(),pin,'ordinary')

    def test_prepare_failure_keeps_exact_bounded_phase_and_exception_category(self):
        import urllib.error
        from contextlib import redirect_stderr
        private='private opaque message'
        for error,category,extra in [
            (urllib.error.HTTPError('https://invalid.example/token',429,private,{},None),'http-status',{'httpStatus':429}),
            (urllib.error.URLError(TimeoutError(private)),'transport-timeout',{}),
            (urllib.error.URLError(OSError(private)),'transport',{}),
            (json.JSONDecodeError(private,'private doc',0),'metadata-json',{}),
            (lane.subprocess.TimeoutExpired(['private command'],1),'command-timeout',{}),
            (OSError(5,private),'local-io',{'errno':5}),
            (Held('candidate-command-held'),'explicit-held',{}),
        ]:
            with self.subTest(category=category):
                # actual prepare path stops at exact first public metadata call
                out=io.StringIO()
                pin={'runId':1}
                with patch.dict(lane.os.environ,{'RUNNER_TEMP':str(self.root)}),patch.object(lane.sys,'argv',['lane','prepare']),patch.object(lane,'load_static_pin',return_value=pin),patch.object(lane,'gh_json',side_effect=error) as meta,patch.object(lane,'source_checkout') as checkout,redirect_stderr(out):
                    self.assertEqual(lane.main(),1);meta.assert_called_once();checkout.assert_not_called()
                data=json.loads(out.getvalue());self.assertEqual(data['phase'],'metadata-run')
                self.assertEqual(data['category'],category)
                for k,v in extra.items():self.assertEqual(data[k],v)
                self.assertNotIn('private',out.getvalue());self.assertNotIn('invalid.example',out.getvalue())
                (self.root/lane.PRODUCER).rmdir()

    def test_preauth_prefix_runs_same_guards_and_never_builds_or_authenticates(self):
        from contextlib import redirect_stdout
        pin={'runId':1,'buildJobId':2,'fontJobId':3,'artifactId':4,'fontArtifactId':5,
             'checkoutCommit':'a'*40,'commit':'b'*40,'event':'push','lockSHA':'x','assetsSHA':'x','harnessSHA':'x'}
        def checkout(_,product):product.mkdir()
        out=io.StringIO()
        with patch.dict(lane.os.environ,{'RUNNER_TEMP':str(self.root),'CI':'true','GITHUB_ACTIONS':'true','PATH':'/usr/bin'}),patch.object(lane.sys,'argv',['lane','prepare-prefix']),patch.object(lane,'load_static_pin',return_value=pin),patch.object(lane,'gh_json',return_value={}) as metadata,patch.object(lane,'verify_artifact_metadata') as producer_guard,patch.object(lane,'verify_checkout_relation') as checkout_guard,patch.object(lane,'source_checkout',side_effect=checkout) as source,patch.object(lane,'file_digest',return_value='x') as digests,patch.object(lane,'command') as command,patch.object(lane,'prove_source') as auth,redirect_stdout(out):
            self.assertEqual(lane.main(),0)
            self.assertEqual(metadata.call_count,6);producer_guard.assert_called_once();checkout_guard.assert_called_once();source.assert_called_once();self.assertEqual(digests.call_count,3);command.assert_not_called();auth.assert_not_called()
        result=json.loads(out.getvalue());self.assertEqual(result,{'stage':'candidate-preauth-prefix-only','commit':pin['commit'],'checkoutCommit':pin['checkoutCommit'],'independentProducerMetadataVerified':True,'sourcePinsVerified':True,'rebuiltPackageByteEqual':False,'fontPackageByteEqual':False,'completeTrustedReceipt':False})

    def test_dedicated_full_preauth_workflow_preserves_tool_environment_and_never_authenticates(self):
        wf=(ROOT/'.github/workflows/trusted-preauth-full-diagnostic-0ba6.yml').read_text()
        self.assertIn('branches: [review/trusted-preauth-full-diagnostic-0ba6]',wf)
        self.assertEqual(wf.count('private_drive_candidate_lane.py prepare-diagnostic'),1)
        self.assertIn('command -v pdftoppm',wf)
        self.assertIn('command -v pdfinfo',wf)
        for forbidden in ('id-token:','secrets.','workflow_dispatch:','pull_request:','apt-get','sudo ','upload-artifact','download-artifact','drive-auth','handoff','browser-ordinary','browser-sop','private_drive_candidate_lane.py prepare-prefix'):
            self.assertNotIn(forbidden,wf)
        self.assertLess(wf.index('command -v pdftoppm'),wf.index('private_drive_candidate_lane.py prepare-diagnostic'))

    def test_missing_pdf_runtime_is_exact_post_prefix_failure_no_auth(self):
        from contextlib import redirect_stderr
        pin={'runId':1,'buildJobId':2,'fontJobId':3,'artifactId':4,'fontArtifactId':5,
             'checkoutCommit':'a'*40,'commit':'b'*40,'event':'push','lockSHA':'x','assetsSHA':'x','harnessSHA':'x','fontPackageSHA':'y'}
        calls=[];out=io.StringIO();base=self.root/lane.PRODUCER
        def checkout(_,product):product.mkdir()
        def cmd(argv,cwd,**kwargs):
            calls.append(argv)
            if argv[0]=='python3':
                (base/'font').mkdir();(base/'font'/'receipt.json').write_text('{}')
                (base/'font-output').write_text('package-sha=y\n')
            if argv[0]=='pdftoppm':raise FileNotFoundError(2,'private executable path')
        with patch.dict(lane.os.environ,{'RUNNER_TEMP':str(self.root),'CI':'true','GITHUB_ACTIONS':'true','PATH':'/usr/bin'}),patch.object(lane.sys,'argv',['lane','prepare-diagnostic']),patch.object(lane,'load_static_pin',return_value=pin),patch.object(lane,'gh_json',return_value={}),patch.object(lane,'verify_artifact_metadata'),patch.object(lane,'verify_checkout_relation'),patch.object(lane,'source_checkout',side_effect=checkout),patch.object(lane,'file_digest',return_value='x'),patch.object(lane,'verify_current'),patch.object(lane,'verify_font_package'),patch.object(lane,'command',side_effect=cmd),patch.object(lane,'prove_source') as auth,redirect_stderr(out):
            self.assertEqual(lane.main(),1);auth.assert_not_called()
        result=json.loads(out.getvalue());self.assertEqual(result,{'stage':'candidate-lane-held','code':'unexpected-held','phase':'pdf-runtime','category':'local-io','errno':2})
        self.assertEqual([x[0] for x in calls],['npm','bash','npm','npm','bash','python3','npx','pdftoppm'])
        self.assertNotIn('private',out.getvalue())

    def test_full_diagnostic_scope_literal_matches_actual_manifest_and_names_first_failure(self):
        import hashlib,re
        wf=(ROOT/'.github/workflows/trusted-preauth-full-diagnostic-0ba6.yml').read_text()
        expected=re.search(r'sha256sum manifest\.json[^\n]*?= ([a-f0-9]+)',wf).group(1)
        self.assertEqual(len(expected),64)
        self.assertEqual(expected,hashlib.sha256((ROOT/'manifest.json').read_bytes()).hexdigest())
        for phase in ('event','ref','workflow-sha','checkout-sha','parent','no-token','manifest-sha'):
            self.assertIn("diagnostic-scope-held:"+phase,wf)
        self.assertIn("parent edcce31307fc70e97a2bd6c9951cb0ec72e56b75",wf)
