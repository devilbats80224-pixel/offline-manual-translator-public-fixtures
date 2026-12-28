"""Reuse existing exact full-package embedded assets, never fetch a model."""
import base64,gzip,hashlib,io,json,pathlib,re,sys,zipfile
archive=pathlib.Path(sys.argv[1]); root=pathlib.Path(sys.argv[2])
assert archive.stat().st_size==97368508
assert hashlib.sha256(archive.read_bytes()).hexdigest()=='5226bdd23bfb36cc12e9013dd87766e89123bf41dc2b2fd0b164de7180fcfa68'
sha=lambda b:hashlib.sha256(b).hexdigest()
with zipfile.ZipFile(archive) as z:
 def one(name):
  hits=[i for i in z.infolist() if pathlib.PurePosixPath(i.filename).name==name]
  assert len(hits)==1 and hits[0].file_size<400*1024*1024
  return z.read(hits[0])
 manifest=one('SHA256SUMS').decode()
 full=one('維修手冊_離線翻譯.html')
 checks=[l.split(None,1) for l in manifest.splitlines() if l.strip()]
 target=[h for h,p in checks if pathlib.PurePosixPath(p.strip().lstrip('*')).name=='維修手冊_離線翻譯.html']
 assert len(target)==1 and sha(full)==target[0]
lock=json.loads((root/'assets.sha256.json').read_text())
model=('config.json','generation_config.json','tokenizer.json','tokenizer_config.json','special_tokens_map.json','onnx/encoder_model_quantized.onnx','onnx/decoder_model_merged_quantized.onnx')
ocr={'frontend.js':'000c27d9cd0def655f77b36c72a389c0ab13793aa31cb4d7aab56d09c0afbc7e','worker.js':'576b7df7e3393e137e51849357c9adb53fe7ac1bb69bfa06cf3d61520f182c6d','core.js':'eef5f8b2f8e20e150680b20adaec4a60babafee3adbe8a94583c81fee46e8680','eng.gz':'45b4cb346724ac1774f1c36f42f182b887bcdb28ebe63e6fff90ac41f3fcff91','NOTICE.txt':'7920cb52664c4cd1496c4fe4976efc60d957fd2e8286d14140a0b67bdb824713'}
def expand(data):
 with gzip.GzipFile(fileobj=io.BytesIO(data)) as f:out=f.read(160*1024*1024+1)
 assert len(out)<=160*1024*1024
 return out
def write(rel,b,digest):
 assert sha(b)==digest
 dest=root/'model-cache'/rel;dest.parent.mkdir(parents=True,exist_ok=True)
 with dest.open('xb') as f:f.write(b)
pattern=rb'<script type="application/octet-stream" data-resource="([^"]+)"(?: data-resource-index="([0-9]+)" data-resource-bytes="([0-9]+)")?>([A-Za-z0-9+/=]+)</script>'
chunks={}
for m in re.finditer(pattern,full):
 name=m[1].decode()
 if name in model:chunks.setdefault(name,[]).append((int(m[2] or 0),int(m[3] or 0),base64.b64decode(m[4],validate=True)))
assert set(chunks)==set(model)
for name,parts in chunks.items():
 assert [i for i,_,_ in parts]==list(range(len(parts)))
 packed=b''.join(p for _,_,p in parts)
 if len(parts)>1:assert all(n==len(packed) for _,n,_ in parts)
 write(name,expand(packed),lock[name])
ocrHits={}
for m in re.finditer(rb'<script type="application/octet-stream" data-ocr="([^"]+)">([A-Za-z0-9+/=]+)</script>',full):
 n=m[1].decode();assert n not in ocrHits
 packed=base64.b64decode(m[2],validate=True);ocrHits[n]=packed if n=='eng.gz' else expand(packed)
assert set(ocrHits)==set(ocr)-{'frontend.js'}
for name,b in ocrHits.items():write('ocr/'+name,b,ocr[name])
hits=[]
for m in re.finditer(rb'<script>(.*?)</script>',full,re.S):
 raw=m[1]
 for b in {raw,raw.replace(br'<\/script',b'</script')}:
  if sha(b)==ocr['frontend.js']:hits.append(b)
assert len(hits)==1
write('ocr/frontend.js',hits[0],ocr['frontend.js'])
print('Exact preceding artifact SHA + full HTML SHA + seven model and five OCR lock hashes verified; no model download.')
