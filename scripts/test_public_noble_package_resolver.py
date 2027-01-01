import unittest
from public_noble_package_resolver import paragraphs,exact_signed_record,simulation_rows,Held,require_public_only

class PublicDebResolver(unittest.TestCase):
    def test_exact_signed_roster_and_conflicting_metadata(self):
        raw='Package: poppler-utils\nVersion: 1:24.02-1\nArchitecture: amd64\nSHA256: '+'a'*64+'\nSize: 123\nFilename: pool/main/p/poppler/p.deb\n'
        rows=paragraphs(raw)
        self.assertEqual(exact_signed_record(rows,'poppler-utils','1:24.02-1')['SHA256'],'a'*64)
        with self.assertRaises(Held):exact_signed_record(rows,'poppler-utils','1:24.02-2')
        with self.assertRaises(Held):exact_signed_record(rows+[{**rows[0],'SHA256':'b'*64}],'poppler-utils','1:24.02-1')
        with self.assertRaises(Held):exact_signed_record([{**rows[0],'Filename':'unknown/p.deb'}],'poppler-utils')
    def test_simulated_delta_only_no_removal_or_missing_top_level(self):
        raw='Inst libpoppler [old] (1:24.02 Ubuntu:24.04/noble [amd64])\nInst poppler-utils (1:24.02 Ubuntu:24.04/noble [amd64])\nInst fonts-noto-cjk (1.0 Ubuntu:24.04/noble [all])\n'
        self.assertEqual(simulation_rows(raw),{'libpoppler':'1:24.02','poppler-utils':'1:24.02','fonts-noto-cjk':'1.0'})
        for bad in (raw+'Remv unrelated [1]\n',raw+'Inst poppler-utils (1 Ubuntu [amd64])\n','Inst libpoppler (1 Ubuntu [amd64])\n'):
            with self.assertRaises(Held):simulation_rows(bad)

    def test_no_private_capability(self):
        require_public_only({'CI':'true'})
        for key in ('ACTIONS_ID_TOKEN_REQUEST_TOKEN','ACTIONS_ID_TOKEN_REQUEST_URL','PRIVATE_DRIVE_ACCESS_TOKEN','PRIVATE_DRIVE_FOLDER_ID','GOOGLE_APPLICATION_CREDENTIALS','GOOGLE_GHA_CREDS_PATH'):
            with self.assertRaises(Held):require_public_only({key:'synthetic'})
