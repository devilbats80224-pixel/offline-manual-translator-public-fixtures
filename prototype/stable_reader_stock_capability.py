"""Read-only stock runner prerequisite census. No sandbox/reader execution."""
import json
import os
import re
import stat
import subprocess
import sys

BWRAP = '/usr/bin/bwrap'
DPKG = '/usr/bin/dpkg-query'
ENV = {'PATH': '/usr/bin:/bin', 'LANG': 'C.UTF-8'}
VERSION = re.compile(r'[0-9]+\.[0-9]+(?:\.[0-9]+)?')
NS_TYPES = ('user', 'mnt', 'net', 'pid', 'ipc')
CONTROLLERS = frozenset(('cpu', 'memory', 'pids'))


def classify(*, linux, nonroot, executable, package, version, interfaces, controllers):
    """Describe only observed prerequisites, never sandbox acceptance."""
    if linux is not True or nonroot is not True:
        primitive = 'unsupported-host'
    elif executable == 'missing':
        primitive = 'missing'
    elif executable != 'stock-regular' or package is not True or version is not True:
        primitive = 'unverified'
    else:
        primitive = 'stock-package-version-present'
    namespace = 'present' if interfaces is True else 'held'
    aggregate = 'present' if controllers is True else 'held'
    supported = primitive == 'stock-package-version-present' and namespace == aggregate == 'present'
    return {'schema': 'stable-reader-stock-capability-v1',
            'state': 'supported' if supported else 'held',
            'primitive': primitive,
            'namespaceInterfaces': namespace,
            'aggregateControllers': aggregate,
            'browserLaunched': False, 'sandboxLaunched': False,
            'isolationProved': False, 'activationAllowed': False}


def stock_regular(path):
    try:
        s = os.lstat(path)
        return ('stock-regular' if stat.S_ISREG(s.st_mode) and s.st_uid == 0
                and s.st_mode & stat.S_IXUSR
                and not s.st_mode & (stat.S_IWGRP | stat.S_IWOTH | stat.S_ISUID | stat.S_ISGID)
                else 'unverified')
    except FileNotFoundError:
        return 'missing'
    except OSError:
        return 'unverified'


def read_command(argv):
    # Fixed, already installed regular package tools only. No shell, raw
    # output, inherited environment, credential, installation or namespace.
    try:
        result = subprocess.run(argv, env=ENV, stdin=subprocess.DEVNULL,
                                stdout=subprocess.PIPE, stderr=subprocess.DEVNULL,
                                timeout=3, check=False)
        if result.returncode != 0 or len(result.stdout) > 256:
            return None
        return result.stdout.decode('ascii', 'strict').strip()
    except (OSError, UnicodeError, subprocess.SubprocessError):
        return None


def package_version(status, owner, version):
    # Status/version agreement is stock package metadata, not binary
    # attestation or evidence that a security patch is installed.
    if not isinstance(status, str) or not isinstance(owner, str) or not isinstance(version, str):
        return False
    fields = status.split('\t')
    if len(fields) != 2 or fields[0] != 'install ok installed' or owner != 'bubblewrap: /usr/bin/bwrap':
        return False
    match = re.fullmatch(r'bubblewrap (' + VERSION.pattern + r')', version)
    return bool(match and re.fullmatch(r'(?:[0-9]+:)?[0-9][A-Za-z0-9.+~:-]*', fields[1]) and
                re.split(r'[-+~]', fields[1].split(':')[-1], maxsplit=1)[0] == match[1])


def namespace_interfaces():
    try:
        return all(re.fullmatch(kind + r':\[[1-9][0-9]*\]', os.readlink('/proc/self/ns/' + kind))
                   is not None for kind in NS_TYPES)
    except OSError:
        return False


def controller_metadata(raw):
    if not isinstance(raw, str) or len(raw) > 1024:
        return False
    words = raw.split()
    return (len(words) == len(set(words)) and all(re.fullmatch('[a-z][a-z0-9_]*', w) for w in words)
            and CONTROLLERS <= set(words))


def aggregate_controllers():
    # Read only the standard cgroup-v2 controller list, never membership
    # paths, cgroup settings, limits or processes. Presence != delegation.
    try:
        with open('/sys/fs/cgroup/cgroup.controllers', 'r', encoding='ascii') as f:
            return controller_metadata(f.read(1025))
    except (OSError, UnicodeError):
        return False


def observe():
    linux = sys.platform == 'linux'
    nonroot = hasattr(os, 'geteuid') and os.geteuid() != 0
    executable = stock_regular(BWRAP) if linux and nonroot else 'unverified'
    package = version = False
    if executable == 'stock-regular' and stock_regular(DPKG) == 'stock-regular':
        status = read_command([DPKG, '-W', '-f=${Status}\\t${Version}', 'bubblewrap'])
        owner = read_command([DPKG, '-S', BWRAP])
        # Do not execute an unverified package path, even for --version.
        if isinstance(status, str) and status.startswith('install ok installed\t') and owner == 'bubblewrap: /usr/bin/bwrap':
            package = True
            version = package_version(status, owner, read_command([BWRAP, '--version']))
    return classify(linux=linux, nonroot=nonroot, executable=executable, package=package,
                    version=version, interfaces=linux and namespace_interfaces(),
                    controllers=linux and aggregate_controllers())


if __name__ == '__main__':
    result = observe()
    print(json.dumps(result, sort_keys=True))
    # Missing prerequisites are a genuine held capability check, not a
    # successful/ skipped isolation result. Supported still cannot activate.
    sys.exit(0 if result['state'] == 'supported' else 1)
