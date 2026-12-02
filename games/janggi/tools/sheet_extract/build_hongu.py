"""홍구 새 시트(열대 휴가 왕) → assets/images/pieces/chibi/hongu_cho.webp · hongu_han.webp
   가공: hongu_seg.py → 이 파일. 숫자 조각·배경 섞인 칸은 빼고, 넓은 풍경은 캐릭터 중심으로 잘라 크기가 튀지 않게"""
from build import *
import cv2, scipy.ndimage as nd
from PIL import ImageDraw, ImageFont
FONT = '/usr/share/fonts/opentype/noto/NotoSerifCJK-Black.ttc'
f = pickle.load(open('hongu_seg.pkl', 'rb'))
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
    """칸 번호 같은 작은 떨어진 조각 지우기"""
    im = fr['img'].copy(); m = im[..., 3] > 30
    lab, n = nd.label(nd.binary_dilation(m, iterations=2))
    if n > 1:
        sz = nd.sum(m, lab, range(1, n + 1)); keep = np.zeros_like(m)
        for i, z in enumerate(sz):
            if z >= sz.max() * 0.06: keep |= lab == i + 1
        im[~keep] = 0
    ys, xs = np.where(im[..., 3] > 18)
    return dict(fr, img=im[ys.min():ys.max() + 1, xs.min():xs.max() + 1])

def narrow(fr, ref_h, k=1.6):
    """옆으로 넓은 풍경(파도·야자수)은 캐릭터 가운데 기준으로 잘라서 프레임마다 크기가 튀지 않게"""
    im = fr['img']; h, w = im.shape[:2]; lim = int(ref_h * k)
    if w <= lim: return fr
    col = (im[..., 3] > 120).sum(0).astype(float)
    cx = int(np.convolve(col, np.ones(41) / 41, 'same').argmax())
    x0 = max(0, min(w - lim, cx - lim // 2))
    sub = im[:, x0:x0 + lim].copy()
    ramp = np.ones(lim); r = max(4, lim // 10); ramp[:r] = np.linspace(0, 1, r); ramp[-r:] = np.linspace(1, 0, r)
    if x0 > 0: sub[..., 3] = (sub[..., 3] * np.r_[ramp[:lim // 2], np.ones(lim - lim // 2)]).astype(np.uint8)
    if x0 + lim < w: sub[..., 3] = (sub[..., 3] * np.r_[np.ones(lim // 2), ramp[lim // 2:]]).astype(np.uint8)
    ys, xs = np.where(sub[..., 3] > 18)
    return dict(fr, img=sub[ys.min():ys.max() + 1, xs.min():xs.max() + 1])

R = f
d = {
  # 변신: 장기알 → 두 팔 벌림 → 지팡이 (갈라진 장기알·바위 문·위가 잘린 칸은 뺌)
  'transform': pick(R['transform'], [0, 4, 5]),
  'dance': pick(R['dance'], [0, 1, 2, 3, 4, 5]),
  'move': pick(R['move'], [0, 1, 2, 3]),
  # 공격: 시트의 공격 줄은 캐릭터가 작고 풍경이 커서 크기가 튐 → 같은 크기의 지팡이 휘두르기 동작으로 구성
  'attack': pick(R['move'], [2, 3, 4]) + pick(R['dance'], [3, 5]),
  'hit': pick(R['hit'], [0, 1]),
  'death': pick(R['death'], [2, 4, 5]),
  'revert': pick(R['revert'], [0, 1, 2, 3]),
}
d = {k: [clean(x) for x in v] for k, v in d.items()}
ref = float(np.median([x['img'].shape[0] for x in d['dance']]))
for k in ('dance', 'move', 'attack', 'hit', 'death', 'transform'):
    d[k] = [narrow(x, ref) if (k != 'transform' or i > 1) else x for i, x in enumerate(d[k])]
d['revert'] = d['revert'][:-1] + [biggest(d['revert'][-1])]
d['transform'] = [biggest(d['transform'][0])] + d['transform'][1:]
m = build('K', d, tok_tr=1, out_dir='chibi', file='hongu_cho', norm_tr=True)
print({k: v['n'] for k, v in m['anims'].items()})
OUT = OUTB + 'chibi/'
restamp(OUT + 'hongu_cho.webp', OUT + 'hongu_han.webp', m, '漢', (150, 18, 28))
restamp(OUT + 'hongu_cho.webp', OUT + 'hongu_cho.webp', m, '楚', (22, 112, 62))
json.dump(m, open('hongu_manifest.json', 'w'), separators=(',', ':'))
