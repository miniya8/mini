"""스프라이트 시트에서 깨진 프레임 빼기: 줄의 남은 칸을 앞으로 당기고, js 매니페스트의 n 을 줄임
   사용: TRIM = {'pieces/kof/cho_A.webp': {'attack': [4]}} 형태"""
import json, re, numpy as np
from PIL import Image
ROOT = '/home/claude/mini-janggi/'
TRIM_DONE = {
 'kof/cho_A': {'attack': [4], 'hit': [0, 3, 4]},
 'kof/cho_E': {'move': [3], 'ranged': [2]},
 'medieval/cho_C': {'move': [2]},
 'stock/cho_E': {'hit': [2]},
 'joseon/cho_C': {'attack': [0], 'ranged': [0]},
 'soccer/cho_E': {'dance': [3]},
}
import sys
TRIM = {k: v for k, v in TRIM_DONE.items() if not sys.argv[1:] or k in sys.argv[1:]}
def manifests(js):
    """js 안의 (base, manifest 시작, 끝) 목록"""
    out = []
    for m in re.finditer(r"base: 'assets/images/pieces/([a-z0-9]+)/'[^\n]*\n?\s*manifest: ", js):
        a = m.end(); d = 0; j = a
        while True:
            c = js[j]
            if c == '{': d += 1
            elif c == '}':
                d -= 1
                if d == 0: break
            j += 1
        out.append((m.group(1), a, j + 1))
    return out
import glob
for key, rows in TRIM.items():
    folder, file = key.split('/')
    path = ROOT + f'assets/images/pieces/{folder}/{file}.webp'
    im = np.array(Image.open(path).convert('RGBA'))
    changed = False
    for js_path in glob.glob(ROOT + 'js/data/*.js'):
        js = open(js_path).read(); orig = js
        for base, a, b in reversed(manifests(js)):
            if base != folder: continue
            try: M = json.loads(js[a:b])
            except ValueError: continue   # 직접 쓴 JS 객체(왕 전용 등)는 건너뜀
            for k, v in M.items():
                if v['file'] != file: continue
                for an, drop in rows.items():
                    if an in v['anims']: v['anims'][an]['n'] -= len(drop)
            js = js[:a] + json.dumps(M, separators=(',', ':'), ensure_ascii=False) + js[b:]
        if js != orig: open(js_path, 'w').write(js); print('js', js_path.split('/')[-1], key)
    # 이미지: 매니페스트(원래 n)는 sheets.json 에서
    D = json.load(open('/tmp/sheets.json'))[f'assets/images/pieces/{folder}/{file}.webp']
    for an, drop in rows.items():
        r, n = D['anims'][an]['row'], D['anims'][an]['n']
        keep = [i for i in range(n) if i not in drop]
        row = im[r*200:(r+1)*200].copy(); new = np.zeros_like(row)
        for j, i in enumerate(keep): new[:, j*240:(j+1)*240] = row[:, i*240:(i+1)*240]
        im[r*200:(r+1)*200] = new
    Image.fromarray(im).save(path, 'WEBP', quality=90, method=6); print('img', key)
