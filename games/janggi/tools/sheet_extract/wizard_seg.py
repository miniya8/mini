"""마법사 시트(7장) 가공 → wizard_seg.pkl  (army_seg 의 칸 단위 배경 지우기 사용)"""
from army_seg import proc
import pickle, sys
T6, DN, MV, AT, RG, HT, DT, RV = ('transform', 6), ('dance', 10), ('move', 10), ('attack', 10), ('ranged', 10), ('hit', 6), ('death', 6), ('revert', 6)
SHEETS = [
 ('K', 'b138d915', 150, [T6, DN, MV, AT, ('ult', 10), HT, DT, RV], {}),
 ('P', '91988e54', 214, [T6, DN, MV, AT, HT, DT, RV], {}),
 ('A', 'b093992e', 182, [T6, DN, MV, AT, HT, DT, ('revert', 5)], {}),
 ('E', 'b976bf95', 148, [T6, DN, MV, AT, RG, HT, DT, RV], {}),
 ('H', '4efe0724', 122, [T6, DN, MV, AT, RG, HT, DT, RV], {}),
 ('C', '1abc5138', 152, [T6, DN, MV, AT, RG, HT, DT, RV], {}),
 ('R', '059b3ba5', 122, [T6, DN, MV, AT, ('hit', 7), DT, RV], {}),
]
if __name__ == '__main__':
    only = sys.argv[1:]
    res = {}
    try: res = pickle.load(open('wizard_seg.pkl', 'rb'))
    except Exception: pass
    for t, sid, xm, ph, kw in SHEETS:
        if only and t not in only: continue
        r = proc(sid, xm, ph, **kw); res[t] = r
        print(t, {k: len(v) for k, v in r.items()})
    pickle.dump(res, open('wizard_seg.pkl', 'wb'))
