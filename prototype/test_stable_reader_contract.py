import copy
import json
import unittest
from unittest.mock import patch
from test_private_drive_candidate_pin import CandidatePinTests
from private_drive_source_reader import Held
import private_drive_candidate_pin as guard
from stable_reader_contract import (
    ReaderTrust, source_read_plan, verify_reader_identity, digest,
    FIXTURE_REPOSITORY, FIXTURE_ID, FIXTURE_OWNER_ID, READER_REF,
    READER_WORKFLOW, UNIT_NAME, FIXTURE_WORKFLOW_NAME, FIXTURE_GUARD_NAME,
)

class StableReaderPrototypeTests(unittest.TestCase):
    def setUp(self):
        old=CandidatePinTests()
        old.setUp()
        self.pin=old.pin
        self.product={k:getattr(old,k) for k in ('run','build','font','artifact','font_artifact','checkout','pr')}
        self.product['unit']={**old.build,'id':991,'name':UNIT_NAME}
        self.revision='9'*40
        raw=(json.dumps(self.pin,separators=(',',':'))+'\n').encode()
        guard_blob=b"'scripts/private_drive_candidate_pin.json':'"+digest(raw).encode()+b"'\n"
        norm=b"'scripts/private_drive_candidate_pin.json':'"+b'0'*64+b"'\n"
        self.trust=ReaderTrust('1'*40,digest(norm))
        self.identity={'repository':FIXTURE_REPOSITORY,'repository_id':str(FIXTURE_ID),
                       'repository_owner_id':str(FIXTURE_OWNER_ID),'event_name':'workflow_dispatch',
                       'ref':READER_REF,'sha':self.trust.immutable_sha,'workflow_sha':self.trust.immutable_sha,
                       'workflow_ref':f'{FIXTURE_REPOSITORY}/{READER_WORKFLOW}@{READER_REF}'}
        repo={'id':FIXTURE_ID,'owner':{'id':FIXTURE_OWNER_ID}}
        self.manifest={'main_ref':{'ref':'refs/heads/main','object':{'type':'commit','sha':self.revision}},
                       'revision':self.revision,'pin_blob':raw,'guard_blob':guard_blob,
                       'fixture_run':{'id':444,'run_attempt':1,'name':FIXTURE_WORKFLOW_NAME,'head_sha':self.revision,
                         'head_branch':'main','event':'push','status':'completed','conclusion':'success',
                         'repository':copy.deepcopy(repo),'head_repository':copy.deepcopy(repo)},
                       'fixture_job':{'id':445,'name':FIXTURE_GUARD_NAME,'head_sha':self.revision,'run_id':444,
                                      'run_attempt':1,'status':'completed','conclusion':'success'}}

    def execute(self):
        with patch.object(guard,'MANIFEST_SHA',self.pin['fixtureManifestSHA']):
            return source_read_plan(trust=self.trust,identity=self.identity,manifest=self.manifest,product=self.product)

    def test_valid_plan_is_never_source_read_authority(self):
        p=self.execute()
        self.assertEqual(p['readerSHA'],self.trust.immutable_sha)
        self.assertEqual(p['manifestRevision'],self.revision)
        self.assertEqual(p['productHead'],self.pin['commit'])
        self.assertFalse(p['activationAllowed'])
        self.assertFalse(p['credentialAccess'])
        self.assertTrue(p['requiresActualIsolationAndRebuild'])

    def test_new_candidate_same_reader_identity(self):
        first=self.execute()
        # Different reviewed data revision, same immutable reader configuration.
        new='8'*40
        self.manifest['revision']=new
        self.manifest['main_ref']['object']['sha']=new
        self.manifest['fixture_run']['head_sha']=new
        self.manifest['fixture_job']['head_sha']=new
        self.pin['artifactId']=987
        self.pin['commit']='6'*40;self.pin['tree']='7'*40;self.pin['checkoutCommit']='5'*40;self.pin['runId']=999
        for k in ('run','build','font','unit'):
            self.product[k]['head_sha']='6'*40
            if k=='run':self.product[k]['id']=999
            else:self.product[k]['run_id']=999
        self.product['run']['pull_requests'][0]['head']['sha']='6'*40
        self.product['pr']['head']['sha']='6'*40;self.product['pr']['merge_commit_sha']='5'*40
        self.product['checkout']['sha']='5'*40;self.product['checkout']['tree']['sha']='7'*40
        self.product['checkout']['parents'][1]['sha']='6'*40
        for k in ('artifact','font_artifact'):
            self.product[k]['workflow_run']['id']=999;self.product[k]['workflow_run']['head_sha']='6'*40
        raw=(json.dumps(self.pin,separators=(',',':'))+'\n').encode()
        self.manifest['pin_blob']=raw
        self.manifest['guard_blob']=b"'scripts/private_drive_candidate_pin.json':'"+digest(raw).encode()+b"'\n"
        self.product['artifact']['id']=987
        next_=self.execute()
        self.assertEqual(first['readerSHA'],next_['readerSHA'])
        self.assertNotEqual(first['manifestSHA'],next_['manifestSHA'])
        self.assertNotEqual(first['productArtifactId'],next_['productArtifactId'])
        self.assertNotEqual(first['productHead'],next_['productHead'])
        self.assertNotEqual(first['productTree'],next_['productTree'])

    def test_reader_ref_sha_owner_event_never_expanded(self):
        for key,v in [('sha','2'*40),('workflow_sha','2'*40),('ref','refs/heads/main'),
                      ('workflow_ref','foreign'),('repository','foreign'),('repository_id','1'),
                      ('repository_owner_id','1'),('event_name','pull_request')]:
            with self.subTest(key=key):
                self.setUp();self.identity[key]=v
                with self.assertRaises(Held):self.execute()

    def test_stale_manifest_and_guard_rejected(self):
        for obj,key,v in [('main_ref','ref','refs/heads/pr'),('main_ref','object',{'type':'commit','sha':'7'*40}),
                         ('fixture_run','head_sha','7'*40),('fixture_run','conclusion','failure'),
                         ('fixture_run','event','pull_request'),('fixture_job','conclusion','failure'),
                         ('fixture_job','run_attempt',2),('fixture_job','head_sha','7'*40)]:
            with self.subTest(obj=obj,key=key):
                self.setUp();self.manifest[obj][key]=v
                with self.assertRaises(Held):self.execute()
        self.setUp();self.manifest['pin_blob']+=b' '
        with self.assertRaises(Held):self.execute()
        self.setUp();self.manifest['guard_blob']+=b'changed trusted guard'
        with self.assertRaises(Held):self.execute()

    def test_duplicate_key_and_wrong_scope_rejected(self):
        for raw in [self.manifest['pin_blob'].replace(b'{"schema":',b'{"schema":"duplicate","schema":',1),
                    self.manifest['pin_blob'].replace(self.pin['sourceSHA'].encode(),b'0'*64)]:
            self.setUp();self.manifest['pin_blob']=raw
            self.manifest['guard_blob']=b"'scripts/private_drive_candidate_pin.json':'"+digest(raw).encode()+b"'\n"
            with self.assertRaises(Held):self.execute()

    def test_wrong_product_and_unit_rejected(self):
        for obj,key,v in [('unit','conclusion','failure'),('unit','run_attempt',2),('unit','name','foreign'),
                         ('unit','head_sha','7'*40),('unit','id',self.pin['buildJobId']),
                         ('build','conclusion','failure'),('font','conclusion','failure'),
                         ('artifact','expired',True),('checkout','tree',{'sha':'7'*40}),
                         ('pr','merge_commit_sha','7'*40),('run','head_sha','7'*40)]:
            with self.subTest(obj=obj,key=key):
                self.setUp();self.product[obj][key]=v
                with self.assertRaises(Held):self.execute()

if __name__=='__main__':unittest.main()
