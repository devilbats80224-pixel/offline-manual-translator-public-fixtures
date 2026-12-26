"""Exact owner-approved fixture source set; no network or raw PDF output."""
import hashlib
import json
import pathlib
import re
import subprocess
import urllib.parse

ROOT=pathlib.Path(__file__).resolve().parent.parent
PIN='c541d06f9f639a0164397b11d2cb610c4b4939c925ad427cfaa6b44715c65168'
HOSTS={'www.foamtecintlwcc.com','foamtecintlwcc.com','nano-fab.git-pages.rit.edu','www.cnfusers.cornell.edu','web.mit.edu','research.yale.edu','ncf.uic.edu','wp.optics.arizona.edu','www.nanofab.utah.edu','mfc.arizona.edu'}
def need(ok,label):
    if not ok: raise SystemExit('Fixture guard failed: '+label)
# Historical output diagnostics use short-lived raw Actions receipts. Keep their
# mandatory proof on changes to the diagnostic contract or fixed source, not on
# unrelated owner-bank maintenance. The fixture integrity workflow remains global.
def verify_diagnostic_scope(workflow):
    expected_prefix = '''name: Private fixed public-fixture output diagnostics
on:
  pull_request:
    paths:
      - '.github/workflows/private-fixed-fixture-output.yml'
      - 'ci/private-fixture-*.mjs'
      - 'ci/private-output-*'
      - 'ci/output-selection.json'
      - 'ci/prior-served-output-proof.json'
      - 'manifest.json'
      - 'fixtures/**'
  push:
    branches: [review/private-fixed-fixture-output-295bef]
  workflow_dispatch:
permissions:
'''
    return workflow.startswith(expected_prefix)

need(verify_diagnostic_scope((ROOT/'.github/workflows/private-fixed-fixture-output.yml').read_text()),'historical diagnostic trigger must be scope-limited, retain manual evidence and actual source changes')
m=json.loads((ROOT/'manifest.json').read_text())
need(set(m)=={'schema','scope','manifestSHA','rows'} and type(m['schema']) is int and m['schema']==1 and m['manifestSHA']==PIN,'manifest identity')
rows=m['rows'];need(type(rows) is list and len(rows)==51,'exact 51')
raw=json.dumps(rows,sort_keys=True,separators=(',',':')).encode()
need(hashlib.sha256(raw).hexdigest()==PIN,'manifest canonical SHA')
ids=set();digests=set();total=pages=0
for row in rows:
    need(type(row) is dict and set(row)=={'id','sha256','bytes','pages','sourceUrl'},'manifest field scope')
    ident=row['id'];need(type(ident) is str and re.fullmatch('[a-z0-9-]{1,80}',ident) and ident not in ids,'unique fixture ID')
    s=row['sha256'];need(type(s) is str and re.fullmatch('[a-f0-9]{64}',s) and s not in digests,'unique byte SHA')
    ids.add(ident);digests.add(s)
    n,p=row['bytes'],row['pages'];need(type(n) is int and 0<n<=24*1024*1024 and type(p) is int and 0<p<=120,'bounded byte/page counts')
    u=urllib.parse.urlsplit(row['sourceUrl'])
    need(u.scheme=='https' and u.hostname in HOSTS and not(u.username or u.password or u.port or u.query or u.fragment) and u.path.startswith('/'),'official source metadata')
    file=ROOT/'fixtures'/(ident+'.pdf')
    need(file.resolve()==file and file.is_file() and not file.is_symlink(),'regular contained fixture')
    h=hashlib.sha256()
    with file.open('rb') as f:
        need(f.read(5)==b'%PDF-','PDF signature')
        f.seek(0)
        for block in iter(lambda:f.read(1024*1024),b''):h.update(block)
    need(file.stat().st_size==n and h.hexdigest()==s,'fixture bytes '+ident)
    # PDF info is consumed, not printed: output may include publisher metadata.
    proc=subprocess.run(['pdfinfo',str(file)],capture_output=True,text=True,timeout=15)
    match=re.search(r'^Pages:\s+(\d+)\s*$',proc.stdout,re.M)
    need(proc.returncode==0 and match is not None and int(match[1])==p,'fixture page count '+ident)
    total+=n;pages+=p
expected={'.gitattributes','.github/workflows/private-combined-390-package.yml','ci/owner-contextual-approval-import-390.json','ci/owner-contextual-approval-import-390-custody.json','ci/private-fo04-save-readiness-browser.mjs','.github/workflows/private-contextual-approval-batch.yml','.github/workflows/private-contextual-approved-delta.yml','.github/workflows/private-fixed-fixture-output.yml','.github/workflows/verify-fixtures.yml','.gitignore','README.md','ci/output-selection.json','ci/owner-reviewed-corpus-bank-346-custody.json','ci/owner-reviewed-corpus-bank-346.json','ci/owner-reviewed-corpus-correction-delta-43.json','ci/prior-contextual-source-runtime-evidence-346.json','ci/prior-served-output-proof.json','ci/private-contextual-approval-run.mjs','ci/private-contextual-delta-run.mjs','ci/private-contextual-delta-scope.mjs','ci/private-contextual-delta-scope.test.mjs','ci/private-contextual-proof-identity.mjs','ci/private-contextual-proof-identity.test.mjs','ci/private-fixture-output-aggregate.mjs','ci/private-fixture-output-observation.mjs','ci/private-fixture-output-observation.test.mjs','ci/private-fixture-output-run.mjs','ci/private-fixture-pdf-viewport.test.mjs','ci/private-fixture-selection.mjs','ci/private-fixture-selection.test.mjs','ci/private-output-final-proof.py','ci/private-output-retry-pins.json','ci/private-output-retry-scope.py','manifest.json','scripts/verify_fixtures.py','.github/workflows/private-operational-source-11.yml','ci/private-operational-source-run.mjs','ci/private-operational-source.test.mjs','ci/owner-reviewed-operational-delta-11.json','.github/workflows/private-partial-context-18.yml','ci/private-partial-context-run.mjs','ci/private-partial-context.test.mjs','ci/owner-reviewed-partial-context-delta-18.json','.github/workflows/private-visible-callouts-39.yml','ci/private-visible-callouts-source-run.mjs','ci/private-visible-callouts-source.test.mjs','ci/owner-reviewed-visible-callouts-39.json','.github/workflows/private-visible-new22.yml','ci/private-visible-new22-run.mjs','ci/private-visible-new22.test.mjs','ci/owner-reviewed-visible-new22.json','.github/workflows/private-residual-next25.yml','ci/private-residual-next25-run.mjs','ci/private-residual-next25.test.mjs','ci/owner-reviewed-residual-next25.json','ci/owner-reviewed-residual-next25-anchor.json','.github/workflows/private-fo22-compound-native-stage.yml','ci/private-fo22-compound-native-stage.mjs','.github/workflows/private-fo14-title-native-direct.yml','.github/workflows/private-fo14-title-direct-custody.yml','ci/fo14-title-reviewed-code.patch','ci/private-fo14-title-native-direct.mjs','ci/private-fo14-title-direct-custody.py','.github/workflows/private-fo14-title-serial.yml','.github/workflows/private-fo14-title-serial-custody.yml','ci/fo14-title-serial-reviewed-code.patch','ci/owner-reviewed-fo14-title-pack-8.json','ci/private-fo14-title-serial.mjs','ci/private-fo14-title-serial-custody.py','.github/workflows/private-existing-correct24.yml','ci/private-existing-correct24-run.mjs','ci/private-existing-correct24.test.mjs','ci/owner-reviewed-existing-correct24.json','ci/owner-reviewed-existing-correct24-anchor.json','.github/workflows/private-existing-next13.yml','ci/private-existing-next13-run.mjs','ci/private-existing-next13.test.mjs','ci/owner-reviewed-existing-next13.json','ci/owner-reviewed-existing-next13-anchor.json','.github/workflows/private-held3-repair.yml','ci/private-held3-repair-run.mjs','ci/private-held3-repair.test.mjs','ci/held3-prior-route-proof.json','ci/held3-terminology-reviewed.patch','.github/workflows/private-held2-quality.yml','ci/private-held2-quality-run.mjs','ci/private-held2-quality.test.mjs','ci/held2-prior-route-proof.json','ci/held2-quality-amendments.json','.github/workflows/private-operational20.yml','ci/private-operational20-run.mjs','ci/private-operational20.test.mjs','ci/owner-reviewed-operational20.json','ci/owner-reviewed-operational20-anchor.json','.github/workflows/private-held1-amat.yml','ci/private-held1-amat-run.mjs','ci/private-held1-amat.test.mjs','ci/held1-prior-route-proof.json','ci/held1-canonical-amendment.json','.github/workflows/private-operational80.yml','ci/private-operational80-run.mjs','ci/private-operational80.test.mjs','ci/owner-reviewed-operational80.json','ci/owner-reviewed-operational80-anchor.json'}|{'ci/fo22-ordinary-save-reviewed-code.patch', '.github/workflows/private-fo22-ordinary-save.yml', 'ci/owner-reviewed-fo22-compound-pack-2.json', 'ci/private-fo22-compound-ordinary-save-browser.mjs','.github/workflows/private-held17-wording.yml','ci/private-held17-wording-run.mjs','ci/private-held17-wording.test.mjs','ci/held17-prior-route-proof.json','ci/held17-target-amendments.json','ci/held17-reviewed-wording.patch','.github/workflows/private-highrisk87.yml','ci/private-highrisk87-run.mjs','ci/private-highrisk87.test.mjs','ci/owner-reviewed-highrisk87.json','ci/owner-reviewed-highrisk87-anchor.json','ci/highrisk87-prior-operational80-proof.json'}|{'.github/workflows/private-figures181.yml','ci/private-figures181-run.mjs','ci/private-figures181.test.mjs','ci/owner-reviewed-figures181.json','ci/owner-reviewed-figures181-anchor.json'}|{'.github/workflows/private-held39-wording.yml','ci/private-held39-wording-run.mjs','ci/private-held39-wording.test.mjs','ci/held39-prior-route-proof.json','ci/held39-target-amendments.json','ci/held39-reviewed-wording.patch'}|{'.github/workflows/private-oxs-ligature15.yml','ci/private-oxs-ligature15-run.mjs','ci/private-oxs-ligature15.test.mjs','ci/owner-reviewed-oxs-ligature15.json','ci/owner-reviewed-oxs-ligature15-anchor.json','ci/oxs-native-ligature15-reviewed.patch'}|{'.github/workflows/private-foamtec-prose387.yml','ci/private-foamtec-prose387-run.mjs','ci/private-foamtec-prose387.test.mjs','ci/owner-reviewed-foamtec-prose387.json','ci/owner-reviewed-foamtec-prose387-anchor.json'}|{'.github/workflows/private-nonfoam398.yml', 'ci/owner-reviewed-nonfoam398.json', 'ci/owner-reviewed-nonfoam398-anchor.json', 'ci/private-nonfoam398.test.mjs', 'ci/private-nonfoam398-run.mjs'}|{'ci/private-structural13-v4-run.mjs', 'ci/structural13-prior63-transport.json', 'ci/structural13-v4-reviewed.patch', 'ci/structural13-native-prior-scope.json', '.github/workflows/private-structural13-v4.yml', 'ci/private-structural13-v4-packaged-browser.mjs', 'ci/private-structural13-v4.test.mjs'}|{'.github/workflows/private-figures-held2-reanchor.yml','ci/private-figures-held2-reanchor-run.mjs','ci/private-figures-held2-reanchor.test.mjs','ci/figures181-held2-reanchor.json'}|{'ci/held131-reviewed-wording.patch', 'ci/held131-target-amendments.json', 'ci/held131-prior-prose-proof.json', '.github/workflows/private-held131-wording.yml', 'ci/private-held131-wording-run.mjs', 'ci/held131-prior-figure-proof.json', 'ci/private-held131-wording.test.mjs'}|{'.github/workflows/private-foamtec-fo04-p1-source.yml','.github/workflows/private-foamtec-fo11-fo12-source.yml','.github/workflows/private-foamtec-fo18-source.yml','.github/workflows/private-foamtec-fo35-source.yml','.github/workflows/private-foamtec-vat-source.yml','.github/workflows/private-historical-title2.yml','.github/workflows/private-literal-role8.yml','.github/workflows/private-nonfoam-held117.yml','.github/workflows/private-nonfoam-structural4.yml','.github/workflows/private-teos-literal-pair.yml','.github/workflows/private-yale-bitmap2.yml','ci/foamtec-fo04-p1-rotated-source-reviewed.patch','ci/foamtec-fo11-fo12-source-reviewed.patch','ci/foamtec-fo18-additional-ipa-reviewed.patch','ci/foamtec-fo35-caption-wording-reviewed.patch','ci/foamtec-vat-ingress-reviewed.patch','ci/historical-title2-current-source-proof.json','ci/historical-title2-prior-held-scope.json','ci/historical-title2-reviewed.patch','ci/native-literal-role8-reviewed.patch','ci/nonfoam-held117-prior-route-proof.json','ci/nonfoam-held117-reviewed-wording.patch','ci/nonfoam-held117-target-amendments.json','ci/nonfoam-structural4-amendments.json','ci/nonfoam-structural4-reviewed.patch','ci/owner-native-literal-role8-source-proof.json','ci/owner-native-missing-raised-unit-and-bitmap3-source-proof.json','ci/private-foamtec-fo04-p1-source.mjs','ci/private-foamtec-fo11-fo12-source.mjs','ci/private-foamtec-fo18-source.mjs','ci/private-foamtec-fo35-source.mjs','ci/private-foamtec-vat-ingress.mjs','ci/private-historical-title2-run.mjs','ci/private-historical-title2.test.mjs','ci/private-literal-role8-run.mjs','ci/private-literal-role8.test.mjs','ci/private-nonfoam-held117-run.mjs','ci/private-nonfoam-held117.test.mjs','ci/private-nonfoam-structural4-run.mjs','ci/private-nonfoam-structural4.test.mjs','ci/private-teos-literal-pair-run.mjs','ci/private-teos-literal-pair.test.mjs','ci/private-yale-bitmap2-browser.mjs','ci/private-yale-bitmap2-source-run.mjs','ci/teos-literal-pair-anchor.json','ci/teos-literal-pair-reviewed.patch','ci/yale-bitmap2-reviewed.patch'}|{'fixtures/'+k+'.pdf' for k in ids}
expected.update({'ci/owner-reviewed-foamtec-priority15.json', 'ci/owner-reviewed-foamtec-priority15-anchor.json', 'ci/private-foamtec-priority15.test.mjs', '.github/workflows/private-foamtec-priority15.yml', 'ci/private-foamtec-priority15-run.mjs', 'ci/foamtec-priority15-reviewed.patch'})
expected.update({'ci/private-foamtec-fo10-source-run.mjs', '.github/workflows/private-foamtec-fo10-source.yml', 'ci/private-foamtec-fo10-browser.mjs', 'ci/foamtec-fo10-reviewed.patch', 'ci/private-foamtec-fo10-browser-entry.mjs', 'ci/private-foamtec-fo10-native.mjs'})
expected.update({'.github/workflows/private-sop-v4-parent.yml', 'ci/sop-v4-parent-reviewed.patch', 'ci/private-sop-v4-current-scope.mjs', 'ci/private-sop-v4-parent-browser.mjs', 'ci/stage-sop-v4-candidate.py'})
expected.update({'ci/private-yale-derived-companion2.test.mjs', '.github/workflows/private-nonfoam-final19-source-only.yml', '.github/workflows/private-foamtec-fo04-remaining-source.yml', 'ci/nonclean-unity6-reviewed.patch', 'ci/private-yale-derived-companion2-run.mjs', 'ci/nonfoam-final19-source-only-reviewed.patch', 'ci/private-nonfoam-final19-source-only.test.mjs', 'ci/owner-reviewed-nonclean-unity5.json', 'ci/private-nonclean-unity6.test.mjs', 'ci/nonfoam-final25-reviewed-wording.patch', '.github/workflows/private-foamtec-fo10-noncomparison-source.yml', 'ci/private-nonclean-unity6-run.mjs', 'ci/private-foamtec-fo10-noncomparison-source.mjs', 'ci/owner-reviewed-nonclean-unity5-anchor.json', 'ci/private-nonfoam-final25-run.mjs', 'ci/foamtec-fo04-remaining-rotated-source-reviewed.patch', 'ci/nonfoam-final25-source-decisions.json', 'ci/private-foamtec-fo02-control-source.mjs', '.github/workflows/private-nonclean-unity6.yml', 'ci/owner-reviewed-nonfoam-final25.json', 'ci/unity7-current-native-source-proof.json', '.github/workflows/private-yale-derived-companion2.yml', 'ci/private-nonfoam-final25.test.mjs', 'ci/foamtec-fo02-control-marker-reviewed.patch', '.github/workflows/private-foamtec-fo02-control-source.yml', 'ci/nonfoam-final19-source-only-anchor.json', 'ci/owner-reviewed-nonfoam-final25-anchor.json', 'ci/yale-derived-companion2-source-anchor.json', 'ci/nonclean6-owner-source-proof.json', 'ci/yale-derived-companion2-reviewed.patch', 'ci/private-foamtec-fo04-remaining-source.mjs', 'ci/foamtec-fo10-noncomparison-reviewed.patch', 'ci/private-nonfoam-final19-source-only-run.mjs', '.github/workflows/private-nonfoam-final25.yml'})
expected.update({'.github/workflows/private-foamtec-visual-owner11.yml', 'ci/private-foamtec-visual-owner11-run.mjs', 'ci/foamtec-visual-owner11-plan.json', 'ci/private-foamtec-visual-owner11.test.mjs'})
expected.update({'ci/private-foamtec-visual-owner11-pixels.mjs'})
expected.update({'ci/foamtec-owner-held3-fo08.patch', 'ci/private-foamtec-owner-held3-run.mjs', 'ci/foamtec-owner-held3-fo05.patch', '.github/workflows/private-foamtec-owner-held3.yml'})
expected.update({'ci/reviewed-image-missed4-source.patch', 'ci/reviewed-image-missed4-source.test.mjs', 'ci/private-reviewed-image-missed4-browser.mjs', 'ci/reviewed-image-missed4-source-anchor.json', '.github/workflows/private-reviewed-image-missed4.yml', 'ci/reviewed-foamtec-wiper-image-source.test.mjs'})
expected.update({'ci/asml12-merged-image-source.test.mjs', 'ci/asml12-merged-image-source-plan.json', 'ci/asml12-merged-image-source.patch', 'ci/private-asml12-source-browser.mjs', '.github/workflows/private-asml12-merged-source.yml'})
expected.update({'scripts/test_fixture_visibility_guard.py'})
expected.update({'.github/workflows/private-concrete-five-source.yml', 'ci/concrete-five-source-qa-reviewed.patch', 'ci/private-concrete-five-source-run.mjs'})
expected.update({'.github/workflows/current-product-qa.yml', 'ci/current-product-qa-aggregate-run.mjs', 'ci/current-product-qa-aggregate.mjs', 'ci/current-product-qa-aggregate.test.mjs', 'ci/current-product-qa-bootstrap.sh', 'ci/current-product-qa-graphics.mjs', 'ci/current-product-qa-graphics.test.mjs', 'ci/current-product-qa-identity.mjs', 'ci/current-product-qa-identity.test.mjs', 'ci/current-product-qa-package.mjs', 'ci/current-product-qa-package.test.mjs', 'ci/current-product-qa-placement.mjs', 'ci/current-product-qa-project.mjs', 'ci/current-product-qa-project.test.mjs', 'ci/current-product-qa-run.mjs', 'ci/current-product-qa-screen.mjs', 'ci/current-product-qa-shards.mjs', 'ci/current-product-qa-shards.test.mjs'})
expected.update({'ci/current-product-qa-reconstructed-group.mjs','ci/current-product-qa-reconstructed-group-pins.mjs'})
expected.update({'ci/current-product-qa-native-logical.mjs', 'ci/current-product-qa-native-logical.test.mjs', 'ci/current-product-qa-native-logical-role.mjs', 'ci/current-product-qa-native-logical-role-pins.mjs'})
expected.update({'ci/current-product-qa-native-paragraph.mjs', 'ci/current-product-qa-native-paragraph.test.mjs'})
expected.update({'ci/current-product-qa-save-action.mjs','ci/current-product-qa-save-action.test.mjs','ci/current-product-qa-save-action-browser.mjs'})
expected.update({'ci/current-product-qa-association.mjs','ci/current-product-qa-association.test.mjs'})
expected.update({'ci/current-product-qa-association-context.mjs','ci/current-product-qa-association-context.test.mjs'})
expected.update({'ci/current-product-qa-native-reading-groups.mjs','ci/current-product-qa-native-reading-groups.test.mjs','ci/current-product-qa-native-reading-owner.mjs','ci/current-product-qa-native-reading-owner.test.mjs'})
expected.update({'ci/current-product-qa-completion-real-context.test.mjs','ci/current-product-qa-completion-reproof.mjs','ci/current-product-qa-completion-reproof.test.mjs','ci/current-product-qa-completion-work.mjs','ci/current-product-qa-completion-work.test.mjs'})
expected.update({'ci/typed-tm-provenance.mjs','ci/typed-defect-ledger.mjs','ci/typed-defect-ledger.test.mjs','ci/current-product-qa-aggregate-ledger.mjs','ci/current-product-qa-aggregate-ledger.test.mjs'})
expected.update({'ci/graphic-durable-source-plan.json','ci/graphic-durable-source.mjs','ci/graphic-durable-source-run.mjs','ci/graphic-durable-source.test.mjs'})
tracked=set(subprocess.check_output(['git','-C',str(ROOT),'ls-files','-z']).decode().strip('\0').split('\0'))
expected.update({'.github/workflows/graphic-negative-five.yml', 'ci/graphic-negative-artifact.py', 'ci/graphic-negative-artifact.test.py', 'ci/graphic-negative-pass-plan.json', 'ci/graphic-negative-pass-run.mjs', 'ci/graphic-negative-pass.mjs', 'ci/graphic-negative-pass.test.mjs'})
expected.update({'.github/workflows/graphic-followup-remaining.yml', 'ci/graphic-followup-artifact.py', 'ci/graphic-followup-grouping.mjs', 'ci/graphic-followup-grouping.test.mjs', 'ci/graphic-followup-run.mjs', 'ci/remaining615-unscreened2779-scope.json'})
expected.update({'.github/workflows/private-drive-source-read.yml', 'scripts/private_drive_source_reader.py', 'scripts/test_private_drive_source_reader.py'})
expected.update({'scripts/private_drive_runner_handoff.py', 'scripts/test_private_drive_runner_handoff.py', 'scripts/private_drive_candidate_lane.py', 'scripts/test_private_drive_candidate_lane.py', 'scripts/test_private_drive_candidate_pin.py', 'scripts/private_drive_candidate_pin.py', 'scripts/private_drive_candidate_pin.json'})
expected.update({'ci/current-product-qa-producer.mjs','ci/current-product-qa-dom-witness.mjs'})
need(tracked==expected,'exact tracked file allowlist')
for name,pin in {
    'scripts/test_private_drive_runner_handoff.py':'70a46f5fbe072fd2b161e227d495c677f0aeb290baebfe2d4689535cc73cd41f',
    'scripts/test_private_drive_candidate_pin.py':'b481d4058c80ba09658e27869f4291770522e6a110cc8667dbbb1a653bbf9ed4',
    'scripts/test_private_drive_candidate_lane.py':'90cf5ce6de52dc8a0838c9cd820fd412cd4f4529b154f68dca46ffaad7c1d4ce',
    'scripts/private_drive_runner_handoff.py':'16d28652acb248b54deef8b5d271d33ef63dd036cd5ec04969ce181297423403',
    'scripts/private_drive_candidate_pin.py':'71a7053bb1dff270112d8098d4a5c85c314c5159752ee1b4c03dfb870e1d77d2',
    'scripts/private_drive_candidate_pin.json':'5ce804f39dfe1d068cf0615bf302362cc05b3cb0b43d8edef4133415d6aeac31',
    'scripts/private_drive_candidate_lane.py':'590df4c73b519771c5a6beeee55d302a8b98ad89d850d580ef3c7bc7b94b15f9',
    'ci/current-product-qa-native-paragraph.test.mjs':'311e1a918c925b0a4054e5ff1c14f08fd2920c1db2702f83dc663c8c3f657155',
    'ci/current-product-qa-native-logical.test.mjs':'35759886a775acc7a3502bffd314fecdc3220511a3818d727920f53fe628f0bd',
    'ci/current-product-qa-native-logical-role.mjs':'64ad69b90a37a0c1c27f86b691d6cf27f0a8ea5abfb1b32cbb5b6f8f6940e3c3',
    'ci/current-product-qa-native-logical-role-pins.mjs':'993dccdebeb8a51e5c6f733d4106b477570a090e706dae9529b9787846fe5b6d',
    'ci/current-product-qa-reconstructed-group.mjs':'bf7720464f2d44a04e141bbbfdac00466c97aee0b3a6064b6d5d1720ba86ca91',
    'ci/current-product-qa-reconstructed-group-pins.mjs':'42ca3142dc363be7f7286c7eeed253f37ca30165f99f037d1d1b5d8edb313b5e',
    'ci/current-product-qa-native-logical.mjs':'d6c3d6906b96151cd7a06f43cd06e348c6298d9d804d35a76a11c69ce671bcad',
    'ci/current-product-qa-native-paragraph.mjs':'b0067e85f3360857e6fc198671bde326aaf860383cc220f00c729d54857c8424',
    'ci/current-product-qa-dom-witness.mjs':'a6ce888d0c2d756a45a9a9636928164c501a36e6abce01ec2a6cc72c9cac0a72',
    'ci/current-product-qa-producer.mjs':'f812b7a66c6fbcd47f027583b4f1e7e0706b1818c7aa01d76260354ed1c82b1b',
    '.github/workflows/private-drive-source-read.yml':'081b24c3d51b8a502621fde0a8526431d3cb1a11282c044513763d0bb2d26174',
    'scripts/private_drive_source_reader.py':'c0af8b9578c47f6ea14fcc1b01073c7a40a64df83ff27979bcf272b3328f98b7',
    'scripts/test_private_drive_source_reader.py':'ce1fdd39e99f9efce1833db686de20b1584378d211c457157a7f6c28c48b780f',
    'ci/graphic-durable-source-plan.json': '1775ed06da7224a7f92594bbdd248ccb1dd1ef1e35ca67d76822eca0d22103f0',
    'ci/graphic-durable-source.mjs': '60e73cfa0bde2719d4653ca5bc83a51b5783dbb958063352362c91f1ba4fd6db',
    'ci/graphic-durable-source-run.mjs': '0f144004b878072bf5ed9c257d3fc78df789d802e6ce65eb7c174a7513ace4d5',
    'ci/graphic-durable-source.test.mjs': 'b76cfe8da45db36e391df3fe678e811fe17242422ee937c8996179fbe951195b',
    'ci/typed-tm-provenance.mjs':'4b0b4a3544bdedb04ad5ea5bcf7d85d320a3ca8393656b9e7587ab0dddeb8e06',
    'ci/current-product-qa-completion-real-context.test.mjs':'e4c580a3e2cd654c1e221f75db289dba73e6a7c938e237fe81405049fd39b874',
    'ci/current-product-qa-completion-reproof.mjs':'837045c65bb48a42793a3473e15995c133607a8c5299f36b6ba1ea7ba0c3db33',
    'ci/current-product-qa-completion-reproof.test.mjs':'5ab6adbcd0fcda072c7c7fef87082ca1f562d19a69dcf938541d90b83dd18c51',
    'ci/current-product-qa-completion-work.mjs':'9b04a79802060672a379b2dd02d2c70c85c4f406ca57eaf63ed973bd1f25d0b8',
    'ci/current-product-qa-completion-work.test.mjs':'15df0253c471e4e315a64259469974678acd3e8a048ad7d5c7af42a2b23a14e9',
    'ci/current-product-qa-aggregate-ledger.test.mjs':'0347a46d1ee5ac15df12fe40db330a2fe9b6c0719b602cbc25278adcca5e5ef5',
    'ci/current-product-qa-aggregate-ledger.mjs':'548ced9bc519ee5a0418ec7e9f84b74dc21bb1f6bf80d2af29e22b82fe4f0eb8',
    'ci/typed-defect-ledger.test.mjs':'9308255cf83f202e03eb0278365133b1069583cf9dcebc12b51fb9f71af3a573',
    'ci/typed-defect-ledger.mjs':'857005d0249f61caba84a508e202048aa264d6a38d602d840c723aef2e0faf5b',
    '.github/workflows/graphic-followup-remaining.yml': 'b5f40126adf5aa02fdc8400347bbf7288e28cf64ac7948ead792c8459c78e164',
    'ci/graphic-followup-artifact.py': '6282e67e0c6375fc6b6394c1386851b4bc18a6c370b662fdb677b51f9406ddcb',
    'ci/graphic-followup-grouping.mjs': '6d6e8fdc9e16da82a81d536c2dbf6d50b5f93ff1870eaf0539b48ac271e434af',
    'ci/graphic-followup-grouping.test.mjs': '2426ce9539d3801750d19864aa78db95f2a48b68c0f7a18627600c3deb1f19cd',
    'ci/graphic-followup-run.mjs': 'aaec2060d682dad392f9a402ffa986a1e7ae2ccfa75685f5d398f7b55284b379',
    'ci/remaining615-unscreened2779-scope.json': '6584cad0f41011bc43bb5d012f27fd2096b2d8f8f1f16267f7330ef30d2e965a',
    '.github/workflows/verify-fixtures.yml':'63da9f1258badb1dabf7937d586f7b8da95cb37fe12a88211791f7d62f1b5aa4',
    'scripts/test_fixture_visibility_guard.py':'eee4ef5a7e6cce3b5b16cf37033a3f6816d161b4df6877a4df589d2a2358d292',
    '.github/workflows/private-asml12-merged-source.yml':'7eebde268db8bd55c48077ba33fee23e46ea3bb6546cdd39ab41ffde879bffcc',
    'ci/asml12-merged-image-source-plan.json':'8131401e46108a30726d7fcf79419dae3b46fdc53ed4929c39c2b70f08210043',
    'ci/asml12-merged-image-source.patch':'21a7170d69d2d62c5a22e8a55015aa52d61e6092840cdaa3df81d06e912c8338',
    'ci/asml12-merged-image-source.test.mjs':'0c5fac687f41c624e1c30727ad0714ac5abce84217731307830de30d7d3412ed',
    'ci/private-asml12-source-browser.mjs':'fd61d2e8e14426067ef259ce3dd25cd6e2f2f0c4ef0443770a44705ad06e9877',

    '.github/workflows/graphic-negative-five.yml': '71be98a8912e3a67444d1167bb0fb7745ff20bc80fc4004baaa8a1cd0f01b6f8',
    'ci/graphic-negative-artifact.py': '31de9f7da1d179f43262da40f00d045238c7b6c107ae7f26433d80eb751727d1',
    'ci/graphic-negative-artifact.test.py': '4155ec8064bd2f6cba8fd8b5156e0b8c55f56706b95b64c7489722fcda09cc00',
    'ci/graphic-negative-pass-plan.json': '6cead8df1666341a2fbcf8c837badc5c53669dcd6381712a3f74f91d43b28dfe',
    'ci/graphic-negative-pass-run.mjs': '4c0220ad4696172f9cf18c7f03829b7fdd56ff687c06e757f055ec0f90e612cb',
    'ci/graphic-negative-pass.mjs': '23d1e71d1dac3754243585aaca8f08df7184e176c70d22ae266fc5edeb349c4a',
    'ci/graphic-negative-pass.test.mjs': '67f5d7c5c7dcee1c9126d037af54042fa701492169cedbf89b572af3f6f8f804',
    '.github/workflows/current-product-qa.yml':'1c809f920104688b3975a3941702e30111c6860def5e98c5c7b9b4e9a40373f2',
    'ci/current-product-qa-native-reading-owner.mjs':'28b73b0fe8df9356872c55f648a2ccc926ae101c29e31c115fa8f1097195dcf9',
    'ci/current-product-qa-native-reading-owner.test.mjs':'4120aedb27d575d0771e33f53282a845ee2e206502f742f42887be0622e2646a',
    'ci/current-product-qa-native-reading-groups.mjs':'632fc00a6b91ff4b177f3087301723eca169b4aee6e667ed2c2f4879448a623b',
    'ci/current-product-qa-native-reading-groups.test.mjs':'301f7c56a487fce363ff645b5cb2242fae3334110fb2a343ed8f69e6a831dabe',
    'ci/current-product-qa-association-context.mjs':'d3db8be54bf9992ce1cafe646f91f79f0c89ad3c8359177ae5d9a671f72050b3',
    'ci/current-product-qa-association-context.test.mjs':'799d1dbdc402571819b5a5328d291b23c725edeffbe27ef61e1683524f354c70',
    'ci/current-product-qa-association.mjs':'52b3dc3c7290a2bdf73e10f903cb1dae79090a5c4f139ddc2cb82447a334a478',
    'ci/current-product-qa-association.test.mjs':'0baac928ae51db78d560782b2c587e2c7efe2eaa113e56316094bb88c92f0ebc',
    'ci/current-product-qa-aggregate-run.mjs':'be36e3ed246a98f9356b964d83617b63e19b17f54866268e09c69cf84022ae18',
    'ci/current-product-qa-aggregate.mjs':'d67deb9f845ef6532139a88ca331abf0e0205fac22f35d4a5c6a63b688015735',
    'ci/current-product-qa-aggregate.test.mjs':'69463060cc8517d9f74477927e1c35865381658ab1a1175982f92cd6e57aba6c',
    'ci/current-product-qa-bootstrap.sh':'0c9018d48a6722dbb28d5538c7fc39ff75172153d34611c69c91ffd0a16e8f3b',
    'ci/current-product-qa-graphics.mjs':'11e7fa6aa176ad4be0471f74b3d49ac34885a008ba24e1afba726fe3c8f4a78d',
    'ci/current-product-qa-graphics.test.mjs':'c2913cd0782ce0cde6cfcfb4f3e4653bf9c17b6cae7f6bf78c3e2b03d1086fa5',
    'ci/current-product-qa-identity.mjs':'5dfd3e78c804df22e76fa2d2a8b127ab5a3279f7daddad4d1746dd43a9505a46',
    'ci/current-product-qa-identity.test.mjs':'f4d2f388925839d96fad520cd1a3913ebe239c1e88260e57be5f9889ab2a8eb2',
    'ci/current-product-qa-package.mjs':'dd4c4c182d6ab84cdfa9180f3c3c4493b76255a583c48136c08f09724f864e44',
    'ci/current-product-qa-package.test.mjs':'8b35985b2d0ef4809692577bc760429bdfae0c7d634e10665236eb0c0547fe79',
    'ci/current-product-qa-placement.mjs':'d8a9f77ef81da4cff339f09c601f84c3475a296434d0c9092d47b7c1dafff833',
    'ci/current-product-qa-project.mjs':'aa07d98649f486989feed1d3a55939045b3517e7aa2b8eeaa45e469a9ad4ae51',
    'ci/current-product-qa-project.test.mjs':'ce16720ad31b8e86493d2f2eabae3411891457a505ed7e46a720d447fe81af56',
    'ci/current-product-qa-save-action-browser.mjs':'dcd8c543a2c008b29d26f87184d6c9160d62ea06a23249cabb6c687239343ff1',
    'ci/current-product-qa-save-action.mjs':'f4e57ebe0c40478c14e36c278911c87d05684d889683aa9d14f2b177d5290fcc',
    'ci/current-product-qa-save-action.test.mjs':'b081fec4cfa7621b5d25ff803f71e1758128af3cdcb24e01719d3f22342b3d27',
    'ci/current-product-qa-run.mjs':'aabd2861933c6b0560234e49d0a4b0d097884eb660348ac4d5f9fd235fa51c65',
    'ci/current-product-qa-screen.mjs':'7edb69d74776e2bf7ccfb2c8c1faf00d17bcacb0e2b60d7241f5ff3adbcf96e8',
    'ci/current-product-qa-shards.mjs':'6820ddde209e7730f5302fa01f0c84c5185422c6dde80b9b50eeb5e172c185cc',
    'ci/current-product-qa-shards.test.mjs':'fc11b5e63fee7b7cd040c5998be128b6334740bf83be07848ef4e127ee491a99',
    '.github/workflows/private-reviewed-image-missed4.yml':'3c0302275e8caf899bf76fa614c5e900435a912de985f7d2ee714be191fe4d84',
    'ci/private-reviewed-image-missed4-browser.mjs':'e8bca914cffc701317367eb1225a4f73f891ed5561e66b123f9f657a3c697314',
    'ci/reviewed-foamtec-wiper-image-source.test.mjs':'dcd77b662f47ec9c678e14627712b47b3cfc72512ba9379f0a51014c6dac8bf1',
    'ci/reviewed-image-missed4-source-anchor.json':'dcb3c1d220834c0e7698ea89333484118ba037bf35686d15aa74ccc08e031865',
    'ci/reviewed-image-missed4-source.patch':'8ef31c3c9de3df70fe31ce375b92ed0bc9b71336b6e86167b087db46d521e108',
    'ci/reviewed-image-missed4-source.test.mjs':'5b72221bfb5af219b41031ad0a559a5782aa447a36dade6363fc2520ec63d326',

    '.github/workflows/private-foamtec-owner-held3.yml':'89a3d0852f3e64547d66ac2bda0854a370c43aa26908f268a3566fef4b0c3543',
    'ci/private-foamtec-owner-held3-run.mjs':'57951d265bb9a954e316c6fa7170ea43cd38cf81d5601157468378e1c9c865f7',
    'ci/foamtec-owner-held3-fo05.patch':'abaef5ad57820b54ca7183e16b7e3c28d60a5cb95c42167bc16f2dd1866bb816',
    'ci/foamtec-owner-held3-fo08.patch':'33b52bde07b640fb305276e78c174e14aaa76caa260db59050b786231a4a7eb0',

    'ci/private-foamtec-visual-owner11-pixels.mjs':'1bf663e7a7943b6863ebfd871c06d9b9b578ec79f052bf79bcc69ed05433ef12',
    '.github/workflows/private-foamtec-visual-owner11.yml':'75241a64758eaaa052bb0f7bd9e23fdf80a5c73dfd13e6e06a124252c734629e',
    'ci/foamtec-visual-owner11-plan.json':'5a23c206b0ddc6c7f163b1b1548da1a1623e9d9d407d5779f1b5f79a73258a99',
    'ci/private-foamtec-visual-owner11-run.mjs':'95575e9e7a7ccf9d9cfaf62a190790b6c965c7a168a17af14f0fef5b4e5c8cd6',
    'ci/private-foamtec-visual-owner11.test.mjs':'240c721fb291edaa4aeea743bfb7b03d0906bfe6ba4fe0a7cc4fefe8c110c712',

    '.github/workflows/private-foamtec-fo02-control-source.yml':'b64863953b7af46af94e120f736598c8cf97d3871debe691241ff3279f4ea6aa',
    '.github/workflows/private-foamtec-fo04-remaining-source.yml':'6533caf4b653bb85655ae55a958474181eaacfd132b672b7bd2e18313402f4a1',
    '.github/workflows/private-foamtec-fo10-noncomparison-source.yml':'929d5529060009b649056f081c32af170220814fdb478de65c3e9a67ac17c3e6',
    '.github/workflows/private-nonfoam-final19-source-only.yml':'7d7729ca518e9b33e233d25f47a19d8f16a7abdd27a811fad7e2a3ee4b2e294e',
    '.github/workflows/private-yale-derived-companion2.yml':'227ef85486e424c45973db4505485a10425b5c1434350f13b25e4beaefbfbed7',
    'ci/foamtec-fo02-control-marker-reviewed.patch':'e8ecef14564e067ee359fd5bad93954dfd344bc5d5e490b4cc867b0de90ecc60',
    'ci/foamtec-fo04-remaining-rotated-source-reviewed.patch':'f41456f351ea1b483f6ab864428b2271dfe1a0cff7cb685da55e0b9d3274a504',
    'ci/foamtec-fo10-noncomparison-reviewed.patch':'cd4820074bdbd70ec7827aecaa9f9d88ae216d6840f8bd87c74ee0bd8cf9ae36',
    'ci/nonclean-unity6-reviewed.patch':'ea12a6ce545fcad8d00438fac71665e138e84b42687578049b830a0fb6e65661',
    'ci/nonclean6-owner-source-proof.json':'2948a31ff9b34abb2fe71b1ea6e00ab08c6cfec5c2107cd0e11f0e3f6e6a3ed7',
    'ci/nonfoam-final19-source-only-anchor.json':'84cb0bebc008966a837bff42eedd9ea6d4412b4d2e8c67be190cf785f47f7e34',
    'ci/nonfoam-final19-source-only-reviewed.patch':'e64793c2856f95ecfb98bfe75d9ef77f21174f4f6a7707bb95a990559eade9c0',
    'ci/nonfoam-final25-reviewed-wording.patch':'d8eae7116eac320dba9a8544be0f00a4af7171b645ef7849380deee75dae969d',
    'ci/nonfoam-final25-source-decisions.json':'4cc1f35056cdf1548ba22b9e55a0472f0b84275fa1418e357c26417738a11c56',
    'ci/owner-reviewed-nonclean-unity5-anchor.json':'cea4d9429643df0b21d701d9cf4cb41f399b5731c64417a6a4ab4a8ab48f7240',
    'ci/owner-reviewed-nonclean-unity5.json':'067bd19d24bcf317ae715b5336ec95a0658515b020338da94cb1ce2ddaba87cc',
    'ci/owner-reviewed-nonfoam-final25-anchor.json':'7a4278d3eab1b66269e0fa95e79789410faed76b2c38cf8c98833df5176a3a45',
    'ci/owner-reviewed-nonfoam-final25.json':'f480e49a9cd0240cb55c0e4f140419419bdfae1fbaadcb087a9db39de763cd0d',
    'ci/private-foamtec-fo02-control-source.mjs':'4373fb4ec8692c10ec1b898612b2d1f3bb32088bb35e992c421d72e16b6e282f',
    'ci/private-foamtec-fo04-remaining-source.mjs':'66b2a6dbfc4f80575d35a4b615bba37fe7e083fc4c3ef8fbd106f7e89bd902fc',
    'ci/private-foamtec-fo10-noncomparison-source.mjs':'2a1c955c66e38dd52b808337574d82d831a30ff894d0acdc18e6d597afd2e3ad',
    'ci/private-nonfoam-final19-source-only-run.mjs':'0f47fedfa70a05d10f624d464db0a6d3fb6a23b4d5ecf32368196f63963a6e36',
    'ci/private-nonfoam-final19-source-only.test.mjs':'ac749d3286d1a87064b43465d9b7a7072169c444974044d71acd317ec0b6b547',
    'ci/private-yale-derived-companion2-run.mjs':'29c6217da3f4d16f0067a083061bd3258fa103e3088e582e4d37ec856f426dff',
    'ci/private-yale-derived-companion2.test.mjs':'dbf5896c9dc61d9aac34cae50af318988f5708315dd3cc238fb83f5fc95b6bf4',
    'ci/unity7-current-native-source-proof.json':'b4f91b3d139a0fa7efffca83f43459b7db5e1d2abf7ab9b1f006670cfba30091',
    'ci/yale-derived-companion2-reviewed.patch':'dfe2797794e41a34ac62cbeed9fcdaa320e31a9ff7f0efbc201ca0921e7b0f88',
    'ci/yale-derived-companion2-source-anchor.json':'e46eaf5f164884fbfb30befb012b5d9edc135461e3445472153d43fe0526cd39',

    '.github/workflows/private-yale-bitmap2.yml':'9dde984eb2cdd15579de7b31a16b49885ca5b2ccc9a3f2ef8c94d2e1eaf50710',
    '.github/workflows/private-foamtec-fo04-p1-source.yml':'8044a8a67c75abb42473bda8a9142a4d6d87ecbf18177464ce8f1a103ca9645f',
    '.github/workflows/private-foamtec-fo11-fo12-source.yml':'78c25194528327e640e00f1f3343db0ec811c14247b2d14171023b4dfd790ef6',
    '.github/workflows/private-foamtec-fo18-source.yml':'c942dd9a75edd79f6cb73d2478bef4a71d5ca33f3b2acd61a378806d2bdbb0a4',
    '.github/workflows/private-foamtec-fo35-source.yml':'c00e059b6b5055ef5a21f6353cf7aa17ef999fd3317a2578efa9cb1a759a3094',
    '.github/workflows/private-foamtec-vat-source.yml':'ab2b6b49e202d2fd59fcc46774b748aa249da1799981384cfbe240ce0ffa8250',
    'ci/foamtec-fo04-p1-rotated-source-reviewed.patch':'cd27cdc67cab89fdd318df51fb3acb34a4679bd4993ba140878b3c5c56c2eb3f',
    'ci/foamtec-fo11-fo12-source-reviewed.patch':'5ed69ef47a56e4a6c32bd1dc388fd0cd6c034839d416b0210117366700977787',
    'ci/foamtec-fo18-additional-ipa-reviewed.patch':'b3c4355b3a2f54c1e70e533b8e2519ed8c4945c03dadce1776789e50a94bbef2',
    'ci/foamtec-fo35-caption-wording-reviewed.patch':'a5c28f552465e1c6fbd7575f0173377f69447780e4250a33e3d8340823e7278d',
    'ci/foamtec-vat-ingress-reviewed.patch':'b9bbe718328f165fd1f32bebb8f2066df2693576d967ca4214ce500a9cd0e2fd',
    'ci/historical-title2-current-source-proof.json':'6dc7f689197646549cfb957c4a8b5eb9d656ab4d1af44fe71a00d9a528425f59',
    'ci/historical-title2-prior-held-scope.json':'58129709ef33e7031344286d326085d6ff0199cb34d9f3a9fc891a6de05a7dfc',
    'ci/historical-title2-reviewed.patch':'05dedbdf95a16d8fc5f56bd06342767c621c5a0f3e4d0457eb9a19cfc73aa8bd',
    'ci/native-literal-role8-reviewed.patch':'00a611ff657dd42f06fd1fbe781526ccb57408f27bc43d7df62a8768d415c33a',
    'ci/nonfoam-held117-prior-route-proof.json':'8e98622fa421df7000629f885ae07ec7b6f714db390368dfeeb147cb8d71eb47',
    'ci/nonfoam-held117-reviewed-wording.patch':'205761679011317c56513c1691c8d865cfdde74a499a76da5e0b81754db44e9d',
    'ci/nonfoam-held117-target-amendments.json':'7090a243a36ee361370034c06e5ed32e89d03fe08fccf4b544089228e7ea318d',
    'ci/nonfoam-structural4-amendments.json':'4dc898264676f70965888c63e6fce643dd139f557ad6d3a5d51a0441cd810097',
    'ci/nonfoam-structural4-reviewed.patch':'6f5de24b4d161de97ea3b219d059658c08dc49eeb072637a77ebfccbd4c3cce5',
    'ci/owner-native-literal-role8-source-proof.json':'99563b758e5953fce83fc16d178536733ae47a1a49cd2b6fbfcbfde81fcba284',
    'ci/owner-native-missing-raised-unit-and-bitmap3-source-proof.json':'ea9d00b9751fe5511194b4f573ecab14e442e865ac06c66bad16f02e565a4ea6',
    'ci/private-foamtec-fo04-p1-source.mjs':'b446b4a421ff8d944d86bd4e51f17db1898f2fe2aa6a57d17fc3a8c77fd97ebb',
    'ci/private-foamtec-fo11-fo12-source.mjs':'381c9a884c329b6ab813e25d7d55a742a900652405141fd72e94d1dc69f41ce6',
    'ci/private-foamtec-fo18-source.mjs':'a371af0da774a004b05bf91d8238b862c674a5b164f6943f087f910a2ad893e2',
    'ci/private-foamtec-fo35-source.mjs':'95092f206b81ef646ebf861d87db1c68bfca0d8f17cd45bc1b209b42c0f3e754',
    'ci/private-foamtec-vat-ingress.mjs':'f6b3359cfb21f37a2eda9ba0272303a2a024b6810efe22f3f8c4a019d45b63bb',
    'ci/teos-literal-pair-anchor.json':'9fbaee9315f58e3f5dad9648f28af7daac28b1b88f86a312f72e14b80e1c7567',
    'ci/teos-literal-pair-reviewed.patch':'511acd8fa7c3adf7c197c1780c8064ab9ce1ab3b181d2aa5d19ea944615bdabc',
    'ci/yale-bitmap2-reviewed.patch':'fc2a38baf698ce9554d38a725ef6e902e4bd0932bea3d88ec4636dd9ed6b11eb',
    'ci/sop-v4-parent-reviewed.patch':'37761c39ce47b9d85a0e96b1b518ec1a9a2c1467fd0ee9fbd5113b2ce6726134',
    'ci/stage-sop-v4-candidate.py':'b9071b17224b88600e6196c82b8d1649422fb0d12e314125c91e5cfbbae36bc1',
    'ci/private-sop-v4-parent-browser.mjs':'2d11d2404482d7052b7cbd3c45e152f9a27dfe81b537037927ab78017e6b91d1',
    'ci/private-sop-v4-current-scope.mjs':'4abc7b44cf44afce9c48bda3c8531dee24696d32d361cffca90bf8b0e644c1c3',
    'ci/held131-prior-prose-proof.json':'238a72f83e9b4a3988d324c09c8cd60759efc4e02ab61e18ec568c1f53e7f672',
    'ci/held131-prior-figure-proof.json':'5d650752bb2084e33730ea2f19ac67e2fb8b114b043cb3e0831aa666df256d91',
    'ci/held131-target-amendments.json':'0142f9dfcf26a5baaa7068878bef019458a96fba23758ba4bfff4d9c363e4130',
    'ci/held131-reviewed-wording.patch':'ee4fc6d35a2e06050c6685a336f359abd9b6919bd0e3049576a270e6ab94dcb7',
    'ci/figures181-held2-reanchor.json':'08450302e5882992888d6d767522237b424ad2b69879c986dfbb16377f683c19',
    'ci/structural13-v4-reviewed.patch':'0572a70c0aec07be5a309903ca24d0cedb2b4c4a99a484772f94383cf584925b',
    'ci/structural13-native-prior-scope.json':'7b75f2a79e609d5a3a3275a2320a8770f330fa0f4667b7cd272642a84b260a4f',
    'ci/structural13-prior63-transport.json':'deadce591936cd5bcdfdcacb787feda0b04dafb5f95a50ba15582e9128f8dc12',
    '.github/workflows/private-foamtec-fo10-source.yml':'aa98eef78f0b3e5bb3b40146b4e0bd55b06be1b2c3216860922e943ece6d4cb1',
    'ci/foamtec-fo10-reviewed.patch':'2c5ed323ae172ef0e018811c15af5b0ae4a9b42a83b1572f980de90963aa6a7f',
    'ci/private-foamtec-fo10-source-run.mjs':'f4467e5583e6a6c24ee69f7e678fa2d7cf2e65985b895353f0394547f8b8a7fd',
    'ci/private-foamtec-fo10-native.mjs':'be539b24f0d43abd85549d6f4d3814af944dec6d51eb14c006b60cf4652c9b10',
    'ci/private-foamtec-fo10-browser-entry.mjs':'701a8fe00bb515e5ac1d5c4ca732649aaf5fa5f5a13f52c2a190887d2baadb4b',
    'ci/private-foamtec-fo10-browser.mjs':'28e905f5f5461b5f221d92943870715ddabe8172e3e00b9fac4eb7d68d4c65fc',

    'ci/owner-reviewed-nonfoam398-anchor.json':'fb6c8069979ac4f637f16ebacf2dfe40fc02ac5e7653c43bb7006edd441eefa3',
    'ci/owner-reviewed-nonfoam398.json':'4ecad1379c1a9c305b0d30c1ee554705b17c812bae228cd0ea726165074ca797',
    'ci/owner-reviewed-foamtec-prose387.json':'1c0b8ae17728e6e9e007c5749f461fc4a8913cf35d3cc806ef431fb80799e1f1',
    'ci/owner-reviewed-foamtec-prose387-anchor.json':'385d003dd189f8be39cc81d1265971c2c99319d72ae73540a7dc69d599944366',
    '.github/workflows/private-foamtec-priority15.yml':'41c989d9ab8e701b549c8ea31b5803bc33c9a3665d6fe2a251d3f961eb5dd1f2',
    'ci/private-foamtec-priority15-run.mjs':'eb9c4940a406ad339804287b4196df5ae6b50929c7c517ec899864733a457593',
    'ci/private-foamtec-priority15.test.mjs':'07b12517fdd4c85b38c91805db0f62952d07a98c9efbb8c60618d31166d89be8',
    'ci/owner-reviewed-foamtec-priority15.json':'be6aff31ae54aecabe2c6e76aa5f84b50adacd850a551f9256fd568024832546',
    'ci/owner-reviewed-foamtec-priority15-anchor.json':'e03c93966375edf7b2716071cefd41a2d5588f1bc9841cce294e4c2bd2bd7179',
    'ci/foamtec-priority15-reviewed.patch':'a12b498a73e3f9949abdf936d5b08114449681aa0d783a868f83ed7e1abb9dd2',

    'ci/owner-reviewed-oxs-ligature15.json':'ef96190a03a06c3d7a3a41be51c730bc55dd7f560c1209d2d9222e9f3e1f8ccd',
    'ci/owner-reviewed-oxs-ligature15-anchor.json':'369ee907f7aacc5fc422b5d006323b1bdd45173692d36a7f30cacacdaf2eff7d',
    'ci/oxs-native-ligature15-reviewed.patch':'452eed2538fb9874f209fb245cc4fec8b65559a2fb0cc816998136d65c18c00a',
    'ci/owner-reviewed-figures181.json':'ca5547ec35e5cbedfd4dd80c05c494d7b180eadc478ed39dba7a70602e35ef90',
    'ci/owner-reviewed-figures181-anchor.json':'72f9a630d687d0e21dd2bdf01f6121ad7c6fd33c841cc802977b57ba3ecc67f2',
    'ci/held39-prior-route-proof.json':'bdc414e2fa9aaa405d930c846c54ec6bcf48d60ec7a3cc0b1fe5184b7987ed0a',
    'ci/held39-target-amendments.json':'8e5a35d1d34ccd939bae0a8dab6f910f44eb0b02fcaa4bbb5f6d0a0006350c81',
    'ci/held39-reviewed-wording.patch':'1eb27554062ab67bd04eb1cd0b20f250a60e4cc83fb84961eb9d3c5d2b134476',
    'ci/owner-reviewed-highrisk87.json':'472c45cefb8b0f8f0988351081e4ca8bcf058960bec671261a6e46a1cb442c17',
    'ci/owner-reviewed-highrisk87-anchor.json':'e6e78ed8f5d3ea8c9fb4c7cffd4ef0f1ae0b47a9a90225cfd7ddaf1b4c4f817e',
    'ci/highrisk87-prior-operational80-proof.json':'a71e52deaf98ecf06a1a6655d99d8b8a525a16fd6257ef43904f7bcd9bfa988b',
    'ci/held17-prior-route-proof.json':'a71e52deaf98ecf06a1a6655d99d8b8a525a16fd6257ef43904f7bcd9bfa988b',
    'ci/held17-target-amendments.json':'76f49f7ed5406618d2b013eca98e87afbfc451f710e71a8895fed3e288b1edda',
    'ci/held17-reviewed-wording.patch':'c337a5a84d4ad16fbb755d3e4c62a28b7a9a0f8150033cc95dd92659095e2863',
    'ci/fo22-ordinary-save-reviewed-code.patch':'73942968190ae97a94ba89aa78a728d0efee803cd50c74dae5c7f913148da980',
    'ci/owner-reviewed-fo22-compound-pack-2.json':'2236183aabb5e53b0afafd73802be45fb421f86d07198152360bda0c17f29b26',
    'ci/private-fo22-compound-ordinary-save-browser.mjs':'9263d299337ab998659fccc58d0f468a8d3c9f7af6f949449339eecab52bae99',

    'ci/owner-reviewed-operational80.json':'9299060132bde5bf028c9770961e6e94c42cdf12d352c5f7df39118134612478',
    'ci/owner-reviewed-operational80-anchor.json':'3f1437db2735c471da03a597e86f698c22a1a91d7647f5ebd0fd8b7896149e2d',
    'ci/held1-prior-route-proof.json':'2a84fcf6473e3b000eec6a546b1f1faa9136968bbe2a1d59046bb08ff8770d27',
    'ci/held1-canonical-amendment.json':'1ee5aaee526a9102902ee45193a8fe5b04145bf7d5f68cd5afd803d4b414caba',
    'ci/owner-reviewed-operational20.json':'56aa7962360727e690dbcfa5d19472d937be32e96fbb3af876e8fc735e3b0006',
    'ci/owner-reviewed-operational20-anchor.json':'00619024abae6c5c169d252a13038a8d953555eaf9197c98e2ff6e3dd7881b94',
    'ci/held2-prior-route-proof.json':'5b1308881d27a856ea3639d7792040ba06d94ea1228277c4837bb876ab780520',
    'ci/held2-quality-amendments.json':'cc08437d2fc1fd1305aad7013ee1b3f2e4e704044b85fff9f0b179c8626fe976',
    'ci/held3-prior-route-proof.json':'f34265241e371467796d9df75d617b26d31ce01460279f7ef21c22252ce508fc',
    'ci/held3-terminology-reviewed.patch':'cb0f8eedbb7632fb3a007373e22f130c888c8673ae84f8418c1ef7a58668d5a7',
    'ci/owner-reviewed-existing-next13.json':'441008a8839da50ebc68c569e0f0bc868f5b17c7ac123ca038b9fbbf83dc8520',
    'ci/owner-reviewed-existing-next13-anchor.json':'93072f82338bd9c15bf21f9b5f652cbb15ed260bff338b706ae81a692f75cc97',
    'ci/owner-reviewed-existing-correct24.json':'3f2f24d082f9c5eeefb7b1a0eeb129265a7be4f2f4b18f5d47c2d945113d0288',
    'ci/owner-reviewed-existing-correct24-anchor.json':'a1e796ee472341c590bd9bd91663cc11451d1cfd2f02a39cf33743b984594fa3',
    'ci/owner-contextual-approval-import-390.json':'ba090421bbd94dbc41ebf4f668a011d8ee257801f61cbc0005d6d221d58b233f',
    'ci/owner-contextual-approval-import-390-custody.json':'c4e0a7d3ef757f35968886c7ebe1d18989ebec30189059301c04bd489a624832',
    'ci/private-fo04-save-readiness-browser.mjs':'f22d38a617c07540b008f417c3b7cb61ed6ba0132523cf8fdd20675c3cfc1f44',
    'ci/fo14-title-reviewed-code.patch':'b0ab0f18675830c46d4df52cb57a0d4da85b98ddb1f56322d525cdf125becc21',
    'ci/fo14-title-serial-reviewed-code.patch':'d284a33b7b0a47280902d6871b81500d2f9414a1af01a506341997eb0bac0b86',
    'ci/owner-reviewed-fo14-title-pack-8.json':'54629a27166564ddcd0ccb137017c08a54d4ff40354db5f981632adf3c3b9bf2',
    'ci/private-fo14-title-serial.mjs':'c48dca5a8c6795361028f3cd3a5ec5c751fc31ce325fa29b848670a8b78125ab',
    'ci/private-fo14-title-native-direct.mjs':'d84f01a17c1954f62e2ae7bc5b900d86d7a7a1e7fad6fc7552201d63d6a23c6b',
    '.github/workflows/private-concrete-five-source.yml':'e2a52b84c5f8eecdcb0214714680ac5314bc93c7d01c6d8771674c3d559785d4',
    'ci/concrete-five-source-qa-reviewed.patch':'db9932344354ac3d9b6e696130e7f8a4023db47131617eb0505400938eed3808',
    'ci/private-concrete-five-source-run.mjs':'66acc50d00d45e9765ea489311011b714ca90c035d7c5680388790a19893c0a0',
}.items():
    file=ROOT/name
    need(file.resolve()==file and file.is_file() and not file.is_symlink(),'regular owner reviewed transport '+name)
    need(hashlib.sha256(file.read_bytes()).hexdigest()==pin,'exact owner reviewed transport '+name)
# A pinned workflow can otherwise remain byte-valid while its inline
# immutable source-only command still references an earlier fixture blob.
# Cross-check only literal paths in this repository, never external harnesses.
for workflow in sorted((ROOT/'.github/workflows').glob('*.yml')):
    for name,pin in re.findall(r'sha256sum\s+((?:ci|scripts)/[^\s|]+)\s*\|[^\n]*?\)"[^\n]*?=\s*([a-f0-9]{64})',workflow.read_text()):
        source=ROOT/name
        need(source.resolve()==source and source.is_file() and not source.is_symlink(),'inline workflow regular source pin '+workflow.name)
        need(hashlib.sha256(source.read_bytes()).hexdigest()==pin,'inline workflow exact source pin '+workflow.name+' '+name)
need(total==87013468 and pages==384,'exact total bytes/pages')
print(json.dumps({'fixtures':len(ids),'pages':pages,'bytes':total,'manifestSHA':PIN,'scope':'exact owner-public fixture byte/page verification only'}))
