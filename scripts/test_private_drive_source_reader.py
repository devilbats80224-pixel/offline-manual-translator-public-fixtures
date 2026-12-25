import copy
import hashlib
import re
import subprocess
import json
import pathlib
import unittest
from unittest.mock import patch
import private_drive_source_reader as reader

FOLDER = 'synthetic-approved-folder-123'
FILE = 'synthetic-approved-file-456'
TOKEN = 'invented-test-only-token'
PDF = b'%PDF-1.7\nsynthetic reader fixture only'
CAPS = {'canEdit':False,'canShare':False,'canDelete':False}
ROOT = pathlib.Path(__file__).resolve().parent.parent

class ReaderTests(unittest.TestCase):
    def setUp(self):
        self.anchor={'id':FOLDER,'mimeType':reader.FOLDER_MIME,'trashed':False,
                     'capabilities':{**CAPS,'canListChildren':True,'canAddChildren':False}}
        self.file={'id':FILE,'mimeType':reader.PDF_MIME,'trashed':False,'parents':[FOLDER],
                   'size':str(len(PDF)),'sha256Checksum':reader.digest(PDF),
                   'capabilities':{**CAPS,'canDownload':True}}
        self.listing={'files':[self.file],'incompleteSearch':False}
        self.calls=[]
    def run_reader(self, operation='novellus', folder=FOLDER, token=TOKEN, payload=PDF, sink=None):
        def fake_read(t,path,query,max_bytes):
            self.assertEqual(t,TOKEN)
            self.calls.append((path,query,max_bytes))
            if path == reader.API+'/'+FOLDER:
                return json.dumps(self.anchor).encode()
            if path == reader.API:
                self.assertEqual(query['q'], "'"+FOLDER+"' in parents and trashed = false")
                self.assertEqual(query['pageSize'],'100')
                return json.dumps(self.listing).encode()
            self.assertEqual(path,reader.API+'/'+FILE)
            self.assertEqual(query,{'alt':'media'})
            self.assertEqual(max_bytes,len(PDF))
            return payload
        with patch.multiple(reader,FOLDER_SHA=reader.digest(FOLDER),NOVELLUS_ID_SHA=reader.digest(FILE),
                            NOVELLUS_SHA=reader.digest(PDF),NOVELLUS_BYTES=len(PDF)):
            return reader.prove_source(token,folder,operation,fake_read,verified_payload_sink=sink)
    def test_metadata_and_exact_media_stay_in_memory(self):
        proof=self.run_reader('metadata')
        self.assertEqual(len(self.calls),2)
        self.assertFalse(proof['bytesRead'])
        self.calls.clear()
        proof=self.run_reader()
        self.assertEqual(len(self.calls),3)
        self.assertTrue(proof['bytesRead'])
        self.assertFalse(proof['runtimeAcceptance'])
        self.assertFalse(proof['rawRetained'])
        text=json.dumps(proof)
        for forbidden in [FOLDER,FILE,TOKEN,PDF.decode()]:
            self.assertNotIn(forbidden,text)
    def test_wrong_folder_token_and_operation_fail_before_any_request(self):
        for kwargs in [{'folder':'synthetic-foreign-folder'},{'token':'short'},{'operation':'new'}]:
            with self.assertRaises(reader.Held):
                self.run_reader(**kwargs)
            self.assertEqual(self.calls,[])
    def test_scope_role_and_inventory_fail_before_media(self):
        mutations=[
            lambda: self.anchor['capabilities'].update(canEdit=True),
            lambda: self.anchor['capabilities'].update(canAddChildren=True),
            lambda: self.anchor['capabilities'].update(canShare=True),
            lambda: self.anchor.update(trashed=True),
            lambda: self.listing.update(incompleteSearch=True),
            lambda: self.listing.update(nextPageToken='not-complete'),
            lambda: self.file.update(parents=['synthetic-foreign-folder']),
            lambda: self.file.update(mimeType='application/vnd.google-apps.shortcut'),
            lambda: self.file['capabilities'].update(canDelete=True),
            lambda: self.file['capabilities'].update(canDownload=False),
            lambda: self.file.update(id='synthetic-wrong-file'),
            lambda: self.file.update(sha256Checksum='0'*64),
            lambda: self.file.update(size='999'),
            lambda: self.listing['files'].append(copy.deepcopy(self.file)),
        ]
        for mutate in mutations:
            self.setUp();mutate()
            with self.assertRaises(reader.Held):
                self.run_reader()
            self.assertLessEqual(len(self.calls),2)
    def test_handoff_sink_only_after_exact_complete_media(self):
        outputs=[]
        self.run_reader('metadata',sink=outputs.append)
        self.assertEqual(outputs,[])
        with self.assertRaises(reader.Held):
            self.run_reader(payload=PDF[:-1],sink=outputs.append)
        self.assertEqual(outputs,[])
        proof=self.run_reader(sink=outputs.append)
        self.assertEqual(outputs,[PDF])
        self.assertTrue(proof['rawRetained'])
    def test_wrong_media_bytes_held(self):
        for bad in [PDF[:-1],PDF+b'x',b'X'+PDF[1:]]:
            self.setUp()
            with self.assertRaisesRegex(reader.Held,'exact-novellus-bytes-held'):
                self.run_reader(payload=bad)
    def test_redirect_or_other_endpoint_rejected(self):
        with self.assertRaisesRegex(reader.Held,'redirect-held'):
            reader.NoRedirect().redirect_request(None,None,302,'redirect',{},'https://example.invalid')
        with self.assertRaisesRegex(reader.Held,'endpoint-held'):
            reader.request_read(TOKEN,'https://example.invalid',{},100)
    def test_workflow_manifest_pin_matches_exact_git_tree_bytes(self):
        workflow=(ROOT/'.github/workflows/private-drive-source-read.yml').read_text()
        pins=re.findall(r"test \"\$\(sha256sum manifest\.json \| cut -d' ' -f1\)\" = ([a-f0-9]+)",workflow)
        self.assertEqual(len(pins),1)
        raw=subprocess.check_output(['git','show','HEAD:manifest.json'],cwd=ROOT)
        self.assertEqual(raw,(ROOT/'manifest.json').read_bytes())
        self.assertEqual(pins[0],hashlib.sha256(raw).hexdigest())

    def test_workflow_main_sha_guard_keyless_and_no_artifact_or_provider_candidate(self):
        workflow=(ROOT/'.github/workflows/private-drive-source-read.yml').read_text()
        self.assertIn('workflow_dispatch:',workflow)
        self.assertNotIn('pull_request:',workflow)
        self.assertNotIn('push:',workflow)
        for required in [
            'github.event.repository.id == 1509056338','github.event.repository.owner.id == 260052141',
            "github.ref == 'refs/heads/main'",
            'test "$GITHUB_SHA" = "$TRUSTED_READER_SHA"',
            'test "$GITHUB_WORKFLOW_SHA" = "$TRUSTED_READER_SHA"',
            'test "$(sha256sum manifest.json',
            'google-github-actions/auth@9f7340860df7cdfaba9f643d21e26ff0024a5e77',
            'access_token_lifetime: 300s','https://www.googleapis.com/auth/drive.readonly',
            'create_credentials_file: false','export_environment_variables: false',
            'persist-credentials: false','python3 -B scripts/private_drive_source_reader.py',
            'id-token: write',
        ]:
            self.assertIn(required,workflow)
        for forbidden in ['credentials_json','upload-artifact','pages: write','actions: write',
                          'npm install','playwright','gcloud auth login','set -x']:
            self.assertNotIn(forbidden,workflow)

if __name__ == '__main__':
    unittest.main()
