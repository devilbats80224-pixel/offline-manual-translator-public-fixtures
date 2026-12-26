import copy
import json
from unittest.mock import patch
import tempfile
import unittest
from pathlib import Path
from stable_reader_native_service import (Held,PROPS,CHROME_VERSION,host_properties,sandbox_page,receipt,verify_capsule,state_observation,namespace_diagnostic,unit_journal_diagnostic)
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
    def test_scoped_namespace_diagnostic_closed_and_no_raw_output(self):
        unit='stable-reader-synthetic-7-1.service'
        def raw(*rows):return b'\n'.join(json.dumps(r).encode() for r in rows)
        def msg(text,**extra):return dict(UNIT=unit,MESSAGE=text,**extra)
        mount=msg('Failed to set up mount namespace: /private/DO-NOT-PRINT: Permission denied')
        generic=msg('Failed at step NAMESPACE spawning /private/other: Permission denied')
        foreign={'UNIT':'stable-reader-synthetic-8-1.service','MESSAGE':'Failed to set up network namespace: Operation not permitted'}
        self.assertEqual(namespace_diagnostic(raw(mount,generic,foreign),unit),dict(namespace='mount',reason='permission-denied',matched=2))
        self.assertEqual(namespace_diagnostic(raw(foreign),unit),dict(namespace='unknown',reason='unknown',matched=0))
        self.assertEqual(namespace_diagnostic(raw(msg('Failed to set up network namespace: Operation not permitted')),unit),dict(namespace='network',reason='operation-not-permitted',matched=1))
        self.assertEqual(namespace_diagnostic(raw(msg('Failed to establish namespace: No such file or directory')),unit),dict(namespace='namespace-unspecified',reason='path-unavailable',matched=1))
        self.assertEqual(namespace_diagnostic(b'x'*65537,unit)['matched'],0)
        self.assertEqual(namespace_diagnostic(raw(msg('Failed private /tmp namespace: not supported')),unit)['namespace'],'private-tmp')
        self.assertEqual(namespace_diagnostic(raw(msg('Failed private home namespace: permission denied')),unit)['namespace'],'private-home')
        self.assertEqual(namespace_diagnostic(raw({'MESSAGE':mount['MESSAGE']}),unit)['matched'],0)
        with self.assertRaises(Held):namespace_diagnostic(raw(mount),'foreign.service')
        with patch('stable_reader_native_service.subprocess.run') as run:
            run.return_value.returncode=0;run.return_value.stdout=raw(mount)
            self.assertEqual(unit_journal_diagnostic(unit)['namespace'],'mount')
            args,kwargs=run.call_args
            self.assertIn('--unit',args[0]);self.assertIn(unit,args[0])
            self.assertIn('--lines=16',args[0]);self.assertEqual(kwargs['timeout'],5)
            run.return_value.returncode=1
            self.assertEqual(unit_journal_diagnostic(unit)['reason'],'journal-unavailable')
        self.assertNotIn('DO-NOT-PRINT',json.dumps(namespace_diagnostic(raw(mount),unit)))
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
