"""아이돌 스타 · 무협 전설 시트(14장) 가공 → idolwx_seg.pkl"""
from army_seg import proc
import army_seg; army_seg.HOLE_MAXD = 9
import pickle, sys
T6, DN, MV, AT, RG, HT, DT, RV = ('transform', 6), ('dance', 10), ('move', 10), ('attack', 10), ('ranged', 10), ('hit', 6), ('death', 6), ('revert', 6)
SHEETS = [
 # 아이돌 스타
 ('i', 'K', 'd4b176dd', 128, [T6, DN, MV, AT, ('ult', 10), HT, DT, RV], {}),
 ('i', 'P', 'ab237488', 167, [T6, DN, MV, AT, HT, DT, RV], {}),
 ('i', 'A', '6211060e', 137, [T6, DN, MV, AT, HT, DT, RV], {}),
 ('i', 'E', '935e02d3', 167, [T6, DN, MV, AT, RG, HT, DT, RV], {}),
 ('i', 'H', '19e1fb0d', 145, [T6, ('dance', 9), ('move', 9), ('attack', 9), ('ranged', 9), HT, DT, RV], {}),
 ('i', 'C', '708dae1f', 118, [T6, ('dance', 11), ('move', 11), ('attack', 11), ('ranged', 11), HT, ('death', 5), RV], {'cellw': 111}),
 ('i', 'R', '6f2f8762', 153, [T6, DN, MV, AT, HT, DT, ('revert', 7)], {}),
 # 무협 전설
 ('w', 'K', '136d16fa', 145, [T6, DN, MV, AT, ('ult', 10), HT, DT, RV], {}),
 ('w', 'P', '790b0e65', 170, [T6, DN, MV, AT, HT, DT, RV], {}),
 ('w', 'A', '0eb6922d', 170, [T6, DN, MV, AT, HT, DT, RV], {}),
 ('w', 'E', '069c94bb', 148, [T6, ('dance', 9), ('move', 9), ('attack', 9), ('ranged', 9), HT, DT, RV], {}),
 ('w', 'H', '0cde200b', 153, [T6, DN, MV, AT, RG, HT, ('death', 5), RV], {}),
 ('w', 'C', '4e3e88dd', 132, [T6, DN, MV, AT, RG, HT, DT, RV], {'bands': [[64, 138], [143, 224], [229, 310], [315, 396], [401, 482], [487, 570], [575, 656], [661, 742]]}),
 ('w', 'R', '77f5a5ef', 150, [T6, DN, MV, AT, ('hit', 7), DT, RV], {}),
]
if __name__ == '__main__':
    only = sys.argv[1:]
    try: res = pickle.load(open('idolwx_seg.pkl', 'rb'))
    except Exception: res = {}
    for g, t, sid, xm, ph, kw in SHEETS:
        if only and g + t not in only: continue
        try:
            r = proc(sid, xm, ph, **kw); res[g + t] = r
            print(g + t, {k: len(v) for k, v in r.items()})
        except (SystemExit, AssertionError) as e: print('FAIL', g + t, str(e)[:200])
    pickle.dump(res, open('idolwx_seg.pkl', 'wb'))
