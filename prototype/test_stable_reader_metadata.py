import base64
import copy
import os
import unittest
from unittest.mock import patch
from stable_reader_metadata import resolve, credential_free_build, public_metadata
from stable_reader_contract import FIXTURE_REPOSITORY, PRODUCT_REPO, PIN_PATH, GUARD_PATH
from test_stable_reader_contract import StableReaderPrototypeTests
from private_drive_source_reader import Held
import private_drive_candidate_pin as guard

class MetadataAdapterTests(unittest.TestCase):
    def setup(self,changed=False):
        t=StableReaderPrototypeTests()
        t.setUp()
        if changed:
            # Existing two-version proof mutates the source data to the second head.
            t.test_new_candidate_same_reader_identity()
        m,pin,p=t.manifest,t.pin,t.product
        def blob(raw,path):return dict(path=path,type='file',encoding='base64',size=len(raw),content=base64.b64encode(raw).decode())
        rev=m['revision'];fr=m['fixture_run'];rid=pin['runId'];a=pin['runAttempt']
        table={
            (FIXTURE_REPOSITORY,'git/ref/heads/main'):m['main_ref'],
            (FIXTURE_REPOSITORY,'actions/workflows/verify-fixtures.yml/runs?event=push&branch=main&head_sha='+rev+'&per_page=100'):
                dict(total_count=1,workflow_runs=[fr]),
            (FIXTURE_REPOSITORY,f'actions/runs/{fr["id"]}/attempts/{fr["run_attempt"]}/jobs?per_page=100'):
                dict(total_count=1,jobs=[m['fixture_job']]),
            (FIXTURE_REPOSITORY,f'contents/{PIN_PATH}?ref={rev}'):blob(m['pin_blob'],PIN_PATH),
            (FIXTURE_REPOSITORY,f'contents/{GUARD_PATH}?ref={rev}'):blob(m['guard_blob'],GUARD_PATH),
            (PRODUCT_REPO,f'actions/runs/{rid}/attempts/{a}/jobs?per_page=100'):dict(total_count=3,jobs=[p['build'],p['font'],p['unit']]),
            (PRODUCT_REPO,f'actions/runs/{rid}'):p['run'],
            (PRODUCT_REPO,f'actions/jobs/{pin["buildJobId"]}'):p['build'],
            (PRODUCT_REPO,f'actions/jobs/{pin["fontJobId"]}'):p['font'],
            (PRODUCT_REPO,f'actions/artifacts/{pin["artifactId"]}'):p['artifact'],
            (PRODUCT_REPO,f'actions/artifacts/{pin["fontArtifactId"]}'):p['font_artifact'],
            (PRODUCT_REPO,f'git/commits/{pin["checkoutCommit"]}'):p['checkout'],
            (PRODUCT_REPO,f'pulls/{pin["prNumber"]}'):p['pr']}
        self.t=t
        self.table=table
        self.get=lambda repo,path:copy.deepcopy(table[(repo,path)])
        self.pin=pin
    def resolve(self):
        with patch.object(guard,'MANIFEST_SHA',self.pin['fixtureManifestSHA']):
            return resolve(self.t.trust,self.t.identity,self.get)
    def test_two_product_versions_same_fixed_reader(self):
        self.setup();first,_=self.resolve()
        self.setup(True);second,_=self.resolve()
        self.assertEqual(first['readerSHA'],second['readerSHA'])
        for k in ('productHead','productTree','manifestRevision','manifestSHA','productArtifactId'):
            self.assertNotEqual(first[k],second[k])
    def test_pagination_duplicate_foreign_and_ambiguous_held(self):
        for variant in ('page','duplicate','foreign','ambiguous'):
            self.setup()
            key=next(k for k in self.table if k[0]==PRODUCT_REPO and 'attempts' in k[1])
            rows=self.table[key]
            if variant=='page':rows['total_count']+=1
            elif variant=='duplicate':rows['jobs'].append(rows['jobs'][0]);rows['total_count']+=1
            elif variant=='foreign':rows['jobs'][0]=dict(rows['jobs'][0],head_sha='9'*40)
            else:rows['jobs'].append(dict(rows['jobs'][-1],id=1999));rows['total_count']+=1
            with self.subTest(variant=variant),self.assertRaises(Held):self.resolve()
    def test_stale_current_after_fetch(self):
        self.setup();get=self.get;reads=0
        def stale(repo,path):
            nonlocal reads
            data=get(repo,path)
            if path=='git/ref/heads/main':
                reads+=1
                if reads==2:data['object']['sha']='a'*40
            return data
        self.get=stale
        with self.assertRaises(Held):self.resolve()
    def test_forbidden_metadata_path_no_network(self):
        with patch('urllib.request.build_opener') as opener:
            for repo,path in [('foreign','git/ref/heads/main'),(FIXTURE_REPOSITORY,'https://example.com'),(PRODUCT_REPO,'actions/artifacts/1/zip')]:
                with self.assertRaises(Held):public_metadata(repo,path)
            opener.assert_not_called()
    def test_http_error_closed_category_no_retry(self):
        import urllib.error
        from stable_reader_synthetic import metadata_error
        for code,tag in [(401,'401'),(403,'403'),(404,'404'),(429,'429'),(500,'5xx'),(418,'other')]:
            with self.subTest(code=code),patch('urllib.request.build_opener') as opener:
                opener.return_value.open.side_effect=urllib.error.HTTPError('https://example.com',code,'must-not-echo',{},None)
                with self.assertRaises(Held) as cm:public_metadata(FIXTURE_REPOSITORY,'actions/artifacts/1')
                self.assertEqual(metadata_error(cm.exception),'synthetic-custody-held:stable-metadata-http-'+tag+'-held')
                opener.return_value.open.assert_called_once()
    def test_build_credential_gate_before_any_candidate_work(self):
        self.setup()
        for key in ('ACTIONS_ID_TOKEN_REQUEST_URL','ACTIONS_ID_TOKEN_REQUEST_TOKEN','PRIVATE_DRIVE_ACCESS_TOKEN','PRIVATE_DRIVE_FOLDER_ID','GOOGLE_APPLICATION_CREDENTIALS','GOOGLE_GHA_CREDS_PATH'):
            with self.subTest(key=key),patch.dict(os.environ,{key:''},clear=True),patch('stable_reader_metadata.prepare') as prep:
                with self.assertRaises(Held):credential_free_build(self.t.trust,self.t.identity,'/nonexistent',get=self.get)
                prep.assert_not_called()
    def test_separate_build_revalidates_and_never_activates(self):
        self.setup()
        with patch.dict(os.environ,{},clear=True),patch.object(guard,'MANIFEST_SHA',self.pin['fixtureManifestSHA']),patch('stable_reader_metadata.prepare') as prep,patch('stable_reader_product_data.stage_public_candidate_data') as stage:
            proof=credential_free_build(self.t.trust,self.t.identity,'/nonexistent',get=self.get)
            prep.assert_called_once();stage.assert_called_once()
            self.assertTrue(proof['publicDataCapsuleStaged'])
            self.assertFalse(proof['activationAllowed']);self.assertFalse(proof['credentialAccess'])
            self.assertTrue(proof['requiresActualIsolationAndRebuild'])
            prep.side_effect=lambda *a:self.table[(FIXTURE_REPOSITORY,'git/ref/heads/main')]['object'].update(sha='a'*40)
            with self.assertRaises((Held,KeyError)):credential_free_build(self.t.trust,self.t.identity,'/nonexistent',get=self.get)

if __name__=='__main__':unittest.main()
