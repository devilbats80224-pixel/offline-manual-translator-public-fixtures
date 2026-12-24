"""Read only exact prior public CI diagnostic ZIP, no generic archive extraction."""
import hashlib, json, pathlib, stat, sys, zipfile

def sha(b): return hashlib.sha256(b).hexdigest()
def need(v):
    if not v: raise ValueError("prior artifact identity held")
def extract_exact(plan_path, plan_sha, shard, zip_path, out_path):
    p, z, o = map(pathlib.Path,(plan_path,zip_path,out_path))
    need(p.is_file() and not p.is_symlink() and z.is_file() and not z.is_symlink() and z.stat().st_size<=2*1024*1024)
    raw=p.read_bytes(); need(sha(raw)==plan_sha)
    plan=json.loads(raw); need(plan['schema']=='graphic-negative-followup-prior-artifact-plan-v1' and plan['acceptance'] is False)
    matches=[x for x in plan['shards'] if x['shard']==shard]; need(len(matches)==1); r=matches[0]
    need(sha(z.read_bytes())==r['archiveSHA'])
    with zipfile.ZipFile(z) as f:
        infos=f.infolist(); need(len(infos)==2 and {x.filename for x in infos}=={'receipt.json','receipt.sha256'})
        for x in infos: need(not x.is_dir() and stat.S_IFMT(x.external_attr >> 16) in {0,stat.S_IFREG} and 0<x.file_size<=32*1024*1024)
        b=f.read('receipt.json'); pin=f.read('receipt.sha256')
    need(sha(b)==r['receiptSHA'] and pin==r['receiptSHA'].encode()+b'\n')
    a=json.loads(b)
    for k,v in {'run':plan['run'],'attempt':plan['attempt'],'shard':shard,'manifestSha':plan['manifestSHA'],'packageSha':r['packageSHA'],'publicCommit':r['publicCommit'],'fixtureCheckoutSHA':r['fixtureCheckoutSHA'],'prHeadSHA':r['prHeadSHA'],'prBaseSHA':r['prBaseSHA']}.items(): need(a.get(k)==v)
    with o.open('xb') as f: f.write(b)
    o.chmod(0o600)
    return r

if __name__=='__main__':
    try:
        need(len(sys.argv)==6)
        r=extract_exact(sys.argv[1],sys.argv[2],int(sys.argv[3]),sys.argv[4],sys.argv[5])
        print(json.dumps({'receiptSHA':r['receiptSHA'],'packageSHA':r['packageSHA'],'negativeCount':r['negativeCount']}))
    except Exception:
        print('prior exact artifact held',file=sys.stderr);raise SystemExit(1)
