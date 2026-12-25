import pathlib
import os
import tempfile
import unittest
from unittest.mock import patch
import private_drive_runner_handoff as scope

ROOT=pathlib.Path(__file__).resolve().parent.parent
PDF=b'%PDF-1.7\nsynthetic exact-source only'
class HandoffTests(unittest.TestCase):
    def setUp(self):
        self.tmp=tempfile.TemporaryDirectory(prefix='test-runner-source-',dir=ROOT)
        self.addCleanup(self.tmp.cleanup)
        self.root=pathlib.Path(self.tmp.name).resolve()
        import hashlib
        self.patch=patch.multiple(scope,NOVELLUS_BYTES=len(PDF),NOVELLUS_SHA=hashlib.sha256(PDF).hexdigest())
        self.patch.start();self.addCleanup(self.patch.stop)
    def test_exact_write_read_cleanup_and_exception(self):
        with self.assertRaisesRegex(RuntimeError,'synthetic'):
            with scope.handoff(self.root, PDF) as path:
                self.assertEqual(path.stat().st_mode&0o777,0o600)
                self.assertEqual(path.parent.stat().st_mode&0o777,0o700)
                self.assertEqual(scope.read_handoff(self.root),PDF)
                raise RuntimeError('synthetic')
        self.assertEqual(list(self.root.iterdir()),[])
    def test_wrong_hash_size_and_duplicate_refused(self):
        for bad in [PDF[:-1],PDF+b'x',PDF[:-1]+b'x']:
            with self.assertRaises(scope.Held): scope.create_handoff(self.root,bad)
            self.assertEqual(list(self.root.iterdir()),[])
        with scope.handoff(self.root,PDF):
            with self.assertRaises(FileExistsError):scope.create_handoff(self.root,PDF)
    def test_symlink_foreign_and_hardlink_refused(self):
        other=self.root/'foreign';other.write_bytes(PDF);other.chmod(0o600)
        base=self.root/scope.DIRECTORY;base.mkdir(mode=0o700)
        target=base/scope.FILENAME
        target.symlink_to(other)
        with self.assertRaises(OSError):scope.read_handoff(self.root)
        target.unlink();os.link(other,target)
        with self.assertRaises(scope.Held):scope.read_handoff(self.root)
    def test_foreign_target_after_exclusive_open_failure_is_preserved(self):
        real_open=os.open
        def collision(target, flags, mode):
            with open(target,'xb') as out:out.write(b'foreign')
            return real_open(target, flags, mode)
        with patch.object(scope.os,'open',side_effect=collision):
            with self.assertRaises(FileExistsError):scope.create_handoff(self.root,PDF)
        target=self.root/scope.DIRECTORY/scope.FILENAME
        self.assertEqual(target.read_bytes(),b'foreign')
    def test_replaced_file_during_readback_is_preserved(self):
        target=self.root/scope.DIRECTORY/scope.FILENAME
        original=target.with_name('original-kept')
        def replace_then_fail(_):
            target.rename(original)
            target.write_bytes(b'foreign')
            raise scope.Held('injected-original-failure')
        with patch.object(scope,'read_handoff',side_effect=replace_then_fail):
            with self.assertRaisesRegex(scope.Held,'injected-original-failure'):
                scope.create_handoff(self.root,PDF)
        self.assertEqual(target.read_bytes(),b'foreign')
        self.assertEqual(original.read_bytes(),PDF)
    def test_replacement_after_create_return_not_readopted(self):
        original_create=scope.create_handoff
        kept=self.root/'original-kept'
        def replace_after_create(root,data):
            receipt=original_create(root,data)
            receipt.target.rename(kept)
            receipt.target.write_bytes(b'foreign')
            return receipt
        with patch.object(scope,'create_handoff',side_effect=replace_after_create):
            with self.assertRaisesRegex(scope.Held,'runner-handoff-identity-held'):
                with scope.handoff(self.root,PDF):self.fail('foreign yielded')
        self.assertEqual(kept.read_bytes(),PDF)
        self.assertEqual((self.root/scope.DIRECTORY/scope.FILENAME).read_bytes(),b'foreign')
    def test_replaced_directory_never_cleaned_even_with_same_file(self):
        target=self.root/scope.DIRECTORY/scope.FILENAME
        kept=self.root/'original-dir'
        with self.assertRaisesRegex(scope.Held,'runner-cleanup-identity-held'):
            with scope.handoff(self.root,PDF) as path:
                path.parent.rename(kept)
                path.parent.mkdir(mode=0o700)
                (kept/path.name).rename(path)
        self.assertEqual(target.read_bytes(),PDF)
        self.assertTrue(kept.is_dir())
    def test_initial_body_error_survives_cleanup_identity_hold(self):
        with self.assertRaisesRegex(RuntimeError,'original-body-failure'):
            with scope.handoff(self.root,PDF) as path:
                path.rename(path.with_name('original-kept'))
                path.write_bytes(b'foreign')
                raise RuntimeError('original-body-failure')
        self.assertEqual((self.root/scope.DIRECTORY/scope.FILENAME).read_bytes(),b'foreign')
    def test_no_credential_or_oidc_in_candidate_environment(self):
        self.assertEqual(scope.candidate_environment({'PATH':'synthetic','GITHUB_ACTIONS':'true',
           'PRIVATE_DRIVE_ACCESS_TOKEN':'x','PRIVATE_DRIVE_FOLDER_ID':'x','ACTIONS_ID_TOKEN_REQUEST_TOKEN':'x',
           'ACTIONS_ID_TOKEN_REQUEST_URL':'x','GITHUB_TOKEN':'x','GOOGLE_APPLICATION_CREDENTIALS':'x',
           'GOOGLE_GHA_CREDS_PATH':'x','NODE_OPTIONS':'x','PYTHONPATH':'x'}),
           {'PATH':'synthetic','GITHUB_ACTIONS':'true'})
