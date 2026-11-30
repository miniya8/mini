"""액자형(가운데가 빈) 장기판 그림 7장에 격자를 직접 그려 넣기
원본: tools/board_src/<id>-image.jpg → assets/images/boards/<이름>.webp + 격자 좌표(boards_pack3.js 용)
- 안쪽 빈 영역(inner)에 9×10 격자를 맞춤: 가로는 꽉, 세로는 칸 비율 최대 1.18
- 선 + 궁성 대각선 + 포·졸 자리 표시를 그림에 직접 그림 (그림자 포함, 2배 크기로 그려 부드럽게)
"""
import json, os
from PIL import Image, ImageDraw, ImageFilter
D = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(D, '..', 'assets', 'images', 'boards')
# id, 원본, 안쪽 영역(x0,y0,x1,y1), 선 색, 그림자 색, 빛(glow)
B = [
 ('dokkaebi-market', '2d893bf0', (118, 196, 716, 1046), (236, 210, 140), (0, 0, 0), (140, 170, 255)),
 ('royal-court',     'db0b33f0', (96, 250, 738, 1000), (70, 46, 28), (255, 255, 255), None),
 ('heaven-clouds',   '3c98bda3', (118, 150, 714, 1100), (120, 84, 44), (255, 255, 255), None),
 ('dragon-sea',      'e7726663', (150, 120, 684, 1130), (24, 74, 84), (220, 255, 250), None),
 ('ink-scroll',      'f804785e', (70, 96, 762, 1154), (36, 30, 26), (255, 250, 235), None),
 ('lava-forge',      'e0a5df7e', (92, 150, 740, 1100), (255, 150, 70), (0, 0, 0), (255, 90, 20)),
 ('snow-glacier',    '8446f5f7', (96, 236, 738, 1096), (44, 86, 124), (255, 255, 255), None),
]
res = {}
for name, sid, (ix0, iy0, ix1, iy1), col, sh, glow in B:
    im = Image.open(os.path.join(D, 'board_src', f'{sid}-image.jpg')).convert('RGB')
    W, H = im.size
    iw, ih = ix1 - ix0, iy1 - iy0
    sx = iw / (8 + 1.24)                         # 양옆에 0.62칸 여백 (장기알이 테두리에 안 걸리게)
    sy = min(sx * 1.18, ih / (9 + 1.1))
    x0 = ix0 + 0.62 * sx; y0 = iy0 + (ih - 9 * sy) / 2
    xs = [round(x0 + i * sx, 1) for i in range(9)]; ys = [round(y0 + j * sy, 1) for j in range(10)]
    S = 2; big = im.resize((W * S, H * S), Image.LANCZOS)
    lay = Image.new('RGBA', big.size, (0, 0, 0, 0)); d = ImageDraw.Draw(lay)
    P = lambda r, c: (xs[c] * S, ys[r] * S)
    lw = max(2, round(sx * 0.045 * S))
    def lines(dr, color, w):
        for r in range(10): dr.line([P(r, 0), P(r, 8)], fill=color, width=w)
        for c in range(9): dr.line([P(0, c), P(9, c)], fill=color, width=w)
        for r0, r1 in ((0, 2), (7, 9)):
            dr.line([P(r0, 3), P(r1, 5)], fill=color, width=w); dr.line([P(r0, 5), P(r1, 3)], fill=color, width=w)
        # 바깥 테두리 한 번 더 굵게
        x_0, y_0 = P(0, 0); x_1, y_1 = P(9, 8); g = w * 2
        dr.rectangle([x_0 - g, y_0 - g, x_1 + g, y_1 + g], outline=color, width=w)
        # 포·졸 자리 표시 (모서리 꺾쇠)
        m, L = sx * 0.12 * S, sx * 0.2 * S
        spots = [(2, 1), (2, 7), (7, 1), (7, 7)] + [(3, c) for c in (0, 2, 4, 6, 8)] + [(6, c) for c in (0, 2, 4, 6, 8)]
        for r, c in spots:
            X, Y = P(r, c)
            for dx in (-1, 1):
                for dy in (-1, 1):
                    if (c == 0 and dx < 0) or (c == 8 and dx > 0): continue
                    ax, ay = X + dx * m, Y + dy * m
                    dr.line([(ax, ay), (ax + dx * L, ay)], fill=color, width=w); dr.line([(ax, ay), (ax, ay + dy * L)], fill=color, width=w)
    # 그림자/빛 → 선
    shadow = Image.new('RGBA', big.size, (0, 0, 0, 0)); lines(ImageDraw.Draw(shadow), sh + (150,), lw + 4 * S)
    shadow = shadow.filter(ImageFilter.GaussianBlur(3 * S))
    if glow:
        gl = Image.new('RGBA', big.size, (0, 0, 0, 0)); lines(ImageDraw.Draw(gl), glow + (200,), lw + 6 * S)
        shadow = Image.alpha_composite(shadow, gl.filter(ImageFilter.GaussianBlur(6 * S)))
    lines(d, col + (255,), lw)
    out = Image.alpha_composite(big.convert('RGBA'), shadow)
    out = Image.alpha_composite(out, lay).resize((W, H), Image.LANCZOS).convert('RGB')
    out.save(os.path.join(OUT, name + '.webp'), quality=90, method=6)
    edge = im.resize((1, 1)).getpixel((0, 0))
    res[name] = {'w': W, 'h': H, 'xs': xs, 'ys': ys, 'margin': round(min(xs[0] / sx, (W - xs[8]) / sx), 2), 'edge': edge}
    print(name, round(sx, 1), round(sy, 1), res[name]['margin'])
json.dump(res, open(os.path.join(D, 'frame_boards.json'), 'w'))
