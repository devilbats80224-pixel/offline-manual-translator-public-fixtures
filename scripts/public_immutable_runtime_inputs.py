"""Materialize only frozen public source and previously signed public dependency bytes."""
import argparse,hashlib,json,os,pathlib,re,shutil,stat,subprocess,zipfile
from public_noble_package_resolver import Held,need,require_public_only,file_sha
from public_remote_harness_patch import patch_entry

HERE=pathlib.Path(__file__).resolve().parent
COMMIT='4f57fac507cd40bd595e94f95890afb1b63b81f0'
TREE='d55de6745211d617aa37bd621f87ad0a072fe8c9'
ARCHIVE_SHA='b5e2c7d4d29fc22daf35dc31b55b1e0b481493c96baf42f06b607b44364a8044'
MANIFEST_SHA='1c20ea63a444b6edfa5b9c5bd7b6cffb6a0ef126417b40557a1a1787f646d9d3'
NODE_SHA='4f2b175a6d53a5c617a80dba2676238a0688cef28c6da4eba35c7d844e66fcfb'
FIXTURE_SHA='18712042fed9d8f5d6cf903f365b2892f6be934f14910747b55de0e0e0e498a5'
PACKAGES={'font.deb':'7d64b985f6fe128c99eae5610d5c047338e572bdcfb2bb09736be01b824a7f6c',
          'libpoppler134_amd64.deb':'fb25ad9d2bf31bf67840b8516bedc1a9bfc8f70d319c3eb9d341f722668e0151',
          'poppler-utils_amd64.deb':'babf881b89893f843701116f9f32917d19fa94dec337940b6dbeb27fe1a26fc8'}
def digest(data):return hashlib.sha256(data).hexdigest()
def safe_path(name):
    return type(name) is str and name and not name.startswith('/') and '\\' not in name and all(v not in ('','.','..') for v in name.split('/'))

def package_archive(archive,dest):
    need(file_sha(archive)==ARCHIVE_SHA,'public-package-archive-held')
    with zipfile.ZipFile(archive) as z:
        names=z.namelist()
        need(len(names)==len(set(names)) and set(names)=={'resolution.json','debs/SHA256SUMS'}|{'debs/'+n for n in PACKAGES},
             'public-package-archive-roster-held')
        r=json.loads(z.read('resolution.json'));manifest=z.read('debs/SHA256SUMS')
        need(digest(manifest)==MANIFEST_SHA and r['manifestSHA256']==MANIFEST_SHA and r['privateSource'] is False and r['packageInstallation'] is False,
             'public-package-archive-manifest-held')
        rows=r['packages'];need(len(rows)==len(PACKAGES) and {x['localName']:x['SHA256'] for x in rows}==PACKAGES,'public-package-archive-identity-held')
        dest.mkdir()
        for row in rows:
            name=row['localName'];info=z.getinfo('debs/'+name)
            need(info.file_size==int(row['Size']),'public-package-archive-size-held')
            with z.open(info) as src, (dest/name).open('xb') as out:shutil.copyfileobj(src,out)
            need(file_sha(dest/name)==PACKAGES[name],'public-package-archive-byte-held')
        (dest/'SHA256SUMS').write_bytes(manifest)

def materialize(manifest,read,dest):
    need(manifest['commit']==COMMIT and manifest['tree']==TREE and manifest['runtimeProof']=='required-not-run','frozen-harness-identity-held')
    dest.mkdir()
    for name,meta in sorted(manifest['files'].items()):
        need(safe_path(name),'frozen-harness-path-held')
        data=read(name);need(len(data)==meta['bytes'] and digest(data)==meta['sha256'],'frozen-harness-file-held')
        target=dest/name;target.parent.mkdir(parents=True,exist_ok=True)
        with target.open('xb') as out:out.write(data)

def prepare(repository,archive,node_archive,fixture_manifest,dest):
    require_public_only(os.environ)
    need(file_sha(node_archive)==NODE_SHA and file_sha(fixture_manifest)==FIXTURE_SHA,'runtime-public-node-manifest-held')
    def git(*args):return subprocess.check_output(['git','-C',str(repository),*args])
    need(git('rev-parse',COMMIT+'^{tree}').decode().strip()==TREE,'frozen-harness-tree-held')
    closure=json.loads((HERE/'public_immutable_harness_closure.json').read_text())
    dest.mkdir()
    package_archive(archive,dest/'verified-runtime-debs')
    trusted=dest/'trusted-public-closure';materialize(closure,lambda n:git('show',COMMIT+':'+n),trusted)
    entry=trusted/'test/novellus-whole-browser.mjs';entry.write_bytes(patch_entry(entry.read_bytes()))
    (trusted/'fixed-public-fixtures').mkdir();shutil.copyfile(fixture_manifest,trusted/'fixed-public-fixtures/manifest.json')
    shutil.copyfile(node_archive,dest/'node-v24.22.3-linux-x64.tar.xz')
    for origin,name in [('public_immutable_runtime.Dockerfile','Dockerfile'),('public_synthetic_runtime_smoke.mjs','synthetic-runtime-smoke.mjs'),
                        ('public_harness_import_smoke.mjs','harness-import-smoke.mjs'),('public_expand_node.py','expand-node.py'),('public_dual_browser_server.mjs','dual-browser-server.mjs'),('public_dual_controller_smoke.mjs','dual-controller-smoke.mjs')]:
        shutil.copyfile(HERE/origin,dest/name)

if __name__=='__main__':
    p=argparse.ArgumentParser()
    for name in ('repository','archive','node_archive','fixture_manifest','dest'):p.add_argument(name,type=pathlib.Path)
    a=p.parse_args();prepare(a.repository,a.archive,a.node_archive,a.fixture_manifest,a.dest)
