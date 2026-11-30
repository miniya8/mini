from build import *
import cv2
from PIL import ImageDraw, ImageFont
FONT = '/usr/share/fonts/opentype/noto/NotoSerifCJK-Black.ttc'
def to_han(path_in, path_out, man, extra=(), core=(), skip=(), hue=(36, 96), shift=None, glyph='漢', gcol=(150, 18, 28)):
    """초록(hue 범위) → 빨강으로 바꾸고 장기알 글자를 glyph 로. shift 를 주면 그만큼 색상을 돌림(다른 색 변형용)"""
    im = np.array(Image.open(path_in).convert('RGBA'))
    rgb = np.ascontiguousarray(im[..., :3]); hsv = cv2.cvtColor(rgb, cv2.COLOR_RGB2HSV).astype(np.float32)
    h, s, v = hsv[..., 0], hsv[..., 1], hsv[..., 2]
    green = (h >= hue[0]) & (h <= hue[1]) & (s > 35) & (im[..., 3] > 0)
    # 초록 → 빨강 (진한 정도 유지) / shift 가 있으면 색상만 돌림
    nh = (h + shift) if shift is not None else ((h - hue[0]) / float(hue[1] - hue[0])) * 12 - 6
    hsv[..., 0] = np.where(green, np.mod(nh, 180), h)
    hsv[..., 1] = np.where(green, np.clip(s * 1.1, 0, 255), s)
    out = cv2.cvtColor(hsv.astype(np.uint8), cv2.COLOR_HSV2RGB)
    res = np.dstack([out, im[..., 3]])
    # 장기알 프레임의 楚 → 漢
    A = man['anims']; FW_, FH_ = FW, FH
    base = [('transform', 0)] + [('revert', A['revert']['n'] - k) for k in (3, 2, 1) if A['revert']['n'] - k >= 0]
    frames = [f for f in base + [tuple(f) for f in extra if tuple(f) not in base] if f not in [tuple(k) for k in skip]]   # skip: 글자 없는 빈 장기알 프레임   # extra: 장기알이 보이는 걸 눈으로 확인한 프레임만
    import scipy.ndimage as _nd
    for an, fi in frames:
        row = A[an]['row']; x0, y0 = fi * FW_, row * FH_
        cell = res[y0:y0 + FH_, x0:x0 + FW_].copy()
        g0 = green[y0:y0 + FH_, x0:x0 + FW_]
        c_hsv = cv2.cvtColor(np.ascontiguousarray(im[y0:y0 + FH_, x0:x0 + FW_, :3]), cv2.COLOR_RGB2HSV)
        loose = (an, fi) in [tuple(c) for c in core]   # 빛나는 연한 장기알은 채도 기준을 낮춤
        beige = (c_hsv[..., 0] >= 8) & (c_hsv[..., 0] <= 32) & (c_hsv[..., 1] > (16 if loose else 40)) & (c_hsv[..., 2] > (150 if loose else 120)) & (cell[..., 3] > 200)
        if beige.sum() < 200: continue
        # 불꽃·빛과 붙어 있어도 장기알 몸통만 남기기: 깎아서 가장 큰 덩어리 → 다시 불림
        bb_ = _nd.binary_fill_holes(beige)
        er = _nd.binary_erosion(bb_, iterations=5)
        lab_, n_ = _nd.label(er)
        if n_ and (an, fi) in [tuple(c) for c in core]:
            big = 1 + int(np.argmax(_nd.sum(er, lab_, range(1, n_ + 1))))
            core = _nd.binary_dilation(lab_ == big, iterations=5) & bb_
            if core.sum() > 300: beige = core
        ys, xs = np.where(beige)
        bx0, bx1, by0, by1 = np.percentile(xs, 3), np.percentile(xs, 97), np.percentile(ys, 3), np.percentile(ys, 97)
        cx, cy = (bx0 + bx1) / 2, (by0 + by1) / 2
        dk = (c_hsv[..., 2] < 125) & (cell[..., 3] > 200)
        if loose:   # 연한 장기알: 장기알 바탕보다 확 어두운 부분을 글자로
            vmed = np.median(c_hsv[..., 2][beige]); dk = (c_hsv[..., 2] < vmed - 40) & (cell[..., 3] > 200)
        gm = (g0 | dk).copy(); yy, xx = np.mgrid[0:FH_, 0:FW_]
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
        bb = d.textbbox((0, 0), glyph, font=font)
        tw, th = bb[2] - bb[0], bb[3] - bb[1]
        # 원래 글자 높이/폭 비율에 맞춤 (장기알이 비스듬하면 납작하게)
        tmp = Image.new('RGBA', (tw + 4, th + 4), (0, 0, 0, 0))
        ImageDraw.Draw(tmp).text((2 - bb[0], 2 - bb[1]), glyph, font=font, fill=tuple(gcol) + (255,))
        tmp = tmp.resize((int(gx1 - gx0 + 3), int(gy1 - gy0 + 3)), Image.LANCZOS)
        pim.alpha_composite(tmp, (int(gxc - tmp.width / 2), int(gyc - tmp.height / 2)))
        res[y0:y0 + FH_, x0:x0 + FW_] = np.array(pim)
    Image.fromarray(res).save(path_out, 'WEBP', quality=88, method=6)

