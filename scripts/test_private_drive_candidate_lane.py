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
        lite=self.root/'retained-lite-for-test'
        def cmd(argv,cwd,**kwargs):calls.append((argv,kwargs.get('env')))
        with patch.dict(lane.os.environ,{'CI':'true','GITHUB_ACTIONS':'true','PATH':'/usr/bin'}),             patch.object(lane,'gh_json',return_value={}) as metadata,patch.object(lane,'verify_artifact_metadata'),patch.object(lane,'verify_checkout_relation'),             patch.object(lane,'source_checkout',side_effect=checkout),patch.object(lane,'retained_lite_source',return_value=lite,create=True),patch.object(lane,'file_digest',return_value='x'),             patch.object(lane,'command',side_effect=cmd),patch.object(lane,'verify_current',side_effect=Held('candidate-package-bytes-held')):
            with self.assertRaisesRegex(Held,'candidate-package-bytes-held'):lane.prepare(pin,self.root)
        self.assertIn('git/commits/'+'a'*40,[call.args[0] for call in metadata.call_args_list])
        self.assertNotIn('commits/'+'a'*40,[call.args[0] for call in metadata.call_args_list])
        self.assertEqual([c[0] for c in calls[:6]],[['npm','ci','--ignore-scripts'],['bash','scripts/fetch-model.sh'],
            ['npm','run','build'],['npm','run','build','--','--lite'],['npm','run','build','--','--ci-test-fixture'],
            ['bash','-c','cd dist && sha256sum *.html sop-contextual-session-v1.mjs retained-lite-source.json > SHA256SUMS']])
        self.assertEqual(calls[3][1]['LITE_SOURCE_DIR'],str(lite))
        self.assertFalse(any('ubuntu-cjk' in str(c) or 'playwright' in str(c) for c in calls))
    def test_retained_lite_exact_product_pin_before_any_build_or_private_source(self):
        product=self.root/'product';product.mkdir();(product/'config').mkdir()
        cfg=product/'config'/'retained-lite-source.json'
        pin={'schema':'retained-lite-source-v1','commit':'a'*40,'tree':'b'*40,'packageLockSHA256':'c'*64}
        cfg.write_text(json.dumps(pin))
        source=self.root/'retained-lite-source'
        with patch.object(lane,'source_checkout') as checkout,patch.object(lane,'file_digest',return_value=pin['packageLockSHA256']),patch.object(lane,'command',return_value=b''):
            self.assertEqual(lane.retained_lite_source(product,self.root,pin['packageLockSHA256']),source)
            checkout.assert_called_once_with({'checkoutCommit':pin['commit'],'tree':pin['tree']},source)
        for change in ({'commit':'main'},{'tree':'0'},{'packageLockSHA256':'0'*64},{'extra':'https://foreign.invalid'}):
            cfg.write_text(json.dumps({**pin,**change}))
            with patch.object(lane,'source_checkout') as checkout:
                with self.assertRaises(Held):lane.retained_lite_source(product,self.root,pin['packageLockSHA256'])
                checkout.assert_not_called()
        cfg.write_text(json.dumps(pin))
        with patch.object(lane,'source_checkout'),patch.object(lane,'file_digest',return_value='0'*64),patch.object(lane,'command',return_value=b''):
            with self.assertRaises(Held):lane.retained_lite_source(product,self.root,pin['packageLockSHA256'])
        with patch.object(lane,'source_checkout'),patch.object(lane,'file_digest',return_value=pin['packageLockSHA256']),patch.object(lane,'command',return_value=b' M file'):
            with self.assertRaises(Held):lane.retained_lite_source(product,self.root,pin['packageLockSHA256'])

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

    def test_novellus_poppler_tools_required_before_original_prepare_and_auth(self):
        wf=(ROOT/'.github/workflows/private-drive-source-read.yml').read_text()
        name='      - name: Require independent Poppler tools for reviewed candidate only'
        a=wf.index(name)
        b=wf.index('      - name: Require reviewed fixed candidate and independent producer-byte-identical build before Drive auth')
        self.assertLess(a,b)
        step=wf[a:b]
        self.assertIn("if: inputs.operation == 'novellus-browser'",step)
        self.assertIn('if ! command -v pdfinfo >/dev/null || ! command -v pdftoppm >/dev/null; then',step)
        self.assertIn('sudo timeout --kill-after=10s 180s apt-get',step)
        self.assertIn('install -y poppler-utils',step)
        self.assertTrue(step.rstrip().endswith('command -v pdftoppm >/dev/null'))
        self.assertIn('command -v pdfinfo >/dev/null\n',step)
        self.assertLess(b,wf.index('      - name: Keyless dedicated read-only identity'))

    def test_actual_poppler_preparation_shell_missing_ready_and_error_paths(self):
        import subprocess,textwrap
        wf=(ROOT/'.github/workflows/private-drive-source-read.yml').read_text()
        a=wf.index('      - name: Require independent Poppler tools')
        b=wf.index('      - name: Require reviewed fixed candidate',a)
        shell=textwrap.dedent(wf[a:b].split('        run: |\n',1)[1])
        for ready,fail,expected in [(True,False,0),(False,False,0),(False,True,1)]:
            with self.subTest(ready=ready,fail=fail):
                d=self.root/('ready' if ready else 'fail' if fail else 'missing');d.mkdir()
                sudo=d/'sudo';trace=d/'trace'
                sudo.write_text('#!/bin/sh\n'+'printf "%s\n" "$*" >> "$TRACE"\n'+'[ "$FAIL" = 0 ] || exit 1\n'+
                    'case "$*" in *"install -y poppler-utils"*) /usr/bin/touch "$PATH/pdfinfo" "$PATH/pdftoppm"; /bin/chmod +x "$PATH/pdfinfo" "$PATH/pdftoppm";; esac\n')
                sudo.chmod(0o700)
                if ready:
                    for name in ('pdfinfo','pdftoppm'):(d/name).touch();(d/name).chmod(0o700)
                result=subprocess.run(['/bin/bash','-c',shell],env={'PATH':str(d),'TRACE':str(trace),'FAIL':str(int(fail))},capture_output=True)
                self.assertEqual(result.returncode,expected)
                commands=trace.read_text().splitlines() if trace.exists() else []
                self.assertEqual(len(commands),0 if ready else 1 if fail else 2)
                if not ready:
                    self.assertTrue(commands[0].startswith('timeout --kill-after=10s 180s apt-get '))
                    self.assertTrue(commands[0].endswith('update -qq'))
                    self.assertIn('APT::Get::AllowUnauthenticated=false',commands[0])
                if not ready and not fail:self.assertTrue(commands[1].endswith('install -y poppler-utils'))
