"""Private CI ONLY. Read exact reviewed source patch and helper; no release pin minted."""
import argparse, hashlib, json, pathlib, runpy, subprocess
H=lambda b:hashlib.sha256(b).hexdigest()
BASE='887628762ea0cb159f5ef12528ac32d6f1dd0f33'
TREE='ef738a7bb8ec06b3fe812deca36f371d04e836c1'
PATCH='37761c39ce47b9d85a0e96b1b518ec1a9a2c1467fd0ee9fbd5113b2ce6726134'
BUNDLE='635fe73397e4aa15c5ea103ac5ec62bd197d166d06c8e5592fe290e639ab4634'
FROZEN_TRANSLATOR='756926c054c51902ede2166b6d3574e0cc12c6d7'
PARENT={
 '.github/workflows/verify.yml':'53fb038d7231892c7fa7324b4154b6c004c1c7e49e5d997acc7c75cb4a9bfbc9',
 'scripts/build-pages.py':'0023c6c2679b97b2a19f0299fe25d2a4307bf83c4cea12199a2df0a5dc639ba7',
 'scripts/verify-pages.py':'f19437afbaa314043453480638a35acd811ca76eedc2eff109a02906663ee4ae',
 'scripts/verify-dependency-peer.py':'865af05b4f1add3617c4c42a6544f726654717ec115ca70a8b2a8209f4e6e600',
 'web/index.html':'970b27f7fa0263edcdf4028bf6a712e9d5edea5338163348738d913ac7736f22',
 'web/app.js':'e982050013d17873d1b1769492deddd6886015929c26b6fbe136b10db062f511',
 'web/mobile-pdf.mjs':'bc16caa3f9a1cb15b90735c1439c253b885c82b3805af209c28074c37318f6d0',
 'web/sop-dependency-parent.mjs':'8d81c293a955fb528904d7bff9dc361419b2395beeab13d46ebe11d19e1d19cf',
 'tests/sop-dependency-parent.test.mjs':'9cb4c5d60e7d3c90e75a761b09470bd3dbcbd549d8a518e2e285779d0bf471f8',
 'tests/sop-dependency-shared-bundle.test.mjs':'0dbe36bd13e8c5c02a6f7a5fbc92cdf63d0afa56606699bb1102d1724b142964',
 'tests/test_dependency_peer.py':'49123b707551631314534ebde7458ea9eb3c0eafddb5edccd2e5c21586c928cc',
 'tests/fixtures/sop-v4-synthetic-pack.json':'49f3b6b9befe5d85742cfff6ef6c8be8f9a106d552b9e55654a04ffd8748657c',
}
def must(ok):
    if not ok:raise ValueError('Private candidate source, helper or output custody mismatch')
def git(root,*args):return subprocess.check_output(['git','-C',str(root),*args]).decode().strip()
def stage(source,patch,bundle,output):
    source=source.resolve();output=output.resolve()
    must(git(source,'rev-parse','HEAD')==BASE and git(source,'rev-parse','HEAD^{tree}')==TREE)
    must(H(patch.read_bytes())==PATCH and H(bundle.read_bytes())==BUNDLE)
    must(not git(source,'status','--porcelain'))
    subprocess.run(['git','-C',str(source),'apply','--check',str(patch.resolve())],check=True)
    subprocess.run(['git','-C',str(source),'apply',str(patch.resolve())],check=True)
    for name,digest in PARENT.items():must(H((source/name).read_bytes())==digest)
    # Only this reviewed helper enters the private staged artifact. No public
    # release claim/manifest/commit assertion is invented for the translator.
    target=source/'web'/'sop-dependency-group-session-v4.mjs'
    with target.open('xb') as f:f.write(bundle.read_bytes())
    receipt={'kind':'owner-private-source-candidate-not-release','translatorFrozenSource':FROZEN_TRANSLATOR,
             'sopSourceParent':BASE,'parentPatchSHA':PATCH,'sha256':BUNDLE}
    build=runpy.run_path(str(source/'scripts'/'build-pages.py'))
    build['build_assets'](output,BASE,receipt)
    manifest=json.loads((output/'build.json').read_bytes())
    must(manifest['dependency_peer']==receipt and manifest['sha256'][target.name]==BUNDLE)
    must(set(x.name for x in output.iterdir())==set(manifest['sha256'])|{'.nojekyll','build.json'})
    for name,digest in manifest['sha256'].items():must(H((output/name).read_bytes())==digest)
    print(json.dumps({'stage':'private-parent-candidate','sourceParent':BASE,'patchSHA':PATCH,'helperSHA':BUNDLE,'assetCount':len(manifest['sha256']),'release':False}))
if __name__=='__main__':
    import os
    must(os.getenv('GITHUB_REPOSITORY')=='devilbats80224-pixel/offline-manual-translator-public-fixtures' and os.getenv('PRIVATE_REPO')=='true' and os.getenv('PRIVATE_REPO_ID')=='1509056338')
    p=argparse.ArgumentParser();p.add_argument('source',type=pathlib.Path);p.add_argument('patch',type=pathlib.Path);p.add_argument('bundle',type=pathlib.Path);p.add_argument('output',type=pathlib.Path);a=p.parse_args();stage(a.source,a.patch,a.bundle,a.output)
