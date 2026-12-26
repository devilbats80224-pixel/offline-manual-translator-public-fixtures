import copy
import json
import tempfile
import unittest
import zipfile
from pathlib import Path
from unittest.mock import patch
from private_drive_candidate_lane import PRODUCER
from private_drive_source_reader import Held
import private_drive_candidate_pin as guard
from stable_reader_contract import source_read_plan,FIXTURE_ID,FIXTURE_OWNER_ID
from stable_reader_product_data import (
    PublicBuilderTrust,BUILDER_NAME,BUILDER_JOB,BUILDER_WORKFLOW,BUILDER_REF,
    FULL,DIST_NAMES,PINNED_MEMBERS,canonical,hash_bytes,stage_public_candidate_data,
    verify_public_candidate_capsule,
)
from test_stable_reader_contract import StableReaderPrototypeTests

class PublicProductDataTests(unittest.TestCase):
    def setUp(self):
        self.tmp=tempfile.TemporaryDirectory()
        self.addCleanup(self.tmp.cleanup)
        self.root=Path(self.tmp.name)
        self.t=StableReaderPrototypeTests();self.t.setUp()
        self.builder_trust=PublicBuilderTrust('2'*40)
        repo={'id':FIXTURE_ID,'owner':{'id':FIXTURE_OWNER_ID}}
        self.run={'name':BUILDER_NAME,'path':BUILDER_WORKFLOW,'id':321,'run_attempt':1,
            'head_sha':self.builder_trust.immutable_sha,'head_branch':BUILDER_REF,'repository':copy.deepcopy(repo),
            'head_repository':copy.deepcopy(repo),'event':'workflow_dispatch','status':'completed','conclusion':'success'}
        self.job={'name':BUILDER_JOB,'id':322,'run_id':321,'run_attempt':1,'head_sha':self.builder_trust.immutable_sha,
            'status':'completed','conclusion':'success'}
        self.patch=patch.object(guard,'MANIFEST_SHA',self.t.pin['fixtureManifestSHA'])
        self.patch.start();self.addCleanup(self.patch.stop)

    def bundle(self,version,revision=None):
        # Entirely invented synthetic public bytes, not a manual or actual package.
        data={name:('synthetic '+version+' '+name).encode() for name in DIST_NAMES}
        data['SHA256SUMS']=''.join(hash_bytes(data[name])+'  '+name+'\n' for name in DIST_NAMES).encode()
        data['font.deb']=('synthetic font '+version).encode()
        p=self.t.pin
        p['fullHTMLSHA']=hash_bytes(data[FULL]);p['distributionManifestSHA']=hash_bytes(data['SHA256SUMS']);p['fontPackageSHA']=hash_bytes(data['font.deb'])
        if revision:
            p.update(commit='6'*40,tree='7'*40,checkoutCommit='5'*40,runId=999,artifactId=987)
            records=self.t.product
            for key in ('run','build','font','unit'):
                records[key]['head_sha']=p['commit']
                if key=='run':records[key]['id']=p['runId']
                else:records[key]['run_id']=p['runId']
            records['run']['pull_requests'][0]['head']['sha']=p['commit']
            records['pr']['head']['sha']=p['commit'];records['pr']['merge_commit_sha']=p['checkoutCommit']
            records['checkout']['sha']=p['checkoutCommit'];records['checkout']['tree']['sha']=p['tree']
            records['checkout']['parents'][1]['sha']=p['commit']
            for key in ('artifact','font_artifact'):
                records[key]['workflow_run']['id']=p['runId'];records[key]['workflow_run']['head_sha']=p['commit']
            records['artifact']['id']=p['artifactId']
            self.t.manifest['revision']=revision
            self.t.manifest['main_ref']['object']['sha']=revision
            self.t.manifest['fixture_run']['head_sha']=revision
            self.t.manifest['fixture_job']['head_sha']=revision
        raw=(json.dumps(p,separators=(',',':'))+'\n').encode()
        self.t.manifest['pin_blob']=raw
        self.t.manifest['guard_blob']=b"'scripts/private_drive_candidate_pin.json':'"+hash_bytes(raw).encode()+b"'\n"
        self.plan=source_read_plan(trust=self.t.trust,identity=self.t.identity,manifest=self.t.manifest,product=self.t.product)
        data['candidate-plan.json']=canonical(self.plan)
        return data

    def archive(self,data,*,extra=None,symlink=None):
        path=self.root/'bundle.zip'
        with zipfile.ZipFile(path,'w',compression=zipfile.ZIP_DEFLATED) as z:
            for name,raw in data.items():
                if name==symlink:
                    info=zipfile.ZipInfo(name);info.create_system=3;info.external_attr=0o120777<<16;z.writestr(info,raw)
                else:z.writestr(name,raw)
            if extra:z.writestr(*extra)
        size=path.stat().st_size;sha=hash_bytes(path.read_bytes())
        self.artifact={'id':323,'name':f'public-product-data-321-1-{self.plan["manifestRevision"]}-{self.plan["manifestSHA"]}',
            'size_in_bytes':size,'digest':'sha256:'+sha,'expired':False,
            'workflow_run':{'id':321,'head_sha':self.builder_trust.immutable_sha,'repository_id':FIXTURE_ID,'head_repository_id':FIXTURE_ID}}
        return path

    def verify(self,path):
        return verify_public_candidate_capsule(path,trust=self.t.trust,identity=self.t.identity,
           manifest=self.t.manifest,product=self.t.product,builder_trust=self.builder_trust,builder_run=self.run,builder_job=self.job,artifact=self.artifact)

    def test_real_zip_two_candidate_revisions_same_reader_and_builder_not_authority(self):
        first=self.verify(self.archive(self.bundle('first')))
        second=self.verify(self.archive(self.bundle('second','8'*40)))
        self.assertEqual(first['readerSHA'],second['readerSHA'])
        self.assertEqual(first['builderSHA'],second['builderSHA'])
        self.assertNotEqual(first['manifestSHA'],second['manifestSHA'])
        self.assertNotEqual(first['productHead'],second['productHead']);self.assertNotEqual(first['productTree'],second['productTree'])
        self.assertNotEqual(first['members'][FULL],second['members'][FULL])
        for proof in (first,second):
            self.assertTrue(proof['exactPublicBytesVerified'])
            self.assertFalse(proof['activationAllowed']);self.assertFalse(proof['credentialAccess'])
            self.assertTrue(proof['requiresActualIsolationAndRebuild'])
            self.assertEqual(set(proof['members']),set(PINNED_MEMBERS))

    def test_data_not_authority_even_with_valid_outer_digest(self):
        data=self.bundle('first')
        for name in PINNED_MEMBERS:
            with self.subTest(name=name):
                bad={**data,name:data[name]+b'changed'}
                with self.assertRaises(Held):self.verify(self.archive(bad))
        for extra in [('raw.pdf',b'not a manual'),('../foreign',b'outside'),(FULL,b'duplicate')]:
            with self.subTest(extra=extra[0]):
                with self.assertRaises(Held):self.verify(self.archive(data,extra=extra))
        with self.assertRaises(Held):self.verify(self.archive(data,symlink=FULL))

    def test_authoritative_metadata_wrong_identity_or_stale_manifest_held(self):
        data=self.bundle('first')
        for obj,key,bad in [('run','head_branch','main'),('run','head_sha','f'*40),('run','conclusion','cancelled'),
                            ('job','run_attempt',2),('job','name','foreign'),('artifact','expired',True),
                            ('artifact','name','foreign'),('artifact','digest','sha256:'+'f'*64)]:
            with self.subTest(obj=obj,key=key):
                path=self.archive(data);record=getattr(self,obj);prior=record[key];record[key]=bad
                with self.assertRaises(Held):self.verify(path)
                record[key]=prior
        path=self.archive(data);old_art=copy.deepcopy(self.artifact)
        self.bundle('second','8'*40);self.artifact=old_art
        with self.assertRaises(Held):self.verify(path)

    def test_producer_stages_only_closed_public_bytes_and_rejects_source_or_wrong_content(self):
        data=self.bundle('first')
        base=self.root/PRODUCER;dist=base/'product'/'dist';dist.mkdir(parents=True);font=base/'font';font.mkdir()
        for name in (*DIST_NAMES,'SHA256SUMS'):(dist/name).write_bytes(data[name])
        (font/'font.deb').write_bytes(data['font.deb'])
        (dist/'private.pdf').write_bytes(b'invented excluded unrelated')
        out=stage_public_candidate_data(self.root,self.plan,self.t.pin)
        self.assertEqual(set(p.name for p in out.iterdir()),set(data))
        self.assertTrue(all((out/name).read_bytes()==raw for name,raw in data.items()))
        with self.assertRaises(FileExistsError):stage_public_candidate_data(self.root,self.plan,self.t.pin)
        for file in out.iterdir():file.unlink()
        out.rmdir()
        (dist/FULL).write_bytes(b'wrong exact product')
        with self.assertRaises(Held):stage_public_candidate_data(self.root,self.plan,self.t.pin)
        self.assertFalse(out.exists())

if __name__=='__main__':unittest.main()
