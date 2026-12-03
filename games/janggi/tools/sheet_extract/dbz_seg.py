"""신 드래곤볼(기 워리어즈 Z) 시트 7장 가공 → dbz_seg.pkl"""
from army_seg import proc
import army_seg; army_seg.HOLE_MAXD = 9
import pickle, sys
T6, DN, MV, AT, RG, HT, DT, RV = ('transform', 6), ('dance', 10), ('move', 10), ('attack', 10), ('ranged', 10), ('hit', 6), ('death', 6), ('revert', 6)
SHEETS = [
 ('d', 'K', '3f36ddd4', 158, [T6, DN, MV, AT, ('ult', 10), HT, DT, RV], {'cellw': 117.2}),
 ('d', 'R', '0777eaf9', 152, [T6, DN, MV, AT, HT, DT, RV], {}),
 ('d', 'C', '8139197e', 168, [T6, DN, MV, AT, RG, HT, DT, RV], {}),
 ('d', 'H', 'e62196f8', 205, [T6, DN, MV, AT, RG, HT, DT, RV], {}),
 ('d', 'E', '31705508', 228, [T6, DN, MV, AT, RG, HT, DT, RV], {}),
 ('d', 'A', 'b009ade3', 178, [T6, ('dance', 9), ('move', 9), ('attack', 9), HT, ('death', 5), RV], {'cellw': 127.6}),
 ('d', 'P', '758f3370', 178, [T6, DN, MV, AT, HT, DT, RV], {}),
]
NOBOX = set(sys.argv[1:]) and set('RCHEA') or set()
if __name__ == '__main__':
    only = sys.argv[1:]
    try: res = pickle.load(open('dbz_seg.pkl', 'rb'))
    except Exception: res = {}
    for g, t, sid, xm, ph, kw in SHEETS:
        if only and g + t not in only: continue
        army_seg.NO_BOX = t in NOBOX
        try:
            r = proc(sid, xm, ph, **kw); res[g + t] = r
            print(g + t, {k: len(v) for k, v in r.items()})
        except (SystemExit, AssertionError, Exception) as e: print('FAIL', g + t, type(e).__name__, str(e)[:240])
    pickle.dump(res, open('dbz_seg.pkl', 'wb'))
