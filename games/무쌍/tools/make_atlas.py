# 이펙트 조각 그림을 두 장(particles.webp, flipbook.webp)으로 합치는 도구
# 사용법: python make_atlas.py <조각 폴더(pt)> <연속 그림 폴더(fx)> <저장할 textures 폴더>
from PIL import Image
import glob, json, os, sys
PT, FX, OUT = sys.argv[1:4]
pt = []
for p in sorted(glob.glob(PT + '/*.webp')):
    if Image.open(p).size[0] <= 256: pt.append(p)
C, N = 192, 8
A = Image.new('RGBA', (C * N, C * N)); J = {}
for i, p in enumerate(pt[:N * N]):
    im = Image.open(p).convert('RGBA'); im.thumbnail((C - 4, C - 4), Image.LANCZOS)
    A.paste(im, (i % N * C + (C - im.size[0]) // 2, i // N * C + (C - im.size[1]) // 2)); J[os.path.basename(p)[:-5]] = i
A.save(OUT + '/particles.webp', quality=88)
S = ['blast','boom','fire','hit','nova','pillar','zapball','water2','water3','water4','water5','smoke','slashfire','spark','arcane1','arcane6']
B = Image.new('RGBA', (2048, 128 * len(S))); R = {}
for r, n in enumerate(S):
    im = Image.open(f'{FX}/{n}.webp').convert('RGBA'); h = im.size[1]; k = im.size[0] // h; m = min(k, 16)
    for i in range(m):
        q = int(i * k / m); B.paste(im.crop((q * h, 0, q * h + h, h)).resize((126, 126), Image.LANCZOS), (i * 128 + 1, r * 128 + 1))
    R[n] = [r, m]
B.save(OUT + '/flipbook.webp', quality=86)
json.dump({'grid': N, 'cells': J, 'rows': len(S), 'strips': R}, open(OUT + '/atlas.json', 'w'))
print(len(pt), B.size, R)
