import hashlib, importlib.util, json, pathlib, tempfile, unittest, zipfile
HERE=pathlib.Path(__file__).resolve().parent
spec=importlib.util.spec_from_file_location("receipt",HERE/"graphic-negative-artifact.py")
m=importlib.util.module_from_spec(spec);spec.loader.exec_module(m)
class Exact(unittest.TestCase):
 def test_exact_and_changed_archive_receipt_identity(self):
  with tempfile.TemporaryDirectory(dir=HERE) as td:
   d=pathlib.Path(td);z=d/"prior.zip";p=d/"plan.json";o=d/"verified.json"
   values={"run":"1","attempt":"1","shard":0,"manifestSha":"1"*64,"packageSha":"2"*64,"publicCommit":"3"*40,"fixtureCheckoutSHA":"4"*40,"prHeadSHA":"5"*40,"prBaseSHA":"6"*40}
   receipt=json.dumps(values).encode();digest=m.sha(receipt)
   def make_zip(extra=False):
    with zipfile.ZipFile(z,"w",compression=zipfile.ZIP_DEFLATED) as f:
     f.writestr("receipt.json",receipt);f.writestr("receipt.sha256",digest+"\n")
     if extra:f.writestr("../foreign","bad")
   def write_plan(**change):
    row={"shard":0,"archiveSHA":m.sha(z.read_bytes()),"receiptSHA":digest,"packageSHA":values["packageSha"],"publicCommit":values["publicCommit"],"fixtureCheckoutSHA":values["fixtureCheckoutSHA"],"prHeadSHA":values["prHeadSHA"],"prBaseSHA":values["prBaseSHA"],"negativeCount":1}|change
    p.write_text(json.dumps({"schema":"graphic-negative-followup-prior-artifact-plan-v1","acceptance":False,"run":"1","attempt":"1","manifestSHA":values["manifestSha"],"shards":[row]}))
    return m.sha(p.read_bytes())
   make_zip();pin=write_plan()
   self.assertEqual(m.extract_exact(p,pin,0,z,o)["receiptSHA"],digest);self.assertEqual(o.read_bytes(),receipt)
   for k in [dict(receiptSHA="0"*64),dict(packageSHA="0"*64),dict(archiveSHA="0"*64),dict(prHeadSHA="0"*40)]:
    with self.assertRaises(ValueError):m.extract_exact(p,write_plan(**k),0,z,d/"must-not-exist")
    self.assertFalse((d/"must-not-exist").exists())
   make_zip(True)
   with self.assertRaises(ValueError):m.extract_exact(p,write_plan(),0,z,d/"must-not-exist")
   self.assertFalse((d/"foreign").exists())
if __name__=="__main__":unittest.main()
