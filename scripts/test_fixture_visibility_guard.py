"""Execute only exact extracted CI identity gates on synthetic event metadata."""
import os
from pathlib import Path
import subprocess
import textwrap
import unittest

ROOT=Path(__file__).resolve().parents[1]
FILES=[
    (ROOT/'.github/workflows/private-asml12-merged-source.yml','shell'),
    (ROOT/'.github/workflows/verify-fixtures.yml','shell'),
    (ROOT/'ci/private-asml12-source-browser.mjs','node'),
]
def extract(path,lang):
    mark='#' if lang=='shell' else '//'
    start=mark+' BEGIN EXACT PUBLIC FIXTURE IDENTITY'
    end=mark+' END EXACT PUBLIC FIXTURE IDENTITY'
    lines=path.read_text().splitlines()
    a=[i for i,v in enumerate(lines) if v.strip()==start]
    b=[i for i,v in enumerate(lines) if v.strip()==end]
    assert len(a)==len(b)==1 and a[0]<b[0]
    return textwrap.dedent('\n'.join(lines[a[0]+1:b[0]]))
def succeeds(source,lang,env):
    args=['bash','-euo','pipefail','-c',source] if lang=='shell' else [
        'node','--input-type=module','-e',"import assert from 'node:assert/strict';\n"+source]
    return subprocess.run(args,env={'PATH':os.environ['PATH'],**env},
        stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL,timeout=5).returncode==0

class Visibility(unittest.TestCase):
    def test_all_actual_guards(self):
        approved={'GITHUB_REPOSITORY':'devilbats80224-pixel/offline-manual-translator-public-fixtures',
                  'PRIVATE_REPO':'false','PRIVATE_REPO_ID':'1509056338','REPO_OWNER_ID':'260052141',
                  'GITHUB_EVENT_NAME':'pull_request','PR_HEAD_REPO_ID':'1509056338'}
        for p,lang in FILES:
            gate=extract(p,lang)
            for event in ['pull_request','push','workflow_dispatch']:
                with self.subTest(file=p.name,event=event):
                    self.assertTrue(succeeds(gate,lang,approved|{'GITHUB_EVENT_NAME':event,'PR_HEAD_REPO_ID':'1509056338' if event=='pull_request' else ''}))
            for bad in [
                {'PRIVATE_REPO':'true'},{'PRIVATE_REPO':''},
                {'PRIVATE_REPO_ID':'1'},{'REPO_OWNER_ID':'1'},
                {'GITHUB_REPOSITORY':'example/foreign'},
                {'PR_HEAD_REPO_ID':'1'},{'PR_HEAD_REPO_ID':''},
                {'GITHUB_EVENT_NAME':'pull_request_target'},
                {'GITHUB_EVENT_NAME':'push'}, # nonempty PR metadata on push
            ]:
                with self.subTest(file=p.name,bad=list(bad)):
                    self.assertFalse(succeeds(gate,lang,approved|bad))
if __name__=='__main__':unittest.main()
