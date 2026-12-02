"""마법사 시트(7장) 가공 → gundam_seg.pkl  (army_seg 의 칸 단위 배경 지우기 사용)"""
from army_seg import proc
import pickle, sys
T6, DN, MV, AT, RG, HT, DT, RV = ('transform', 6), ('dance', 10), ('move', 10), ('attack', 10), ('ranged', 10), ('hit', 6), ('death', 6), ('revert', 6)
SHEETS = [
 ('K', '1b0b9e43', 142, [T6, ('dance', 9), ('move', 9), ('attack', 9), ('ult', 9), HT, DT, RV], {}),
 ('P', '2ce59db1', 155, [T6, DN, MV, AT, HT, DT, RV], {}),
 ('A', '4636cb23', 166, [T6, DN, MV, AT, HT, DT, RV], {}),
 ('E', '219ce100', 120, [T6, DN, MV, AT, RG, HT, DT, RV], {}),
 ('H', '7d9fd2bb', 122, [T6, DN, MV, AT, RG, HT, DT, RV], {}),
 ('C', '766776a8', 152, [T6, DN, MV, AT, RG, HT, DT, RV], {}),
 ('R', 'e0285f9d', 142, [T6, DN, MV, AT, HT, DT, RV], {}),
]
if __name__ == '__main__':
    only = sys.argv[1:]
    res = {}
    try: res = pickle.load(open('gundam_seg.pkl', 'rb'))
    except Exception: pass
    for t, sid, xm, ph, kw in SHEETS:
        if only and t not in only: continue
        r = proc(sid, xm, ph, **kw); res[t] = r
        print(t, {k: len(v) for k, v in r.items()})
    pickle.dump(res, open('gundam_seg.pkl', 'wb'))
