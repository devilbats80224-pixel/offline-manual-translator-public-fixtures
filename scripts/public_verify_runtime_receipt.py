import hashlib,json,pathlib,re,sys
from public_noble_package_resolver import Held,need
from public_immutable_runtime_inputs import COMMIT,TREE,ARCHIVE_SHA,MANIFEST_SHA
IMPORT={'schema':'public-frozen-harness-import-receipt-v1','modules':12,'privateSource':False,'productAcceptance':False}
SYNTHETIC={'schema':'synthetic-offline-runtime-receipt-v1','privateSource':False,'isolatedOffline':True,'readOnlyRoot':True,
           'nonroot':True,'noCapability':True,'browserDownload':True,'pdfjsReopen':True,'popplerReopen':True,'productAcceptance':False}
def verify(root,image):
    need(re.fullmatch('sha256:[a-f0-9]{64}',image),'runtime-image-id-held')
    root=pathlib.Path(root);out={}
    for name,expected in [('import.json',IMPORT),('synthetic.json',SYNTHETIC)]:
        raw=(root/name).read_bytes();actual=json.loads(raw)
        need(type(actual) is dict and set(actual)==set(expected) and all(type(actual[k]) is type(v) and actual[k]==v for k,v in expected.items()),'runtime-public-receipt-held')
        out[name]=hashlib.sha256(raw).hexdigest()
    result={'schema':'public-immutable-runtime-synthetic-receipt-v1','imageId':image,'receipts':out,
            'frozenHarnessCommit':COMMIT,'frozenHarnessTree':TREE,'publicPackageArchiveSHA':ARCHIVE_SHA,'publicPackageManifestSHA':MANIFEST_SHA,
            'harnessClosureSHA':hashlib.sha256(pathlib.Path(__file__).with_name('public_immutable_harness_closure.json').read_bytes()).hexdigest(),
            'privateSource':False,'productAcceptance':False,'registryPublication':False}
    with (root/'receipt.json').open('x') as f:json.dump(result,f,sort_keys=True);f.write('\n')
    return result
if __name__=='__main__':verify(sys.argv[1],sys.argv[2])
