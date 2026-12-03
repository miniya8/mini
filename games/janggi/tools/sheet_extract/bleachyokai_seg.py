"""블리치(사신 군단) · 한국 요괴(한국 전설) 시트(14장) 가공 → bleachyokai_seg.pkl"""
from army_seg import proc
import army_seg; army_seg.HOLE_MAXD = 9
import pickle, sys
T6, DN, MV, AT, RG, HT, DT, RV = ('transform', 6), ('dance', 10), ('move', 10), ('attack', 10), ('ranged', 10), ('hit', 6), ('death', 6), ('revert', 6)
D11, M11, A11, R11 = ('dance', 11), ('move', 11), ('attack', 11), ('ranged', 11)
SHEETS = [
 # 블리치
 ('b', 'K', '0bc50c85', 166, [T6, DN, MV, AT, ('ult', 10), HT, DT, ('revert', 5)], {'cellw': 116}),
 ('b', 'R', '6e5d9ab6', 150, [T6, DN, MV, AT, HT, DT, RV], {}),
 ('b', 'C', 'd4189581', 122, [T6, DN, MV, AT, RG, HT, DT, RV], {}),
 ('b', 'H', '022ce901', 123, [T6, DN, MV, AT, RG, HT, DT, RV], {}),
 ('b', 'E', 'd4db2129', 166, [T6, DN, MV, AT, RG, HT, DT, RV], {'cellw': 116.9}),
 ('b', 'A', '8b3b6709', 167, [T6, DN, MV, AT, HT, DT, RV], {}),
 ('b', 'P', '12da9301', 167, [T6, DN, MV, AT, HT, DT, RV], {}),
 # 한국 요괴
 ('k', 'K', 'fca5d7b0', 158, [T6, D11, M11, A11, ('ult', 10), ('hit', 7), ('death', 7), RV], {}),
 ('k', 'R', 'd8bc1019', 158, [T6, ('dance', 10), ('move', 10), A11, ('death', 7), RV], {}),
 ('k', 'C', 'f29a5ee6', 158, [T6, D11, M11, A11, R11, ('death', 5), ('death2', 5), RV], {}),
 ('k', 'E', '97899d8e', 158, [T6, D11, M11, A11, R11, DT, ('death2', 7), RV], {}),
 ('k', 'H', '8988989c', 158, [T6, ('dance', 9), M11, A11, R11, DT, ('death2', 7), RV], {}),
 ('k', 'A', '0cf05a1a', 158, [T6, D11, M11, A11, ('death2', 11), ('death', 7), RV], {}),
 ('k', 'P', '85523aa5', 158, [T6, D11, M11, A11, ('death', 8), RV], {}),
]
if __name__ == '__main__':
    only = sys.argv[1:]
    try: res = pickle.load(open('bleachyokai_seg.pkl', 'rb'))
    except Exception: res = {}
    for g, t, sid, xm, ph, kw in SHEETS:
        if only and g + t not in only: continue
        army_seg.NO_BOX = (g == 'k' or g + t == 'bE')
        try:
            r = proc(sid, xm, ph, **kw); res[g + t] = r
            print(g + t, {k: len(v) for k, v in r.items()})
        except (SystemExit, AssertionError, Exception) as e: print('FAIL', g + t, type(e).__name__, str(e)[:240])
    pickle.dump(res, open('bleachyokai_seg.pkl', 'wb'))
