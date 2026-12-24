"""Use the reviewed prior exact-artifact extractor for a pinned followup plan."""
import hashlib, importlib.util, json, pathlib, sys, tempfile
HERE=pathlib.Path(__file__).resolve().parent
spec=importlib.util.spec_from_file_location("prior",HERE/"graphic-negative-artifact.py")
m=importlib.util.module_from_spec(spec);spec.loader.exec_module(m)

def extract_followup(plan_path,plan_sha,shard,zip_path,out_path):
    p=pathlib.Path(plan_path); m.need(p.is_file() and not p.is_symlink() and p.stat().st_size<=100_000)
    b=p.read_bytes();m.need(m.sha(b)==plan_sha)
    a=json.loads(b);m.need(a['schema']=='graphic-followup-remaining615-and-unscreened2779-scope-v1' and a['acceptance'] is False and a['priorCompletedCount']==467)
    matches=[r for r in a['shards'] if r['shard']==shard];m.need(len(matches)==1)
    r=matches[0];counts=r['counts'];m.need(set(counts)<= {'remaining-negative','unscreened-ordinary','unscreened-tiny-fragment'} and all(type(n) is int and n>0 for n in counts.values()))
    derived={'schema':'graphic-negative-followup-prior-artifact-plan-v1','acceptance':False,'run':a['run'],'attempt':a['attempt'],'manifestSHA':a['manifestSHA'],'shards':[r|{'negativeCount':sum(counts.values())}]}
    # Temporary derived plan has no extra trust: only exact parent-pinned row.
    with tempfile.TemporaryDirectory(dir=pathlib.Path(out_path).parent) as td:
        q=pathlib.Path(td)/"derived-plan.json";raw=json.dumps(derived,separators=(',',':')).encode();q.write_bytes(raw)
        return m.extract_exact(q,m.sha(raw),shard,zip_path,out_path)
if __name__=='__main__':
    try:
        m.need(len(sys.argv)==6)
        r=extract_followup(sys.argv[1],sys.argv[2],int(sys.argv[3]),sys.argv[4],sys.argv[5])
        print(json.dumps({'receiptSHA':r['receiptSHA'],'packageSHA':r['packageSHA'],'negativeCount':r['negativeCount']}))
    except Exception:
        print('prior exact followup artifact held',file=sys.stderr);raise SystemExit(1)
