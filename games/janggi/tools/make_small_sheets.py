"""휴대폰용 절반 크기 시트 만들기: 큰 시트부터 LIMIT 장까지 X_s.webp (가로세로 1/2, 메모리 1/4) + js/data/small_sheets.js 목록
   (작품 파일 수 한도 512 때문에 전부는 못 만듦 — 작은 시트는 원본 그대로 씀)"""
LIMIT = 135
import glob, os
from PIL import Image
import json
src = [f for f in glob.glob('assets/images/pieces/*/*') if '_s.' not in os.path.basename(f) and f.lower().endswith(('.webp', '.png'))]
src.sort(key=lambda f: -Image.open(f).size[0] * Image.open(f).size[1])
keep, drop = src[:LIMIT], src[LIMIT:]
for f in drop:
    s = os.path.splitext(f)[0] + '_s.webp'
    if os.path.exists(s): os.remove(s)
open('js/data/small_sheets.js', 'w').write('/* 휴대폰용 절반 크기 시트가 있는 원본 목록 (tools/make_small_sheets.py 가 만듦) — 없는 시트는 원본을 그대로 씀 */\nMJ.SMALL_SHEETS = new Set(' + json.dumps(sorted(keep), ensure_ascii=False) + ');\n')
n = 0; before = after = 0
for f in keep:
    out = os.path.splitext(f)[0] + '_s.webp'
    if os.path.exists(out) and os.path.getmtime(out) >= os.path.getmtime(f): continue
    im = Image.open(f).convert('RGBA'); w, h = im.size
    sm = im.resize((max(1, w // 2), max(1, h // 2)), Image.LANCZOS)
    sm.save(out, 'WEBP', quality=88, method=6)
    before += w * h * 4; after += (w // 2) * (h // 2) * 4; n += 1
print(n, 'sheets', round(before / 1e6), 'MB ->', round(after / 1e6), 'MB (decoded)')
