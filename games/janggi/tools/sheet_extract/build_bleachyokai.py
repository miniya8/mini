"""블리치 · 한국 요괴 시트 만들기 (bleachyokai_seg.pkl → assets/images/pieces/bleach/, yokai/)
   스포트라이트 상자·깨진 칸·빈 장기알·시트 구석 표식은 빼고, 상자가 낀 시작 장기알은 되돌아가기 줄의 깨끗한 장기알로 대신함"""
from build import *
import cv2, scipy.ndimage as nd
from PIL import ImageDraw, ImageFont
FONT = '/usr/share/fonts/opentype/noto/NotoSerifCJK-Black.ttc'
f = pickle.load(open('bleachyokai_seg.pkl', 'rb'))
OUTB = '/home/claude/mini-janggi/assets/images/pieces/'
pick = lambda a, idx: [a[i] for i in idx]
drop = lambda a, idx: [x for i, x in enumerate(a) if i not in idx]
# 깨진 칸·빈 장기알(×3)·시트 구석 표식을 빼고 쓸 프레임만 고름
def biggest(fr):
    """장기알에 붙은 칸 테두리 줄 떼기: 살짝 깎아 가장 큰 덩어리만 남김"""
    im = fr['img'].copy(); m = im[..., 3] > 40
    er = nd.binary_erosion(m, iterations=2); lab, n = nd.label(er)
    if n > 1:
        big = 1 + int(np.argmax(nd.sum(er, lab, range(1, n + 1))))
        keep = nd.binary_dilation(lab == big, iterations=3) & m
        im[~keep] = 0
    ys, xs = np.where(im[..., 3] > 18)
    return dict(fr, img=im[ys.min():ys.max() + 1, xs.min():xs.max() + 1])

def restamp(path_in, path_out, man, glyph, gcol):
    """장기알 프레임의 빨간 글자를 다른 글자·색으로 바꿈"""
    res = np.array(Image.open(path_in).convert('RGBA'))
    A = man['anims']
    frames = [('transform', i) for i in man['tokenFrames']['transform']] + [('revert', i) for i in range(max(0, A['revert']['n'] - 2), A['revert']['n'])] + [('transform', 1)] * 0
    for an, fi in frames:
        y0, x0 = A[an]['row'] * FH, fi * FW
        cell = res[y0:y0 + FH, x0:x0 + FW].copy()
        hsv = cv2.cvtColor(np.ascontiguousarray(cell[..., :3]), cv2.COLOR_RGB2HSV)
        h, s, v = hsv[..., 0].astype(int), hsv[..., 1].astype(int), hsv[..., 2].astype(int)
        red = ((h <= 10) | (h >= 165)) & (s > 65) & (v > 50) & (v < 235) & (cell[..., 3] > 200)
        beige = (h >= 8) & (h <= 30) & (s > 40) & (v > 120) & (cell[..., 3] > 200)
        if beige.sum() < 200 or red.sum() < 15: continue
        ys, xs = np.where(beige); cx, cy = np.median(xs), np.median(ys)
        bw, bh = np.percentile(xs, 97) - np.percentile(xs, 3), np.percentile(ys, 97) - np.percentile(ys, 3)
        yy, xx = np.mgrid[0:FH, 0:FW]
        red &= (np.abs(xx - cx) < bw * 0.4) & (np.abs(yy - cy) < bh * 0.5)
        if red.sum() < 15: continue
        gys, gxs = np.where(red); gx0, gx1, gy0, gy1 = gxs.min(), gxs.max(), gys.min(), gys.max()
        mask = cv2.dilate(red.astype(np.uint8) * 255, np.ones((3, 3), np.uint8), iterations=3)
        cell[..., :3] = cv2.inpaint(np.ascontiguousarray(cell[..., :3]), mask, 4, cv2.INPAINT_TELEA)
        pim = Image.fromarray(cell); font = ImageFont.truetype(FONT, 64)
        d = ImageDraw.Draw(pim); bb = d.textbbox((0, 0), glyph, font=font)
        tmp = Image.new('RGBA', (bb[2] - bb[0] + 4, bb[3] - bb[1] + 4), (0, 0, 0, 0))
        ImageDraw.Draw(tmp).text((2 - bb[0], 2 - bb[1]), glyph, font=font, fill=tuple(gcol) + (255,))
        # 글자 크기는 장기알 크기에 맞춰 고정 (빨간 빛까지 잡혀 글자가 커지는 것 방지)
        gw = int(min(gx1 - gx0 + 3, bw * 0.52)); gh = int(min(gy1 - gy0 + 3, bh * 0.56))
        tmp = tmp.resize((max(8, gw), max(8, gh)), Image.LANCZOS)
        mx, my = (gx0 + gx1) / 2, (gy0 + gy1) / 2
        if abs(mx - cx) > bw * 0.12 or abs(my - cy) > bh * 0.12: mx, my = cx, cy
        pim.alpha_composite(tmp, (int(mx - tmp.width / 2), int(my - tmp.height / 2)))
        res[y0:y0 + FH, x0:x0 + FW] = np.array(pim)
    Image.fromarray(res).save(path_out, 'WEBP', quality=88, method=6)


def clean(fr):
    """칸 번호 숫자 같은 작은 떨어진 조각 지우기"""
    im = fr['img'].copy(); m = im[..., 3] > 30
    lab, n = nd.label(nd.binary_dilation(m, iterations=2))
    if n > 1:
        sz = nd.sum(m, lab, range(1, n + 1)); keep = np.zeros_like(m)
        for i, z in enumerate(sz):
            if z >= sz.max() * 0.04: keep |= lab == i + 1
        im[~keep] = 0
    ys, xs = np.where(im[..., 3] > 18)
    if not len(ys): return fr
    return dict(fr, img=im[ys.min():ys.max() + 1, xs.min():xs.max() + 1])

REV = lambda i: ('REV', i)   # 시작 장기알을 되돌아가기 줄 i 번째 장기알로
SEL = {
 # ── 블리치 ──
 'bK': {'transform': [0, 4, 5], 'revert': [0, 1, 2, 3]},
 'bR': {'transform': [0, 1, 4, 5], 'revert': [0, 1, 2, 3, 4]},
 'bC': {'transform': [0, 1, 4, 5], 'revert': [0, 1, 2, 3]},
 'bH': {'transform': [0, 5], 'revert': [0, 1, 2]},
 'bE': {'transform': [0, 2, 3, 4, 5], 'dance': ('drop', [9]), 'move': ('drop', [9]), 'attack': ('drop', [9]), 'ranged': ('drop', [9]), 'revert': [0, 1, 2, 3]},
 'bA': {'revert': [0, 1, 2, 3]},
 'bP': {'revert': [0, 1, 2, 3]},
 # ── 한국 요괴 ──
 'kK': {'move': ('drop', [8, 9]), 'hit': ('drop', [0, 1]), 'revert': [0, 1, 2, 3]},
 'kR': {'transform': [0, 1, 3, 4, 5], 'revert': [0, 1, 2, 3]},
 'kC': {'transform': [1, 4, 5], 'death': ('from', 'death', [0, 1, 2, 3, 4]), 'revert': [0, 1, 2, 3]},
 'kE': {'transform': [0, 3, 4, 5], 'revert': [0, 1, 4]},
 'kH': {'transform': [0, 1, 3, 4, 5], 'revert': [0, 1, 3]},
 'kA': {'transform': [0, 1, 3, 4, 5], 'dance': ('drop', [1, 2]), 'revert': [0, 1, 2, 3]},
 'kP': {'transform': [0, 1, 4, 5], 'death': ('from', 'death', [0, 1, 2, 3, 4, 5, 6]), 'revert': [0, 1, 2, 3]},
}
PROJ = {'bC': 5, 'bH': 5, 'bE': 5, 'kC': 5, 'kE': 5, 'kH': 5}
OUTD = {'b': 'bleach', 'k': 'yokai'}

def apply(R, rule, key):
    a = R[key]
    if isinstance(rule, list):
        out = []
        for x in rule:
            if isinstance(x, tuple) and x[0] == 'REV': out.append(R['revert'][x[1]])
            elif isinstance(x, tuple): out.append(R[x[0]][x[1]])
            else: out.append(a[x])
        return out
    if rule[0] == 'drop': return [v for i, v in enumerate(a) if i not in rule[1]]
    if rule[0] == 'from': return [R[rule[1]][i] for i in rule[2]]

M = {g: {} for g in 'bk'}
for key in [g + t for g in 'bk' for t in 'KRCEHAP']:
    g, t = key[0], key[1]
    R = {k: [clean(x) for x in v] for k, v in f[key].items() if k not in ('ult', 'death2')}
    d = dict(R)
    for k, rule in SEL.get(key, {}).items(): d[k] = apply(R, rule, k)
    d['revert'] = d['revert'][:-1] + [biggest(d['revert'][-1])]
    d['transform'] = [biggest(d['transform'][0])] + d['transform'][1:]
    if key in PROJ:
        i = PROJ[key]; d['proj'] = [d['ranged'][i]]; d['ranged'] = d['ranged'][:i] + d['ranged'][i + 1:]
    m = build(t, d, tok_tr=1, out_dir=OUTD[g], file='cho_' + t, norm_tr=True)
    M[g]['cho_' + t] = m; M[g]['han_' + t] = m
    print(key, {k: v['n'] for k, v in m['anims'].items()})
for g in 'bk':
    O = OUTB + OUTD[g] + '/'
    restamp(O + 'cho_K.webp', O + 'han_K.webp', M[g]['cho_K'], '漢', (150, 18, 28))
    restamp(O + 'cho_K.webp', O + 'cho_K.webp', M[g]['cho_K'], '楚', (22, 112, 62))
    M[g]['han_K'] = dict(M[g]['cho_K'], file='han_K')
    restamp(O + 'cho_P.webp', O + 'han_P.webp', M[g]['cho_P'], '兵', (150, 18, 28))
    M[g]['han_P'] = dict(M[g]['cho_P'], file='han_P')
json.dump(M, open('bleachyokai_manifest.json', 'w'), separators=(',', ':'))
