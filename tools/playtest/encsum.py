import json,sys,collections
d=collections.OrderedDict()
for f in sys.argv[1:]:
  for l in open(f):
    if not l.startswith('{"chain'): continue
    r=json.loads(l)
    if 'err' in r: print(r['enc'],'ERR',r['err']); continue
    d.setdefault((r['chain'],r['step'],r['enc'],r['profile']),[]).append(r)
for k,v in d.items():
  w=sum(r['result']=='win' for r in v)
  print(f"{k[0][:28]:28} {k[2]:13} {k[3]:16} win {w}/{len(v)} t {[r['time'] for r in v]} lv{v[0]['lv']} start {[r['hp0'] for r in v]} end {[r['partyEnd'] for r in v]} KO {[r['kos'] for r in v]} tea {[r['tea'] for r in v]}")
