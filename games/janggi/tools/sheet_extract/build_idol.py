from build import *
from darkbg import split_ranged
from hanlib import to_han
f = pickle.load(open('idol_seg.pkl', 'rb'))
OUTB = '/home/claude/mini-janggi/assets/images/pieces/'
for pack in ('idol', 'kof'):
    M = {}
    for t in 'KRCEHAP':
        d = f[(pack, t)]
        p = {k: list(d[k]) for k in ['transform', 'move', 'attack', 'hit', 'death', 'revert', 'dance'] if k in d}
        caster, proj = split_ranged(d)
        if caster:
            p['ranged'] = caster
            if proj: p['proj'] = [proj]
        if 'hit' not in p: p['hit'] = caster[3:5]          # 아이돌 마: 피격 줄이 없어 놀라는 자세로 대신
        m = build(t, p, tok_tr=1, out_dir=pack, file='cho_' + t)
        M['cho_' + t] = m; M['han_' + t] = m
        if t == 'K':
            to_han(f'{OUTB}{pack}/cho_K.webp', f'{OUTB}{pack}/han_K.webp', m)
            M['han_K'] = dict(m, file='han_K')
        print(pack, t, list(m['anims']))
    json.dump(M, open(f'{pack}_manifest.json', 'w'), separators=(',', ':'))
