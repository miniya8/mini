"""축구대표 게임 시트 만들기 (soccer_seg.pkl → assets/images/pieces/soccer/)"""
from build import *
from hanlib import to_han
f = pickle.load(open('soccer_seg.pkl', 'rb'))
OUTB = '/home/claude/mini-janggi/assets/images/pieces/'
M = {}
for t in 'KRCEHAP':
    d = f[t]
    p = {k: list(d[k]) for k in ['transform', 'move', 'attack', 'hit', 'death', 'revert', 'dance'] if k in d}
    if 'ranged' in d:                       # 원거리 줄 6번째 칸 = 공만 날아가는 칸
        p['ranged'] = d['ranged'][:5] + d['ranged'][6:]; p['proj'] = [d['ranged'][5]]
    if t == 'R':                            # 스트리트라이커: 근접 줄 6·7번째 칸이 공만 있는 칸 → 슛(원거리)으로
        a = d['attack']; kick = a[:5] + a[7:]
        p['attack'] = kick; p['ranged'] = kick; p['proj'] = [a[5]]
    m = build(t, p, tok_tr=1, out_dir='soccer', file='cho_' + t, norm_tr=True)
    M['cho_' + t] = m; M['han_' + t] = m
    if t == 'K':
        to_han(f'{OUTB}soccer/cho_K.webp', f'{OUTB}soccer/han_K.webp', m, extra=[('revert', 2)], skip=[('revert', 3), ('revert', 4)])
        M['han_K'] = dict(m, file='han_K')
    print(t, {k: v['n'] for k, v in m['anims'].items()})
json.dump(M, open('soccer_manifest.json', 'w'), separators=(',', ':'))
