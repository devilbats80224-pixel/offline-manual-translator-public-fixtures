import unittest
from stable_reader_stock_capability import classify, package_version, controller_metadata


class StockCapabilityTest(unittest.TestCase):
    def setUp(self):
        self.good = dict(linux=True, nonroot=True, executable='stock-regular',
                         package=True, version=True, interfaces=True, controllers=True)

    def test_closed_supported_is_prerequisites_only(self):
        result = classify(**self.good)
        self.assertEqual(result, {'schema': 'stable-reader-stock-capability-v1',
            'state': 'supported', 'primitive': 'stock-package-version-present',
            'namespaceInterfaces': 'present', 'aggregateControllers': 'present',
            'browserLaunched': False, 'sandboxLaunched': False,
            'isolationProved': False, 'activationAllowed': False})

    def test_every_missing_prerequisite_holds_without_raw_input(self):
        for key, value in [('linux', False), ('nonroot', False), ('executable', 'missing'),
                           ('executable', '/synthetic/unverified'), ('package', False),
                           ('version', False), ('interfaces', False), ('controllers', False)]:
            with self.subTest(key=key, value=value):
                result = classify(**{**self.good, key: value})
                self.assertEqual(result['state'], 'held')
                self.assertFalse(result['activationAllowed'])
                self.assertFalse(result['sandboxLaunched'])
                self.assertFalse(result['isolationProved'])
                self.assertNotIn('/synthetic', str(result))

    def test_exact_stock_version_metadata(self):
        self.assertTrue(package_version('install ok installed\t0.9.0-1ubuntu1', 'bubblewrap: /usr/bin/bwrap', 'bubblewrap 0.9.0'))
        for bad in [('install ok installed\t0.9.0-1ubuntu1', 'foreign: /usr/bin/bwrap', 'bubblewrap 0.9.0'),
                    ('install ok installed\t0.9.0-1ubuntu1', 'bubblewrap: /usr/bin/bwrap', 'bubblewrap 0.8.0'),
                    ('deinstall ok config-files\t0.9.0-1ubuntu1', 'bubblewrap: /usr/bin/bwrap', 'bubblewrap 0.9.0'),
                    ('install ok installed\t0.9.0-1ubuntu1', 'bubblewrap: /usr/bin/bwrap', 'arbitrary 0.9.0')]:
            self.assertFalse(package_version(*bad))

    def test_required_aggregate_controller_metadata_only(self):
        self.assertTrue(controller_metadata('cpuset cpu io memory pids\n'))
        for bad in ('cpu memory', 'cpu memory pids cpu', 'cpu memory pids /synthetic', 'cpu memory pids ' + 'x'*1025, None):
            self.assertFalse(controller_metadata(bad))

    def test_observer_never_executes_unverified_or_missing_binary(self):
        from unittest.mock import patch
        import stable_reader_stock_capability as probe
        with patch.object(probe.sys, 'platform', 'linux'), patch.object(probe.os, 'geteuid', return_value=1001), \
             patch.object(probe, 'namespace_interfaces', return_value=True), patch.object(probe, 'aggregate_controllers', return_value=True):
            with patch.object(probe, 'stock_regular', return_value='missing'), patch.object(probe, 'read_command') as run:
                self.assertEqual(probe.observe()['state'], 'held')
                run.assert_not_called()
            with patch.object(probe, 'stock_regular', return_value='stock-regular'), \
                 patch.object(probe, 'read_command', side_effect=['install ok installed\t0.9.0-1', 'foreign: /usr/bin/bwrap']) as run:
                self.assertEqual(probe.observe()['state'], 'held')
                self.assertEqual(run.call_count, 2)
            with patch.object(probe, 'stock_regular', return_value='stock-regular'), \
                 patch.object(probe, 'read_command', side_effect=['install ok installed\t0.9.0-1',
                     'bubblewrap: /usr/bin/bwrap', 'bubblewrap 0.9.0']) as run:
                self.assertEqual(probe.observe()['state'], 'supported')
                self.assertEqual(run.call_count, 3)
                self.assertEqual(run.call_args.args[0], ['/usr/bin/bwrap', '--version'])
