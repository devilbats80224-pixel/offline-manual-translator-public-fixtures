import tempfile,unittest,os,shutil,sys
from unittest.mock import patch
from pathlib import Path
import test_package_reuse as fixtures
from consume_package import checked_extract,command_bytes

class ConsumerTest(unittest.TestCase):
 def test_exact_package_only_post_copy_readback_and_exclusive_dist(self):
  fixture=fixtures.PackageReuse();fixture.setUp()
  with tempfile.TemporaryDirectory(dir='.') as temp:
   dest=Path(temp)/'dist'
   proof=checked_extract(fixture.p,fixture.run,fixture.job,fixture.artifact,fixture.zip,dest)
   self.assertTrue(proof['diagnosticOnly']);self.assertFalse(proof['releaseAccepted'])
   self.assertEqual({x.name for x in dest.iterdir()},{'維修手冊_離線翻譯.html','sop-contextual-session-v1.mjs','SHA256SUMS'})
   with self.assertRaises(ValueError):checked_extract(fixture.p,fixture.run,fixture.job,fixture.artifact,fixture.zip,dest)
 def test_failed_identity_no_dist_created(self):
  fixture=fixtures.PackageReuse();fixture.setUp()
  with tempfile.TemporaryDirectory(dir='.') as temp:
   dest=Path(temp)/'dist'
   with self.assertRaises(ValueError):checked_extract(fixture.p,{**fixture.run,'head_sha':'f'*40},fixture.job,fixture.artifact,fixture.zip,dest)
   self.assertFalse(dest.exists())

 def test_parent_exchange_and_existing_alias_refuse_without_writes(self):
  fixture=fixtures.PackageReuse();fixture.setUp()
  with tempfile.TemporaryDirectory(dir='.') as temp:
   root=Path(temp);parent=root/'harness';parent.mkdir();other=root/'other';other.mkdir();dest=parent/'dist'
   actual_open=os.open
   def exchange(path,flags,*args,**kwargs):
    if path==parent:
     parent.rename(root/'old');parent.symlink_to(other.resolve(),target_is_directory=True)
    return actual_open(path,flags,*args,**kwargs)
   with patch('consume_package.os.open',side_effect=exchange):
    with self.assertRaises((OSError,ValueError)):checked_extract(fixture.p,fixture.run,fixture.job,fixture.artifact,fixture.zip,dest)
   self.assertFalse((other/'dist').exists())
  with tempfile.TemporaryDirectory(dir='.') as temp:
   root=Path(temp);dest=root/'dist';dest.symlink_to(root/'missing')
   with self.assertRaises((OSError,ValueError)):checked_extract(fixture.p,fixture.run,fixture.job,fixture.artifact,fixture.zip,dest)
   self.assertTrue(dest.is_symlink())

 def test_same_bytes_directory_swap_during_post_copy_rejected(self):
  fixture=fixtures.PackageReuse();fixture.setUp()
  with tempfile.TemporaryDirectory(dir='.') as temp:
   root=Path(temp);dest=root/'dist';actual_open=os.open;swapped=False
   def exchange(path,flags,*args,**kwargs):
    nonlocal swapped
    if path=='維修手冊_離線翻譯.html' and flags&os.O_ACCMODE==os.O_RDONLY and not swapped:
     swapped=True;dest.rename(root/'original');shutil.copytree(root/'original',dest)
    return actual_open(path,flags,*args,**kwargs)
   with patch('consume_package.os.open',side_effect=exchange):
    with self.assertRaises(ValueError):checked_extract(fixture.p,fixture.run,fixture.job,fixture.artifact,fixture.zip,dest)
   self.assertTrue(swapped)
 def test_stream_cap_and_timeout_bound_metadata_command(self):
  self.assertEqual(command_bytes([sys.executable,'-c','print("ok")'],32,2),b'ok\n')
  with self.assertRaises(ValueError):command_bytes([sys.executable,'-c','print("x"*100000)'],32,2)
  with self.assertRaises(ValueError):command_bytes([sys.executable,'-c','import time;time.sleep(1)'],32,.02)

if __name__=='__main__':unittest.main()
