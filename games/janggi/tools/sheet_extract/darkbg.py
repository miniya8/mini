"""어두운(슬레이트) 배경 + 격자선 + 글자 라벨이 있는 28/33프레임 시트 가공
사용: from darkbg import process_sheet
"""
from extract import *
import cv2

def remove_bg_var(c, near_t=30, big=1500):
    h, w = c.shape[:2]
    small = cv2.resize(c, (w // 4, h // 4), interpolation=cv2.INTER_AREA).astype(np.uint8)
    est = np.stack([cv2.medianBlur(np.ascontiguousarray(small[..., i]), 31) for i in range(3)], -1)
    est = cv2.GaussianBlur(est.astype(np.float32), (0, 0), 3)
    bg = cv2.resize(est, (w, h), interpolation=cv2.INTER_LINEAR)
    d = np.sqrt(((c - bg) ** 2).sum(2))
    near = d < near_t
    lab, n = ndi.label(near)
    sizes = ndi.sum(np.ones_like(d), lab, range(1, n + 1))
    R = np.isin(lab, [k + 1 for k in range(n) if sizes[k] >= big])
    R = ndi.binary_dilation(R, iterations=1)
    a = np.ones((h, w), np.float32)
    a[R] = np.clip((d[R] - 20) / 34.0, 0, 1)
    un = (c - (1 - a[..., None]) * bg) / np.maximum(a, 1e-3)[..., None]
    rgb = np.where(R[..., None], np.clip(un, 0, 255), c)
    out = np.dstack([rgb, a * 255]).astype(np.uint8); out[out[..., 3] < 34] = 0
    return out

def _runs(v):
    """불리언 1차원 배열의 연속 구간 [(시작, 끝)]"""
    d = np.diff(np.concatenate([[0], v.astype(np.int8), [0]]))
    return list(zip(np.where(d == 1)[0], np.where(d == -1)[0]))

def kill_lines(rgba, min_run=150):
    """가로/세로로 길게 이어진 채도 낮은 줄(구분선·격자선)만 지움 — 캐릭터는 그대로"""
    out = rgba.copy()
    px = out[..., :3].astype(int); low = (px.max(2) - px.min(2)) < 45
    on = (out[..., 3] > 20) & low
    H, W = on.shape
    kill = np.zeros_like(on)
    for y in range(H):
        for s0, e0 in _runs(on[y]):
            if e0 - s0 >= min_run: kill[y, s0:e0] = True
    for x in range(W):
        for s0, e0 in _runs(on[:, x]):
            if e0 - s0 >= min_run * 0.47: kill[s0:e0, x] = True
    kill = ndi.binary_dilation(kill, iterations=1) & low
    out[kill] = 0
    return out

def line_rows(rgba):
    on = rgba[..., 3] > 25
    px = rgba[..., :3].astype(int); low = (px.max(2) - px.min(2)) < 45
    frac = (on & low)[:, 300:].mean(1)
    ys = [y for y in np.where(frac > 0.85)[0] if y > 60]
    out = []
    for y in ys:
        if out and y - out[-1] <= 4: continue
        out.append(int(y))
    return out

def kill_text(rgba):
    """흰/회색 작은 글자(라벨·숫자·제목)와 얇은 선 제거"""
    m = rgba[..., 3] > 40
    lab, n = ndi.label(m, structure=np.ones((3, 3)))
    out = rgba.copy()
    for k, sl in enumerate(ndi.find_objects(lab)):
        reg = lab[sl] == k + 1
        h = sl[0].stop - sl[0].start; w = sl[1].stop - sl[1].start
        px = rgba[sl][..., :3][reg].astype(int)
        sat = (px.max(1) - px.min(1)).mean(); area = reg.sum()
        val = px.max(1).mean(); x0 = sl[1].start
        if (h <= 22 and sat < 40 and area < 900) or (w <= 3 and h > 20) or (h <= 3 and w > 20) or area < 5 \
           or (x0 < 340 and h <= 28 and sat < 45 and val > 120):
            out[sl][reg] = 0
    return out

def rows_of(rgba, y_min=64, x_min=150, gap=4, min_h=40):
    prof = (rgba[:, x_min:, 3] > 60).sum(1)
    on = prof > 6
    rows = []; s = None
    for y in range(y_min, len(on)):
        if on[y] and s is None: s = y
        if not on[y] and s is not None:
            rows.append([s, y]); s = None
    if s is not None: rows.append([s, len(on)])
    # 작은 틈 합치기
    m = []
    for r in rows:
        if m and r[0] - m[-1][1] <= gap: m[-1][1] = r[1]
        else: m.append(r)
    return [r for r in m if r[1] - r[0] >= min_h]


def clean(rgba):
    """반투명 회색 잔여물(격자·칸 배경) 제거"""
    px = rgba[..., :3].astype(int); sat = px.max(2) - px.min(2); val = px.max(2); a = rgba[..., 3]
    rgba[(a < 235) & (sat < 38) & (val < 120)] = 0
    rgba[(a < 140) & (sat < 30)] = 0
    rgba[(val > 48) & (val < 100) & (sat < 42) & (px[..., 2] > px[..., 0] + 8)] = 0
    return rgba

def kill_thin(rgba, hl=18, vl=14):
    """양옆이 비어 있는 가늘고 곧은 회색 줄(격자 잔선) 제거"""
    a = rgba[..., 3] > 25
    px = rgba[..., :3].astype(int); low = ((px.max(2) - px.min(2)) < 55) & (px.max(2) < 190)
    H, W = a.shape; P = np.pad(a, 3)
    up = P[0:H, 3:W + 3] | P[1:H + 1, 3:W + 3]; dn = P[5:H + 5, 3:W + 3] | P[6:H + 6, 3:W + 3]
    lf = P[3:H + 3, 0:W] | P[3:H + 3, 1:W + 1]; rt = P[3:H + 3, 5:W + 5] | P[3:H + 3, 6:W + 6]
    hm = a & low & ~up & ~dn; vm = a & low & ~lf & ~rt
    kill = np.zeros_like(a)
    for y in range(H):
        for s0, e0 in _runs(hm[y]):
            if e0 - s0 >= hl: kill[y, s0:e0] = True
    for x in range(W):
        for s0, e0 in _runs(vm[:, x]):
            if e0 - s0 >= vl: kill[s0:e0, x] = True
    kill = ndi.binary_dilation(kill, structure=np.ones((3, 3))) & low
    rgba[kill] = 0
    return rgba

def clean_band(rgba, y0, y1, x0):
    """한 줄(행) 안에서 캐릭터와 떨어진 작은 회색 조각·칸 번호·바닥 띠·어두운 칸 덩어리 제거"""
    B = rgba[y0:y1, x0:]
    px0 = B[..., :3].astype(int); s0 = px0.max(2) - px0.min(2); v0 = px0.max(2)
    top = np.zeros(B.shape[:2], bool); top[:20] = True
    B[top & (s0 < 30) & (v0 > 170)] = 0
    cov = (B[..., 3] > 40)[:, :1300 - x0].mean(1)
    floor = np.zeros(B.shape[:2], bool); floor[cov > 0.55] = True
    B[floor & (s0 < 70) & (v0 < 140)] = 0
    m = B[..., 3] > 40
    lab, n = ndi.label(m, structure=np.ones((3, 3)))
    if not n: return
    sl = ndi.find_objects(lab); area = ndi.sum(m, lab, range(1, n + 1))
    main = np.isin(lab, [k + 1 for k in range(n) if area[k] >= 700])
    near = ndi.binary_dilation(main, iterations=22)
    px = B[..., :3].astype(int); sat = px.max(2) - px.min(2); val = px.max(2)
    for k in range(n):
        reg = lab[sl[k]] == k + 1
        vm, sm = val[sl[k]][reg].mean(), sat[sl[k]][reg].mean()
        if vm < 85 and sm < 45: B[sl[k]][reg] = 0; continue
        if area[k] < 150 and sm < 40 and sl[k][0].start < 24: B[sl[k]][reg] = 0; continue
        if area[k] >= 700: continue
        touching = near[sl[k]][reg].any()
        if not touching and (area[k] < 120 or sm < 40): B[sl[k]][reg] = 0
        elif touching and area[k] < 25 and sm < 30: B[sl[k]][reg] = 0

PH6 = [('transform', 4), ('move', 5), ('attack', 6), ('hit', 5), ('death', 4), ('revert', 4)]
PH7 = [('transform', 4), ('move', 5), ('attack', 6), ('ranged', 5), ('hit', 5), ('death', 4), ('revert', 4)]

def process_sheet(sid, x_min=150):
    c = load(sid)
    rgba = remove_bg_var(c)
    rgba[600:680, 1180:1270] = 0          # 오른쪽 아래 별 워터마크
    rgba[:64] = 0                          # 제목 줄
    lines = line_rows(rgba)
    rgba = kill_lines(rgba)
    rgba = kill_text(rgba)
    rgba = clean(rgba); rgba[:, :x_min] = 0
    rgba = kill_thin(rgba)
    if not lines or lines[0] > 100: lines = [62] + lines
    bands = [[a + 3, b - 2] for a, b in zip(lines[:-1], lines[1:]) if b - a > 50]
    if lines and rgba.shape[0] - lines[-1] > 50: bands.append([lines[-1] + 3, rgba.shape[0] - 2])
    rows = bands if len(bands) in (6, 7) else rows_of(rgba, x_min=x_min)
    print('   lines', lines, 'bands', len(bands))
    if len(rows) not in (6, 7):
        raise SystemExit(f'{sid}: rows {len(rows)} {rows}')
    phases = PH6 if len(rows) == 6 else PH7
    res = {}
    for (name, n), (y0, y1) in zip(phases, rows):
        clean_band(rgba, y0, y1, x_min)
        res[name] = segment_n(rgba, y0, y1, x_min, rgba.shape[1], n)
    return res, rows

def split_ranged(d):
    """원거리 프레임: 캐릭터만 남기고, 가장 긴 프레임의 오른쪽(발사체)을 proj 로"""
    mv = [f for f in d['move'] if f]
    w0 = float(np.median([f['img'].shape[1] for f in mv])) if mv else 90
    rng = [f for f in d.get('ranged', []) if f]
    if not rng: return None, None
    widest = max(rng, key=lambda f: f['img'].shape[1])
    proj = None
    if widest['img'].shape[1] > w0 * 1.35:
        p = widest['img'][:, int(w0 * 0.95):]
        m = p[..., 3] > 40
        if m.sum() > 60:
            ys, xs = np.where(m); proj = dict(img=p[ys.min():ys.max() + 1, xs.min():xs.max() + 1].copy())
    caster = []
    for f in rng:
        im = f['img']
        if im.shape[1] > w0 * 1.35: im = im[:, :int(w0 * 1.15)]
        m = im[..., 3] > 30; ys, xs = np.where(m)
        caster.append(dict(img=im[ys.min():ys.max() + 1, xs.min():xs.max() + 1].copy()))
    return caster, proj
