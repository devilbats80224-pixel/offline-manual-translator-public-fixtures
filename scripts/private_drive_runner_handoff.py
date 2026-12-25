"""Exact ephemeral runner-local source handoff; not a workflow or authority grant."""
import hashlib
import os
import stat
from pathlib import Path
from contextlib import contextmanager
from dataclasses import dataclass
from private_drive_source_reader import NOVELLUS_BYTES, NOVELLUS_SHA, Held, need

DIRECTORY = 'private-drive-novellus'
FILENAME = 'exact-source.pdf'

def exact_bytes(data):
    need(type(data) is bytes and len(data) == NOVELLUS_BYTES and
         data.startswith(b'%PDF-') and hashlib.sha256(data).hexdigest() == NOVELLUS_SHA,
         'runner-source-identity-held')
    return data

def root_path(root):
    p = Path(root)
    need(p.is_absolute() and p.resolve(strict=True) == p and p.is_dir(), 'runner-root-held')
    return p

def same_owned(path, original, kind):
    try:
        current = path.lstat()
        return kind(current.st_mode) and (current.st_dev,current.st_ino,current.st_uid) == (
            original.st_dev,original.st_ino,original.st_uid)
    except OSError:
        return False

@dataclass(frozen=True)
class OwnedHandoff:
    target: Path
    directory: os.stat_result
    file: os.stat_result

    def current(self):
        return (same_owned(self.target.parent, self.directory, stat.S_ISDIR) and
                same_owned(self.target, self.file, stat.S_ISREG))

    def cleanup(self):
        need(self.current(), 'runner-cleanup-identity-held')
        self.target.unlink()
        need(same_owned(self.target.parent, self.directory, stat.S_ISDIR),
             'runner-cleanup-directory-held')
        self.target.parent.rmdir()

def create_handoff(root, data):
    exact_bytes(data)
    directory = root_path(root) / DIRECTORY
    directory.mkdir(mode=0o700)
    owned_directory = directory.lstat()
    target = directory / FILENAME
    owned_file = None
    try:
        fd = os.open(target, os.O_WRONLY | os.O_CREAT | os.O_EXCL | os.O_NOFOLLOW, 0o600)
        with os.fdopen(fd, 'wb') as output:
            owned_file = os.fstat(output.fileno())
            output.write(data)
            output.flush()
        need(read_handoff(root) == data, 'runner-source-readback-held')
        receipt = OwnedHandoff(target, owned_directory, owned_file)
        need(receipt.current(), 'runner-source-identity-held')
    except BaseException:
        # Only clean resources actually acquired by this call. Preserve the
        # original failure even if a foreign entry blocks owned-dir cleanup.
        try:
            if same_owned(directory, owned_directory, stat.S_ISDIR):
                if owned_file is not None and same_owned(target, owned_file, stat.S_ISREG):
                    target.unlink()
                if same_owned(directory, owned_directory, stat.S_ISDIR):
                    directory.rmdir()
        except OSError:
            pass
        raise
    return receipt

def read_handoff(root):
    directory = root_path(root) / DIRECTORY
    d = directory.lstat()
    need(stat.S_ISDIR(d.st_mode) and stat.S_IMODE(d.st_mode) == 0o700 and d.st_uid == os.getuid(),
         'runner-directory-held')
    fd = os.open(directory / FILENAME, os.O_RDONLY | os.O_NOFOLLOW | os.O_NONBLOCK)
    with os.fdopen(fd, 'rb') as source:
        info = os.fstat(source.fileno())
        need(stat.S_ISREG(info.st_mode) and stat.S_IMODE(info.st_mode) == 0o600 and
             info.st_uid == os.getuid() and info.st_nlink == 1 and info.st_size == NOVELLUS_BYTES,
             'runner-file-held')
        data = source.read(NOVELLUS_BYTES+1)
        after = os.fstat(source.fileno())
        need((info.st_dev, info.st_ino, info.st_size, info.st_mtime_ns, info.st_ctime_ns) ==
             (after.st_dev, after.st_ino, after.st_size, after.st_mtime_ns, after.st_ctime_ns),
             'runner-file-drift-held')
    return exact_bytes(data)

@contextmanager
def handoff(root, data):
    receipt = create_handoff(root, data)
    need(receipt.current(), 'runner-handoff-identity-held')
    try:
        yield receipt.target
    except BaseException:
        try:
            receipt.cleanup()
        except (Held,OSError):
            pass
        raise
    else:
        receipt.cleanup()

# Exact explicit allowlist. Do not carry inherited arbitrary environment values.
ENV_KEYS = ('PATH','HOME','USER','LOGNAME','LANG','LC_ALL','LC_CTYPE','TZ',
            'RUNNER_TEMP','GITHUB_WORKSPACE','CI','GITHUB_ACTIONS',
            'PLAYWRIGHT_BROWSERS_PATH')
def candidate_environment(env):
    return {k:env[k] for k in ENV_KEYS if type(env.get(k)) is str}
