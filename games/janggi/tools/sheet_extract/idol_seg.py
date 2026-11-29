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

def proc(sid, x_min, phases):
    c = load(sid)
    L = sep_lines(c, len(phases))
    rgba = remove_bg_var(c)
    rgba[600:690, 1170:1280] = 0
    rgba[:58] = 0
    lines = line_rows(rgba)
    rgba = kill_lines(rgba)
    rgba = kill_text(rgba)
    rgba[:, :x_min] = 0
    if sid == '2a70598d': rgba[655:756, 655:840] = 0   # 가운데 '장기알로 복귀' 라벨
    rgba = clean(rgba)
    rgba = kill_thin(rgba)
    rows = [[a + 3, b - 2] for a, b in zip(L[:-1], L[1:])]
    if len(rows) != len(phases):
        raise SystemExit(f'{sid}: rows {len(rows)} vs {len(phases)} lines={L} rows={rows}')
    res = {}
    for (name, n), (y0, y1) in zip(phases, rows):
        clean_band(rgba, y0, y1, x_min)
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
