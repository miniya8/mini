"""축구대표 시트(7장) 가공 → soccer_seg.pkl  (army_seg 의 칸 자르기·배경 지우기 그대로 사용)
IDLE 줄은 'dance'(대기 동작)로 저장."""
from army_seg import proc
import pickle
T6, D10, MV, AT, RG, HT, DT, RV = ('transform', 6), ('dance', 10), ('move', 10), ('attack', 10), ('ranged', 10), ('hit', 6), ('death', 6), ('revert', 6)
SHEETS = [
 ('C', '1be681db', 158, [T6, D10, MV, AT, RG, HT, DT, RV]),
 ('P', '27b19d9f', 166, [T6, D10, MV, AT, HT, DT, RV]),
 ('A', '3eb0621d', 166, [T6, D10, MV, AT, HT, DT, RV]),
 ('R', 'fa779e30', 161, [T6, D10, MV, AT, HT, DT, RV]),
 ('K', '3be50177', 166, [T6, D10, MV, AT, HT, DT, RV]),
 ('E', '806721a8', 136, [T6, D10, MV, AT, RG, HT, DT, RV]),
 ('H', 'bce8036b', 136, [T6, D10, MV, ('attack', 11), ('ranged', 11), HT, DT, RV]),
]
if __name__ == '__main__':
    res = {}
    for t, sid, xm, ph in SHEETS:
        res[t] = proc(sid, xm, ph)
        print(t, {k: [(f['x'], f['img'].shape[1]) for f in v][:2] + [len(v)] for k, v in res[t].items()})
    pickle.dump(res, open('soccer_seg.pkl', 'wb'))
