import base64
import copy
import unittest
from unittest.mock import patch
from private_drive_source_reader import Held
from stable_reader_contract import FIXTURE_REPOSITORY,PRODUCT_REPO,PIN_PATH,GUARD_PATH
from stable_reader_metadata import public_metadata
from stable_reader_public_handoff import (
    latest_builder_query,prepare_public_artifact_transfer,consume_materialized_public_artifact,
)
from stable_reader_product_data import verify_public_candidate_capsule
from test_stable_reader_product_data import PublicProductDataTests

class PublicHandoffTests(unittest.TestCase):
    def setUp(self):
        self.s=PublicProductDataTests();self.s.setUp();self.addCleanup(self.s.doCleanups)

    def actual_zip(self,version,revision=None):
        s=self.s;path=s.archive(s.bundle(version,revision));t=s.t
        m,p,pd=t.manifest,t.pin,t.product
        def blob(raw,path):return dict(path=path,type='file',encoding='base64',size=len(raw),content=base64.b64encode(raw).decode())
        rev=m['revision'];fr=m['fixture_run'];rid=p['runId'];a=p['runAttempt']
        self.table={
            (FIXTURE_REPOSITORY,'git/ref/heads/main'):m['main_ref'],
            (FIXTURE_REPOSITORY,'actions/workflows/verify-fixtures.yml/runs?event=push&branch=main&head_sha='+rev+'&per_page=100'):
                dict(total_count=1,workflow_runs=[fr]),
            (FIXTURE_REPOSITORY,f'actions/runs/{fr["id"]}/attempts/{fr["run_attempt"]}/jobs?per_page=100'):
                dict(total_count=1,jobs=[m['fixture_job']]),
            (FIXTURE_REPOSITORY,f'contents/{PIN_PATH}?ref={rev}'):blob(m['pin_blob'],PIN_PATH),
            (FIXTURE_REPOSITORY,f'contents/{GUARD_PATH}?ref={rev}'):blob(m['guard_blob'],GUARD_PATH),
            (PRODUCT_REPO,f'actions/runs/{rid}/attempts/{a}/jobs?per_page=100'):dict(total_count=3,jobs=[pd['build'],pd['font'],pd['unit']]),
            (PRODUCT_REPO,f'actions/runs/{rid}'):pd['run'],
            (PRODUCT_REPO,f'actions/jobs/{p["buildJobId"]}'):pd['build'],
            (PRODUCT_REPO,f'actions/jobs/{p["fontJobId"]}'):pd['font'],
            (PRODUCT_REPO,f'actions/artifacts/{p["artifactId"]}'):pd['artifact'],
            (PRODUCT_REPO,f'actions/artifacts/{p["fontArtifactId"]}'):pd['font_artifact'],
            (PRODUCT_REPO,f'git/commits/{p["checkoutCommit"]}'):pd['checkout'],
            (PRODUCT_REPO,f'pulls/{p["prNumber"]}'):pd['pr'],
            (FIXTURE_REPOSITORY,latest_builder_query(s.builder_trust)):dict(total_count=2,workflow_runs=[s.run]),
            (FIXTURE_REPOSITORY,'actions/runs/321'):s.run,
            (FIXTURE_REPOSITORY,'actions/runs/321/attempts/1/jobs?per_page=100'):dict(total_count=1,jobs=[s.job]),
            (FIXTURE_REPOSITORY,'actions/runs/321/artifacts?per_page=100'):dict(total_count=1,artifacts=[s.artifact]),
            (FIXTURE_REPOSITORY,'actions/artifacts/323'):s.artifact}
        self.get=lambda repo,path:copy.deepcopy(self.table[(repo,path)])
        return path

    def prepare(self):
        return prepare_public_artifact_transfer(self.s.t.trust,self.s.t.identity,self.s.builder_trust,get=self.get)
    def consume(self,path,descriptor):
        s=self.s
        return consume_materialized_public_artifact(path,descriptor,trust=s.t.trust,identity=s.t.identity,builder_trust=s.builder_trust,get=self.get)

    def test_two_real_synthetic_archives_and_official_descriptor_recheck(self):
        first_path=self.actual_zip('first');first=self.prepare();a=self.consume(first_path,first)
        new_path=self.actual_zip('second','8'*40);second=self.prepare();b=self.consume(new_path,second)
        self.assertEqual(first['readerSHA'],second['readerSHA']);self.assertEqual(first['builderSHA'],second['builderSHA'])
        self.assertNotEqual(first['productHead'],second['productHead']);self.assertNotEqual(first['manifestSHA'],second['manifestSHA'])
        for proof in (a,b):
            self.assertTrue(proof['independentMetadataRechecked']);self.assertFalse(proof['readerExecutesCandidate'])
            self.assertFalse(proof['credentialAccess']);self.assertFalse(proof['activationAllowed'])
        with self.assertRaises(Held):self.consume(new_path,first)

    def test_authoritative_list_item_exact_and_no_old_success_fallback(self):
        self.actual_zip('first');self.prepare()
        listkey=(FIXTURE_REPOSITORY,'actions/runs/321/artifacts?per_page=100')
        self.table[listkey]['artifacts'].append(dict(self.s.artifact,id=324));self.table[listkey]['total_count']=2
        with self.assertRaises(Held):self.prepare()
        self.actual_zip('first')
        self.table[(FIXTURE_REPOSITORY,'actions/artifacts/323')]=dict(self.s.artifact,expired=True)
        with self.assertRaises(Held):self.prepare()
        self.actual_zip('first')
        latest=(FIXTURE_REPOSITORY,latest_builder_query(self.s.builder_trust))
        self.table[latest]['workflow_runs'][0]=dict(self.s.run,conclusion='failure')
        with self.assertRaises(Held):self.prepare()

    def test_after_verified_zip_drift_holds_and_descriptor_cannot_grant_authority(self):
        path=self.actual_zip('first');descriptor=self.prepare()
        with self.assertRaises(Held):self.consume(path,{**descriptor,'credentialAccess':True})
        def drift(*args,**kwargs):
            receipt=verify_public_candidate_capsule(*args,**kwargs)
            self.s.job['conclusion']='failure'
            return receipt
        with patch('stable_reader_public_handoff.verify_public_candidate_capsule',side_effect=drift):
            with self.assertRaises(Held):self.consume(path,descriptor)

    def test_metadata_adapter_never_accepts_zip_or_foreign_url(self):
        with patch('urllib.request.build_opener') as open_:
            for path in ('actions/artifacts/323/zip','https://example.invalid/zip','actions/runs/321/artifacts?per_page=101'):
                with self.assertRaises(Held):public_metadata(FIXTURE_REPOSITORY,path)
            with self.assertRaises(Held):public_metadata(PRODUCT_REPO,latest_builder_query(self.s.builder_trust))
            open_.assert_not_called()

if __name__=='__main__':unittest.main()
