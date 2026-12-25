import sys, json
for l in sys.stdin:
    if not l.startswith('{"enc"'): continue
    r = json.loads(l); t = r['tally']
    print(f"{r['enc']:13} {r['profile']:16} {r['result']:7} {r['time']:4}s boss{r['bossLeft']:4}% partyEnd{r['partyEnd']:4}% min{r['partyMin']:4}% KO{r['kos']} tea{r['tea']} salts{r['salts']} hits{t.get('partyHit',0)} stag{r['bossStaggered']}")
