from build import *
from darkbg import split_ranged
f = pickle.load(open('dark_seg.pkl', 'rb'))
for pack in ('medieval', 'stock'):
    M = {}
    for t in 'KRCEHAP':
        d = f[(pack, t)]
        p = {k: list(d[k]) for k in ['transform', 'move', 'attack', 'hit', 'death', 'revert']}
        caster, proj = split_ranged(d)
        if caster:
            p['ranged'] = caster
            if proj: p['proj'] = [proj]
        M['cho_' + t] = build(t, p, tok_tr=1, out_dir=pack, file='cho_' + t)
        M['han_' + t] = M['cho_' + t]
        print(pack, t, 'ranged' in p, 'proj' in p)
    json.dump(M, open(f'{pack}_manifest.json', 'w'), separators=(',', ':'))
