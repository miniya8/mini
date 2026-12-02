"""홍구(열대 휴가 왕) 새 시트 가공 → hongu_seg.pkl  (8줄 × 6칸, 칸 단위 배경 지우기)"""
from army_seg import proc
import pickle
PH = [('transform', 6), ('dance', 6), ('move', 6), ('attack', 6), ('ult', 6), ('hit', 6), ('death', 6), ('revert', 6)]
if __name__ == '__main__':
    r = proc('0086f4f1', 89.5, PH, cellw=196.2, bands=[[52, 143], [149, 233], [240, 312], [318, 380], [386, 467], [473, 546], [552, 624], [630, 710]])
    print({k: len(v) for k, v in r.items()})
    pickle.dump(r, open('hongu_seg.pkl', 'wb'))
