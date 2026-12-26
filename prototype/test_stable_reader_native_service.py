import copy
import tempfile
import unittest
from pathlib import Path
from stable_reader_native_service import (Held,PROPS,CHROME_VERSION,host_properties,sandbox_page,receipt,verify_capsule,state_observation)
from stable_reader_synthetic import build,identity

class NativeServiceTests(unittest.TestCase):
    def test_properties_exact(self):
        expected={**PROPS,'ReadOnlyPaths':'/var/lib/synthetic/capsule'}
        def raw(d):return '\n'.join(f'{k}={v}' for k,v in d.items())
        host_properties(raw(expected),Path(expected['ReadOnlyPaths']))
        for k in PROPS:
            wrong=dict(expected,**{k:'foreign'})
            with self.subTest(k=k),self.assertRaisesRegex(Held,'^host-property-mismatch-'+k+'$'):host_properties(raw(wrong),Path(expected['ReadOnlyPaths']))
        with self.assertRaisesRegex(Held,'^host-properties-format$'):host_properties(raw(expected)+'\nPrivateNetwork=no',Path(expected['ReadOnlyPaths']))
        missing=dict(expected);del missing['CapabilityBoundingSet']
        with self.assertRaisesRegex(Held,'^host-property-missing-CapabilityBoundingSet$'):host_properties(raw(missing),Path(expected['ReadOnlyPaths']))
    def test_closed_early_service_state(self):
        state=state_observation('LoadState=loaded\nActiveState=failed\nSubState=failed\nResult=exit-code\nExecMainCode=1\nExecMainStatus=226')
        self.assertEqual(state,dict(LoadState='loaded',ActiveState='failed',SubState='failed',Result='exit-code',ExecMainCode=1,ExecMainStatus=226))
        unknown=state_observation('LoadState=opaque\nActiveState=\nExecMainStatus=foreign')
        self.assertTrue(all(v is None or v=='unknown' for v in unknown.values()))
        with self.assertRaises(Held):state_observation('Environment=must-not-output')
        with self.assertRaises(Held):state_observation('ActiveState=active\nActiveState=failed')
    def test_native_sandbox_requires_actual_complete_rows(self):
        good=b'<table><tr><td>PID namespaces</td><td>Yes</td></tr><tr><td>Network namespaces</td><td>Yes</td></tr><tr><td>Seccomp-BPF sandbox</td><td>Yes</td></tr></table><p>You are adequately sandboxed.</p>'
        sandbox_page(good)
        for x in [good.replace(b'Yes',b'No',1),good.replace(b'You are adequately sandboxed.',b'You are not adequately sandboxed!'),
                  b'<script>'+good+b'</script>',good+b'<tr><td>PID namespaces</td><td>Yes</td></tr>']:
            with self.assertRaises(Held):sandbox_page(x)
    def test_receipt_no_weak_or_foreign_namespace(self):
        d=dict(schema='stable-reader-native-systemd-v1',uid=60001,gid=60001,manifestSHA='a'*64,
            browserVersion=CHROME_VERSION,networkNamespace='net:[2]',mountNamespace='mnt:[2]',
            sandbox=True,browserMarker=True,hostCanaryDenied=True,inputReadonly=True,rawPrivateSource=False)
        receipt(d,'a'*64,'net:[1]','mnt:[1]',1001)
        for k,v in [('uid',0),('uid',1001),('networkNamespace','net:[1]'),('mountNamespace','mnt:[1]'),
                    ('manifestSHA','b'*64),('sandbox',False),('browserMarker',False),('hostCanaryDenied',False),('inputReadonly',False),
                    ('rawPrivateSource',True),('browserVersion','foreign')]:
            with self.subTest(k=k),self.assertRaises(Held):receipt(dict(d,**{k:v}),'a'*64,'net:[1]','mnt:[1]',1001)
    def test_service_rechecks_capsule(self):
        with tempfile.TemporaryDirectory() as tmp:
            p=Path(tmp)/'capsule';d=build(p,identity('1','1','a'*40))
            verify_capsule(p,d)
            (p/'index.html').write_bytes(b'tampered')
            with self.assertRaises(Held):verify_capsule(p,d)
