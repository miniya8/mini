"""마법사 게임 시트 만들기 (wizard_seg.pkl → assets/images/pieces/wizard/)"""
from build import *
import cv2, scipy.ndimage as nd
from PIL import ImageDraw, ImageFont
FONT = '/usr/share/fonts/opentype/noto/NotoSerifCJK-Black.ttc'
f = pickle.load(open('wizard_seg.pkl', 'rb'))
OUTB = '/home/claude/mini-janggi/assets/images/pieces/'
pick = lambda a, idx: [a[i] for i in idx]
drop = lambda a, idx: [x for i, x in enumerate(a) if i not in idx]
# 깨진 칸·빈 장기알(×3)·시트 구석 표식을 빼고 쓸 프레임만 고름
SEL = {
 'K': {'hit': lambda a: drop(a, [0, 1]), 'death': lambda a: drop(a, [5]), 'revert': lambda a: pick(a, [0, 1, 2, 3])},
 'P': {'revert': lambda a: pick(a, [0, 1, 2, 2])},   # 마지막 장기알 칸은 줄이 겹쳐 있어 변신 첫 칸(卒)으로 대신
 'A': {'dance': lambda a: drop(a, [2]), 'death': lambda a: pick(a, [0, 1, 2]), 'revert': lambda a: pick(a, [0, 1, 2])},
 'E': {'attack': lambda a: drop(a, [2, 3]), 'revert': lambda a: pick(a, [0, 1, 2])},
 'H': {'dance': lambda a: drop(a, [0, 1]), 'hit': lambda a: drop(a, [4]), 'death': lambda a: drop(a, [5]), 'revert': lambda a: pick(a, [0, 1, 2, 3])},
 'C': {'death': lambda a: drop(a, [5]), 'revert': lambda a: pick(a, [0, 1, 2, 5])},
 'R': {'revert': lambda a: pick(a, [0, 1, 2, 5])},
}
PROJ = {'E': 5, 'H': 5, 'C': 5}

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
    frames = [('transform', i) for i in man['tokenFrames']['transform']] + [('revert', i) for i in range(max(0, A['revert']['n'] - 2), A['revert']['n'])]
    for an, fi in frames:
        y0, x0 = A[an]['row'] * FH, fi * FW
        cell = res[y0:y0 + FH, x0:x0 + FW].copy()
        hsv = cv2.cvtColor(np.ascontiguousarray(cell[..., :3]), cv2.COLOR_RGB2HSV)
        h, s, v = hsv[..., 0].astype(int), hsv[..., 1].astype(int), hsv[..., 2].astype(int)
        red = ((h <= 8) | (h >= 168)) & (s > 110) & (v > 60) & (v < 235) & (cell[..., 3] > 200)
        beige = (h >= 8) & (h <= 30) & (s > 40) & (v > 120) & (cell[..., 3] > 200)
        if beige.sum() < 200 or red.sum() < 15: continue
        ys, xs = np.where(beige); cx, cy = np.median(xs), np.median(ys)
        bw, bh = np.percentile(xs, 97) - np.percentile(xs, 3), np.percentile(ys, 97) - np.percentile(ys, 3)
        yy, xx = np.mgrid[0:FH, 0:FW]
        red &= (np.abs(xx - cx) < bw * 0.36) & (np.abs(yy - cy) < bh * 0.38)
        if red.sum() < 15: continue
        gys, gxs = np.where(red); gx0, gx1, gy0, gy1 = gxs.min(), gxs.max(), gys.min(), gys.max()
        mask = cv2.dilate(red.astype(np.uint8) * 255, np.ones((3, 3), np.uint8), iterations=2)
        cell[..., :3] = cv2.inpaint(np.ascontiguousarray(cell[..., :3]), mask, 4, cv2.INPAINT_TELEA)
        pim = Image.fromarray(cell); font = ImageFont.truetype(FONT, 64)
        d = ImageDraw.Draw(pim); bb = d.textbbox((0, 0), glyph, font=font)
        tmp = Image.new('RGBA', (bb[2] - bb[0] + 4, bb[3] - bb[1] + 4), (0, 0, 0, 0))
        ImageDraw.Draw(tmp).text((2 - bb[0], 2 - bb[1]), glyph, font=font, fill=tuple(gcol) + (255,))
        tmp = tmp.resize((int(gx1 - gx0 + 3), int(gy1 - gy0 + 3)), Image.LANCZOS)
        pim.alpha_composite(tmp, (int((gx0 + gx1) / 2 - tmp.width / 2), int((gy0 + gy1) / 2 - tmp.height / 2)))
        res[y0:y0 + FH, x0:x0 + FW] = np.array(pim)
    Image.fromarray(res).save(path_out, 'WEBP', quality=88, method=6)

M = {}
for t in 'KRCEHAP':
    d = {k: list(v) for k, v in f[t].items() if k != 'ult'}
    for k, fn in SEL.get(t, {}).items(): d[k] = fn(d[k])
    d['revert'] = d['revert'][:-1] + [biggest(d['revert'][-1])]
    d['transform'] = [biggest(d['transform'][0])] + d['transform'][1:]
    if t == 'P': d['revert'][-1] = d['transform'][0]
    if t in PROJ:
        i = PROJ[t]; d['proj'] = [d['ranged'][i]]; d['ranged'] = d['ranged'][:i] + d['ranged'][i + 1:]
    m = build(t, d, tok_tr=1, out_dir='wizard', file='cho_' + t, norm_tr=True)
    M['cho_' + t] = m; M['han_' + t] = m
    print(t, {k: v['n'] for k, v in m['anims'].items()})
# 궁: 시트는 漢 → 초나라용은 楚(초록) / 졸: 시트는 卒 → 한나라용은 兵(빨강)
restamp(OUTB + 'wizard/cho_K.webp', OUTB + 'wizard/han_K.webp', M['cho_K'], '漢', (150, 18, 28))
restamp(OUTB + 'wizard/cho_K.webp', OUTB + 'wizard/cho_K.webp', M['cho_K'], '楚', (22, 112, 62))
M['han_K'] = dict(M['cho_K'], file='han_K')
restamp(OUTB + 'wizard/cho_P.webp', OUTB + 'wizard/han_P.webp', M['cho_P'], '兵', (150, 18, 28))
M['han_P'] = dict(M['cho_P'], file='han_P')
json.dump(M, open('wizard_manifest.json', 'w'), separators=(',', ':'))
