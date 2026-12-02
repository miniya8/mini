"""건담 게임 시트 만들기 (gundam_seg.pkl → assets/images/pieces/gundam/)"""
from build import *
import cv2, scipy.ndimage as nd
from PIL import ImageDraw, ImageFont
FONT = '/usr/share/fonts/opentype/noto/NotoSerifCJK-Black.ttc'
f = pickle.load(open('gundam_seg.pkl', 'rb'))
OUTB = '/home/claude/mini-janggi/assets/images/pieces/'
pick = lambda a, idx: [a[i] for i in idx]
drop = lambda a, idx: [x for i, x in enumerate(a) if i not in idx]
# 깨진 칸·빈 장기알(×3)·시트 구석 표식을 빼고 쓸 프레임만 고름
SEL = {
 'K': {'move': lambda a: pick(a, [0, 1, 8, 1]), 'revert': lambda a: pick(a, [0, 1, 2, 3])},
 'P': {'revert': lambda a: pick(a, [0, 1, 2, 5])},
 'A': {'transform': lambda a: pick(a, [0, 1, 2, 5]), 'revert': lambda a: pick(a, [0, 1, 2, 3])},
 'E': {'move': lambda a: drop(a, [3, 4]), 'revert': lambda a: pick(a, [0, 1, 2, 3])},
 'H': {'ranged': lambda a: drop(a, [6, 7]), 'revert': lambda a: pick(a, [0, 1, 2, 3])},
 'C': {'revert': lambda a: pick(a, [0, 1, 2, 3])},
 'R': {'revert': lambda a: pick(a, [0, 1, 2, 3])},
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

M = {}
for t in 'KRCEHAP':
    d = {k: list(v) for k, v in f[t].items() if k != 'ult'}
    for k, fn in SEL.get(t, {}).items(): d[k] = fn(d[k])
    d['revert'] = d['revert'][:-1] + [biggest(d['revert'][-1])]
    d['transform'] = [biggest(d['transform'][0])] + d['transform'][1:]
    if t == 'H': d['transform'] = d['transform'][:3] + [d['dance'][0]]   # 4~6칸은 배경과 섞여 깨짐 → 대기 첫 칸으로 마무리
    if t in PROJ:
        i = PROJ[t]; d['proj'] = [d['ranged'][i]]; d['ranged'] = d['ranged'][:i] + d['ranged'][i + 1:]
    m = build(t, d, tok_tr=1, out_dir='gundam', file='cho_' + t, norm_tr=True)
    M['cho_' + t] = m; M['han_' + t] = m
    print(t, {k: v['n'] for k, v in m['anims'].items()})
# 궁: 시트는 漢 → 초나라용은 楚(초록) / 졸: 시트는 卒 → 한나라용은 兵(빨강)
restamp(OUTB + 'gundam/cho_K.webp', OUTB + 'gundam/han_K.webp', M['cho_K'], '漢', (150, 18, 28))
restamp(OUTB + 'gundam/cho_K.webp', OUTB + 'gundam/cho_K.webp', M['cho_K'], '楚', (22, 112, 62))
M['han_K'] = dict(M['cho_K'], file='han_K')
restamp(OUTB + 'gundam/cho_P.webp', OUTB + 'gundam/han_P.webp', M['cho_P'], '兵', (150, 18, 28))
M['han_P'] = dict(M['cho_P'], file='han_P')
json.dump(M, open('gundam_manifest.json', 'w'), separators=(',', ':'))
