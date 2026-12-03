"""현대군인·조선병사 시트(14장) 가공 → army_seg.pkl + 확인용 컨택트 시트
배경이 군복과 비슷한 어두운 회청색이라, 칸마다 '칸 가장자리와 이어진 배경'만 지우는 방식(외곽선 안쪽은 꽉 채움)을 씀.
"""
from idol_seg import load, sep_lines, grid_cells, F
from darkbg import split_ranged
import numpy as np, pickle
import scipy.ndimage as nd
from PIL import Image, ImageDraw
T6, T7, MV, AT, RG, HT, H7, DT, D7, RV = ('transform', 6), ('transform', 7), ('move', 10), ('attack', 10), ('ranged', 10), ('hit', 6), ('hit', 7), ('death', 6), ('death', 7), ('revert', 6)
B6 = [T6, MV, AT, HT, DT, RV]; B7 = [T6, MV, AT, RG, HT, DT, RV]
SHEETS = [
 ('modern', 'A', '7091b712', 170, [T6, ('move', 9), ('attack', 9), HT, DT, RV], {}),
 ('modern', 'P', 'a31697f5', 191, B6, {}),
 ('modern', 'R', 'cf51cc69', 207, B6, {'cellw': 111}),
 ('modern', 'K', 'c032f315', 219, B6, {}),
 ('modern', 'E', '0e7f1763', 222, B7, {'cellw': 110.1}),
 ('modern', 'H', '6271c454', 204, B7, {'cellw': 112}),
 ('modern', 'C', '39e5edef', 209, B7, {}),
 ('joseon', 'C', 'a1c664c3', 209, B7, {'lines': [66, 174, 276, 378, 480, 576, 664, 742]}),
 ('joseon', 'H', '11568fa7', 169, [T7, MV, AT, RG, HT, DT, RV], {'lines': [64, 182, 280, 378, 476, 574, 664, 742]}),
 ('joseon', 'E', '379cd3b1', 209, B7, {'lines': [66, 172, 276, 378, 481, 584, 664, 742]}),
 ('joseon', 'K', '13cc13d3', 163, B6, {'lines': [62, 224, 344, 458, 564, 656, 742]}),
 ('joseon', 'R', '3bf27226', 8, [T7, MV, AT, H7, D7, RV], {'bands': [[86, 176], [202, 288], [314, 414], [446, 533], [561, 640], [667, 740]]}),
 ('joseon', 'P', 'e505c800', 196, B6, {}),
 ('joseon', 'A', '265e2cde', 210, B6, {}),
]

HOLE_MAXD = None   # 아이돌·무협 팩에서 9 로 설정

def matte(cell):
    """칸 하나 → RGBA. 배경색 = 칸 가장자리 중앙값, 가장자리와 이어진 비슷한 색만 배경으로"""
    c = cell.astype(np.float32); h, w = c.shape[:2]
    edge = np.concatenate([c[:4].reshape(-1, 3), c[-4:].reshape(-1, 3), c[:, :4].reshape(-1, 3), c[:, -4:].reshape(-1, 3)])
    bg = np.median(edge, 0)
    d = np.sqrt(((c - bg) ** 2).sum(2))
    d = nd.median_filter(d, 3) * 0.5 + d * 0.5
    soft = np.clip((d - 12) / 38, 0, 1)                      # 바깥 테두리·빛 효과는 부드럽게
    cand = d < 26                                            # 배경 후보 (격자 무늬 포함)
    lab, n = nd.label(cand)
    border = set(np.unique(np.concatenate([lab[0], lab[-1], lab[:, 0], lab[:, -1]]))) - {0}
    outside = np.isin(lab, list(border))
    inside = ~outside                                        # 외곽선 안쪽 = 캐릭터
    # 안쪽에 갇힌 큰 배경 구멍(팔 사이 등)은 배경으로 되돌림
    holes, hn = nd.label(cand & inside)
    if hn:
        area = nd.sum(np.ones_like(holes), holes, range(1, hn + 1))
        big = [i + 1 for i in range(hn) if area[i] > 260]
        if HOLE_MAXD is not None:   # 검은 머리카락처럼 배경과 비슷하지만 다른 색은 구멍으로 보지 않음
            md = nd.mean(d, holes, range(1, hn + 1))
            big = [i for i in big if md[i - 1] < HOLE_MAXD]
        inside[np.isin(holes, big)] = False
    a = np.where(inside & ~cand, 1.0, soft)
    a = np.where(inside & cand, 1.0, a)
    a[outside] = soft[outside] * (d[outside] > 18)
    # 색 되돌리기: 반투명 픽셀에서 배경색을 빼서 테두리 회색 띠를 없앰
    al = np.clip(a, 1e-3, 1)[..., None]
    rgb = np.clip((c - bg * (1 - al)) / al, 0, 255)
    rgb = np.where(a[..., None] > 0.98, c, rgb)
    out = np.dstack([rgb, a * 255]).astype(np.uint8)
    # 작은 점 제거 + 칸 번호(왼쪽 위 흰 숫자) 제거
    px = cell[:24, :28].astype(int); dig = (px.max(2) - px.min(2) < 45) & (px.max(2) > 140)
    out[:24, :28][dig] = 0
    m = out[..., 3] > 25
    lab, n = nd.label(m, structure=np.ones((3, 3)))
    if n > 1:
        ar = nd.sum(m, lab, range(1, n + 1)); small = [i + 1 for i in range(n) if ar[i] < 20]
        if small: out[np.isin(lab, small)] = 0
    return out

NO_BOX = False   # 캐릭터가 칸 가장자리까지 꽉 찬 시트(한국 요괴 등)는 잘라내기 끔

def inner_box(cell):
    """줄 사이 어두운 틈이 섞여 있으면 밝은 칸 바탕 영역만 남기도록 잘라 줌"""
    if NO_BOX: return 0, cell.shape[0], 0, cell.shape[1]
    c = cell.astype(np.float32)
    edge = np.concatenate([c[:4].reshape(-1, 3), c[-4:].reshape(-1, 3), c[:, :4].reshape(-1, 3), c[:, -4:].reshape(-1, 3)])
    br = edge.mean(1)
    lo, hi = edge[br < np.percentile(br, 30)], edge[br > np.percentile(br, 70)]
    c1, c2 = np.median(lo, 0), np.median(hi, 0)
    if np.sqrt(((c1 - c2) ** 2).sum()) < 12: return 0, c.shape[0], 0, c.shape[1]
    fill = np.sqrt(((c - c2) ** 2).sum(2)) < 14
    ry = np.where(fill.mean(1) > 0.35)[0]; rx = np.where(fill.mean(0) > 0.35)[0]
    if len(ry) < 20 or len(rx) < 20: return 0, c.shape[0], 0, c.shape[1]
    return ry.min() + 2, ry.max() - 1, rx.min() + 2, rx.max() - 1

def frame(c, y0, y1, a, b):
    t, bt, l, r = inner_box(c[y0:y1, a:b])
    y0, y1, a, b = y0 + t, y0 + bt, a + l, a + r
    o = matte(c[y0:y1, a:b])
    h, w = o.shape[:2]
    # 칸 가장자리 10px 안의 가로·세로 줄(구분선) 지우기
    A = o[..., 3] > 25
    for y in list(range(0, 10)) + list(range(h - 10, h)):
        if A[y].mean() > 0.45: o[max(0, y - 1):y + 2] = 0
    for x in list(range(0, 8)) + list(range(w - 8, w)):
        if A[:, x].mean() > 0.45: o[:, max(0, x - 1):x + 2] = 0
    # 왼쪽 위 칸 번호 조각
    m = o[..., 3] > 25; lab, n = nd.label(m, structure=np.ones((3, 3)))
    if n > 1:
        sl = nd.find_objects(lab); ar = nd.sum(m, lab, range(1, n + 1))
        for i in range(n):
            ys, xs = sl[i]
            if ar[i] < 90 and ys.stop <= 34 and xs.stop <= 40: o[lab == i + 1] = 0
    m = o[..., 3] > 18
    if m.sum() < 150: return None
    ys, xs = np.where(m)
    return {'img': o[ys.min():ys.max() + 1, xs.min():xs.max() + 1].copy(), 'x': a + xs.min(), 'y': y0 + ys.min()}

def proc(sid, x_min, phases, lines=None, bands=None, cellw=None):
    c = load(sid)
    L = lines or sep_lines(c, len(phases))
    rows = bands or [[p + 3, q - 2] for p, q in zip(L[:-1], L[1:])]
    assert len(rows) == len(phases), (sid, rows)
    res = {}
    for (name, n), (y0, y1) in zip(phases, rows):
        if cellw: cells = [(int(x_min + i * cellw) + 2, int(x_min + (i + 1) * cellw) - 2) for i in range(n)]
        else:
            cells = grid_cells(c, y0, y1, x_min)
            if len(cells) == n - 1:
                w = int(np.median([q - p for p, q in cells])); cells.append((cells[-1][1] + 5, min(c.shape[1] - 2, cells[-1][1] + 5 + w)))
        fr = [f for f in (frame(c, y0, y1, p, q) for p, q in cells) if f]
        if len(fr) < n: raise SystemExit(f'{sid} {name}: {len(fr)}/{n} cells={cells}')
        res[name] = fr[:n]
    return res

if __name__ == '__main__':
    allres = {}
    for pack, t, sid, xm, ph, kw in SHEETS:
        r = proc(sid, xm, ph, **kw); allres[(pack, t)] = r
        print(pack, t, {k: len(v) for k, v in r.items()})
    pickle.dump(allres, open('army_seg.pkl', 'wb'))
