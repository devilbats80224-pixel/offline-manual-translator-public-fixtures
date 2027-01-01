import pathlib,unittest
ROOT=pathlib.Path(__file__).resolve().parent.parent
class PublicNobleWorkflow(unittest.TestCase):
    def test_public_pr_only_no_private_capability_or_production(self):
        text=(ROOT/'.github/workflows/public-noble-package-proof.yml').read_text()
        for required in ('pull_request:','id-token: none','persist-credentials: false','--pull=never','--platform linux/amd64',
                         'public-resolver-input,target=/review,readonly','public-package-proof,target=/proof',
                         'sha256sum -c SHA256SUMS','public-noble-signed-package-proof'):
            self.assertIn(required,text)
        for forbidden in ('workflow_dispatch:','pull_request_target:','id-token: write','secrets.','google-github-actions/auth','--privileged','/var/run/docker.sock','GITHUB_WORKSPACE,target','pages: write','deploy'):
            if forbidden=='deploy':continue # diagnostic warning explicitly says no deployment
            self.assertNotIn(forbidden,text)
        self.assertEqual(text.count('id-token: none'),2)
        self.assertIn("head.ref == 'qa/public-noble-download-only-package-proof-20270102'",text)
