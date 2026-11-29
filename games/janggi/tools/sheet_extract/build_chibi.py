from build import *
from darkbg import split_ranged
import cv2
from PIL import ImageDraw, ImageFont
f = pickle.load(open('chibi_seg.pkl', 'rb'))
FONT = '/usr/share/fonts/opentype/noto/NotoSerifCJK-Black.ttc'
OUTD = '/home/claude/mini-janggi/assets/images/pieces/chibi'

def to_han(path_in, path_out, man):
    im = np.array(Image.open(path_in).convert('RGBA'))
    rgb = np.ascontiguousarray(im[..., :3]); hsv = cv2.cvtColor(rgb, cv2.COLOR_RGB2HSV).astype(np.float32)
    h, s, v = hsv[..., 0], hsv[..., 1], hsv[..., 2]
    green = (h >= 36) & (h <= 96) & (s > 35) & (im[..., 3] > 0)
    # 초록 → 빨강 (진한 정도 유지)
    nh = ((h - 36) / 60.0) * 12 - 6
    hsv[..., 0] = np.where(green, np.mod(nh, 180), h)
    hsv[..., 1] = np.where(green, np.clip(s * 1.1, 0, 255), s)
    out = cv2.cvtColor(hsv.astype(np.uint8), cv2.COLOR_HSV2RGB)
    res = np.dstack([out, im[..., 3]])
    # 장기알 프레임의 楚 → 漢
    A = man['anims']; FW_, FH_ = FW, FH
    frames = [('transform', 0), ('revert', A['revert']['n'] - 2), ('revert', A['revert']['n'] - 1)]
    for an, fi in frames:
        row = A[an]['row']; x0, y0 = fi * FW_, row * FH_
        cell = res[y0:y0 + FH_, x0:x0 + FW_].copy()
        g0 = green[y0:y0 + FH_, x0:x0 + FW_]
        c_hsv = cv2.cvtColor(np.ascontiguousarray(im[y0:y0 + FH_, x0:x0 + FW_, :3]), cv2.COLOR_RGB2HSV)
        beige = (c_hsv[..., 0] >= 8) & (c_hsv[..., 0] <= 28) & (c_hsv[..., 1] > 40) & (c_hsv[..., 2] > 120) & (cell[..., 3] > 200)
        if beige.sum() < 200: continue
        ys, xs = np.where(beige)
        bx0, bx1, by0, by1 = np.percentile(xs, 3), np.percentile(xs, 97), np.percentile(ys, 3), np.percentile(ys, 97)
        cx, cy = (bx0 + bx1) / 2, (by0 + by1) / 2
        gm = g0.copy(); yy, xx = np.mgrid[0:FH_, 0:FW_]
        inside = (np.abs(xx - cx) < (bx1 - bx0) * 0.34) & (np.abs(yy - cy) < (by1 - by0) * 0.36)
        gm &= inside
        if gm.sum() < 15: continue
        gys, gxs = np.where(gm)
        gx0, gx1, gy0, gy1 = gxs.min(), gxs.max(), gys.min(), gys.max()
        mask = cv2.dilate(gm.astype(np.uint8) * 255, np.ones((3, 3), np.uint8), iterations=2)
        rgb_c = cv2.inpaint(np.ascontiguousarray(cell[..., :3]), mask, 4, cv2.INPAINT_TELEA)
        cell[..., :3] = rgb_c
        pim = Image.fromarray(cell); d = ImageDraw.Draw(pim)
        size = int(max(gx1 - gx0, gy1 - gy0) * 1.05) + 2
        font = ImageFont.truetype(FONT, size)
        gxc, gyc = (gx0 + gx1) / 2, (gy0 + gy1) / 2
        bb = d.textbbox((0, 0), '漢', font=font)
        tw, th = bb[2] - bb[0], bb[3] - bb[1]
        # 원래 글자 높이/폭 비율에 맞춤 (장기알이 비스듬하면 납작하게)
        tmp = Image.new('RGBA', (tw + 4, th + 4), (0, 0, 0, 0))
        ImageDraw.Draw(tmp).text((2 - bb[0], 2 - bb[1]), '漢', font=font, fill=(150, 18, 28, 255))
        tmp = tmp.resize((int(gx1 - gx0 + 3), int(gy1 - gy0 + 3)), Image.LANCZOS)
        pim.alpha_composite(tmp, (int(gxc - tmp.width / 2), int(gyc - tmp.height / 2)))
        res[y0:y0 + FH_, x0:x0 + FW_] = np.array(pim)
    Image.fromarray(res).save(path_out, 'WEBP', quality=88, method=6)

M = {}
for n, d in f.items():
    p = {k: list(d[k]) for k in ['transform', 'move', 'attack', 'hit', 'death', 'revert']}
    caster, proj = split_ranged(d)
    if caster:
        p['ranged'] = caster
        if proj: p['proj'] = [proj]
    m = build(n, p, tok_tr=1, out_dir='chibi', file=n + '_cho')
    M[n] = m
    to_han(f'{OUTD}/{n}_cho.webp', f'{OUTD}/{n}_han.webp', m)
    print(n, 'proj' in p, m['anims'].keys())
json.dump(M, open('chibi_manifest.json', 'w'), separators=(',', ':'))
