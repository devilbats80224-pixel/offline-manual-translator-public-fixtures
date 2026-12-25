import copy
import hashlib
import unittest
from unittest.mock import patch
import private_drive_candidate_pin as guard
from private_drive_source_reader import Held

H=lambda b:hashlib.sha256(b).hexdigest()
class CandidatePinTests(unittest.TestCase):
    def setUp(self):
        files={'package-lock.json':b'lock','assets.sha256.json':b'assets',
               'test/novellus-whole-browser.mjs':b'trusted synthetic harness',
               'dist/維修手冊_離線翻譯.html':b'candidate package','fixed-public-fixtures/manifest.json':b'manifest'}
        full=H(files['dist/維修手冊_離線翻譯.html']);files['dist/SHA256SUMS']=(full+'  維修手冊_離線翻譯.html\n').encode()
        self.files=files
        self.pin={'schema':'private-drive-candidate-pin-v1','state':'reviewed-exact','repository':guard.PRODUCT_REPO,
          'repositoryId':guard.PRODUCT_REPO_ID,'commit':'a'*40,'tree':'b'*40,'runId':123,'artifactId':456,
          'artifactArchiveSHA':'c'*64,'distributionManifestSHA':H(files['dist/SHA256SUMS']),'fullHTMLSHA':full,
          'lockSHA':H(files['package-lock.json']),'assetsSHA':H(files['assets.sha256.json']),
          'fixtureManifestSHA':H(files['fixed-public-fixtures/manifest.json']),'harnessSHA':H(files['test/novellus-whole-browser.mjs']),
          'ownerId':guard.PRODUCT_OWNER_ID,'runAttempt':1,'buildJobId':789,'fontJobId':790,'fontArtifactId':457,
          'fontArtifactArchiveSHA':'e'*64,'fontPackageSHA':'f'*64,'sourceSHA':guard.NOVELLUS_SHA,'sourceBytes':guard.NOVELLUS_BYTES,'checkoutCommit':'d'*40,'baseCommit':'0'*40,'prNumber':99,'event':'pull_request'}
        repo={'id':guard.PRODUCT_REPO_ID,'owner':{'id':guard.PRODUCT_OWNER_ID}}
        self.run={'pull_requests':[{'number':99,'head':{'sha':'a'*40},'base':{'sha':'0'*40}}],'id':123,'head_sha':'a'*40,'repository':copy.deepcopy(repo),'head_repository':copy.deepcopy(repo),
                  'run_attempt':1,'name':'Offline document checks','event':'pull_request','status':'completed','conclusion':'failure'}
        wr={'id':123,'head_sha':'a'*40,'repository_id':guard.PRODUCT_REPO_ID,'head_repository_id':guard.PRODUCT_REPO_ID}
        self.artifact={'id':456,'name':'offline-html','expired':False,'digest':'sha256:'+'c'*64,'workflow_run':copy.deepcopy(wr)}
        self.font_artifact={'id':457,'name':'ubuntu-cjk-font','expired':False,'digest':'sha256:'+'e'*64,'workflow_run':copy.deepcopy(wr)}
        job={'run_id':123,'run_attempt':1,'head_sha':'a'*40,'status':'completed','conclusion':'success'}
        self.checkout={'sha':'d'*40,'tree':{'sha':'b'*40},'parents':[{'sha':'0'*40},{'sha':'a'*40}]}
        self.pr={'number':99,'state':'open','merged':False,'merge_commit_sha':'d'*40,'head':{'sha':'a'*40,'repo':copy.deepcopy(repo)},'base':{'sha':'0'*40,'ref':'main','repo':copy.deepcopy(repo)}}
        self.build={**job,'id':789,'name':guard.BUILD_JOB_NAME};self.font={**job,'id':790,'name':guard.FONT_JOB_NAME}
    def execute(self):
        with patch.object(guard,'MANIFEST_SHA',self.pin['fixtureManifestSHA']):
            guard.verify_artifact_metadata(self.pin,self.run,self.artifact,self.build,self.font_artifact,self.font)
            guard.verify_checkout_relation(self.pin,self.run,self.checkout,self.pr)
            guard.verify_archives(self.pin,'c'*64,'e'*64)
            guard.verify_font_package(self.pin,'f'*64,{'sha256':'f'*64})
            guard.verify_package(self.pin,'d'*40,'b'*40,self.files.__getitem__)
    def test_actual_static_state_not_activated(self):
        import json
        raw=json.loads(guard.MANIFEST.read_text())
        if raw.get('state')=='held-unpinned':
            with self.assertRaisesRegex(Held,'candidate-pin-held'):guard.load_static_pin()
        else:self.assertEqual(guard.load_static_pin(),raw)
    def test_exact_synthetic_package_and_foreign_mutations(self):
        self.execute()
        for k,v in [('state','held-unpinned'),('runId',999),('artifactId',999),('tree','d'*40),('commit','d'*40),('harnessSHA','d'*64),('fullHTMLSHA','d'*64)]:
            with self.subTest(k=k):
                self.setUp();self.pin[k]=v
                with self.assertRaises(Held):self.execute()
        for name in self.files:
            self.setUp();self.files[name]+=b'bad'
            with self.assertRaises(Held):self.execute()
    def test_artifact_identity_or_ancestor_drift_held(self):
        for k,v in [('expired',True),('name','other'),('digest','sha256:'+'d'*64),('workflow_run',{'id':987})]:
            self.setUp();self.artifact[k]=v
            with self.assertRaises(Held):self.execute()
    def test_archive_byte_hash_must_match_static_pin(self):
        with patch.object(guard,'MANIFEST_SHA',self.pin['fixtureManifestSHA']):
            guard.verify_archives(self.pin,'c'*64,'e'*64)
            with self.assertRaises(Held):guard.verify_archives(self.pin,'0'*64,'e'*64)
    def test_exact_successful_build_and_font_and_same_repo(self):
        self.execute()
        mutations=[('run','run_attempt',2),('run','head_repository',{}),('run','repository',{'id':guard.PRODUCT_REPO_ID,'owner':{'id':0}}),
            ('artifact','workflow_run',{'id':123,'head_sha':'a'*40,'repository_id':guard.PRODUCT_REPO_ID}),
            ('font_artifact','id',999),('font_artifact','digest','sha256:'+'0'*64)]
        for who in ('build','font'):
            mutations += [(who,k,v) for k,v in [('id',0),('name','foreign'),('run_id',0),('run_attempt',2),('head_sha','0'*40),('status','in_progress'),('conclusion','failure')]]
        for who,k,v in mutations:
            with self.subTest(who=who,k=k):
                self.setUp();getattr(self,who)[k]=v
                with self.assertRaises(Held):self.execute()
                self.setUp();getattr(self,who).pop(k)
                with self.assertRaises(Held):self.execute()
    def test_font_byte_digest_and_internal_receipt_must_match(self):
        with patch.object(guard,'MANIFEST_SHA',self.pin['fixtureManifestSHA']):
            guard.verify_font_package(self.pin,'f'*64,{'sha256':'f'*64})
            for digest,receipt in [('0'*64,{'sha256':'f'*64}),('f'*64,{}),('f'*64,{'sha256':'0'*64})]:
                with self.assertRaises(Held):guard.verify_font_package(self.pin,digest,receipt)
    def test_exact_merge_checkout_is_not_api_pr_head(self):
        self.execute()
        for who,key,value in [('checkout','sha','a'*40),('checkout','tree',{'sha':'c'*40}),('checkout','tree',None),('checkout','parents',[{'sha':'a'*40},{'sha':'0'*40}]),
            ('pr','merge_commit_sha','a'*40),('pr','state','closed'),('pr','base',{}),('run','pull_requests',[])]:
            self.setUp();getattr(self,who)[key]=value
            with self.assertRaises(Held):self.execute()
        self.setUp()
        with patch.object(guard,'MANIFEST_SHA',self.pin['fixtureManifestSHA']):
            with self.assertRaises(Held):guard.verify_package(self.pin,'a'*40,'b'*40,self.files.__getitem__)
    def test_credentials_and_arbitrary_env_not_inherited(self):
        env={'PATH':'/usr/bin','CI':'true','GITHUB_ACTIONS':'true','PRIVATE_DRIVE_ACCESS_TOKEN':'secret',
             'ACTIONS_ID_TOKEN_REQUEST_TOKEN':'secret','ACTIONS_ID_TOKEN_REQUEST_URL':'secret','GH_TOKEN':'secret',
             'GITHUB_TOKEN':'secret','GOOGLE_APPLICATION_CREDENTIALS':'secret','NODE_OPTIONS':'secret'}
        self.assertEqual(guard.browser_environment(env),{'PATH':'/usr/bin','CI':'true','GITHUB_ACTIONS':'true'})
