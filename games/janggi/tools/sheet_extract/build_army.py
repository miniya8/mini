"""현대군인·조선병사 게임 시트 만들기 (army_seg.pkl → assets/images/pieces/{modern,joseon}/)"""
from build import *
from darkbg import split_ranged
from hanlib import to_han
f = pickle.load(open('army_seg.pkl', 'rb'))
OUTB = '/home/claude/mini-janggi/assets/images/pieces/'
PROJ_AT = {('modern', 'C'): 5, ('joseon', 'C'): 5, ('joseon', 'H'): 5, ('joseon', 'E'): 5}   # 발사체만 있는 칸
for pack in ('modern', 'joseon'):
    M = {}
    for t in 'KRCEHAP':
        d = f[(pack, t)]
        p = {k: list(d[k]) for k in ['transform', 'move', 'attack', 'hit', 'death', 'revert'] if k in d}
        if 'ranged' in d:
            if (pack, t) in PROJ_AT:
                i = PROJ_AT[(pack, t)]; p['ranged'] = d['ranged'][:i] + d['ranged'][i + 1:]; p['proj'] = [d['ranged'][i]]
            else:
                caster, proj = split_ranged(d); p['ranged'] = caster
                if proj: p['proj'] = [proj]
        m = build(t, p, tok_tr=1, out_dir=pack, file='cho_' + t, norm_tr=True)
        M['cho_' + t] = m; M['han_' + t] = m
        if t == 'K':
            to_han(f'{OUTB}{pack}/cho_K.webp', f'{OUTB}{pack}/han_K.webp', m)
            M['han_K'] = dict(m, file='han_K')
        print(pack, t, {k: v['n'] for k, v in m['anims'].items()})
    json.dump(M, open(f'{pack}_manifest.json', 'w'), separators=(',', ':'))
