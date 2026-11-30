"""아이돌·격투가 시트(14장) 가공 → idol_seg.pkl + 확인용 컨택트 시트"""
from darkbg import *
import pickle
from PIL import Image, ImageDraw
T5, MV, AT, RG, HT, DT, RV = ('transform', 5), ('move', 5), ('attack', 6), ('ranged', 5), ('hit', 5), ('death', 4), ('revert', 4)
DN = ('dance', 10)
# (팩, 기물, 업로드 id, x_min, 행 구성)
SHEETS = [
 ('idol', 'P', 'a841a1e9', 274, [T5, DN, MV, AT, HT, DT, RV]),
 ('idol', 'A', 'aabbb0cf', 208, [T5, DN, MV, AT, HT, DT, RV]),
 ('idol', 'C', 'df4cfed3', 222, [T5, ('dance', 11), MV, AT, RG, HT, DT, RV]),
 ('idol', 'H', '2a70598d', 236, [T5, DN, MV, AT, RG, ('deathrev', 8)]),
 ('idol', 'E', 'df24d459', 236, [T5, DN, MV, AT, RG, HT, DT, RV]),
 ('idol', 'K', 'f22ab5c5', 236, [T5, DN, MV, ('attack', 5), HT, DT, RV]),
 ('idol', 'R', '164e7361', 214, [T5, DN, MV, AT, HT, DT, RV]),
 ('kof', 'A', 'beb9b208', 274, [T5, MV, AT, HT, DT, RV]),
 ('kof', 'K', '6325ef11', 276, [T5, MV, AT, HT, DT, RV]),
 ('kof', 'P', '39fa71a0', 276, [T5, MV, AT, HT, DT, RV]),
 ('kof', 'R', 'e7641217', 246, [T5, MV, AT, HT, DT, RV]),
 ('kof', 'E', 'ee84077b', 222, [T5, MV, AT, RG, HT, DT, RV]),
 ('kof', 'H', '7934a394', 222, [T5, MV, AT, RG, HT, DT, RV]),
 ('kof', 'C', '98524e2c', 222, [T5, MV, AT, RG, HT, DT, RV]),
]

import scipy.ndimage as nd
def sep_lines(c, N):
    g = c.mean(2); base = nd.median_filter(g, size=(9, 1))
    br = ((g - base) > 6)[:, 300:1300].mean(1)
    cl = []; cur = None
    for y in range(56, len(br)):
        if br[y] > 0.45:
            if cur and y - cur[-1] <= 1: cur.append(y)
            else: cur = [y]; cl.append(cur)
    cand = [(sum(br[y] for y in k), int(round(np.mean(k)))) for k in cl] + [(1.2, len(br) - 1)]
    cand.sort(reverse=True); pick = []
    for sc, y in cand:
        if all(abs(y - p) >= 62 for p in pick): pick.append(y)
        if len(pick) == N + 1: break
    return sorted(pick)

def grid_cells(c, y0, y1, x_min):
    """칸 사이 세로선(배경보다 밝은 줄)을 찾아 칸 구간 목록을 돌려줌"""
    g = c[y0:y1].mean(2); base = nd.median_filter(g, size=(1, 9))
    fr = ((g - base) > 5).mean(0)
    xs = [x for x in range(max(0, x_min - 14), c.shape[1]) if fr[x] > 0.5]
    cl = []
    for x in xs:
        if cl and x - cl[-1][-1] <= 2: cl[-1].append(x)
        else: cl.append([x])
    L = [int(np.mean(k)) for k in cl]
    if L and L[0] > x_min + 60: L = [x_min - 3] + L   # 첫 칸 왼쪽 선이 없을 때
    return [(a + 3, b - 2) for a, b in zip(L[:-1], L[1:]) if b - a > 45]

def cell_frame(rgba, y0, y1, a, b, mild=False):
    sub = rgba[y0:y1, a:b].copy()
    if mild:
        # 칸 왼쪽 위 번호 지우기 + 흩어진 작은 점 지우기
        px = sub[:24, :26, :3].astype(int)
        sub[:24, :26][(px.max(2) - px.min(2) < 40) & (px.max(2) > 150)] = 0
        sub[:3] = 0; sub[-2:] = 0; sub[:, :2] = 0; sub[:, -2:] = 0
        mm = sub[..., 3] > 20
        lab, k = nd.label(mm, structure=np.ones((3, 3)))
        if k > 1:
            area = nd.sum(mm, lab, range(1, k + 1))
            small = [i + 1 for i in range(k) if area[i] < 18]
            if small: sub[np.isin(lab, small)] = 0
    if mild:   # 칸 경계에 남은 밝은 세로 잔선 (양옆이 비어 있는 부분만)
        A = sub[..., 3] > 20; px = sub[..., :3].astype(int); lite = (px.max(2) - px.min(2) < 40) & (px.max(2) > 85)
        H0, W0 = A.shape; P = np.pad(A, 4)
        lf = P[4:H0 + 4, 0:W0] | P[4:H0 + 4, 1:W0 + 1]; rt = P[4:H0 + 4, 7:W0 + 7] | P[4:H0 + 4, 8:W0 + 8]
        vm = A & lite & ~lf & ~rt
        for x in range(W0):
            col = vm[:, x]
            if col.sum() >= H0 * 0.18:
                sub[col, x] = 0
                for dx in (-1, 1, -2, 2):
                    if 0 <= x + dx < W0: sub[vm[:, x] | (lite[:, x + dx] & ~lf[:, x] & ~rt[:, x] & col), x + dx] = 0
    m = sub[..., 3] > 20
    if m.sum() < 120: return None
    ys, xs = np.where(m)
    return {'img': sub[ys.min():ys.max() + 1, xs.min():xs.max() + 1].copy(), 'x': a + xs.min(), 'y': y0 + ys.min()}

def proc(sid, x_min, phases, lines=None, bands=None, head=0, grid=True, mild=False, cellw=None):
    c = load(sid)
    L = lines or sep_lines(c, len(phases))
    rgba = remove_bg_var(c)
    rgba[600:690, 1170:1280] = 0
    rgba[:58] = 0
    lines = line_rows(rgba)
    rgba = kill_lines(rgba)
    rgba = kill_text(rgba)
    rgba[:, :x_min] = 0
    if sid == '2a70598d': rgba[655:756, 655:840] = 0   # 가운데 '장기알로 복귀' 라벨
    if not mild:   # 어두운 군복 그림은 아래 정리 규칙이 몸까지 지워서 건너뜀
        rgba = clean(rgba)
        rgba = kill_thin(rgba)
    rows = bands or [[a + 3, b - 2] for a, b in zip(L[:-1], L[1:])]
    if head: rows = [[a + head, b] for a, b in rows]
    if len(rows) != len(phases):
        raise SystemExit(f'{sid}: rows {len(rows)} vs {len(phases)} lines={L} rows={rows}')
    res = {}
    for (name, n), (y0, y1) in zip(phases, rows):
        if not mild: clean_band(rgba, y0, y1, x_min)
        cells = grid_cells(c, y0, y1, x_min) if grid else []
        if cellw: cells = [(int(x_min + i * cellw) + 2, int(x_min + (i + 1) * cellw) - 2) for i in range(n)]   # 칸 선이 없는 시트: 같은 폭으로
        if cells and len(cells) == n - 1:   # 마지막 칸 오른쪽 선이 없을 때: 같은 폭으로 한 칸 더
            w = int(np.median([b - a for a, b in cells])); cells.append((cells[-1][1] + 5, min(c.shape[1] - 2, cells[-1][1] + 5 + w)))
        fr = [cell_frame(rgba, y0, y1, a, b, mild) for a, b in cells]
        fr = [f for f in fr if f]
        if len(fr) >= n: res[name] = fr[:n]
        else:
            print("  격자 부족", sid, name, n, len(cells), len(fr), cells[:12])
            res[name] = segment_n(rgba, y0, y1, x_min, rgba.shape[1], n)
    if 'deathrev' in res:
        dr = res.pop('deathrev'); res['death'] = dr[:4]; res['revert'] = dr[4:]
    return res

if __name__ == '__main__':
    allres = {}
    for pack, t, sid, xm, ph in SHEETS:
        r = proc(sid, xm, ph); allres[(pack, t)] = r
        print(pack, t, {k: len([f for f in v if f]) for k, v in r.items()})
    pickle.dump(allres, open('idol_seg.pkl', 'wb'))
    for pack in ('idol', 'kof'):
        rowsimg = []
        for t in 'KRCEHAP':
            d = allres[(pack, t)]
            fl = [(ph[:2] + str(k), f) for ph, frs in d.items() for k, f in enumerate(frs)]
            W = sum((f['img'].shape[1] if f else 20) + 4 for _, f in fl) + 30
            H = max(f['img'].shape[0] for _, f in fl if f) + 16
            im = Image.new('RGBA', (W, H), (90, 90, 110, 255)); dr = ImageDraw.Draw(im); x = 24; dr.text((2, 2), t, fill=(200, 255, 200), font=F)
            for l, f in fl:
                if f: im.alpha_composite(Image.fromarray(f['img']), (x, 14))
                dr.text((x, 0), l, fill=(255, 255, 0), font=F); x += (f['img'].shape[1] if f else 20) + 4
            rowsimg.append(im)
        W = max(i.width for i in rowsimg); H = sum(i.height + 3 for i in rowsimg)
        S = Image.new('RGB', (W, H)); y = 0
        for i in rowsimg: S.paste(i, (0, y)); y += i.height + 3
        if S.width > 2400: S = S.resize((2400, int(S.height * 2400 / S.width)))
        S.save(f'chk_{pack}.jpg', quality=82); print(pack, S.size)
