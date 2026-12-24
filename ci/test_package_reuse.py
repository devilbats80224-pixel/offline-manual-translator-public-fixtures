import io,zipfile,unittest,tempfile,copy,stat,os
from unittest.mock import patch
from pathlib import Path
from package_reuse import *

class PackageReuse(unittest.TestCase):
 def setUp(self):
  self.identity={'repo':REPO,'repoId':REPO_ID,'producerRun':123,'producerAttempt':2,'producerHead':'a'*40,'producerWorkflow':'.github/workflows/private-fo14-package-producer-df699.yml','sourceCommit':'b'*40,'sourceTree':'c'*40,'productTree':'d'*40,'patchSHA':'e'*64}
  self.rows=[{'name':n,'bytes':len(b),'sha256':sha(b)} for n,b in zip(NAMES,[b'product-html',b'product-module'])]
  self.receipt=canon({'schema':1,'identity':self.identity,'files':self.rows})
  self.items={FILES[0]:b'product-html',FILES[1]:b'product-module',FILES[2]:''.join(r['sha256']+'  '+r['name']+'\n' for r in self.rows).encode(),FILES[3]:self.receipt}
  self.zip=self.makezip(self.items)
  self.p={**self.identity,'producerJobId':456,'producerJobName':'Build exact private diagnostic package','producerArtifactId':789,'artifactName':'fo14-diagnostic-package-123-2','zipSHA':sha(self.zip),'zipBytes':len(self.zip),'receiptSHA':sha(self.receipt)}
  owner={'id':REPO_ID,'full_name':REPO,'private':True}
  self.run={'id':123,'run_attempt':2,'head_sha':'a'*40,'path':self.identity['producerWorkflow'],'event':'push','status':'completed','conclusion':'failure','repository':owner.copy(),'head_repository':owner.copy()}
  self.job={'id':456,'run_id':123,'run_attempt':2,'head_sha':'a'*40,'name':self.p['producerJobName'],'status':'completed','conclusion':'success','steps':[{'name':n,'status':'completed','conclusion':'success'} for n in ('Exact package source identity','Actual build and verify package','Prepare immutable package receipt','Upload exact package artifact')]}
  self.artifact={'id':789,'name':self.p['artifactName'],'expired':False,'size_in_bytes':len(self.zip),'digest':'sha256:'+sha(self.zip),'workflow_run':{'id':123,'repository_id':REPO_ID,'head_repository_id':REPO_ID,'head_sha':'a'*40}}
 def makezip(self,items,mutate=None):
  b=io.BytesIO()
  with zipfile.ZipFile(b,'w',zipfile.ZIP_DEFLATED) as f:
   for name,v in items.items():
    i=zipfile.ZipInfo(name);i.compress_type=zipfile.ZIP_DEFLATED;i.external_attr=(stat.S_IFREG|0o600)<<16
    if mutate: mutate(i)
    f.writestr(i,v)
  return b.getvalue()
 def repin(self,z,receipt=None):
  p={**self.p,'zipSHA':sha(z),'zipBytes':len(z)}
  if receipt is not None:p['receiptSHA']=sha(receipt)
  return p
 def test_exact_successful_producer_job_explicit_overall_red_and_package(self):
  self.assertEqual(verify_meta(self.p,self.run,self.job,self.artifact),{'producerOverall':'failure','producerBuild':'success','releaseAccepted':False})
  self.assertEqual(verify_zip(self.p,self.zip)['files'],self.rows)
 def test_wrong_owner_run_attempt_head_job_artifact_or_step_refused(self):
  for key,value in [('id',124),('run_attempt',1),('head_sha','f'*40),('status','in_progress'),('conclusion','cancelled'),('path','other.yml')]:
   with self.assertRaises(ValueError):verify_meta(self.p,{**self.run,key:value},self.job,self.artifact)
  for key,value in [('private',False),('id',True),('full_name','other/repo')]:
   with self.assertRaises(ValueError):verify_meta(self.p,{**self.run,'head_repository':{**self.run['head_repository'],key:value}},self.job,self.artifact)
  for key,value in [('id',457),('run_attempt',1),('conclusion','failure'),('steps',self.job['steps'][:-1]),('head_sha','f'*40)]:
   with self.assertRaises(ValueError):verify_meta(self.p,self.run,{**self.job,key:value},self.artifact)
  for key,value in [('expired',True),('id',790),('digest','sha256:'+'0'*64),('workflow_run',{**self.artifact['workflow_run'],'head_repository_id':1})]:
   with self.assertRaises(ValueError):verify_meta(self.p,self.run,self.job,{**self.artifact,key:value})
 def test_extra_raw_or_unsafe_zip_entry_refused_even_repin(self):
  for extra in ['fixtures/foamtec-14.pdf','../escape','owner-pack.json','dist/duplicate.html']:
   z=self.makezip({**self.items,extra:b'private'})
   with self.assertRaises(ValueError):verify_zip(self.repin(z),z)
  z=self.makezip(self.items,lambda i:setattr(i,'external_attr',(stat.S_IFLNK|0o777)<<16) if i.filename==FILES[0] else None)
  with self.assertRaises(ValueError):verify_zip(self.repin(z),z)
 def test_changed_source_receipt_manifest_payload_or_missing_file_refused(self):
  for k,v in [('productTree','f'*40),('patchSHA','f'*64),('producerAttempt',3)]:
   r=canon({'schema':1,'identity':{**self.identity,k:v},'files':self.rows})
   z=self.makezip({**self.items,FILES[3]:r})
   with self.assertRaises(ValueError):verify_zip(self.repin(z,r),z)
  for k,v in [(FILES[0],b'altered'),(FILES[2],b'wrong manifest'),(FILES[3],b'{"schema":1,"schema":1}')]:
   z=self.makezip({**self.items,k:v})
   with self.assertRaises(ValueError):verify_zip(self.repin(z,v if k==FILES[3] else None),z)
  z=self.makezip({k:v for k,v in self.items.items() if k!=FILES[1]})
  with self.assertRaises(ValueError):verify_zip(self.repin(z),z)
  noncanonical=b' '+self.receipt;z=self.makezip({**self.items,FILES[3]:noncanonical})
  with self.assertRaises(ValueError):verify_zip(self.repin(z,noncanonical),z)
 def test_producer_receipt_only_exact_allowed_package_files_and_manifest(self):
  with tempfile.TemporaryDirectory(dir='.') as d:
   p=Path(d)
   for n,b in zip(NAMES,[b'product-html',b'product-module']):(p/n).write_bytes(b)
   (p/'SHA256SUMS').write_bytes(self.items[FILES[2]])
   self.assertEqual(producer_receipt(self.identity,p),self.receipt)
   (p/NAMES[0]).write_bytes(b'altered')
   with self.assertRaises(ValueError):producer_receipt(self.identity,p)

 def test_producer_fd_race_hardlink_and_manifest_alias_refused(self):
  for which in [NAMES[0],'SHA256SUMS']:
   with tempfile.TemporaryDirectory(dir='.') as d:
    p=Path(d)
    for n,b in zip(NAMES,[b'product-html',b'product-module']):(p/n).write_bytes(b)
    (p/'SHA256SUMS').write_bytes(self.items[FILES[2]])
    alias=p/'alias';alias.write_bytes(b'wrong')
    actual_open=os.open
    def exchange(path,flags,*args,**kwargs):
     if path==which:
      (p/which).rename(p/'old')
      (p/which).symlink_to('alias')
     return actual_open(path,flags,*args,**kwargs)
    with patch('package_reuse.os.open',side_effect=exchange):
     with self.assertRaises((OSError,ValueError)):producer_receipt(self.identity,p)
  with tempfile.TemporaryDirectory(dir='.') as d:
   p=Path(d)
   for n,b in zip(NAMES,[b'product-html',b'product-module']):(p/n).write_bytes(b)
   (p/'SHA256SUMS').write_bytes(self.items[FILES[2]])
   actual_open=os.open
   def exchange_fifo(path,flags,*args,**kwargs):
    if path==NAMES[0]:
     self.assertTrue(flags&os.O_NONBLOCK)
     (p/path).rename(p/'old');os.mkfifo(p/path)
    return actual_open(path,flags,*args,**kwargs)
   with patch('package_reuse.os.open',side_effect=exchange_fifo):
    with self.assertRaises((OSError,ValueError)):producer_receipt(self.identity,p)
  with tempfile.TemporaryDirectory(dir='.') as d:
   p=Path(d)
   for n,b in zip(NAMES,[b'product-html',b'product-module']):(p/n).write_bytes(b)
   (p/'SHA256SUMS').write_bytes(self.items[FILES[2]])
   os.link(p/NAMES[0],p/'alias')
   with self.assertRaises(ValueError):producer_receipt(self.identity,p)

if __name__=='__main__':unittest.main()
